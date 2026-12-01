/** A row of headline numbers in one bordered card, ported from befui (kpi-strip). Two columns on a phone, one row from tablet up. */
import * as React from 'react';
import { cn } from '../../../lib/utils';

export interface Kpi {
  label: string;
  value: string;
  hint?: string;
  /** Text colour class for the value. */
  tone?: string;
}

export function KpiStrip({ items, className }: { items: Kpi[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 overflow-hidden rounded-xl border border-slate-200 bg-white sm:flex sm:divide-x sm:divide-slate-200 [&>div]:border-b [&>div]:border-slate-200 [&>div]:sm:border-b-0 [&>div:nth-last-child(-n+2)]:border-b-0 sm:[&>div]:flex-1', className)}>
      {items.map((k) => (
        <div key={k.label} className="grid min-w-0 gap-1 px-5 py-4">
          <dt className="truncate text-[13px] text-slate-500">{k.label}</dt>
          <dd className={cn('text-2xl font-semibold leading-none tracking-tight tabular-nums', k.tone ?? 'text-slate-900')}>{k.value}</dd>
          {k.hint && <dd className="text-xs text-slate-500">{k.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
