import React from 'react';

/** One titled card of a domain/region form; cards rise in one after another. */
export const FormSection: React.FC<{ title: string; hint?: string; step?: number; children: React.ReactNode }> = ({ title, hint, step = 0, children }) => (
  <section className="rounded-xl border border-slate-200 bg-white shadow-xs transition-shadow duration-300 focus-within:shadow-md motion-safe:animate-bf-pop" style={{ animationDelay: `${step * 70}ms`, animationFillMode: 'backwards' }}>
    <header className="border-b border-slate-100 px-5 py-3">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
    </header>
    <div className="space-y-4 p-5">{children}</div>
  </section>
);

/** A checkbox drawn as a switch, with the whole row clickable. */
export const SwitchRow: React.FC<{ id: string; label: string; checked: boolean; onChange: (checked: boolean) => void }> = ({ id, label, checked, onChange }) => (
  <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 transition-colors hover:bg-secondary has-checked:border-blue-200 has-checked:bg-blue-50/50">
    <span className="text-sm font-medium text-slate-700">{label}</span>
    <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
    <span aria-hidden className="relative h-5 w-9 shrink-0 rounded-full bg-slate-300 transition-colors after:absolute after:start-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-300 peer-checked:bg-blue-600 peer-checked:after:translate-x-4 peer-focus-visible:ring-3 peer-focus-visible:ring-blue-600/25" />
  </label>
);

/** Cancel / save, stuck to the bottom of the screen on long forms. */
export const FormFooter: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="sticky bottom-2 z-10 flex justify-end gap-3 rounded-xl border border-slate-200 bg-white/90 px-4 py-3 shadow-md backdrop-blur">{children}</div>
);

export const textareaClass = 'w-full rounded-bf-md border border-bf-input bg-bf-background px-3 py-2 text-sm outline-none transition-[border,box-shadow] focus-visible:border-bf-ring focus-visible:ring-3 focus-visible:ring-bf-ring/15';
