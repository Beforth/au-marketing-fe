/** Ranked list with a bar behind each label, ported from befui (bar-list). Bars scale to the largest value. */
import * as React from 'react';
import { cn } from '../../../lib/utils';
import { useChartIn } from '../../../hooks/useChartIn';

export interface BarListItem {
  label: string;
  value: number;
  /** Background bar colour class, e.g. 'bg-emerald-500/20'. */
  bar?: string;
}

export function BarList({ items, format = (n) => n.toLocaleString('en-IN'), className }: { items: BarListItem[]; format?: (n: number) => string; className?: string }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const [ref, on] = useChartIn<HTMLUListElement>();
  return (
    <ul ref={ref} className={cn('relative grid gap-1.5', className)}>
      {items.map((it, i) => (
        <li key={it.label}>
          <div className="relative flex items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-[13px]">
            <span aria-hidden className={cn('absolute inset-y-0 left-0 rounded-md', it.bar ?? 'bg-blue-600/15')}
              style={{ width: on ? `${(it.value / max) * 100}%` : 0, transition: `width 700ms cubic-bezier(0.22,1,0.36,1) ${i * 60}ms` }} />
            <span className="relative truncate font-medium text-slate-800">{it.label}</span>
            <span className="relative tabular-nums text-slate-600">{format(it.value)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
