/**
 * Auth Slice - Redux state management for authentication
 * Permissions are stored as a list of codes from GET /api/rbac/user/permissions/list/
 */
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { hrmsRBACClient, HRMSUser, HRMSEmployee, HRMSRole } from '../../lib/hrms-rbac';
import { apiClient, API_CONFIG } from '../../lib/api';
import { marketingAPI } from '../../lib/marketing-api';
import { clearStoredAuth } from '../../lib/auth-utils';
import { setStoredMarketingScope } from '../../lib/marketing-scope';

// Sign-in/out happens against HRMS directly, so tell the Marketing API too — it writes the Audit Log entry.
// Never blocks or breaks the sign-in: failures are ignored.
const reportSession = (event: 'login' | 'sso_login' | 'logout') => {
  return apiClient.post('/api/auth/session-event', { event }).catch(() => {});
};
const reportFailedLogin = (username: string, reason: string) => {
  fetch(`${API_CONFIG.BASE_URL}/api/auth/login-failed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, reason }),
  }).catch(() => {});
};

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  user: HRMSUser | null;
  employee: HRMSEmployee | null;
  roles: HRMSRole[];
  /** Permission codes from GET /api/rbac/user/permissions/list/ (direct + role) */
  permissions: string[];
  error: string | null;
}

const initialState: AuthState = {
  isAuthenticated: false,
  isLoading: true,
  token: null,
  user: null,
  employee: null,
  roles: [],
  permissions: [],
  error: null,
};

const fetchAndStoreMarketingScope = async (): Promise<void> => {
  try {
    const scope = await apiClient.get<{
      success?: boolean;
      role?: 'super_admin' | 'domain_head' | 'region_head' | 'employee' | 'self' | 'supervisor';
      domain_id?: number | null;
      region_id?: number | null;
      region_ids?: number[];
      employee_id?: number | null;
      user_id?: number | null;
      is_domain_coordinator?: boolean;
      is_region_coordinator?: boolean;
    }>('/api/auth/scope');
    setStoredMarketingScope({
      role: scope?.role ?? 'self',
      domain_id: scope?.domain_id ?? undefined,
      region_id: scope?.region_id ?? undefined,
      region_ids: Array.isArray(scope?.region_ids) ? scope.region_ids : undefined,
      employee_id: scope?.employee_id ?? undefined,
      user_id: scope?.user_id ?? undefined,
      is_domain_coordinator: scope?.is_domain_coordinator ?? false,
      is_region_coordinator: scope?.is_region_coordinator ?? false,
    });
  } catch {
    // Scope cache is optional; keep auth flow resilient.
  }
};

// Load auth state from localStorage; use cached user/permissions. Call RBAC APIs only when cache is missing (e.g. first load after login stored token elsewhere).
export const loadAuthFromStorage = createAsyncThunk(
  'auth/loadFromStorage',
  async () => {
    const savedToken = localStorage.getItem('auth_token');
    const savedUserData = localStorage.getItem('auth_user_data');

    if (!savedToken) return null;

    apiClient.setToken(savedToken);

    if (savedUserData) {
      try {
        const userData = JSON.parse(savedUserData);
        const permissions = Array.isArray(userData.permissions) ? userData.permissions : [];
        await fetchAndStoreMarketingScope();
        if (!localStorage.getItem('auth_token')) {
          return null;
        }
        return {
          token: savedToken,
          user: userData.user ?? null,
          employee: userData.employee ?? null,
          roles: userData.roles ?? [],
          permissions,
        };
      } catch {
        clearStoredAuth();
        return null;
      }
    }

    // Token exists but no cached user data – fetch once from HRMS and cache
    try {
      const userInfo = await hrmsRBACClient.getUserInfo(savedToken);
      if (userInfo && userInfo.success) {
        const permList = await hrmsRBACClient.getUserPermissionsList(savedToken);
        const permissionCodes = permList.success ? permList.permissions : [];
        const freshData = {
          user: userInfo.user,
          employee: userInfo.employee,
          roles: userInfo.roles || [],
          permissions: permissionCodes,
        };
        localStorage.setItem('auth_user_data', JSON.stringify(freshData));
        await fetchAndStoreMarketingScope();
        if (!localStorage.getItem('auth_token')) {
          return null;
        }
        return { token: savedToken, ...freshData };
      }
    } catch {
      // ignore
    }
    clearStoredAuth();
    return null;
  }
);

// Login action; permissions from GET /api/rbac/user/permissions/list/
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }: { username: string; password: string }) => {
    const response = await hrmsRBACClient.login(username, password);

    if (response.success && response.token) {
      const token = response.token;
      const user = response.user || null;
      const employee = response.employee || null;
      const roles = response.roles || [];

      apiClient.setToken(token);

      const permList = await hrmsRBACClient.getUserPermissionsList(token);
      const permissions = permList.success ? permList.permissions : [];

      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user_data', JSON.stringify({
        user,
        employee,
        roles,
        permissions,
      }));
      localStorage.setItem('auth_login_time', Date.now().toString());
      await fetchAndStoreMarketingScope();
      reportSession('login');

      return { token, user, employee, roles, permissions };
    } else {
      reportFailedLogin(username, response.error || 'Login failed');
      throw new Error(response.error || 'Login failed');
    }
  }
);

// SSO login: exchange a one-time token from the Intranet portal for a real session.
// Stores token + user data exactly like the password `login` thunk above.
export const loginWithSSO = createAsyncThunk(
  'auth/loginWithSSO',
  async ({ ssoToken, userId }: { ssoToken: string; userId: number }) => {
    const response = await hrmsRBACClient.validateSSO(ssoToken, userId);

    if (!response.valid) {
      throw new Error(response.detail || 'SSO validation failed');
    }
    if (!response.token) {
      // HRMS confirmed the user but did not return an auth token — our app cannot
      // make a single API call without one. HRMS must add `token` to the
      // /api/rbac/sso/validate/ response (same as its /login/ endpoint).
      throw new Error('SSO succeeded but HRMS returned no auth token. Please sign in with your password.');
    }

    const token = response.token;
    apiClient.setToken(token);

    // Prefer canonical user/employee/roles from the same endpoint the rest of the
    // app uses; fall back to the fields the SSO response already carried.
    let user = response.user ?? null;
    let employee = response.employee ?? null;
    let roles: HRMSRole[] = [];
    try {
      const userInfo = await hrmsRBACClient.getUserInfo(token);
      if (userInfo && userInfo.success) {
        user = userInfo.user ?? user;
        employee = userInfo.employee ?? employee;
        roles = userInfo.roles ?? [];
      }
    } catch {
      // keep the SSO-provided values
    }

    const permList = await hrmsRBACClient.getUserPermissionsList(token);
    const permissions = permList.success
      ? permList.permissions
      : (Array.isArray(response.permissions) ? response.permissions : []);

    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user_data', JSON.stringify({ user, employee, roles, permissions }));
    localStorage.setItem('auth_login_time', Date.now().toString());
    await fetchAndStoreMarketingScope();

    reportSession('sso_login');

    return { token, user, employee, roles, permissions };
  }
);

// Logout action
export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { getState }) => {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;

    if (token) {
      // while the token is still valid; waits at most 1.5 s so logging out never hangs
      await Promise.race([reportSession('logout'), new Promise(r => setTimeout(r, 1500))]);
      try {
        await hrmsRBACClient.logout(token);
      } catch (error) {
        console.error('Error during logout:', error);
      }
    }

    // Clear all storage
    clearStoredAuth();
    apiClient.setToken(null);

    return null;
  }
);

// Refresh user info and permission list from GET /api/rbac/user/permissions/list/
export const refreshUserInfo = createAsyncThunk(
  'auth/refreshUserInfo',
  async (_, { getState }) => {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;
    if (!token) return null;
    try {
      // Clear the Marketing API's server-side RBAC cache first, so its next
      // permission check re-fetches from HRMS instead of serving a stale (cached) result.
      try {
        await marketingAPI.refreshPermissions();
      } catch {
        // Non-fatal: still proceed to refresh the frontend's own copy of permissions.
      }
      const userInfo = await hrmsRBACClient.getUserInfo(token);
      if (userInfo && userInfo.success) {
        const permList = await hrmsRBACClient.getUserPermissionsList(token);
        const permissions = permList.success ? permList.permissions : [];
        const freshData = {
          user: userInfo.user,
          employee: userInfo.employee,
          roles: userInfo.roles || [],
          permissions,
        };
        localStorage.setItem('auth_user_data', JSON.stringify(freshData));
        await fetchAndStoreMarketingScope();
        if (!localStorage.getItem('auth_token')) {
          return null;
        }
        return { token, ...freshData };
      }
    } catch {
      // Ignore – token may be invalid
    }
    return null;
  }
);

// Check permission action
export const checkPermission = createAsyncThunk(
  'auth/checkPermission',
  async (permissionCode: string, { getState }) => {
    const state = getState() as { auth: AuthState };
    const token = state.auth.token;

    if (!token) {
      return false;
    }

    return await hrmsRBACClient.checkPermission(token, permissionCode);
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setToken: (state, action: PayloadAction<string | null>) => {
      state.token = action.payload;
      if (action.payload) {
        apiClient.setToken(action.payload);
        localStorage.setItem('auth_token', action.payload);
      } else {
        apiClient.setToken(null);
        localStorage.removeItem('auth_token');
      }
    },
    tokenExpired: (state) => {
      // Clear all auth state when token expires
      state.isAuthenticated = false;
      state.token = null;
      state.user = null;
      state.employee = null;
      state.roles = [];
      state.permissions = [];
      state.error = null;
      clearStoredAuth();
      apiClient.setToken(null);
    },
  },
  extraReducers: (builder) => {
    // Load from storage
    builder
      .addCase(loadAuthFromStorage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadAuthFromStorage.fulfilled, (state, action) => {
        if (action.payload) {
          state.isAuthenticated = true;
          state.token = action.payload.token;
          state.user = action.payload.user;
          state.employee = action.payload.employee;
          state.roles = action.payload.roles;
          state.permissions = action.payload.permissions;
        } else {
          state.isAuthenticated = false;
          state.token = null;
          state.user = null;
          state.employee = null;
          state.roles = [];
          state.permissions = [];
        }
        state.isLoading = false;
        state.error = null;
      })
      .addCase(loadAuthFromStorage.rejected, (state, action) => {
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.employee = null;
        state.roles = [];
        state.permissions = [];
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load session';
      });

    // Login
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.employee = action.payload.employee;
        state.roles = action.payload.roles;
        state.permissions = action.payload.permissions;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.employee = null;
        state.roles = [];
        state.permissions = [];
        state.isLoading = false;
        state.error = action.error.message || 'Login failed';
      });

    // SSO login (mirrors the password-login cases)
    builder
      .addCase(loginWithSSO.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginWithSSO.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.employee = action.payload.employee;
        state.roles = action.payload.roles;
        state.permissions = action.payload.permissions;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(loginWithSSO.rejected, (state, action) => {
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.employee = null;
        state.roles = [];
        state.permissions = [];
        state.isLoading = false;
        state.error = action.error.message || 'SSO login failed';
      });

    // Logout
    builder
      .addCase(logout.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
        state.employee = null;
        state.roles = [];
        state.permissions = [];
        state.error = null;
      });

    // Refresh user info (e.g. after HRMS permission change)
    builder
      .addCase(refreshUserInfo.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload.user;
          state.employee = action.payload.employee;
          state.roles = action.payload.roles;
          state.permissions = action.payload.permissions;
        }
      });
  },
});

export const { clearError, setToken, tokenExpired } = authSlice.actions;

// Selectors
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectToken = (state: { auth: AuthState }) => state.auth.token;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectEmployee = (state: { auth: AuthState }) => state.auth.employee;
export const selectRoles = (state: { auth: AuthState }) => state.auth.roles;
export const selectPermissions = (state: { auth: AuthState }) => state.auth.permissions;
export const selectAuthLoading = (state: { auth: AuthState }) => state.auth.isLoading;
export const selectAuthError = (state: { auth: AuthState }) => state.auth.error;

// Helper selectors
export const selectUserDisplayName = (state: { auth: AuthState }) => {
  const { employee, user } = state.auth;
  if (employee) {
    return `${employee.first_name} ${employee.last_name}`.trim();
  }
  if (user) {
    return `${user.first_name} ${user.last_name}`.trim() || user.username;
  }
  return 'User';
};

export const selectUserInitials = (state: { auth: AuthState }) => {
  const { employee, user } = state.auth;
  if (employee) {
    return `${employee.first_name[0]}${employee.last_name[0]}`.toUpperCase();
  }
  if (user) {
    const first = user.first_name?.[0] || '';
    const last = user.last_name?.[0] || '';
    if (first || last) {
      return `${first}${last}`.toUpperCase();
    }
    return user.username[0].toUpperCase();
  }
  return 'U';
};

export const selectHasPermission = (permissionCode: string) => (state: { auth: AuthState }) => {
  if (state.auth.user?.is_superuser) return true;
  const code = permissionCode?.trim();
  if (!code) return false;
  return state.auth.permissions.includes(code);
};

export const selectHasAnyPermission = (permissionCodes: string[]) => (state: { auth: AuthState }) => {
  return permissionCodes.some(code => state.auth.permissions.includes(code?.trim()));
};

export const selectHasAllPermissions = (permissionCodes: string[]) => (state: { auth: AuthState }) => {
  return permissionCodes.every(code => state.auth.permissions.includes(code?.trim()));
};

export default authSlice.reducer;
