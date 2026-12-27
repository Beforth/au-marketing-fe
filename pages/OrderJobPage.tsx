/**
 * Job details page: fill one equipment of a work order. The lines come from the work order format chosen for the job (Settings -> Work order formats).
 * Route: /orders/:id/work-order/:woId/jobs/:jobId. The job number is already locked; only the details are edited here.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Printer, Save } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { Input, Select, SectionTitle } from '../components/befui/adapters';
import { Card } from '../components/ui/Card';
import { Segmented, YES_NO } from '../components/befui/segmented';
import { Button } from '../components/befui/button';
import { Badge } from '../components/befui/badge';
import { Alert } from '../components/befui/alert';
import { Label } from '../components/befui/label';
import { Modal } from '../components/ui/Modal';
import { marketingAPI, leadDisplayCompany, type JobRevision, type Order, type OrderSetup, type WoFormatField, type WorkOrderFormat } from '../lib/marketing-api';
import { ODD_SIZE, allFields, cleanSpec, formatsFor, hasAnyDetails, hasWoSection, isVisible, jobSections, lockedKeys, missingFields, printModel, progress, setLine, setSize, withFormatDefaults, withWoOptions, type JobSpec } from '../lib/job-spec';
import { printJobWorkOrder } from '../lib/job-spec-print';

const COMPANY_NAME: Record<string, string> = { ap: 'Aureole Pharmatech', apeq: 'Aureole Process Equipment' };
const fmtDate = (d?: string | null) => (d ? new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB') : 'Not set');
/** Names of the people who approved the work order (printed on every job once it is fully approved). */
const approvedBy = (w: { approval_status?: string | null; approval_history?: { action: string; by_name?: string; by_username?: string }[] }) =>
  w.approval_status === 'approved' ? Array.from(new Set((w.approval_history ?? []).filter((h) => h.action === 'approved').map((h) => h.by_name || h.by_username || ''))).filter(Boolean).join(', ') : '';
const COPY_SKIP = ['equipment_no', 'delivery_date', 'filled']; // job-specific, never copied from another job

/** A form section, headed like the lead form: a numbered SectionTitle. A title without a number gets a plain heading. */
export const Block: React.FC<{ title: string; hint?: string; children: React.ReactNode }> = ({ title, hint, children }) => {
  const [, n, name] = /^(\d+)\.\s*(.*)$/.exec(title) ?? [];
  return (
    <fieldset className="relative mt-8 border-t-2 border-slate-200 pt-8 first:mt-0 first:border-t-0 first:pt-0 before:absolute before:-top-0.5 before:left-0 before:h-0.5 before:w-40 before:bg-[linear-gradient(to_right,var(--color-bf-primary)_0,var(--color-bf-primary)_50%,transparent_100%)] before:content-[''] first:before:hidden">
      <legend className="sr-only">{title}</legend>
      {n ? <SectionTitle n={Number(n)} description={hint}>{name}</SectionTitle> : (
        <div className="mb-4"><h3 className="text-xl font-bold tracking-tight text-bf-foreground">{title}</h3>{hint && <p className="text-[15px] text-slate-600">{hint}</p>}</div>
      )}
      <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">{children}</div>
    </fieldset>
  );
};

const YesNo: React.FC<{ label: string; value: unknown; disabled?: boolean; onChange: (v: boolean) => void }> = ({ label, value, disabled, onChange }) => (
  <div className="grid content-start justify-items-start gap-1.5">
    <Label>{label}</Label>
    <Segmented value={value ? 'yes' : 'no'} onValueChange={(v) => !disabled && onChange(v === 'yes')} options={YES_NO} className={disabled ? 'opacity-60' : undefined} />
  </div>
);

/** One line of the format, drawn by its type. */
export const FieldInput: React.FC<{ f: WoFormatField; value: unknown; disabled: boolean; onChange: (v: string | number | boolean | null) => void }> = ({ f, value, disabled, onChange }) => {
  const label = f.unit ? `${f.label} (${f.unit})` : f.label;
  if (f.type === 'yesno') return <YesNo label={label} value={value} disabled={disabled} onChange={onChange} />;
  if (f.type === 'select') {
    return <Select label={label} required={f.required} value={String(value ?? '')} disabled={disabled} onChange={(v) => onChange(v ? String(v) : null)} options={(f.options ?? []).map((o) => ({ value: o, label: o }))} placeholder="Pick one" clearable={false} />;
  }
  if (f.type === 'number') {
    return <Input type="number" min={0} label={label} required={f.required} value={String(value ?? '')} disabled={disabled} onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))} />;
  }
  return <Input label={label} required={f.required} value={String(value ?? '')} disabled={disabled} onChange={(e) => onChange(e.target.value)} />;
};

export const OrderJobPage: React.FC = () => {
  const { id, woId, jobId } = useParams<{ id: string; woId: string; jobId: string }>();
  const orderId = Number(id);
  const navigate = useNavigate();
  const { showToast } = useApp();
  // work order permissions (the old lead permission still works): fill/save a job, and change a saved one (new revision)
  const hasEditLead = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const hasFill = useAppSelector(selectHasPermission('marketing.fill_work_order'));
  const hasEditWo = useAppSelector(selectHasPermission('marketing.edit_work_order'));
  const canFill = hasEditLead || hasFill;
  const canRevise = hasEditLead || hasEditWo;
  const [order, setOrder] = useState<Order | null>(null);
  const [setup, setSetup] = useState<OrderSetup | null>(null);
  const [formats, setFormats] = useState<WorkOrderFormat[] | null>(null);
  const [format, setFormat] = useState<WorkOrderFormat | null>(null); // the version this job uses (may be older than the latest)
  const [spec, setSpec] = useState<JobSpec>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false); // a saved work order is open for a new revision
  const [historyOpen, setHistoryOpen] = useState(false);
  const [revisions, setRevisions] = useState<JobRevision[] | null>(null);

  const wo = setup?.work_orders.find((w) => w.id === Number(woId));
  const job = wo?.jobs.find((j) => j.id === Number(jobId));
  const issued = job?.revision != null; // saved as Rev 00 or later: read-only until someone clicks Edit
  const revLabel = (n: number) => `Rev ${String(n).padStart(2, '0')}`;

  useEffect(() => {
    let live = true;
    // a different job (e.g. the next one after a save): start clean
    setFormats(null); setFormat(null); setSpec({}); setDirty(false); setEditing(false); setRevisions(null); setSavedAt(null); failedSpec.current = null;
    Promise.all([marketingAPI.getOrder(orderId), marketingAPI.getOrderSetup(orderId)])
      .then(async ([o, s]) => {
        if (!live) return;
        const w = s.work_orders.find((x) => x.id === Number(woId));
        const j = w?.jobs.find((x) => x.id === Number(jobId));
        const list = await marketingAPI.listWorkOrderFormats(w?.company).catch(() => [] as WorkOrderFormat[]);
        if (!live) return;
        const saved = (j?.spec ?? {}) as JobSpec;
        let chosen: WorkOrderFormat | null = null;
        if (saved.format_id) chosen = list.find((f) => f.id === Number(saved.format_id)) ?? (await marketingAPI.getWorkOrderFormat(Number(saved.format_id)).catch(() => null));
        else { const fit = formatsFor(list, j?.equipment ?? ''); if (fit.length === 1) chosen = fit[0]; } // one fitting format: use it
        setOrder(o); setSetup(s); setFormats(list); setFormat(chosen);
        const base = chosen ? { ...withFormatDefaults(chosen.definition, saved), format_id: chosen.id } : saved; // usual values show now and are saved with the first change
        setSpec(j && j.revision == null && !base.equipment_no ? { ...base, equipment_no: j.job_number } : base); // Equipment no. starts as the job number
      })
      .catch((e) => live && setError(e?.message || 'Could not load the job'));
    return () => { live = false; };
  }, [orderId, woId, jobId]);

  const fitting = useMemo(() => formatsFor(formats ?? [], job?.equipment ?? ''), [formats, job?.equipment]);
  const pickList = fitting.length > 0 ? fitting : (formats ?? []); // no format named like the equipment: offer them all
  const copyOptions = useMemo(
    () => (setup?.work_orders ?? []).flatMap((w) => w.jobs).filter((j) => j.id !== Number(jobId) && hasAnyDetails(j.spec)).map((j) => ({ value: String(j.id), label: `${j.job_number} - ${j.equipment}` })),
    [setup, jobId],
  );

  // unsaved changes: warn on tab close
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const def = format?.definition ?? null;
  const set = (patch: JobSpec) => { setSpec((s) => ({ ...s, ...patch })); setDirty(true); };
  const setField = (key: string, v: string | number | boolean | null) => { if (!def) return; setSpec((s) => setLine(def, s, key, v)); setDirty(true); };
  const back = `/orders/${orderId}`;
  const missing = def ? missingFields(def, spec) : [];
  const prog = def ? progress(def, spec) : null;

  // Switching format: keep what was typed, add the new format's usual values for lines not filled yet
  const chooseFormat = (fid: number) => {
    const next = (formats ?? []).find((x) => x.id === fid);
    if (!next) return;
    setFormat(next);
    setSpec((s) => ({ ...withFormatDefaults(next.definition, s), format_id: next.id }));
    setDirty(true);
  };

  // Saves the latest details. Used by the Save button and by autosave (quiet: no toast unless it fails).
  const specRef = useRef(spec);
  specRef.current = spec;
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const failedSpec = useRef<JobSpec | null>(null); // the details that last failed to save: autosave waits for a new change
  const save = async (quiet = false) => {
    if (!wo || !job || !def) return;
    setSaving(true);
    const sent = specRef.current;
    try {
      const body = { ...cleanSpec(def, sent), format_id: format!.id, filled: missingFields(def, sent).length === 0 };
      const next = await marketingAPI.saveJobSpec(orderId, wo.id, job.id, body);
      setSetup(next);
      if (specRef.current === sent) setDirty(false); // changed again while saving: stay unsaved, autosave runs again
      failedSpec.current = null;
      setSavedAt(new Date());
      if (!quiet) showToast('Job details saved', 'success');
    } catch (e: any) { failedSpec.current = sent; showToast(e?.message || 'Could not save. Your changes are still on this page.', 'error'); } finally { setSaving(false); }
  };

  // Autosave 1.5 s after the last change, so a refresh or closing the tab does not lose anything
  useEffect(() => {
    if (!dirty || !canFill || issued || saving || !def || failedSpec.current === spec) return;
    const t = setTimeout(() => { void save(true); }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec, dirty, saving, canFill, def, issued]);

  const savedBody = () => ({ ...cleanSpec(def!, specRef.current), format_id: format!.id, filled: missingFields(def!, specRef.current).length === 0 });

  // First Save: the details become Rev 00 and the page locks
  const issue = async () => {
    if (!wo || !job || !def) return;
    if (missing.length > 0) { showToast(`Fill these first: ${missing.join(', ')}`, 'error'); return; }
    setSaving(true);
    try {
      const next = await marketingAPI.issueJobSpec(orderId, wo.id, job.id, savedBody());
      setSetup(next); setDirty(false); setRevisions(null);
      // fill the jobs one after another: open the next job of this work order that is not saved yet
      const left = next.work_orders.find((w) => w.id === wo.id)?.jobs.filter((j) => j.revision == null && j.id !== job.id) ?? [];
      const upcoming = left.find((j) => j.id > job.id) ?? left[0];
      if (upcoming) {
        showToast(`${job.job_number} saved as Rev 00. Now fill ${upcoming.job_number} (${upcoming.equipment}).`, 'success');
        navigate(`/orders/${orderId}/work-order/${wo.id}/jobs/${upcoming.id}`);
      } else {
        const w = next.work_orders.find((x) => x.id === wo.id);
        if (w?.options_needed && w.options == null) {
          showToast(`${job.job_number} saved as Rev 00. Every job is saved. Last step: options and packaging for the whole work order.`, 'success');
          navigate(`/orders/${orderId}/work-order/${wo.id}/options`);
        } else showToast(`${job.job_number} saved as Rev 00. Every job of this work order is saved.`, 'success');
      }
    } catch (e: any) { showToast(e?.message || 'Could not save', 'error'); } finally { setSaving(false); }
  };

  // Save while editing a saved work order: the next revision
  const reviseSave = async () => {
    if (!wo || !job || !def) return;
    if (missing.length > 0) { showToast(`Fill these first: ${missing.join(', ')}`, 'error'); return; }
    setSaving(true);
    try {
      const next = await marketingAPI.reviseJobSpec(orderId, wo.id, job.id, savedBody());
      setSetup(next); setDirty(false); setEditing(false); setRevisions(null);
      showToast(`Saved as ${revLabel((next.work_orders.find((w) => w.id === wo.id)?.jobs.find((j) => j.id === job.id)?.revision) ?? 0)}`, 'success');
    } catch (e: any) { showToast(e?.message || 'Could not save', 'error'); } finally { setSaving(false); }
  };

  // Leave edit mode and put the saved details back
  const cancelEdit = () => {
    if (!job || !formats) return;
    const saved = (job.spec ?? {}) as JobSpec;
    const f = formats.find((x) => x.id === Number(saved.format_id)) ?? format;
    if (f) { setFormat(f); setSpec({ ...withFormatDefaults(f.definition, saved), format_id: f.id }); }
    setDirty(false); setEditing(false);
  };

  const openHistory = async () => {
    setHistoryOpen(true);
    if (revisions || !wo || !job) return;
    try { setRevisions(await marketingAPI.listJobRevisions(orderId, wo.id, job.id)); } catch (e: any) { showToast(e?.message || 'Could not load the history', 'error'); }
  };

  const printRevision = async (r: JobRevision) => {
    if (!wo || !job || !order) return;
    if (def && hasWoSection(def) && wo.options == null) { showToast('Fill and save the work order\'s options and packaging first', 'error'); return; }
    try {
      const fid = Number(r.spec.format_id);
      const f = formats?.find((x) => x.id === fid) ?? (await marketingAPI.getWorkOrderFormat(fid));
      printJobWorkOrder({
        companyName: COMPANY_NAME[wo.company] ?? wo.company, customer: order.lead ? leadDisplayCompany(order.lead) : '',
        woNumber: wo.wo_number, jobNumber: job.job_number, equipment: job.equipment, date: new Date().toLocaleDateString('en-GB'),
        equipmentNo: String(r.spec.equipment_no ?? ''), deliveryDate: String(wo.delivery_date ?? r.spec.delivery_date ?? ''), fat: wo.fat ?? '', revision: r.revision, approvedBy: approvedBy(wo),
      }, f.definition, withWoOptions(f.definition, cleanSpec(f.definition, r.spec as JobSpec), wo.options));
    } catch (e: any) { showToast(e?.message || 'Could not print', 'error'); }
  };

  const print = () => {
    if (!wo || !job || !order || !def) return;
    try {
      printJobWorkOrder({
        companyName: COMPANY_NAME[wo.company] ?? wo.company, customer: order.lead ? leadDisplayCompany(order.lead) : '',
        woNumber: wo.wo_number, jobNumber: job.job_number, equipment: job.equipment, date: new Date().toLocaleDateString('en-GB'),
        equipmentNo: String(spec.equipment_no ?? ''), deliveryDate: String(wo.delivery_date ?? spec.delivery_date ?? ''), fat: wo.fat ?? '', revision: job.revision ?? 0, approvedBy: approvedBy(wo),
      }, def, withWoOptions(def, cleanSpec(def, spec), wo.options));
    } catch (e: any) { showToast(e?.message || 'Could not print', 'error'); }
  };

  if (error) return <PageLayout title="Job details" breadcrumbs={[{ label: 'Orders', href: '/orders' }]}><div className="py-12 text-center text-slate-500">{error}</div></PageLayout>;
  if (!order || !setup || !wo || !job || !formats) return <PageLayout title="Job details" breadcrumbs={[{ label: 'Orders', href: '/orders' }]}><div className="py-12 text-center text-slate-500">Loading...</div></PageLayout>;

  const woLocked = wo.approval_status === 'pending' || wo.approval_status === 'approved'; // waiting for approval or approved: no new revisions
  const needsOptions = !!def && hasWoSection(def) && wo.options == null; // the work order's options and packaging are not saved yet: no printing
  const ro = issued ? !editing : !canFill; // read-only without permission, and once saved until Edit is clicked
  const formatOptions = pickList.map((f) => ({ value: String(f.id), label: f.name }));
  // the version this job uses may be older than the latest: keep it in the list so it still shows
  if (format && !formatOptions.some((o) => o.value === String(format.id))) formatOptions.unshift({ value: String(format.id), label: `${format.name} (version ${format.version})` });
  const preview = def ? printModel(def, spec) : null;

  return (
    <PageLayout
      title={`${job.job_number} - ${job.equipment}`}
      description={`Work order ${wo.wo_number}. ${issued ? `Saved as ${revLabel(job.revision!)}. Click Edit to make a new revision.` : 'Fill the details once; the work order is prepared from them.'}`}
      breadcrumbs={[{ label: 'Orders', href: '/orders' }, { label: order.series || `Order #${order.id}`, href: back }, { label: job.job_number }]}
    >
      <Card>
      <div>
        {needsOptions && issued && (
          <Alert variant="warning" title="Options and packaging is not filled yet" className="mb-6 max-w-3xl">
            {wo.jobs.every((j) => j.revision != null) ? (
              <div className="flex flex-wrap items-center gap-3">
                <span>Every job is saved. The last step is the options and packaging for the whole work order. Printing opens after it.</span>
                <Button size="sm" onClick={() => navigate(`/orders/${orderId}/work-order/${wo.id}/options`)}>Fill options and packaging</Button>
              </div>
            ) : 'It is the last step, after every job of this work order is saved. Printing opens after it.'}
          </Alert>
        )}
            <Block title="1. Job">
        <div className="grid gap-x-6 gap-y-4 md:col-span-2 md:grid-cols-2">
          <Select
            label="Work order format" value={format ? String(format.id) : ''} disabled={ro || formatOptions.length === 0}
            onChange={(v) => v && chooseFormat(Number(v))} options={formatOptions} placeholder={formatOptions.length ? 'Pick the format' : 'No formats yet'} clearable={false}
          />
          {!ro && def && copyOptions.length > 0 && (
            <Select label="Same as another job? Copy its details" value="" onChange={(v) => {
              const src = setup.work_orders.flatMap((w) => w.jobs).find((j) => String(j.id) === String(v));
              if (!src) return;
              const vals: JobSpec = {};
              for (const [k, val] of Object.entries(src.spec ?? {})) if (!COPY_SKIP.includes(k)) vals[k] = val as JobSpec[string];
              const srcFormat = vals.format_id ? (formats.find((f) => f.id === Number(vals.format_id)) ?? format) : format;
              if (srcFormat) { setFormat(srcFormat); setSpec(withFormatDefaults(srcFormat.definition, { ...vals, format_id: srcFormat.id })); setDirty(true); showToast('Details copied. Check and save.', 'success'); }
            }} options={copyOptions} placeholder="Pick a job to copy from" searchable clearable={false} />
          )}
        </div>

        {def && prog && (
          <div className="md:col-span-2">
            <div className="mb-1.5 flex items-center justify-between text-[13px]"><span className="font-medium text-bf-foreground">{prog.percent}% filled</span><span className="text-bf-muted-foreground">{prog.total === 0 ? 'No required lines' : `${prog.done} of ${prog.total} required lines`}</span></div>
            <div className="h-1 overflow-hidden rounded-full bg-bf-secondary"><div className="h-full rounded-full bg-bf-primary transition-all duration-500" style={{ width: `${prog.percent}%` }} /></div>
          </div>
        )}
              {def && (
              <dl className="grid gap-4 sm:grid-cols-3 md:col-span-2">
                {[['Job number (equipment no.)', String(spec.equipment_no || job.job_number)], ['Delivery date (from the work order)', fmtDate(wo.delivery_date)], ['FAT (from the work order)', wo.fat || 'Not set']].map(([k, v]) => (
                  <div key={k} className="min-w-0"><dt className="text-[13px] text-bf-muted-foreground">{k}</dt><dd className="mt-1 text-sm font-semibold text-bf-foreground">{v}</dd></div>
                ))}
              </dl>
              )}
            </Block>

        {!def ? (
          <Alert variant="warning" className="mt-6">
            {formatOptions.length === 0
              ? 'No work order formats exist yet. An admin can add them in Settings, under Work order formats.'
              : fitting.length === 0
                ? `There is no format for ${job.equipment}. Pick the closest one above, or ask an admin to add one in Settings.`
                : `${fitting.length} formats fit ${job.equipment}. Pick the one for this job above.`}
          </Alert>
        ) : (
          <>

            {jobSections(def).map((sec, i) => {
              const locked = lockedKeys(def, spec);
              const every = allFields(def);
              const shown = sec.fields.filter((f) => f.key !== 'equipment_name' && isVisible(f, spec, every)); // the equipment name is the job's own and only prints
              const hasSizes = !!(def.sizes && def.sizes.rows.length > 0);
              return (
                <Block key={sec.title} title={`${i + 2}. ${sec.title}`} hint={i === 0 ? (hasSizes ? 'Pick a standard size and it fills the capacity, sizes and trays. For a customised machine pick Odd size and type them. Then pick the model: it fills the inner and outer body.' : 'This format has no standard sizes yet, so type the capacity and sizes below. An admin can add sizes in Settings, under Work Order Formats.') : undefined}>
                  {i === 0 && hasSizes && (
                    <>
                      <Select
                        label="Standard size" value={String(spec.size_label ?? '')} disabled={ro} clearable={false} placeholder="Pick a size"
                        onChange={(v) => { if (v) { setSpec((s) => setSize(def, s, String(v))); setDirty(true); } }}
                        options={[...def.sizes!.rows.map((r) => ({ value: r.label, label: r.code ? `${r.label} (${r.code})` : r.label })), { value: ODD_SIZE, label: 'Odd size (type the sizes)' }]}
                      />
                      {locked.length > 0 && <p className="self-end pb-2 text-sm text-slate-500">Lines filled by the size or the model are locked. Choose Odd size to change the size lines.</p>}
                    </>
                  )}
                  {shown.map((f) => <FieldInput key={f.key} f={f} value={spec[f.key]} disabled={ro || locked.includes(f.key)} onChange={(v) => setField(f.key, v)} />)}
                </Block>
              );
            })}

            {preview && (preview.documentation.length > 0 || def.instructions.length > 0) && (
              <Block title="Documentation and special instruction" hint="These lines come from the format and print as shown. Add anything extra for this job below.">
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 md:col-span-2">
                  {[...preview.documentation, ...def.instructions].map((l, i) => <li key={i}>{l}</li>)}
                </ul>
                <div className="md:col-span-2"><Input label="Extra special instruction for this job" value={String(spec.extra_instruction ?? '')} disabled={ro} onChange={(e) => set({ extra_instruction: e.target.value })} /></div>
              </Block>
            )}
          </>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t-2 border-slate-200 pt-5">
        {def && (missing.length > 0 ? <Badge variant="warning">Still to fill: {missing.join(', ')}</Badge> : <Badge variant="success">All details filled</Badge>)}
        {canFill && def && !issued && <span className="text-sm text-slate-500">{saving ? 'Saving...' : dirty ? 'Unsaved changes, saving automatically' : savedAt ? `Draft saved at ${savedAt.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'Draft: changes save automatically'}</span>}
        {woLocked && <Badge variant={wo.approval_status === 'approved' ? 'success' : 'warning'}>{wo.approval_status === 'approved' ? 'Work order approved' : 'Work order waiting for approval'}</Badge>}
        {issued && <Badge variant={editing ? 'warning' : 'success'}>{editing ? `Editing: will be saved as ${revLabel(job.revision! + 1)}` : `Saved as ${revLabel(job.revision!)}`}</Badge>}
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" onClick={() => navigate(back)}>Back to order</Button>
          {issued && <Button variant="outline" onClick={openHistory}>History</Button>}
          {needsOptions && <Button variant="outline" onClick={() => navigate(`/orders/${orderId}/work-order/${wo.id}/options`)}>Options and packaging</Button>}
          {!editing && <Button variant="outline" disabled={!def || needsOptions} title={needsOptions ? 'Fill and save the work order\'s options and packaging first' : undefined} onClick={print}><Printer /> Print work order</Button>}
          {issued && canRevise && !editing && !woLocked && <Button onClick={() => setEditing(true)}>Edit</Button>}
          {issued && editing && <Button variant="ghost" onClick={cancelEdit}>Cancel</Button>}
          {issued && editing && <Button loading={saving} disabled={!dirty || !def} onClick={reviseSave}><Save /> Save as {revLabel(job.revision! + 1)}</Button>}
          {!issued && canFill && <Button loading={saving} disabled={!def} onClick={issue}><Save /> Save work order</Button>}
        </div>
      </div>
      </Card>
      <Modal isOpen={historyOpen} onClose={() => setHistoryOpen(false)} title="Revision history" contentClassName="max-w-2xl">
        {!revisions ? <p className="py-6 text-center text-slate-500">Loading...</p> : (
          <ul className="divide-y divide-bf-border">
            {revisions.map((r) => (
              <li key={r.revision} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-slate-900">{revLabel(r.revision)}{r.revision === job.revision && <span className="ml-2 text-xs font-normal text-slate-500">current</span>}</div>
                  <div className="text-xs text-slate-500">{new Date(r.saved_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}{r.saved_by ? ` by ${r.saved_by}` : ''}</div>
                  <div className="mt-1 text-sm text-slate-700">{r.revision === 0 ? 'First save' : `Changed: ${r.changed.map((k) => allFields(format?.definition ?? { sections: [], documentation: [], instructions: [], signoff: [] }).find((f) => f.key === k)?.label ?? k).join(', ')}`}</div>
                </div>
                <Button variant="outline" size="sm" onClick={() => printRevision(r)}><Printer /> Print</Button>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </PageLayout>
  );
};
