/**
 * Bullet chart, ported from befui (bullet-chart): a value against its target in one thin row. Shaded bands give context,
 * the bar is the value, the tick is the target. For costs, `overIsBad` turns the bar red once it passes the target.
 */
import * as React from 'react';
import { cn } from '../../../lib/utils';
import { useChartIn } from '../../../hooks/useChartIn';

export interface BulletRow {
  label: string;
  value: number;
  target: number;
}

export function BulletChart({ rows, overIsBad = false, format = (n) => n.toLocaleString('en-IN'), className }: { rows: BulletRow[]; overIsBad?: boolean; format?: (n: number) => string; className?: string }) {
  const [ref, on] = useChartIn<HTMLDivElement>();
  return (
    <div ref={ref} className={cn('grid gap-5', className)}>
      {rows.map((r, i) => {
        const max = Math.max(r.value, r.target) * 1.05 || 1;
        const pct = (v: number) => `${(v / max) * 100}%`;
        const bad = overIsBad ? r.value > r.target : r.value < r.target;
        return (
          <div key={r.label} className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-[13px]">
              <span className="font-medium text-slate-800">{r.label}</span>
              <span className="tabular-nums text-slate-500">
                <span className={cn('font-medium', bad ? 'text-rose-600' : 'text-slate-900')}>{format(r.value)}</span> of {format(r.target)}
              </span>
            </div>
            <div className="relative h-6 overflow-hidden rounded-md bg-slate-100" role="img" aria-label={`${r.label}: ${format(r.value)} against budget ${format(r.target)}`}>
              <span className="absolute inset-y-0 left-0 bg-slate-900/[0.06]" style={{ width: pct(r.target) }} />
              <span className={cn('absolute inset-y-[8px] left-0 rounded-full', bad ? 'bg-rose-500' : 'bg-blue-600')}
                style={{ width: on ? pct(r.value) : 0, transition: `width 1000ms cubic-bezier(0.22,1,0.36,1) ${i * 120}ms` }} />
              <span className="absolute inset-y-[3px] w-[3px] -translate-x-1/2 rounded-full bg-slate-900"
                style={{ left: pct(r.target), opacity: on ? 1 : 0, transition: `opacity 400ms ease-out ${i * 120 + 700}ms` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
