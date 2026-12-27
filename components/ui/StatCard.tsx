import React from 'react';

const TONES = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-rose-50 text-rose-600',
};

/** A row of headline numbers in one card, split by thin lines. */
export const StatStrip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="mb-4 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
);

/** One cell of a StatStrip: coloured icon beside the label, value and an optional note. */
export const StatCard: React.FC<{ label: React.ReactNode; icon?: React.ReactNode; tone?: keyof typeof TONES; loading?: boolean; children: React.ReactNode }> = ({ label, icon, tone, loading, children }) => (
  <div className="flex items-center gap-3 bg-white px-4 py-3">
    {icon && <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TONES[tone ?? 'blue']}`}>{icon}</span>}
    <div className="min-w-0 flex-1">
      <p className="text-xs font-semibold text-slate-500">{label}</p>
      {loading ? <div className="mt-1 h-6 w-24 rounded-sm shimmer-block" /> : children}
    </div>
  </div>
);
