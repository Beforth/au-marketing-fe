/**
 * Login Page with HRMS RBAC Integration
 * Split-screen design: Lottie animation on left (60%), form on right (40%)
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { login, selectIsAuthenticated, selectAuthLoading, selectAuthError } from '../store/slices/authSlice';
import { Button } from '../components/befui/button';
import { Input } from '../components/befui/input';
import { Field } from '../components/befui/label';
import { Alert } from '../components/befui/alert';
import { User, Lock, Eye, EyeOff, ArrowRight, Sunrise, Sun, Moon, TriangleAlert } from 'lucide-react';
import { cn } from '../lib/utils';
import './login.css';
import Lottie from 'lottie-react';
import { checkAuthFromStorage } from '../lib/auth-utils';

/** One line at a time under the headline, changing every few seconds. */
const MESSAGES = [
  'Leads, quotations and orders, from first enquiry to delivery.',
  'Daily reports, follow-ups and targets, all in one place.',
  'Every person sees only what their role allows.',
];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? { text: 'Good morning', Icon: Sunrise } : h < 17 ? { text: 'Good afternoon', Icon: Sun } : { text: 'Good evening', Icon: Moon };
}

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [animationData, setAnimationData] = useState<any>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isLoading = useAppSelector(selectAuthLoading);
  const error = useAppSelector(selectAuthError);
  const navigate = useNavigate();

  const [caps, setCaps] = useState(false);
const [msg, setMsg] = useState(0);
const hi = greeting();
const watchCaps = (e: React.KeyboardEvent) => setCaps(e.getModifierState('CapsLock'));

useEffect(() => {
const t = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 4500);
return () => clearInterval(t);
}, []);

// Load Lottie animation
  useEffect(() => {
    fetch('/animated/login screen.lottie/animations/12345.json')
      .then(response => response.json())
      .then(data => setAnimationData(data))
      .catch(error => console.error('Error loading Lottie animation:', error));
  }, []);

  // Check if user is already authenticated
  useEffect(() => {
    const checkAuth = () => {
      // Check localStorage directly first
      const hasStoredAuth = checkAuthFromStorage();
      
      // If we have stored auth or Redux says we're authenticated, redirect
      if (hasStoredAuth || isAuthenticated) {
        navigate('/', { replace: true });
      } else {
        setIsCheckingAuth(false);
      }
    };

    // Wait for Redux to finish loading
    if (!isLoading) {
      checkAuth();
    } else {
      // If Redux is still loading, check localStorage directly
      const hasStoredAuth = checkAuthFromStorage();
      if (hasStoredAuth) {
        navigate('/', { replace: true });
      } else {
        setIsCheckingAuth(false);
      }
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const result = await dispatch(login({ username, password })).unwrap();
      if (result) {
        navigate('/');
      }
    } catch (err: any) {
      // Error is handled by Redux state
      console.error('Login error:', err);
    }
  };

  // Show loading while checking authentication
  if (isCheckingAuth || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-sm text-slate-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="login-bg relative grid min-h-dvh place-items-center overflow-hidden p-4 sm:p-8">
      <div className="login-orb pointer-events-none absolute -left-24 top-10 size-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="login-orb login-orb-b pointer-events-none absolute -right-20 bottom-0 size-96 rounded-full bg-info/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-6xl justify-items-center gap-6">
        <header className="flex items-center gap-4">
          <img src="/aureole-logo.png" alt="Aureole" className="h-12 w-auto" />
          <span aria-hidden className="h-8 w-px bg-border" />
          <span className="text-2xl font-bold tracking-tight">S&amp;M Hub</span>
        </header>

        <main className="login-rise grid w-full overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-primary/10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <aside className="relative hidden flex-col items-center justify-center gap-6 overflow-hidden border-r border-border bg-linear-to-br from-primary/10 via-muted to-info/10 p-10 lg:flex">
            <div className="login-bob relative h-[360px] w-full max-w-md">
              {animationData && <Lottie animationData={animationData} loop autoplay style={{ width: '100%', height: '100%' }} />}
            </div>
            <div className="relative max-w-md text-center">
              <h2 className="text-2xl font-bold leading-tight tracking-tight">Everything about your sales, in one place.</h2>
              <p key={msg} className="login-fade mt-2 min-h-12 text-[15px] text-muted-foreground">{MESSAGES[msg]}</p>
              <div className="mt-2 flex justify-center gap-2">
                {MESSAGES.map((m, i) => (
                  <button key={m} type="button" aria-label={`Show message ${i + 1}`} onClick={() => setMsg(i)} className={cn('h-1.5 rounded-full transition-all', i === msg ? 'w-8 bg-primary' : 'w-3 bg-primary/25 hover:bg-primary/45')} />
                ))}
              </div>
            </div>
          </aside>

          <section className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
            <div className="mx-auto w-full max-w-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"><hi.Icon className="size-3.5" />{hi.text}</span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight">Welcome back</h1>
              <p className="mb-7 mt-1.5 text-[15px] text-muted-foreground">Sign in with your username or employee ID.</p>

              <form onSubmit={handleSubmit} className="grid gap-5">
                {error && <div key={error} className="login-shake"><Alert variant="danger" title={error} /></div>}
                <Field label="Username / Employee ID" htmlFor="username">
                  <Input id="username" name="username" autoComplete="username" autoFocus required disabled={isLoading} placeholder="Enter your username" value={username} onChange={(e) => setUsername(e.target.value)} leftIcon={<User />} className="h-11" />
                </Field>
                <Field label="Password" htmlFor="password">
                  <Input
                    id="password" name="password" autoComplete="current-password" required disabled={isLoading} placeholder="Enter your password"
                    type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={watchCaps} onKeyUp={watchCaps} onBlur={() => setCaps(false)} leftIcon={<Lock />} className="h-11"
                    rightSlot={
                      <button type="button" tabIndex={-1} aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)} className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground">
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    }
                  />
                  {caps && <p role="status" className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-warning"><TriangleAlert className="size-3.5" />Caps Lock is on</p>}
                </Field>
                <Button type="submit" size="lg" loading={isLoading} disabled={!username || !password} className="h-11 w-full text-[15px]">
                  {isLoading ? 'Signing in...' : <>Sign in <ArrowRight size={16} /></>}
                </Button>
                <p className="text-center text-[13px] text-muted-foreground">Forgot your password? Ask your administrator to reset it.</p>
              </form>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
