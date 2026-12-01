/** Circular progress with the value in the middle, ported from befui (progress-ring). Set the ring colour with a text colour class. */
import * as React from 'react';
import { cn } from '../../../lib/utils';
import { useChartIn } from '../../../hooks/useChartIn';

export function ProgressRing({ value, size = 96, stroke = 9, className, children, 'aria-label': ariaLabel }: { value: number; size?: number; stroke?: number; className?: string; children?: React.ReactNode; 'aria-label'?: string }) {
  const [ref, on] = useChartIn<HTMLDivElement>();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(100, Math.max(0, value));
  return (
    <div ref={ref} className={cn('relative inline-grid place-items-center text-blue-600', className)} style={{ width: size, height: size }} role="progressbar" aria-label={ariaLabel} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-100" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" stroke="currentColor" strokeDasharray={c}
          strokeDashoffset={c * (1 - (on ? v : 0) / 100)} style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22,1,0.36,1)' }} />
      </svg>
      <span className="absolute text-lg font-semibold tabular-nums text-slate-900">{children ?? `${Math.round(v)}%`}</span>
    </div>
  );
}
