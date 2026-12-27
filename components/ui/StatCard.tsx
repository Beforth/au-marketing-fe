import React from 'react';
import { Card } from './Card';

const TONES = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-rose-50 text-rose-600',
};

/** One headline number, compact: coloured icon beside the label, value and an optional note. */
export const StatCard: React.FC<{ label: React.ReactNode; icon: React.ReactNode; tone: keyof typeof TONES; loading?: boolean; children: React.ReactNode }> = ({ label, icon, tone, loading, children }) => (
  <Card noPadding className="!min-h-0 motion-safe:animate-bf-pop">
    <div className="flex items-start gap-3 p-4">
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${TONES[tone]}`}>{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        {loading ? <div className="mt-1 h-6 w-24 rounded-sm shimmer-block" /> : children}
      </div>
    </div>
  </Card>
);
