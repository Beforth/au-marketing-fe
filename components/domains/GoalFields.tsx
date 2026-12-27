import React from 'react';
import { CurrencyInput } from '../befui/currency-input';

/** A yearly-goal amount with its size in words-people-use, the split per quarter and month, and quick fills. */
export const GoalFields: React.FC<{
  value: string;
  onChange: (value: string) => void;
  onEnter: () => void;
  format: (amount: number) => string;
  /** Yearly total of the team under a region or domain; leave out for one person. */
  teamSum?: number;
}> = ({ value, onChange, onEnter, format, teamSum }) => {
  const amount = Number(value) || 0;
  const share = teamSum ? Math.round((amount / teamSum) * 100) : null;
  const chip = 'rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700';
  return (
    <div className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="yearly-goal" className="text-sm font-semibold text-slate-700">Yearly target amount (₹)</label>
        <span key={format(amount)} aria-live="polite" className="text-lg font-bold tabular-nums text-blue-700 motion-safe:animate-bf-pop">{format(amount)}</span>
      </div>
      <CurrencyInput
        id="yearly-goal"
        autoFocus
        value={value === '' ? null : Number(value)}
        onValueChange={(v) => onChange(v == null ? '' : String(v))}
        onKeyDown={(e) => { if (e.key === 'Enter') onEnter(); }}
        placeholder="e.g. 12,00,000"
      />
      <div className="grid grid-cols-2 gap-2">
        {[['Per quarter', amount / 4], ['Per month', amount / 12]].map(([name, part]) => (
          <div key={name} className="rounded-lg bg-secondary px-3 py-2">
            <p className="text-[11px] text-muted-foreground">{name}</p>
            <p className="text-sm font-bold tabular-nums text-slate-800">{format(part as number)}</p>
          </div>
        ))}
      </div>
      {!!teamSum && (
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={chip} onClick={() => onChange(String(Math.round(teamSum)))}>Use team sum</button>
          <button type="button" className={chip} onClick={() => onChange('0')}>Clear goal</button>
          {share != null && amount > 0 && <span className="ml-auto text-xs tabular-nums text-muted-foreground">{share}% of team sum</span>}
        </div>
      )}
    </div>
  );
};
