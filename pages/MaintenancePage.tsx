import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, selectUser } from '../store/slices/authSlice';
import { CleaningScene } from '../components/CleaningScene';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import type { Maintenance } from '../lib/marketing-api';
import { backWhen, timeLeft } from '../lib/maintenance';

/** One digit; the old one rolls up and out when it changes */
const Digit: React.FC<{ value: string }> = ({ value }) => {
  const still = useReducedMotion();
  return (
    <span className="relative inline-block h-9 w-[1.15rem] overflow-hidden">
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
  if (!left) return <p className="text-lg font-semibold">Taking a little longer than planned</p>;
  return (
    <>
      <p className="text-sm text-gray-500">Expected back</p>
      <p className="text-xl font-semibold">{backWhen(from, to)}</p>
      <div role="timer" className="mt-3 flex justify-center gap-6">
        {(Object.entries(left) as [string, number][]).map(([unit, n]) => (
          <div key={unit}>
            <div className="flex justify-center text-3xl font-semibold leading-none tabular-nums text-blue-600">
              {String(n).padStart(2, '0').split('').map((d, i) => <Digit key={i} value={d} />)}
            </div>
            <p className="text-xs text-gray-500">{unit}</p>
          </div>
        ))}
      </div>
    </>
  );
};

/** Gentle reminders, one at a time */
const TIPS = [
  'A quick search before adding a new company helps everyone.',
  'Already see the name? You can happily use that one.',
  'One company, one record keeps work easy for the whole team.',
  'Not sure if it is the same one? A teammate may know.',
  'A small check today saves a big clean-up later.',
];
const Tips: React.FC = () => {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setAt((n) => (n + 1) % TIPS.length), 6000);
    return () => clearInterval(t);
  }, []);
  return (
    <p className="mt-4 min-h-12 text-base text-gray-700">
      <Badge className="mr-2">Tip</Badge>
      <motion.span key={at} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>{TIPS[at]}</motion.span>
    </p>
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
        <div className="w-full max-w-[min(76rem,150vh)]">
          <div className="grid items-center gap-6 text-left lg:grid-cols-[1fr_22rem] lg:gap-12">
            <div>
              <h1 className="text-balance text-[clamp(2.125rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">We are fixing our records</h1>
              <p className="mt-4 max-w-2xl text-xl font-semibold leading-relaxed">
                Some companies and contacts were saved more than one time. We are setting this right, so S&amp;M Hub is closed for some time.
              </p>
              <p className="mt-2 text-lg font-semibold">Your leads and orders are safe.</p>
              <Tips />
            </div>
            <Card className="h-auto min-h-0 w-full text-center">
              {status.back_from && status.back_to && <Countdown from={status.back_from} to={status.back_to} />}
              <p className="mt-3 text-sm text-gray-700">This page opens the app by itself when we're done.</p>
            </Card>
          </div>
          <div className="mt-4"><CleaningScene /></div>
        </div>
      </main>
      <Button variant="link" size="sm" onClick={adminSignIn}>Admin sign in</Button>
    </div>
  );
};
