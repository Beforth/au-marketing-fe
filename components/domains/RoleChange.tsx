import React from 'react';
import { ArrowRight } from 'lucide-react';

/** "Who, from which role, to which role" for the confirm popup: the name large, the new role loudest. */
export const RoleChange: React.FC<{ name: string; from: string; to: string }> = ({ name, from, to }) => (
  <span className="flex flex-col items-center gap-3">
    <span className="text-lg font-bold text-slate-900">{name}</span>
    <span className="flex items-center gap-2.5">
      <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-semibold text-slate-500">{from}</span>
      <ArrowRight size={18} className="shrink-0 text-blue-600" aria-label="to" />
      <span className="rounded-full bg-blue-600 px-4 py-1.5 text-base font-bold text-white shadow-md motion-safe:animate-bf-pop">{to}</span>
    </span>
  </span>
);
