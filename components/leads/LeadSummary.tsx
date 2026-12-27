import React from 'react';

/** Top of the lead page: who it is, what stage, what it is worth. */
export const LeadHeader: React.FC<{
  name: string;
  company: string;
  status: string;
  statusColor?: string | null;
  children?: React.ReactNode;
}> = ({ name, company, status, statusColor, children }) => (
  <div className="flex flex-wrap items-center gap-4 border-b border-slate-100 bg-linear-to-r from-blue-50/70 to-transparent px-5 py-4">
    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-600 text-base font-bold text-white shadow-sm motion-safe:animate-bf-pop">
      {name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
    </span>
    <div className="min-w-0 flex-1">
      <div><span className="sr-only">Name</span><p className="truncate text-lg font-bold text-slate-900">{name}</p></div>
      <div><span className="sr-only">Company</span><p className="truncate text-sm text-slate-500">{company}</p></div>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500">Status</span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-semibold text-slate-800 shadow-xs">
        <span className="size-2 rounded-full" style={{ background: statusColor || '#2563eb' }} />
        {status}
      </span>
    </div>
    {children}
  </div>
);

/** One labelled value in the details grid. */
export const Fact: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="min-w-0 rounded-lg border border-transparent px-3 py-2 transition-colors hover:border-slate-200 hover:bg-slate-50">
    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
    <div className="mt-0.5 break-words text-sm font-medium text-slate-900">{children}</div>
  </div>
);
