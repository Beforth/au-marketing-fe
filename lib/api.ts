import { announceSave } from './activity';

/**
 * Error thrown by API client when response is not ok. Callers can check status (e.g. 403) to avoid retries.
 */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

/**
 * Format API error body (e.g. FastAPI validation { detail: [...] }) into a single message for toast.
 */
function formatApiError(body: any, status: number): string {
  if (!body || typeof body !== 'object') {
    return `Request failed (${status})`;
  }
  const detail = body.detail;
  if (detail == null) {
    return (body.error || body.message || `Request failed (${status})`) as string;
  }
  if (typeof detail === 'string') {
    return detail;
  }
  if (Array.isArray(detail)) {
    const parts = detail.map((d: { msg?: string; loc?: (string | number)[] }) => {
      const loc = d.loc && d.loc.length ? d.loc.join('.') : '';
      const msg = d.msg || 'Invalid value';
      return loc ? `${loc}: ${msg}` : msg;
    });
    return parts.join('. ');
  }
  return `Request failed (${status})`;
}

/**
 * API Configuration and Base Client
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8003';
const HRMS_RBAC_API_URL = import.meta.env.VITE_HRMS_RBAC_API_URL || 'http://localhost:8000/api/rbac';

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  HRMS_RBAC_URL: HRMS_RBAC_API_URL,
  TIMEOUT: 10000,
};

let currentSettingsVersion: string | null = null;

/**
 * API Client with authentication
 */
class APIClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    // Load token from localStorage
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const isFormData = options.body instanceof FormData;
    const headers: HeadersInit = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      'Accept': 'application/json',
      ...options.headers,
    };

    // Always get the latest token from localStorage in case it was updated
    const currentToken = this.token || localStorage.getItem('auth_token');
    if (currentToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${currentToken}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // Capture settings version from headers and dispatch change event only if it actually changes
      const settingsVersion = response.headers.get('X-Marketing-Settings-Version');
      if (settingsVersion) {
        if (currentSettingsVersion !== null && currentSettingsVersion !== settingsVersion) {
          currentSettingsVersion = settingsVersion;
          window.dispatchEvent(
            new CustomEvent('marketing:settings-version-changed', {
              detail: { version: settingsVersion },
            })
          );
        } else if (currentSettingsVersion === null) {
          currentSettingsVersion = settingsVersion;
        }
      }

      // Handle 401 Unauthorized - token expired or invalid
      if (response.status === 401) {
        // Clear token
        this.setToken(null);
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user_data');
        localStorage.removeItem('auth_login_time');
        
        // Dispatch custom event for Redux to handle
        window.dispatchEvent(new CustomEvent('auth:token-expired'));
        
        throw new Error('Session expired. Please login again.');
      }

      // The app may have been closed for cleaning (components/MaintenanceGate.tsx checks)
      if (response.status === 423) window.dispatchEvent(new CustomEvent('marketing:closed'));

      if (!response.ok) {
        const body = await response.json().catch(() => ({ detail: response.statusText }));
        const message = formatApiError(body, response.status);
        throw new ApiError(response.status, message, body);
      }

      // 204 No Content has no body — do not parse as JSON
      const text = response.status === 204 ? '' : await response.text();
      const result = (text.trim() ? JSON.parse(text) : undefined) as T;
      // Tell Who's Online what was saved ("Created lead Acme Corp")
      if (options.method && options.method !== 'GET') announceSave(options.method, endpoint, result);
      return result;
    } catch (error) {
      if (error instanceof Error) {
        const msg = error.message || '';
        if (
          msg.includes('fetch') || 
          msg.includes('NetworkError') || 
          error.name === 'TypeError'
        ) {
          throw new Error(
            `API connection failed (CORS block or server offline). The request to ${url} failed.`
          );
        }
        throw error;
      }
      throw new Error('Network error');
    }
  }

  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  /** GET and return response as Blob (e.g. for file download). */
  async getBlob(endpoint: string): Promise<Blob> {
    const url = `${this.baseURL}${endpoint}`;
    const currentToken = this.token || localStorage.getItem('auth_token');
    const headers: HeadersInit = { ...(currentToken ? { Authorization: `Bearer ${currentToken}` } : {}) };
    const response = await fetch(url, { method: 'GET', headers });
    if (!response.ok) throw new Error(response.statusText || 'Download failed');
    return response.blob();
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async postFormData<T>(endpoint: string, formData: FormData): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: formData,
    });
  }

  async postFormDataWithProgress<T>(
    endpoint: string,
    formData: FormData,
    onProgress?: (progress: number) => void
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const url = `${this.baseURL}${endpoint}`;

      xhr.open('POST', url);

      const currentToken = this.token || localStorage.getItem('auth_token');
      if (currentToken) {
        xhr.setRequestHeader('Authorization', `Bearer ${currentToken}`);
      }
      xhr.setRequestHeader('Accept', 'application/json');

      if (onProgress && xhr.upload) {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable) {
            const percentComplete = Math.round((event.loaded / event.total) * 100);
            onProgress(percentComplete);
          }
        });
      }

      xhr.onload = () => {
        if (xhr.status === 401) {
          this.setToken(null);
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user_data');
          localStorage.removeItem('auth_login_time');
          window.dispatchEvent(new CustomEvent('auth:token-expired'));
          reject(new Error('Session expired. Please login again.'));
          return;
        }

        if (xhr.status >= 200 && xhr.status < 300) {
          if (xhr.status === 204) {
            resolve(undefined as T);
            return;
          }
          try {
            const responseText = xhr.responseText;
            if (!responseText || responseText.trim() === '') {
              resolve(undefined as T);
            } else {
              resolve(JSON.parse(responseText) as T);
            }
          } catch (e) {
            reject(new Error('Failed to parse response'));
          }
        } else {
          let body;
          try {
            body = JSON.parse(xhr.responseText);
          } catch (e) {
            body = { detail: xhr.statusText };
          }
          const message = formatApiError(body, xhr.status);
          reject(new ApiError(xhr.status, message, body));
        }
      };

      xhr.onerror = () => {
        reject(
          new Error(
            `API connection failed (CORS block or server offline). The request to ${url} failed.`
          )
        );
      };

      xhr.send(formData);
    });
  }

  async put<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new APIClient(API_CONFIG.BASE_URL);
