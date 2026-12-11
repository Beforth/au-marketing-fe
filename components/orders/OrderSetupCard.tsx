/**
 * Order setup — opens after the order terms are approved.
 * 1) Has the client approved the drawing?  2) Advance received?  (Yes/No must be answered; files are optional and can be several)
 * 3) Work orders: AP / APEQ, each with jobs (one per equipment, own job number from the numbering series).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, FileText, Lock, Plus, Settings2, Trash2, Upload } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../lib/utils';
import { Select } from '../befui/adapters';
import { Field } from '../befui/label';
import { Segmented } from '../befui/segmented';
import { Button as BefButton } from '../befui/button';
import { Badge as BefBadge } from '../befui/badge';
import { useAppSelector } from '../../store/hooks';
import { selectHasPermission, selectUser } from '../../store/slices/authSlice';
import { marketingAPI, type Order, type OrderSetup, type OrderSetupFile, type OrderSetupWorkOrder } from '../../lib/marketing-api';

type Toast = (m: string, t?: 'success' | 'error') => void;
const YES_NO = [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }];
const toYN = (v: boolean | null | undefined) => (v === true ? 'yes' : v === false ? 'no' : '');

const Question: React.FC<{
  n: number; title: string; hint: string; answer: boolean | null; disabled: boolean; onAnswer: (v: boolean) => void; showFiles: boolean; note?: React.ReactNode;
  files: OrderSetupFile[]; fileLabel: string; onUpload: (f: File[]) => void; onDelete: (id: number) => void; onDownload: (f: OrderSetupFile) => void; busy: boolean;
}> = ({ n, title, hint, answer, disabled, onAnswer, showFiles, note, files, fileLabel, onUpload, onDelete, onDownload, busy }) => {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="rounded-bf-lg border border-bf-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-bf-primary-soft text-sm font-bold text-bf-primary">{n}</span>
          <h4 className="text-base font-semibold text-slate-900">{title}</h4>
        </div>
        <Segmented value={toYN(answer) as 'yes'} onValueChange={(v) => onAnswer(v === 'yes')} options={YES_NO} className={disabled ? 'pointer-events-none opacity-60' : undefined} />
      </div>
      {note && <div className="mt-3 rounded-bf-md bg-bf-primary-soft px-3 py-2 text-sm text-slate-800">{note}</div>}
      {showFiles && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <p className="mb-2 text-sm text-slate-600">{hint}</p>
          {files.length > 0 && (
            <ul className="mb-3 space-y-1.5">
              {files.map((f) => (
                <li key={f.id} className="flex items-center gap-2 rounded-bf-md bg-bf-secondary/60 px-3 py-2 text-sm">
                  <FileText size={16} className="shrink-0 text-bf-primary" />
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-800">{f.file_name}</span>
                  <BefButton variant="ghost" size="xs" onClick={() => onDownload(f)}><Download /> Download</BefButton>
                  {!disabled && <BefButton variant="ghost" size="xs" className="text-rose-600" disabled={busy} onClick={() => onDelete(f.id)}><Trash2 /> Remove</BefButton>}
                </li>
              ))}
            </ul>
          )}
          {!disabled && (
            <>
              <input ref={input} type="file" multiple className="hidden" onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ''; if (f.length) onUpload(f); }} />
              <BefButton variant="outline" size="sm" loading={busy} onClick={() => input.current?.click()}><Upload /> {files.length ? 'Attach more files' : fileLabel}</BefButton>
            </>
          )}
        </div>
      )}
    </div>
  );
};

/** Choose a numbering series and (optionally) preview its next number. The real number is only taken when saved. */
const SeriesPick: React.FC<{ orderId: number; options: { code: string; name: string }[]; value: string; onChange: (code: string) => void; label: string }> = ({ orderId, options, value, onChange, label }) => {
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => { setPreview(''); }, [value]);
  const generate = async () => {
    setLoading(true);
    try { setPreview((await marketingAPI.previewOrderSeries(orderId, value)).value); } catch { setPreview('Could not generate'); } finally { setLoading(false); }
  };
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="w-72 max-w-full"><Select label={label} value={value} onChange={(v) => onChange(String(v ?? ''))} options={options.map((o) => ({ value: o.code, label: o.name }))} placeholder="Select series" searchable={options.length > 8} clearable={false} /></div>
      <BefButton variant="outline" loading={loading} disabled={!value || loading} onClick={generate}>Generate</BefButton>
      {preview && <span className="pb-2 text-sm text-slate-700">Next number: <b className="text-slate-900">{preview}</b></span>}
    </div>
  );
};

const WorkOrderBlock: React.FC<{ wo: OrderSetupWorkOrder; setup: OrderSetup; canEdit: boolean; orderId: number; onAdd: (woId: number, kind: string, series: string, equipment?: string) => Promise<void> }> = ({ wo, setup, canEdit, orderId, onAdd }) => {
  const company = setup.catalog[wo.company];
  // one list for the whole company; picking an item also picks its type (N / TT / LF / CL …)
  const options = company.kinds.flatMap((k) => (k.equipment.length ? k.equipment.map((e) => ({ value: `${k.code}|${e}`, label: `${k.label} · ${e}` })) : [{ value: `${k.code}|`, label: `${k.label} (no equipment list)` }]));
  const [pick, setPick] = useState('');
  const [adding, setAdding] = useState(false);
  const kind = pick.split('|')[0];
  const jobSeries = setup.series.job_number;
  // suggest the series that matches the type (e.g. job_ap_n), but the person chooses
  const [seriesCode, setSeriesCode] = useState('');
  useEffect(() => { if (kind) setSeriesCode((cur) => jobSeries.find((x) => x.code === `job_${wo.company}_${kind}`)?.code ?? cur); }, [kind, wo.company, jobSeries]);
  const add = async () => {
    const [k, equipment] = pick.split('|');
    setAdding(true);
    try { await onAdd(wo.id, k, seriesCode, equipment || undefined); setPick(''); } finally { setAdding(false); }
  };
  return (
    <div className="rounded-bf-lg border border-bf-border">
      <div className="flex flex-wrap items-center gap-3 border-b border-bf-border px-4 py-3">
        <BefBadge variant="primary">{company.label}</BefBadge>
        <span className="text-base font-semibold text-slate-900">Work order {wo.wo_number}</span>
        <span className="ml-auto text-sm text-slate-600">{wo.jobs.length} job{wo.jobs.length === 1 ? '' : 's'}</span>
      </div>
      {wo.jobs.length > 0 && (
        <ul className="divide-y divide-slate-200">
          {wo.jobs.map((j) => (
            <li key={j.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5 text-sm">
              <span className="w-44 font-semibold text-slate-900">{j.job_number}</span>
              <BefBadge>{company.kinds.find((x) => x.code === j.kind)?.label ?? j.kind.toUpperCase()}</BefBadge>
              <span className="min-w-0 flex-1 text-slate-800">{j.equipment}</span>
              <span className="text-slate-500">Job details: not filled yet</span>
            </li>
          ))}
        </ul>
      )}
      {canEdit && (
        <div className="grid gap-3 border-t border-bf-border bg-bf-secondary/40 px-4 py-3">
          <div className="max-w-md"><Select label="Equipment" value={pick} onChange={(v) => setPick(String(v ?? ''))} options={options} placeholder="Search and pick the equipment to add" clearable={false} /></div>
          <SeriesPick orderId={orderId} options={jobSeries} value={seriesCode} onChange={setSeriesCode} label="Job number series" />
          <div><BefButton loading={adding} disabled={adding || !pick || !seriesCode} onClick={add}><Plus /> Add job</BefButton></div>
        </div>
      )}
    </div>
  );
};

export const OrderSetupCard: React.FC<{ order: Order; showToast: Toast }> = ({ order, showToast }) => {
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const canCreate = useAppSelector(selectHasPermission('marketing.create_lead')); // making a work order / jobs is creating
  const [setup, setSetup] = useState<OrderSetup | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [company, setCompany] = useState<'ap' | 'apeq'>('ap');
  const [woSeries, setWoSeries] = useState('');
  const user = useAppSelector(selectUser);
  const approved = order.terms_status === 'approved' || !!user?.is_superuser; // super admin: no restriction

  const load = useCallback(async () => {
    try { setSetup(await marketingAPI.getOrderSetup(order.id)); } catch { setSetup(null); }
  }, [order.id]);
  useEffect(() => { if (approved) void load(); }, [approved, load]);

  const run = async (key: string, fn: () => Promise<OrderSetup>, ok?: string) => {
    setBusy(key);
    try { setSetup(await fn()); if (ok) showToast(ok, 'success'); } catch (e: any) { showToast(e?.message || 'Something went wrong', 'error'); } finally { setBusy(null); }
  };

  const header = (
    <div className="mb-5 flex flex-wrap items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full bg-bf-primary-soft text-bf-primary"><Settings2 size={20} /></span>
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-bold text-slate-800">Order setup</h3>
        <p className="text-[15px] leading-6 text-slate-600">Drawing, advance and the work order for production.</p>
      </div>
    </div>
  );

  if (!approved) {
    return (
      <Card className="mb-6">
        {header}
        <p className="flex items-center gap-2 text-[15px] text-slate-600"><Lock size={16} /> Opens after the order terms are approved.</p>
      </Card>
    );
  }
  if (!setup) return <Card className="mb-6">{header}<p className="text-[15px] text-slate-600">Loading…</p></Card>;

  const locked = setup.work_orders.length > 0 || !canEdit;
  const answered = setup.drawing_approved !== null && setup.advance_received !== null;
  const existing = new Set(setup.work_orders.map((w) => w.company));
  const free = (['ap', 'apeq'] as const).filter((c) => !existing.has(c));
  const advancePct = Number(order.terms_payment_split?.advance ?? 0);
  const orderValue = Number(order.order_value ?? 0);
  const dl = (f: OrderSetupFile) => marketingAPI.downloadOrderSetupFile(order.id, f.id, f.file_name).catch((e) => showToast(e?.message || 'Download failed', 'error'));

  return (
    <Card className="mb-6">
      {header}
      <div className="grid gap-4">
        <Question n={1} title="Has the client approved the machine drawing?" hint="Attach the approved drawing or the client's confirmation."
          answer={setup.drawing_approved} disabled={locked} busy={busy === 'drawing'} files={setup.drawing_files} fileLabel="Attach files" showFiles={setup.drawing_approved === true}
          onAnswer={(v) => run('answer', () => marketingAPI.saveOrderSetup(order.id, { drawing_approved: v }))}
          onUpload={(f) => run('drawing', () => marketingAPI.uploadOrderSetupFile(order.id, 'drawing', f))}
          onDelete={(id) => run('drawing', () => marketingAPI.deleteOrderSetupFile(order.id, id))} onDownload={dl} />
        <Question n={2} title="Has the advance been received?" hint="Attach the advance invoice."
          answer={setup.advance_received} disabled={locked} busy={busy === 'advance'} files={setup.advance_files} fileLabel="Attach files"
          showFiles={setup.advance_received === true || (setup.advance_received === null && advancePct > 0)}
          note={advancePct > 0 ? <>Advance in the order terms: <b>{advancePct}%</b>{orderValue > 0 ? <> · <b>₹{((orderValue * advancePct) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</b></> : null}</> : undefined}
          onAnswer={(v) => run('answer', () => marketingAPI.saveOrderSetup(order.id, { advance_received: v }))}
          onUpload={(f) => run('advance', () => marketingAPI.uploadOrderSetupFile(order.id, 'advance_invoice', f))}
          onDelete={(id) => run('advance', () => marketingAPI.deleteOrderSetupFile(order.id, id))} onDownload={dl} />

        <div className="rounded-bf-lg border border-bf-border p-4">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-bf-primary-soft text-sm font-bold text-bf-primary">3</span>
            <h4 className="text-base font-semibold text-slate-900">Work order</h4>
            {canCreate && free.length > 0 && !creating && (
              <BefButton className="ml-auto" disabled={!answered} onClick={() => { setCompany(free[0]); setWoSeries(setup.series.work_order.find((x) => x.code === `wo_${free[0]}`)?.code ?? ''); setCreating(true); }}><Plus /> Create work order</BefButton>
            )}
          </div>
          {!answered && canCreate && free.length > 0 && <p className="mb-3 text-sm text-slate-600">Answer questions 1 and 2 to create the work order.</p>}

          {creating && (
            <div className="mb-4 rounded-bf-lg border border-bf-primary/30 bg-bf-primary-soft/40 p-4">
              <p className="mb-3 text-sm font-medium text-slate-800">Which work order?</p>
              <div role="radiogroup" className="mb-3 grid max-w-md grid-cols-2 gap-2">
                {free.map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={company === c} onClick={() => { setCompany(c); setWoSeries(setup.series.work_order.find((x) => x.code === `wo_${c}`)?.code ?? woSeries); }}
                    className={cn('h-(--bf-control-h) rounded-bf-md border px-3 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-bf-ring/40',
                      company === c ? 'border-bf-primary bg-bf-background text-bf-primary' : 'border-bf-border bg-bf-background text-slate-700 hover:bg-bf-muted')}>
                    {setup.catalog[c].label}
                  </button>
                ))}
              </div>
              <div className="mb-3"><SeriesPick orderId={order.id} options={setup.series.work_order} value={woSeries} onChange={setWoSeries} label="Work order number series" /></div>
              <div className="flex gap-2">
                <BefButton loading={busy === 'wo'} disabled={busy !== null || !woSeries} onClick={async () => { await run('wo', () => marketingAPI.createProductionWorkOrder(order.id, company, woSeries), `${setup.catalog[company].label} work order created`); setCreating(false); }}>Create</BefButton>
                <BefButton variant="ghost" onClick={() => setCreating(false)}>Cancel</BefButton>
              </div>
            </div>
          )}

          {setup.work_orders.length === 0 ? (
            !creating && <p className="text-[15px] text-slate-600">No work order yet.</p>
          ) : (
            <div className="grid gap-4">
              {setup.work_orders.map((w) => (
                <WorkOrderBlock key={w.id} wo={w} setup={setup} canEdit={canCreate} orderId={order.id}
                  onAdd={async (woId, kind, series_code, equipment) => { try { setSetup(await marketingAPI.addProductionJob(order.id, woId, { kind, equipment, series_code })); showToast('Job added', 'success'); } catch (e: any) { showToast(e?.message || 'Could not add job', 'error'); } }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
