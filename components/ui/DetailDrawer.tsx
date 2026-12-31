import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Edit } from 'lucide-react';
import { Badge } from '../befui/badge';
import { Button } from '../befui/button';

export interface DrawerField {
  label: string;
  value?: React.ReactNode;
  /** Group heading; fields with the same section sit together (order of first appearance) */
  section?: string;
  /** Makes the value a link (mailto:, tel:, https://) */
  href?: string;
  /** Full width without the small label, for a list or other custom content */
  full?: boolean;
}

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  /** Small pill next to the title, e.g. "Active" */
  status?: { label: string; tone: 'green' | 'slate' | 'blue' };
  /** Label/value rows, grouped into sections */
  fields?: DrawerField[];
  /** Custom body instead of (or after) the field rows */
  children?: React.ReactNode;
  /** Max width of the panel (CSS value). Default 32rem */
  width?: string;
  /** Extra controls in the header, left of the close button (e.g. Prev / Next) */
  headerActions?: React.ReactNode;
  /** Shows an Edit button in the footer when given */
  onEdit?: () => void;
  /** Own footer buttons; used instead of the Edit button */
  footer?: React.ReactNode;
}

const TONES = { green: 'success', slate: 'default', blue: 'info' } as const;

const empty = (v: DrawerField['value']) => v === undefined || v === null || v === '';

/** Panel that slides in from the right. Pass `fields` for read-only details, or `children` for custom content. */
export const DetailDrawer: React.FC<DetailDrawerProps> = (props) => {
  const { open, onClose, width = '32rem', headerActions } = props;
  // Keep the last content while the exit animation plays (callers often clear their selection on close)
  const last = useRef(props);
  if (open) last.current = props;
  const { title, subtitle, status, fields = [], children, onEdit, footer } = last.current;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const sections: { name: string; items: DrawerField[] }[] = [];
  fields.forEach((f) => {
    const name = f.section || 'Details';
    let s = sections.find((x) => x.name === name);
    if (!s) sections.push((s = { name, items: [] }));
    s.items.push(f);
  });

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            className="relative w-full h-full bg-popover border-l shadow-xl flex flex-col"
            style={{ maxWidth: width }}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
          >
            <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-200">
<div className="size-12 shrink-0 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-lg font-bold ring-4 ring-blue-50/60">
{(title || '?').trim().charAt(0).toUpperCase()}
</div>
<div className="min-w-0 flex-1">
<h2 className="text-lg font-semibold text-slate-900 truncate">{title || '—'}</h2>
<div className="flex items-center gap-2 mt-0.5">
{subtitle && <p className="text-sm text-slate-500 truncate">{subtitle}</p>}
{status && <Badge variant={TONES[status.tone]} dot className="shrink-0">{status.label}</Badge>}
</div>
</div>
{headerActions}
<Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close">
<X />
</Button>
</div>

<div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {sections.map((s) => (
                <section key={s.name}>
                  <h3 className="mb-3 flex items-center gap-3 text-sm font-semibold text-slate-900 after:h-px after:flex-1 after:bg-slate-200">{s.name}</h3>
<dl className="grid grid-cols-2 gap-x-6 gap-y-4">
{s.items.map((f) => f.full ? (
<div key={f.label} className="col-span-2 min-w-0"><dt className="sr-only">{f.label}</dt><dd>{f.value}</dd></div>
) : (
<div key={f.label} className={`min-w-0 ${typeof f.value === 'string' && f.value.length > 24 ? 'col-span-2' : ''}`}>
<dt className="text-xs text-slate-500">{f.label}</dt>
<dd className="mt-0.5 text-sm font-medium text-slate-900 break-words whitespace-pre-line">
{empty(f.value) ? (
<span className="text-slate-300">—</span>
) : f.href ? (
<a href={f.href} target={f.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="text-blue-600 hover:underline">
{f.value}
</a>
) : (
f.value
)}
</dd>
</div>
))}
</dl>
</section>
              ))}
              {children}
            </div>

            {footer ? (
              <div className="px-6 py-4 border-t border-slate-200 bg-white flex gap-3">{footer}</div>
            ) : onEdit && (
              <div className="px-6 py-4 border-t border-slate-200 bg-white">
                <Button type="button" onClick={onEdit} className="w-full">
<Edit /> Edit
</Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
