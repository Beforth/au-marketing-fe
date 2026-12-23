/**
 * Order terms: discount, delivery, transport, payment, note — sent for approval through the HRMS template "order_terms".
 * Editable until sent; locked while pending/approved; the creator can edit and resend after a send-back.
 */
import React, { useEffect, useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, ClipboardCheck, Pencil, Save, Send, Truck, Undo2, UserRound } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Card } from '../ui/Card';
import { Input } from '../befui/adapters';
import { Field } from '../befui/label';
import { Textarea } from '../befui/input';
import { Button as BefButton } from '../befui/button';
import { Badge as BefBadge } from '../befui/badge';
import { useAppSelector } from '../../store/hooks';
import { selectHasPermission, selectUser } from '../../store/slices/authSlice';
import { marketingAPI, type Order } from '../../lib/marketing-api';

const PAYMENT_OPTIONS = [
  { value: 'advance', label: 'Advance' },
  { value: 'before_dispatch', label: 'Before dispatch' },
  { value: 'after_dispatch', label: 'After dispatch' },
  { value: 'after_installation', label: 'After installation' },
];
const money = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const STATUS_BADGE = {
  pending: { variant: 'warning', label: 'Waiting for approval' },
  approved: { variant: 'success', label: 'Approved' },
  sent_back: { variant: 'danger', label: 'Sent back' },
} as const;

export const OrderTermsCard: React.FC<{ order: Order; onChange: (o: Order) => void; showToast: (m: string, t?: 'success' | 'error') => void }> = ({ order, onChange, showToast }) => {
  const user = useAppSelector(selectUser);
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const status = order.terms_status ?? null;
  const locked = status === 'pending' || status === 'approved';

  const [discount, setDiscount] = useState('');
  const [deliveryValue, setDeliveryValue] = useState('');
  const [transport, setTransport] = useState<'aureole' | 'client' | ''>('');
  const [split, setSplit] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  // Saved terms show as a read-only summary; Edit opens the form, Save writes it back and returns to the summary.
  const saved = order.terms_discount_percent != null && order.terms_delivery_value != null && !!order.terms_transport && !!order.terms_payment_split;
  const [editing, setEditing] = useState(false);
  // Once approved, the card folds to one line (this step is done); Show details unfolds it.
  const [open, setOpen] = useState(status !== 'approved');
  useEffect(() => { setOpen(status !== 'approved'); }, [status]);
  const showSummary = locked || (saved && !editing);

  const fill = () => {
    setDiscount(order.terms_discount_percent != null ? String(order.terms_discount_percent) : '');
    setDeliveryValue(order.terms_delivery_value != null ? String(order.terms_delivery_value) : '');
    setTransport((order.terms_transport as 'aureole' | 'client') || '');
    setSplit(Object.fromEntries(PAYMENT_OPTIONS.map((o) => [o.value, order.terms_payment_split?.[o.value] != null ? String(order.terms_payment_split[o.value]) : ''])));
    setNote(order.terms_note || '');
    setComment('');
  };
  // Fill the form from the saved terms whenever the order reloads.
  useEffect(() => { fill(); setEditing(false); }, [order]); // eslint-disable-line react-hooks/exhaustive-deps

  const chain = order.terms_approval_chain ?? [];
  const step = status === 'pending' ? chain[order.terms_current_level ?? 0] : undefined;
  const isApprover = !!step && (!!user?.is_superuser || (step.approver_username ?? '').toLowerCase() === (user?.username ?? '').toLowerCase());

  const splitTotal = PAYMENT_OPTIONS.reduce((t, o) => t + (Number(split[o.value]) || 0), 0);
  const orderValue = Number(order.order_value ?? 0);
  const discountNum = Number(discount);
  const missing = [
    discount.trim() === '' || Number.isNaN(discountNum) || discountNum < 0 || discountNum > 100 ? 'discount (0–100%)' : '',
    !(Number(deliveryValue) >= 1) ? 'delivery time' : '',
    !transport ? 'transportation' : '',
    Math.abs(splitTotal - 100) > 0.01 ? 'payment terms must total 100%' : '',
  ].filter(Boolean);

  const run = async (fn: () => Promise<Order>, ok: string | ((o: Order) => string)) => {
    setBusy(true);
    try {
      const saved = await fn();
      onChange(saved);
      showToast(typeof ok === 'string' ? ok : ok(saved), 'success');
    } catch (e: any) {
      showToast(e?.message || 'Something went wrong', 'error');
    } finally {
      setBusy(false);
    }
  };

  const payload = () => ({
    terms_discount_percent: discountNum,
    terms_delivery_value: Number(deliveryValue),
    terms_delivery_unit: 'weeks' as const,
    terms_transport: transport as 'aureole' | 'client',
    terms_payment_split: Object.fromEntries(PAYMENT_OPTIONS.map((o) => [o.value, Number(split[o.value]) || 0])),
    terms_note: note.trim() || undefined,
  });
  const saveDraft = () => run(() => marketingAPI.saveOrderTerms(order.id, payload()), 'Order terms saved');
  const send = () => run(() => marketingAPI.submitOrderTerms(order.id, payload()), (o) => (o.terms_status === 'approved' ? 'Approved automatically' : 'Sent for approval')); // approved at once when Settings skips the approval

  const badge = status ? STATUS_BADGE[status] : null;

  return (
    <Card className="mb-6">
      <div className={cn('flex flex-wrap items-center gap-3', open && 'mb-5')}>
        <span className="grid size-10 place-items-center rounded-full bg-bf-primary-soft text-bf-primary"><ClipboardCheck size={20} /></span>
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-bold text-slate-800">Order terms</h3>
          <p className="text-[15px] leading-6 text-slate-600">{
            status === 'approved' ? (open ? 'Approved. These terms are locked.' : `Approved · ${Number(order.terms_discount_percent ?? 0)}% discount · ${order.terms_delivery_value ?? '—'} weeks · ${order.terms_transport === 'aureole' ? 'Aureole scope' : 'Client scope'}`)
            : status === 'pending' ? 'Waiting for approval. These terms are locked.'
            : status === 'sent_back' && showSummary ? 'Sent back. Edit the terms and send them again.'
            : showSummary ? 'Saved, but not sent for approval yet.'
            : 'Fill these in and save. Then send them for approval.'}</p>
        </div>
        {showSummary && !locked && canEdit && <BefButton variant="outline" size="sm" onClick={() => setEditing(true)}><Pencil /> Edit</BefButton>}
        {status === 'approved' && <BefButton variant="ghost" size="sm" onClick={() => setOpen((o) => !o)}>{open ? <><ChevronUp /> Hide details</> : <><ChevronDown /> Show details</>}</BefButton>}
        {!status && saved && <BefBadge variant="default" dot>Draft · not sent</BefBadge>}
        {badge && <BefBadge variant={badge.variant} dot>{badge.label}{status === 'pending' && step ? ` · ${step.approver_name || step.approver_username} (level ${(order.terms_current_level ?? 0) + 1} of ${chain.length})` : ''}</BefBadge>}
      </div>

      {open && (<>
      {showSummary ? (
        <div className="grid gap-4">
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              ['Discount given', `${Number(order.terms_discount_percent ?? 0)}%`],
              ['Delivery timeline', `${order.terms_delivery_value ?? '—'} weeks`],
              ['Transportation', order.terms_transport === 'aureole' ? 'Aureole scope' : 'Client scope'],
            ].map(([k, v]) => (
              <div key={k} className="rounded-bf-lg border border-bf-border bg-bf-secondary/40 px-4 py-3">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{k}</dt>
                <dd className="mt-0.5 text-lg font-semibold text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Payment terms</p>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_OPTIONS.filter((o) => Number(order.terms_payment_split?.[o.value] ?? 0) > 0).map((o) => {
                const pct = Number(order.terms_payment_split?.[o.value] ?? 0);
                return (
                  <span key={o.value} className="inline-flex items-center gap-2 rounded-bf-md border border-bf-border px-3 py-1.5 text-sm">
                    <span className="text-slate-600">{o.label}</span>
                    <b className="text-slate-900">{pct}%</b>
                    {orderValue > 0 && <span className="text-slate-600">{money((orderValue * pct) / 100)}</span>}
                  </span>
                );
              })}
            </div>
          </div>
          {order.terms_note && (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">Special note</p>
              <p className="whitespace-pre-wrap text-[15px] text-slate-900">{order.terms_note}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="divide-y divide-slate-200 [&_input]:[appearance:textfield] [&_input::-webkit-inner-spin-button]:appearance-none [&_input::-webkit-outer-spin-button]:appearance-none">
          {/* Row 1: discount | delivery | transportation */}
          <div className="grid grid-cols-1 items-start gap-6 pb-6 md:grid-cols-3">
            <Input label="Discount given" required type="number" min={0} max={100} step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="e.g. 5" rightElement={<span className="pr-2 text-sm text-slate-500">%</span>} disabled={!canEdit} />
            <Input label="Delivery timeline" required type="number" min={1} value={deliveryValue} onChange={(e) => setDeliveryValue(e.target.value)} placeholder="e.g. 8" rightElement={<span className="pr-2 text-sm text-slate-500">weeks</span>} disabled={!canEdit} />
            <Field label="Transportation" required>
              <div role="radiogroup" aria-label="Transportation" className={cn('grid grid-cols-2 gap-2', !canEdit && 'pointer-events-none opacity-60')}>
                {([
                  { value: 'aureole', label: 'Aureole scope', icon: <Truck size={16} /> },
                  { value: 'client', label: 'Client scope', icon: <UserRound size={16} /> },
                ] as const).map((o) => {
                  const on = transport === o.value;
                  return (
                    <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => setTransport(o.value)}
                      className={cn('flex h-(--bf-control-h) items-center justify-center gap-2 rounded-bf-md border px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-bf-ring/40',
                        on ? 'border-bf-primary bg-bf-primary-soft text-bf-primary' : 'border-bf-border bg-bf-background text-slate-700 hover:bg-bf-muted')}>
                      {o.icon}<span className="whitespace-nowrap">{o.label}</span>
                    </button>
                  );
                })}
              </div>
            </Field>
          </div>

          {/* Row 2: payment terms, four in one line */}
          <div className="py-6">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-[13px] font-medium">Payment terms <span className="text-bf-destructive">*</span> <span className="font-normal text-slate-600">— percentage of the order, must total 100%</span></span>
              <span className={cn('text-sm font-semibold', Math.abs(splitTotal - 100) <= 0.01 ? 'text-emerald-700' : 'text-rose-600')}>
                Total {Math.round(splitTotal * 100) / 100}%{Math.abs(splitTotal - 100) <= 0.01 ? ' ✓' : ` · ${Math.round((100 - splitTotal) * 100) / 100}% ${splitTotal < 100 ? 'left' : 'over'}`}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PAYMENT_OPTIONS.map((o) => (
                <div key={o.value} className="rounded-bf-md border border-bf-border p-3">
                  <div className="mb-2 text-sm font-medium text-slate-800">{o.label}</div>
                  <Input type="number" min={0} max={100} step="0.01" value={split[o.value] ?? ''} onChange={(e) => setSplit((p) => ({ ...p, [o.value]: e.target.value }))} placeholder="0" rightElement={<span className="pr-2 text-sm text-slate-500">%</span>} disabled={!canEdit} />
                  {orderValue > 0 && <div className="mt-2 text-sm text-slate-600">{money((orderValue * (Number(split[o.value]) || 0)) / 100)}</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Row 3: note */}
          <div className="pt-6">
            <Field label="Special note (optional)">
              <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything the approver should know" disabled={!canEdit} />
            </Field>
          </div>
        </div>
      )}

      {!locked && canEdit && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {showSummary ? (
            <>
              <BefButton onClick={send} disabled={busy} loading={busy}><Send /> {status === 'sent_back' ? 'Send again for approval' : 'Send for approval'}</BefButton>
              <span className="text-sm text-slate-600">Check the terms, then send them. Use Edit to change anything.</span>
            </>
          ) : (
            <>
              <BefButton onClick={saveDraft} disabled={busy || missing.length > 0} loading={busy}><Save /> Save</BefButton>
              {saved && <BefButton variant="ghost" disabled={busy} onClick={() => { fill(); setEditing(false); }}>Cancel</BefButton>}
              {missing.length > 0 ? <span className="text-sm text-slate-600">Still needed: {missing.join(', ')}</span> : <span className="text-sm text-slate-600">Save first. You can send for approval after saving.</span>}
            </>
          )}
        </div>
      )}

      {status === 'pending' && isApprover && (
        <div className="mt-5 max-w-xl border-t border-slate-200 pt-4">
          <Field label="Your comment" hint="Needed only if you send it back.">
            <Textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Comment" />
          </Field>
          <div className="mt-3 flex gap-2">
            <BefButton disabled={busy} loading={busy} onClick={() => run(() => marketingAPI.approveOrderTerms(order.id, comment.trim() || undefined), 'Approved')}><CheckCircle2 /> Approve</BefButton>
            <BefButton variant="outline" disabled={busy || !comment.trim()} onClick={() => run(() => marketingAPI.sendBackOrderTerms(order.id, comment.trim()), 'Sent back')}><Undo2 /> Send back</BefButton>
          </div>
        </div>
      )}

      {(order.terms_history ?? []).length > 0 && (
        <ul className="mt-5 space-y-1.5 border-t border-slate-200 pt-4 text-sm text-slate-700">
          {[...(order.terms_history ?? [])].reverse().map((h, i) => (
            <li key={i}>
              {h.action === 'auto_approved' ? 'Approved automatically (approval is turned off in Settings)' : <>
                <span className="font-medium">{h.by_name || h.by_username}</span>{' '}
                {h.action === 'submitted' ? 'sent for approval' : h.action === 'approved' ? `approved level ${h.level}` : `sent back (level ${h.level})`}
              </>}
              <span className="text-slate-500"> · {new Date(h.at).toLocaleString()}</span>
              {h.comment && <span className="block text-slate-600">“{h.comment}”</span>}
            </li>
          ))}
        </ul>
      )}
      </>)}
    </Card>
  );
};
