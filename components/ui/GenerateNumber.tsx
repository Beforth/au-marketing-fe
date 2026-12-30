import React, { useEffect, useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { Button } from './Button';
import { cn } from '../../lib/utils';

/** "Generate quote number": light sweeps over it on hover, and it turns into a green "Generated" once there is a number (a second click would only give the same one). */
export const GenerateNumberButton: React.FC<{ busy: boolean; done: boolean; disabled: boolean; onClick: () => void; className?: string }> = ({ busy, done, disabled, onClick, className }) => (
  <Button
    type="button"
    disabled={busy || done || disabled}
    onClick={onClick}
    className={cn(
      'group relative min-w-[196px] overflow-hidden font-semibold',
      done && 'bg-emerald-600 disabled:opacity-100 motion-safe:animate-bf-pop',
      busy && 'disabled:opacity-100',
      className
    )}
  >
    {!done && (
      <span aria-hidden className={cn(
        'pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 blur-xs transition-[left] duration-700 ease-out group-hover:left-[130%] motion-reduce:hidden',
        disabled && 'hidden'
      )} />
    )}
    <span aria-hidden className="relative">
      {done ? <Check size={16} /> : <Sparkles size={16} className={cn('transition-transform duration-300', busy ? 'motion-safe:animate-spin' : 'motion-safe:group-hover:rotate-12 motion-safe:group-hover:scale-125')} />}
      {!done && !disabled && !busy && <span className="absolute -right-1 -top-1 size-1.5 rounded-full bg-amber-300 motion-safe:animate-twinkle motion-reduce:hidden" />}
    </span>
    {done ? 'Generated' : busy ? 'Generating…' : 'Generate quote number'}
  </Button>
);

const ROLL_MS = 800;
const roll = (value: string, progress: number) =>
  [...value].map((c, i) => (i < value.length * progress || !/[A-Za-z0-9]/.test(c) ? c : String(Math.floor(Math.random() * 10)))).join('');

/** A number that rolls like a counter and settles from left to right when it first appears. */
export const RollingNumber: React.FC<{ value: string; className?: string }> = ({ value, className }) => {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) { setShown(value); return; }
    const start = Date.now();
    const tick = () => {
      const progress = (Date.now() - start) / ROLL_MS;
      setShown(progress >= 1 ? value : roll(value, progress));
      if (progress >= 1) clearInterval(timer);
    };
    const timer = setInterval(tick, 45);
    tick();
    return () => clearInterval(timer);
  }, [value]);
  return <span className={className}><span className="sr-only">{value}</span><span aria-hidden>{shown}</span></span>;
};
