import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, selectUser } from '../store/slices/authSlice';
import { CleaningScene } from '../components/CleaningScene';
import { Button } from '../components/ui/Button';
import type { Maintenance } from '../lib/marketing-api';
import { backWhen, timeLeft } from '../lib/maintenance';

/** One digit; the old one rolls up and out when it changes */
const Digit: React.FC<{ value: string }> = ({ value }) => {
  const still = useReducedMotion();
  return (
    <span className="relative inline-block h-12 w-[1.6rem] overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.span key={value} className="absolute inset-0 grid place-items-center" initial={still ? false : { y: '100%' }} animate={{ y: 0 }} exit={still ? { opacity: 0, transition: { duration: 0 } } : { y: '-100%' }} transition={{ duration: 0.35, ease: 'easeInOut' }}>
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

/** Counts down to the latest expected time */
const Countdown: React.FC<{ from: string; to: string }> = ({ from, to }) => {
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const left = timeLeft(to);
  if (!left) return <p className="mt-5 text-lg font-semibold">Taking a little longer than planned</p>;
  return (
    <>
      <p className="mt-5 text-lg text-gray-600">Expected back <span className="font-semibold text-blue-950">{backWhen(from, to)}</span></p>
      <div role="timer" className="mt-3 flex justify-center gap-5 sm:gap-8">
        {(Object.entries(left) as [string, number][]).map(([unit, n]) => (
          <div key={unit}>
            <div className="flex justify-center text-[2.75rem] font-semibold leading-none tabular-nums text-blue-600">
              {String(n).padStart(2, '0').split('').map((d, i) => <Digit key={i} value={d} />)}
            </div>
            <p className="text-sm text-gray-600">{unit}</p>
          </div>
        ))}
      </div>
    </>
  );
};

/** What everyone except super admins sees on every link while the app is closed (Settings > Maintenance). */
export const MaintenancePage: React.FC<{ status: Maintenance }> = ({ status }) => {
  const user = useAppSelector(selectUser);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const adminSignIn = async () => {
    if (user) await dispatch(logout());
    navigate('/login?admin');
  };

  return (
    <div className="flex min-h-dvh flex-col items-center overflow-hidden bg-[#f7f8fb] px-5 py-6 text-center font-sans text-blue-950">
      <img src="/aureole-logo.png" alt="Aureole" className="h-11 w-auto" />
      <main className="flex w-full flex-1 flex-col items-center justify-center py-6">
        <h1 className="text-balance text-[clamp(2.125rem,5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">We're cleaning up our data</h1>
        <p className="mt-3 max-w-xl text-balance text-[1.0625rem] leading-relaxed text-gray-600">
          Some companies and contacts were saved twice. We're making them one, so S&amp;M Hub is closed for now. Your leads and orders are safe.
        </p>
        {status.back_from && status.back_to && <Countdown from={status.back_from} to={status.back_to} />}
        <div className="mt-2 w-full max-w-[min(80rem,148vh)]"><CleaningScene /></div>
      </main>
      <p className="max-w-56 text-sm text-gray-600 sm:max-w-none">This page opens the app by itself when we're done.</p>
      <Button variant="link" size="sm" onClick={adminSignIn}>Admin sign in</Button>
    </div>
  );
};
