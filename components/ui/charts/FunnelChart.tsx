/** Funnel chart, ported from befui (funnel-chart): one centred bar per stage, narrowing as values drop, with the share of the first stage. */
import * as React from 'react';
import { cn } from '../../../lib/utils';

export function FunnelChart({ stages, className }: { stages: { label: string; value: number }[]; className?: string }) {
  const top = stages[0]?.value || 1;
  return (
    <ol className={cn('grid w-full gap-1.5', className)}>
      {stages.map((s, i) => {
        const w = Math.max(8, (s.value / top) * 100);
        return (
          <li key={s.label} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-3 text-[13px]">
            <span className="truncate text-slate-500">{s.label}</span>
            <div className="flex justify-center">
              <div style={{ width: `${w}%`, opacity: 1 - i * (0.5 / Math.max(1, stages.length - 1)) }}
                className="flex h-9 items-center justify-center rounded-md bg-blue-600 text-xs font-semibold tabular-nums text-white transition-[width] duration-500">{s.value}</div>
            </div>
            <span className="text-right text-xs tabular-nums text-slate-500">{Math.round((s.value / top) * 100)}%</span>
          </li>
        );
      })}
    </ol>
  );
}
