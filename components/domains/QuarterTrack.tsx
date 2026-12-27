import React from 'react';
import { cn } from '../../lib/utils';

export interface Quarter {
  name: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  /** 0–100, how much of this quarter's own target is filled. */
  fill: number;
  gradient: string;
  dotClass: string;
  badgeClass: string;
  active: boolean;
  /** Text under the bar, e.g. "Q1: ₹0 (Missed)". */
  text: string;
}

/** The year as four quarter bars. Each fills in turn; pointing at one makes it wider than the rest. */
export const QuarterTrack: React.FC<{ quarters: Quarter[]; showLabels: boolean }> = ({ quarters, showLabels }) => (
  <div className="flex items-start gap-1.5">
    {quarters.map((q, i) => (
      <div key={q.name} className="group/q flex min-w-0 flex-1 flex-col items-center transition-[flex-grow] duration-300 ease-out hover:grow-[1.5]">
        <div className={cn('relative h-3.5 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner transition-[height,box-shadow] duration-300 group-hover/q:h-5', q.active && 'ring-2 ring-blue-200')}>
          <div
            className={cn('relative h-full origin-left overflow-hidden rounded-full bg-linear-to-r transition-[width] duration-500 motion-safe:animate-grow-x', q.gradient)}
            style={{ width: `${q.fill}%`, animationDelay: `${i * 180}ms` }}
          >
            <span aria-hidden className="absolute inset-y-0 -left-10 w-8 -skew-x-20 bg-white/45 blur-[2px] motion-safe:animate-glint" />
          </div>
          <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-700 opacity-0 transition-opacity duration-300 group-hover/q:opacity-100">
            <span className="rounded-full bg-white/85 px-1.5 leading-4">{q.name} · {Math.round(q.fill)}%</span>
          </span>
        </div>
        {showLabels && (
          <div className="mt-2 flex w-full flex-col items-center gap-1 motion-safe:animate-bf-pop" style={{ animationDelay: `${300 + i * 180}ms`, animationFillMode: 'backwards' }}>
            <span className={cn('h-1.5 w-1.5 rounded-full', q.dotClass)} />
            <span className={cn('max-w-full truncate rounded-md border px-2 py-0.5 text-[10px] transition-transform duration-300 group-hover/q:-translate-y-0.5 group-hover/q:shadow-sm', q.badgeClass)} title={q.text}>
              {q.text}
            </span>
          </div>
        )}
      </div>
    ))}
  </div>
);
