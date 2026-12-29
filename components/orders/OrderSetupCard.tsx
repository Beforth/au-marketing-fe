/**
 * Order setup — opens after the order terms are approved.
 * 1) Has the client approved the drawing?  2) Advance received?  (Yes/No must be answered; files are optional and can be several)
 * 3) Work orders: AP / APEQ, each with jobs (one per equipment, own job number from the numbering series).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronRight, Download, FileText, Lock, Plus, Printer, Send, Settings2, Trash2, Undo2, Upload, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../ui/Card';
import { ConfirmModal } from '../ui/ConfirmModal';
import { cn } from '../../lib/utils';
import { DatePicker, Input, Select } from '../befui/adapters';
import { Field } from '../befui/label';
import { Segmented, YES_NO } from '../befui/segmented';
import { Checkbox } from '../befui/checkbox';
import { Tooltip } from '../../UI/Tooltip';
import { Button as BefButton } from '../befui/button';
import { Badge as BefBadge } from '../befui/badge';
import { Textarea } from '../befui/input';
import { useAppSelector } from '../../store/hooks';
import { selectHasPermission, selectUser } from '../../store/slices/authSlice';
import { cleanSpec, hasAnyDetails, isFilled, type JobSpec } from '../../lib/job-spec';
import { printWorkOrder, signedBy } from '../../lib/job-spec-print';
import { useApp } from '../../App';
import { Shimmer } from '../dashboard/Skeleton';
import { Alert } from '../befui/alert';
import { marketingAPI, type Order, type OrderSetup, type OrderSetupFile, type OrderSetupWorkOrder } from '../../lib/marketing-api';

type Toast = (m: string, t?: 'success' | 'error') => void;
const toYN = (v: boolean | null | undefined) => (v === true ? 'yes' : v === false ? 'no' : '');
const DEFAULT_FAT = 'Depends on client confirmation';
const fmtDate = (d?: string | null) => (d ? new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB') : '');
const revLabel = (n: number) => `Rev ${String(n).padStart(2, '0')}`;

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

/** The series a number will come from, with its next number shown up front. "Change" opens a full-width picker. Nothing is used up until Create/Add. */
const SeriesLine: React.FC<{ orderId: number; options: { code: string; name: string }[]; value: string; onChange: (code: string) => void; what: string; field?: boolean }> = ({ orderId, options, value, onChange, what, field }) => {
  const [preview, setPreview] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    setPreview('');
    if (value) marketingAPI.previewOrderSeries(orderId, value).then((r) => live && setPreview(r.value)).catch(() => live && setPreview(''));
    return () => { live = false; };
  }, [orderId, value]);
  const name = options.find((o) => o.code === value)?.name;
  const select = <Select label={field ? what : undefined} value={value} onChange={(v) => onChange(String(v ?? ''))} options={options.map((o) => ({ value: o.code, label: o.name }))} placeholder="Select series" searchable={options.length > 8} clearable={false} />;
  if (field) return (
    <div>
      {select}
      <p className="mt-1.5 text-xs text-bf-muted-foreground">
        {value && preview ? <>Next number: <b className="text-bf-foreground">{preview}</b></> : <span className="text-bf-destructive">{value ? 'number not available' : 'no series chosen'}</span>}
      </p>
    </div>
  );
  return (
    <div className="text-sm">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-700">
        <span>{what}:</span>
        {value && preview ? <b className="text-slate-900">{preview}</b> : <span className="text-rose-600">{value ? 'number not available' : 'no series chosen'}</span>}
        {name && <span className="text-slate-500">({name})</span>}
        <button type="button" className="font-medium text-bf-primary hover:underline" onClick={() => setOpen((o) => !o)}>{open ? 'Done' : 'Change series'}</button>
      </div>
      {open && (
        <div className="mt-2 max-w-xl">
          {select}
        </div>
      )}
    </div>
  );
};

/** Approval of a whole work order (HRMS template "production_work_order"): send, then each approver approves or sends it back with a reason. */
const WorkOrderApproval: React.FC<{ wo: OrderSetupWorkOrder; onAction: (action: 'send' | 'approve' | 'back', comment?: string) => Promise<void> }> = ({ wo, onAction }) => {
  const user = useAppSelector(selectUser);
  const hasEditLead = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const hasFill = useAppSelector(selectHasPermission('marketing.fill_work_order'));
  const canSend = hasEditLead || hasFill; // sending a work order to approval comes with filling it (the old lead permission still works)
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const status = wo.approval_status ?? null;
  const chain = wo.approval_chain ?? [];
  const step = status === 'pending' ? chain[wo.approval_level ?? 0] : undefined;
  const isApprover = !!step && (!!user?.is_superuser || (step.approver_username ?? '').toLowerCase() === (user?.username ?? '').toLowerCase());
  const everyJobSaved = wo.jobs.length > 0 && wo.jobs.every((j) => j.revision != null);
  const optionsDone = !wo.options_needed || wo.options != null;
  const ready = everyJobSaved && optionsDone;
  const history = wo.approval_history ?? [];
  const lastBack = status === 'sent_back' ? [...history].reverse().find((h) => h.action === 'sent_back') : undefined;
  const act = async (a: 'send' | 'approve' | 'back') => { setBusy(true); try { await onAction(a, comment.trim() || undefined); setComment(''); } finally { setBusy(false); } };
  return (
    <div className="grid gap-3 rounded-b-bf-lg border-t border-bf-border bg-slate-50 px-4 py-4 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-semibold text-slate-900">Approval</span>
        {status === 'approved' ? <BefBadge variant="success">Approved</BefBadge>
          : status === 'pending' ? <BefBadge variant="warning">Waiting for approval</BefBadge>
          : status === 'sent_back' ? <BefBadge variant="danger">Sent back</BefBadge>
          : <BefBadge variant="outline">Not sent yet</BefBadge>}
        {status === 'pending' && step && <span className="text-slate-600">Level {(wo.approval_level ?? 0) + 1} of {chain.length}: {step.approver_name || step.approver_username}</span>}
        {(status === null || status === 'sent_back') && (
          <div className="ml-auto flex items-center gap-3">
            {!ready && <span className="text-slate-500">{!everyJobSaved ? 'Save every job first' : 'Fill Options and packaging first'}</span>}
            <BefButton loading={busy} disabled={busy || !ready || !canSend} onClick={() => act('send')}><Send /> {status === 'sent_back' ? 'Send to approval again' : 'Send to approval'}</BefButton>
          </div>
        )}
      </div>
      {lastBack?.comment && <p className="text-slate-700">Sent back by {lastBack.by_name || lastBack.by_username}: <span className="italic">“{lastBack.comment}”</span>. Fix the jobs (Edit makes a new revision) and send it again.</p>}
      {status === 'pending' && isApprover && (
        <div className="max-w-xl">
          <Textarea rows={2} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Your comment (needed only if you send it back)" />
          <div className="mt-3 flex gap-2">
            <BefButton disabled={busy} loading={busy} onClick={() => act('approve')}><CheckCircle2 /> Approve</BefButton>
            <BefButton variant="outline" disabled={busy || !comment.trim()} onClick={() => act('back')}><Undo2 /> Send back</BefButton>
          </div>
        </div>
      )}
      {history.length > 0 && (
        <ul className="space-y-1 text-slate-700">
          {[...history].reverse().map((h, i) => (
            <li key={i}>
              {h.action === 'auto_approved' ? 'Approved automatically (approval is turned off in Settings)' : <>
                <span className="font-medium">{h.by_name || h.by_username}</span> {h.action === 'submitted' ? 'sent for approval' : h.action === 'approved' ? `approved level ${h.level}` : `sent back (level ${h.level})`}
              </>}
              <span className="text-slate-500"> · {new Date(h.at).toLocaleString()}</span>
              {h.comment && <span className="block text-slate-600">“{h.comment}”</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const WorkOrderBlock: React.FC<{ wo: OrderSetupWorkOrder; setup: OrderSetup; canEdit: boolean; orderId: number; onAdd: (woId: number, kind: string, series: string, equipment?: string) => Promise<void>; onSetDelivery: (woId: number, date: string, fat: string) => Promise<void>; onApproval: (woId: number, action: 'send' | 'approve' | 'back', comment?: string) => Promise<void>; canDelete: boolean; onDeleteJob: (woId: number, jobId: number) => Promise<void>; onDeleteWo: (woId: number) => Promise<void> }> = ({ wo, setup, canEdit, orderId, onAdd, onSetDelivery, onApproval, canDelete, onDeleteJob, onDeleteWo }) => {
  const company = setup.catalog[wo.company];
  // one list for the whole company; picking an item also picks its type (N / TT / LF / CL ...)
  const options = company.kinds.flatMap((k) => (k.equipment.length ? k.equipment.map((e) => ({ value: `${k.code}|${e}`, label: `${k.label} · ${e}` })) : [{ value: `${k.code}|`, label: `${k.label} (no equipment list)` }]));
  const [pick, setPick] = useState('');
  const [adding, setAdding] = useState(false);
  const [override, setOverride] = useState('');
  const [lateDate, setLateDate] = useState('');
  const [lateFat, setLateFat] = useState(DEFAULT_FAT);
  const [lateBusy, setLateBusy] = useState(false);
  const [askDelete, setAskDelete] = useState<{ job?: OrderSetupWorkOrder['jobs'][number] } | null>(null); // job set = delete that job; empty = delete the whole work order
  const canDeleteHere = canDelete && wo.approval_status !== 'pending' && wo.approval_status !== 'approved'; // locked while waiting for approval or approved
  const { showToast } = useApp();
  const [printing, setPrinting] = useState(false);
  const canPrint = wo.jobs.length > 0 && wo.jobs.every((j) => j.revision != null) && (!wo.options_needed || wo.options != null);
  const print = async () => {
    setPrinting(true);
    try {
      const shared = { woNumber: wo.wo_number, date: new Date().toLocaleDateString('en-GB').replace(/\//g, '-'), deliveryDate: wo.delivery_date ?? '', fat: wo.fat ?? '', ...signedBy(wo) };
      // each job prints with the format version it was filled with
      const jobs = await Promise.all(wo.jobs.map(async (j) => {
        const spec = (j.spec ?? {}) as JobSpec;
        const def = (await marketingAPI.getWorkOrderFormat(Number(spec.format_id))).definition;
        return { info: { ...shared, jobNumber: j.job_number, equipment: j.equipment, equipmentNo: String(spec.equipment_no || j.job_number) }, def, spec: cleanSpec(def, spec) };
      }));
      printWorkOrder({ ...shared, options: (wo.options ?? {}) as JobSpec }, jobs);
    } catch (e: any) { showToast(e?.message || 'Could not print the work order', 'error'); } finally { setPrinting(false); }
  };
  const kind = pick.split('|')[0];
  const saved = wo.jobs.filter((j) => j.revision != null).length;
  const pct = wo.jobs.length ? Math.round((saved / wo.jobs.length) * 100) : 0;
  const jobSeries = setup.series.job_number;
  const auto = kind ? jobSeries.find((x) => x.code === `job_${wo.company}_${kind}`)?.code ?? '' : ''; // the series that matches the type
  const seriesCode = override || auto;
  useEffect(() => { setOverride(''); }, [pick]);
  const add = async () => {
    const [k, equipment] = pick.split('|');
    setAdding(true);
    try { await onAdd(wo.id, k, seriesCode, equipment || undefined); setPick(''); } finally { setAdding(false); }
  };
  return (
    <div className="rounded-bf-lg border border-bf-border">
      <div className="flex flex-wrap items-center gap-3 border-b border-bf-border bg-bf-secondary/40 px-4 py-3">
        <BefBadge variant="primary">{company.label}</BefBadge>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-slate-900">Work order {wo.wo_number}</p>
          {wo.delivery_date && (
            <div className="mt-1 flex flex-wrap gap-1.5">
              <BefBadge variant="outline">Delivery date: <b className="text-bf-foreground">{fmtDate(wo.delivery_date)}</b></BefBadge>
              <BefBadge variant="outline">FAT: <b className="text-bf-foreground">{wo.fat || 'Not set'}</b></BefBadge>
            </div>
          )}
        </div>
        <BefBadge variant={wo.jobs.length === 0 ? 'default' : saved === wo.jobs.length ? 'success' : 'warning'}>{wo.jobs.length === 0 ? 'No jobs yet' : `${saved} of ${wo.jobs.length} job${wo.jobs.length === 1 ? '' : 's'} saved (${pct}%)`}</BefBadge>
        {/* AP only for now: the print carries AP's name and logo, and APEQ has no job formats yet */}
        {wo.company === 'ap' && (
          <Tooltip content={canPrint ? 'Print the whole work order: first page, then every job' : 'Save every job, and the options and packaging, first'}>
            <span><BefButton variant="outline" size="sm" onClick={print} loading={printing} disabled={!canPrint || printing}><Printer /> Print work order</BefButton></span>
          </Tooltip>
        )}
        {canDeleteHere && <Tooltip content="Delete this work order"><BefButton variant="ghost" size="xs" className="text-rose-600" aria-label="Delete this work order" onClick={() => setAskDelete({})}><Trash2 /></BefButton></Tooltip>}
      </div>
      {wo.delivery_date ? null : (
        <div className="grid gap-2 border-b border-bf-border bg-amber-50/60 px-4 py-3">
          <p className="text-sm text-slate-700">Delivery date and FAT are not set on this work order. {canEdit ? 'Set them once now; they cannot be changed after.' : 'Someone who can create work orders needs to set them.'}</p>
          {canEdit && (
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-48"><DatePicker label="Delivery date" value={lateDate} onChange={(v) => setLateDate(v ?? '')} /></div>
              <div className="w-72"><Input label="FAT" value={lateFat} onChange={(e) => setLateFat(e.target.value)} /></div>
              <BefButton loading={lateBusy} disabled={lateBusy || !lateDate} onClick={async () => { setLateBusy(true); try { await onSetDelivery(wo.id, lateDate, lateFat); } finally { setLateBusy(false); } }}>Set delivery date</BefButton>
            </div>
          )}
        </div>
      )}
      {wo.jobs.length > 0 ? (
        <ul className="divide-y divide-slate-200">
          {wo.jobs.map((j) => {
            const filled = j.revision != null; // saved (Rev 00 or later)
            const started = hasAnyDetails(j.spec);
            return (
              <li key={j.id} className="flex items-center">
                <Link to={`/orders/${orderId}/work-order/${wo.id}/jobs/${j.id}`} className={cn('group flex min-w-0 flex-1 flex-wrap items-center gap-3 px-4 py-3 text-sm outline-none transition-colors focus-visible:bg-bf-secondary/60', filled ? 'hover:bg-bf-secondary/60' : 'bg-amber-50/60 hover:bg-amber-50')}>
                  <span className="w-44 font-semibold text-slate-900">{j.job_number}</span>
                  <span className="min-w-0 flex-1 truncate text-slate-700">{j.equipment}</span>
                  {filled ? <BefBadge variant="success">Saved {revLabel(j.revision!)}</BefBadge> : <BefBadge variant="warning">{started ? (isFilled(j.spec) ? 'Draft, ready to save' : 'Draft, incomplete') : 'Details not filled'}</BefBadge>}
                  <span className={cn('inline-flex h-8 items-center gap-1 rounded-bf-md px-3 text-sm font-semibold transition-colors',
                    filled ? 'text-slate-600 group-hover:text-slate-900' : started ? 'border border-bf-primary text-bf-primary group-hover:bg-bf-primary-soft' : 'bg-bf-primary text-white shadow-bf-sm group-hover:opacity-90')}>
                    {filled ? 'Open' : started ? 'Continue' : 'Fill details'} <ChevronRight size={16} />
                  </span>
                </Link>
                {canDeleteHere && <Tooltip content={`Delete job ${j.job_number}`}><BefButton variant="ghost" size="xs" className="mr-3 text-rose-600" aria-label={`Delete job ${j.job_number}`} onClick={() => setAskDelete({ job: j })}><Trash2 /></BefButton></Tooltip>}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="flex items-center gap-1.5 px-4 py-3 text-sm text-slate-600">
          No equipment yet
          <Tooltip content={canEdit && wo.approval_status !== 'pending' && wo.approval_status !== 'approved' ? 'Pick the equipment in the box below, then click Add job.' : 'Nothing has been added to this work order.'}>
            <button type="button" aria-label="How to add equipment" className="grid place-items-center text-slate-400 hover:text-blue-600"><Info size={15} /></button>
          </Tooltip>
        </p>
      )}
      {wo.jobs.length > 0 && wo.options_needed && (() => {
        const ready = saved === wo.jobs.length; // opens once every job is saved
        const done = wo.options != null;
        return (
          <Link to={`/orders/${orderId}/work-order/${wo.id}/options`} className={cn('group flex flex-wrap items-center gap-3 border-t border-bf-border px-4 py-3 text-sm outline-none transition-colors focus-visible:bg-bf-secondary/60', done ? 'hover:bg-bf-secondary/60' : ready ? 'bg-amber-50/60 hover:bg-amber-50' : 'hover:bg-bf-secondary/60')}>
            <span className="min-w-0 flex-1 font-semibold text-slate-900">Options and packaging <span className="font-normal text-slate-500">(whole work order)</span></span>
            {done ? <BefBadge variant="success">Saved</BefBadge> : <BefBadge variant="warning">{ready ? 'Not filled' : 'After all jobs are saved'}</BefBadge>}
            <span className={cn('inline-flex h-8 items-center gap-1 rounded-bf-md px-3 text-sm font-semibold', done || !ready ? 'text-slate-600 group-hover:text-slate-900' : 'bg-bf-primary text-white shadow-bf-sm group-hover:opacity-90')}>
              {done ? 'Open' : 'Fill details'} <ChevronRight size={16} />
            </span>
          </Link>
        );
      })()}
      {canEdit && wo.approval_status !== 'pending' && wo.approval_status !== 'approved' && (
        <div className="grid gap-2 border-t border-bf-border px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-64 flex-1"><Select value={pick} onChange={(v) => setPick(String(v ?? ''))} options={options} placeholder="+ Add equipment (search and pick)" clearable={false} /></div>
            {pick && <BefButton loading={adding} disabled={adding || !seriesCode} onClick={add}><Plus /> Add job</BefButton>}
          </div>
          {pick && (seriesCode
            ? <SeriesLine orderId={orderId} options={jobSeries} value={seriesCode} onChange={setOverride} what="Job number" />
            : <div className="max-w-xl"><p className="mb-1 text-sm text-rose-600">No job series matches this type. Choose one:</p><Select value={override} onChange={(v) => setOverride(String(v ?? ''))} options={jobSeries.map((o) => ({ value: o.code, label: o.name }))} placeholder="Select job number series" clearable={false} /></div>)}
        </div>
      )}
      {(wo.approval_status === 'pending' || wo.approval_status === 'approved') && (
        <p className="border-t border-bf-border px-4 py-3 text-sm text-slate-600"><Lock size={14} className="mr-1.5 inline -mt-0.5" />{wo.approval_status === 'approved' ? 'Approved' : 'Sent for approval'}: no more jobs can be added to this work order.</p>
      )}
      <ConfirmModal
        isOpen={!!askDelete}
        onClose={() => setAskDelete(null)}
        variant="danger"
        confirmLabel="Delete"
        title={askDelete?.job ? `Delete job ${askDelete.job.job_number}?` : `Delete work order ${wo.wo_number}?`}
        message={askDelete?.job
          ? `${askDelete.job.equipment}${askDelete.job.revision != null ? `, saved ${revLabel(askDelete.job.revision)}. Its details and revision history are removed.` : ', not saved yet.'} The job number is not reused, so the numbering will skip it.`
          : `This removes the work order and ${wo.jobs.length === 0 ? 'has no jobs' : `all ${wo.jobs.length} job${wo.jobs.length === 1 ? '' : 's'} in it (${saved} saved)`}, with their revision history. The numbers are not reused, so the numbering will skip them.`}
        onConfirm={async () => { const t = askDelete; setAskDelete(null); if (t?.job) await onDeleteJob(wo.id, t.job.id); else await onDeleteWo(wo.id); }}
      />
      {wo.jobs.length > 0 && <WorkOrderApproval wo={wo} onAction={(a, c) => onApproval(wo.id, a, c)} />}
    </div>
  );
};

export const OrderSetupCard: React.FC<{ order: Order; showToast: Toast; onCounts?: (workOrders: number, jobs: number) => void }> = ({ order, showToast, onCounts }) => {
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const canDelete = useAppSelector(selectHasPermission('marketing.delete_work_order'));
  const hasCreateLead = useAppSelector(selectHasPermission('marketing.create_lead'));
  const hasCreateWo = useAppSelector(selectHasPermission('marketing.create_work_order'));
  const canCreate = hasCreateLead || hasCreateWo; // making a work order / jobs is creating
  const [setup, setSetup] = useState<OrderSetup | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [picked, setPicked] = useState<('ap' | 'apeq')[]>([]);
  const [woSeries, setWoSeries] = useState<Record<string, string>>({});
  const [woDate, setWoDate] = useState<Record<string, string>>({});
  const [woFat, setWoFat] = useState<Record<string, string>>({});
  const user = useAppSelector(selectUser);
  const approved = order.terms_status === 'approved' || !!user?.is_superuser; // super admin: no restriction

  const load = useCallback(async () => {
    setFailed(false);
    try { setSetup(await marketingAPI.getOrderSetup(order.id)); } catch { setSetup(null); setFailed(true); }
  }, [order.id]);
  useEffect(() => { if (approved) void load(); }, [approved, load]);
  // tell the page how many work orders / jobs exist, so its progress bar stays right
  useEffect(() => { if (setup) onCounts?.(setup.work_orders.length, setup.work_orders.reduce((n, w) => n + w.jobs.length, 0)); }, [setup]); // eslint-disable-line react-hooks/exhaustive-deps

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
  if (!setup) return <Card className="mb-6">{header}
    {failed ? (
      <Alert variant="danger" title="Could not load the order setup">
        <BefButton variant="outline" size="sm" className="mt-2" onClick={() => void load()}>Try again</BefButton>
      </Alert>
    ) : (
      <div role="status" aria-label="Loading order setup" className="grid gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-4 rounded-bf-lg border border-bf-border p-4">
            <Shimmer className="size-8 shrink-0 rounded-full" />
            <div className="grid flex-1 gap-2"><Shimmer className="h-4 w-1/3" /><Shimmer className="h-3 w-2/3" /></div>
            <Shimmer className="h-9 w-28 shrink-0" />
          </div>
        ))}
      </div>
    )}
  </Card>;

  const locked = setup.work_orders.length > 0 || !canEdit;
  const answered = setup.drawing_approved !== null && setup.advance_received !== null;
  const compactAnswers = locked && answered && !showAnswers; // steps 1 and 2 are done: fold them to one line
  const existing = new Set(setup.work_orders.map((w) => w.company));
  const free = (['ap', 'apeq'] as const).filter((c) => !existing.has(c));
  const advancePct = Number(order.terms_payment_split?.advance ?? 0);
  const orderValue = Number(order.order_value ?? 0);
  const dl = (f: OrderSetupFile) => marketingAPI.downloadOrderSetupFile(order.id, f.id, f.file_name).catch((e) => showToast(e?.message || 'Download failed', 'error'));

  return (
    <Card className="mb-6">
      {header}
      <div className="grid gap-4">
        {compactAnswers && (
          <div className="flex flex-wrap items-center gap-3 rounded-bf-lg border border-bf-border px-4 py-3 text-sm">
            <span className="text-slate-700">Drawing approved by client: <b className="text-slate-900">{setup.drawing_approved ? 'Yes' : 'No'}</b></span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-700">Advance received: <b className="text-slate-900">{setup.advance_received ? 'Yes' : 'No'}</b></span>
            {!order.limited && <BefButton variant="ghost" size="xs" className="ml-auto" onClick={() => setShowAnswers(true)}>Show files and details</BefButton>}
          </div>
        )}
        {!compactAnswers && (<>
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
        </>)}

        <div className="rounded-bf-lg border border-bf-border p-4">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-bf-primary-soft text-sm font-bold text-bf-primary">3</span>
            <h4 className="text-base font-semibold text-slate-900">Work order</h4>
            {canCreate && free.length > 0 && !creating && (
              <BefButton className="ml-auto" variant="outline" disabled={!answered} onClick={() => { setPicked([free[0]]); setWoSeries(Object.fromEntries(free.map((c) => [c, setup.series.work_order.find((x) => x.code === `wo_${c}`)?.code ?? '']))); setWoDate({}); setWoFat(Object.fromEntries(free.map((c) => [c, DEFAULT_FAT]))); setCreating(true); }}><Plus /> Create work order</BefButton>
            )}
          </div>
          {!answered && free.length > 0 && <p className="mb-3 text-sm text-slate-600">Answer questions 1 and 2 above first. The work order can be created after that.</p>}

          {creating && (
            <div className="mb-4">
              <p className="text-sm font-medium text-slate-800">Which work order(s) does this order need?</p>
              <p className="mb-3 text-sm text-bf-muted-foreground">Pick one or both. Each gets its own work order number, taken when you click Create (it cannot be changed after).</p>
              <div className="divide-y divide-bf-border rounded-bf-lg border border-bf-border">
                {free.map((c) => {
                  const on = picked.includes(c);
                  return (
                    <div key={c} className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Checkbox id={`wo-${c}`} checked={on} onCheckedChange={() => setPicked((p) => (p.includes(c) ? p.filter((x) => x !== c) : [...p, c]))} />
                        <label htmlFor={`wo-${c}`} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-900">
                          {c === 'ap' ? 'Aureole Pharmatech' : 'Aureole Process Equipment'}
                          <BefBadge variant="outline">{setup.catalog[c].label}</BefBadge>
                        </label>
                      </div>
                      {on && (
                        <div className="mt-3 pl-7">
                          <div className="grid items-start gap-3 md:grid-cols-3">
                            <SeriesLine field orderId={order.id} options={setup.series.work_order} value={woSeries[c] ?? ''} onChange={(code) => setWoSeries((m) => ({ ...m, [c]: code }))} what="Work order number" />
                            <DatePicker label="Delivery date" required value={woDate[c] ?? ''} onChange={(v) => setWoDate((m) => ({ ...m, [c]: v ?? '' }))} />
                            <Input label="FAT" value={woFat[c] ?? ''} onChange={(e) => setWoFat((m) => ({ ...m, [c]: e.target.value }))} />
                          </div>
                          <p className="mt-2 text-xs text-bf-muted-foreground">The delivery date and FAT apply to every job in this work order and cannot be changed after you create it.</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 flex gap-2">
                <BefButton loading={busy === 'wo'} disabled={busy !== null || picked.length === 0 || picked.some((c) => !woSeries[c] || !woDate[c])}
                  onClick={async () => { await run('wo', () => marketingAPI.createProductionWorkOrder(order.id, picked.map((c) => ({ company: c, series_code: woSeries[c], delivery_date: woDate[c], fat: woFat[c] ?? '' }))), picked.length > 1 ? 'Work orders created' : 'Work order created'); setCreating(false); }}>
                  {picked.length > 1 ? `Create ${picked.length} work orders` : 'Create work order'}
                </BefButton>
                <BefButton variant="ghost" onClick={() => setCreating(false)}>Cancel</BefButton>
              </div>
            </div>
          )}

          {setup.work_orders.length === 0 ? (
            !creating && <p className="text-[15px] text-slate-600">No work order yet.</p>
          ) : (
            <div className="grid gap-4">
              {setup.work_orders.map((w) => (
                <WorkOrderBlock key={w.id} wo={w} setup={setup} canEdit={canCreate} orderId={order.id} canDelete={canDelete}
                  onDeleteJob={async (woId, jobId) => { try { setSetup(await marketingAPI.deleteProductionJob(order.id, woId, jobId)); showToast('Job deleted', 'success'); } catch (e: any) { showToast(e?.message || 'Could not delete the job', 'error'); } }}
                  onDeleteWo={async (woId) => { try { setSetup(await marketingAPI.deleteProductionWorkOrder(order.id, woId)); showToast('Work order deleted', 'success'); } catch (e: any) { showToast(e?.message || 'Could not delete the work order', 'error'); } }}
                  onApproval={async (woId, action, comment) => {
                    try {
                      const next = (action === 'send' ? await marketingAPI.sendProductionWorkOrderForApproval(order.id, woId) : action === 'approve' ? await marketingAPI.approveProductionWorkOrder(order.id, woId, comment) : await marketingAPI.sendBackProductionWorkOrder(order.id, woId, comment ?? ''));
                      setSetup(next);
                      const autoApproved = next.work_orders.find((x) => x.id === woId)?.approval_status === 'approved'; // Settings skips the approval
                      showToast(action === 'send' ? (autoApproved ? 'Approved automatically' : 'Sent for approval') : action === 'approve' ? 'Approved' : 'Sent back', 'success');
                    } catch (e: any) { showToast(e?.message || 'Something went wrong', 'error'); }
                  }}
                  onSetDelivery={async (woId, date, fat) => { try { setSetup(await marketingAPI.setWorkOrderDelivery(order.id, woId, { delivery_date: date, fat })); showToast('Delivery date set', 'success'); } catch (e: any) { showToast(e?.message || 'Could not set the delivery date', 'error'); } }}
                  onAdd={async (woId, kind, series_code, equipment) => { try { setSetup(await marketingAPI.addProductionJob(order.id, woId, { kind, equipment, series_code })); showToast('Job added', 'success'); } catch (e: any) { showToast(e?.message || 'Could not add job', 'error'); } }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
