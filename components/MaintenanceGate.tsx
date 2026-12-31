import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAppSelector } from '../store/hooks';
import { selectAuthLoading, selectUser } from '../store/slices/authSlice';
import { checkAuthFromStorage } from '../lib/auth-utils';
import { marketingAPI, type Maintenance } from '../lib/marketing-api';
import { MaintenancePage } from '../pages/MaintenancePage';

const OPEN: Maintenance = { closed: false, back_from: null, back_to: null };
const KEY = 'maintenance';
const remembered = (): Maintenance => {
  try { return { ...OPEN, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return OPEN; }
};

const MaintenanceContext = createContext<{ status: Maintenance; setStatus: (s: Maintenance) => void }>({ status: OPEN, setStatus: () => {} });
export const useMaintenance = () => useContext(MaintenanceContext);

/** While the app is closed, every link shows the closed screen, before login too. Super admins get in through "Admin sign in". */
export const MaintenanceGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, set] = useState<Maintenance>(remembered); // last known, so a closed app doesn't flash open on reload
  const user = useAppSelector(selectUser);
  const isLoading = useAppSelector(selectAuthLoading);
  const { pathname, search } = useLocation();

  const setStatus = useCallback((s: Maintenance) => {
    set(s);
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ }
  }, []);
  const check = useCallback(() => { marketingAPI.getMaintenance().then(setStatus).catch(() => {}); }, [setStatus]);

  // On load, and when the server refuses a request because it was closed meanwhile (lib/api.ts)
  useEffect(() => {
    check();
    window.addEventListener('marketing:closed', check);
    return () => window.removeEventListener('marketing:closed', check);
  }, [check]);
  // While closed: look every 15 seconds, so the app comes back by itself
  useEffect(() => {
    if (!status.closed) return;
    const t = setInterval(check, 15000);
    return () => clearInterval(t);
  }, [status.closed, check]);

  const signingIn = !user && ((pathname === '/login' && search.includes('admin')) || pathname === '/login-redirect');
  const checkingUser = !user && isLoading && checkAuthFromStorage();
  const letIn = !status.closed || !!user?.is_superuser || signingIn || checkingUser;

  return (
    <MaintenanceContext.Provider value={{ status, setStatus }}>
      {letIn ? children : <MaintenancePage status={status} />}
    </MaintenanceContext.Provider>
  );
};

/** Reminds super admins, on every page, that nobody else can get in. */
export const ClosedStrip: React.FC = () => {
  const { status } = useMaintenance();
  if (!status.closed) return null;
  return (
    <div role="status" className="mb-4 flex flex-wrap items-center gap-2 rounded-bf-md border border-amber-300 bg-amber-50 px-4 py-2 text-sm text-amber-900">
      <Lock size={15} aria-hidden="true" />
      <span className="flex-1">The app is closed for everyone except super admins.</span>
      <Link to="/settings?tab=Maintenance" className="font-medium underline underline-offset-2">Open it again</Link>
    </div>
  );
};
