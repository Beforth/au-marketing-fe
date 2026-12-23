/**
 * Last step of a work order: "Options and packaging" (hooter, GSM, URS, export packaging...), asked once for the whole work order after every job is saved.
 * Shows only the lines the machines in this work order need (e.g. LUX / UV meter only when there is a Photostability Chamber).
 * Route: /orders/:id/work-order/:woId/options. Locked once saved.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Save } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { Button } from '../components/befui/button';
import { Badge } from '../components/befui/badge';
import { marketingAPI, type Order, type OrderSetup, type WoFormatDefinition } from '../lib/marketing-api';
import { isVisible, missingWoFields, unionWoFields, type JobSpec } from '../lib/job-spec';
import { Block, FieldInput } from './OrderJobPage';

export const OrderWorkOrderOptionsPage: React.FC = () => {
  const { id, woId } = useParams<{ id: string; woId: string }>();
  const orderId = Number(id);
  const navigate = useNavigate();
  const { showToast } = useApp();
  const hasEditLead = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const hasFill = useAppSelector(selectHasPermission('marketing.fill_work_order'));
  const canFill = hasEditLead || hasFill; // the old lead permission still works
  const [order, setOrder] = useState<Order | null>(null);
  const [setup, setSetup] = useState<OrderSetup | null>(null);
  const [defs, setDefs] = useState<WoFormatDefinition[] | null>(null); // the format of each job
  const [values, setValues] = useState<JobSpec>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const wo = setup?.work_orders.find((w) => w.id === Number(woId));
  const back = `/orders/${orderId}`;

  useEffect(() => {
    let live = true;
    Promise.all([marketingAPI.getOrder(orderId), marketingAPI.getOrderSetup(orderId)])
      .then(async ([o, s]) => {
        const w = s.work_orders.find((x) => x.id === Number(woId));
        if (!w) throw new Error('Work order not found');
        const ids = Array.from(new Set(w.jobs.map((j) => Number(j.spec?.format_id)).filter((n) => n > 0)));
        const formats = await Promise.all(ids.map((fid) => marketingAPI.getWorkOrderFormat(fid)));
        if (!live) return;
        const fields = unionWoFields(formats.map((f) => f.definition));
        const usual: JobSpec = {};
        for (const f of fields) if (f.default !== undefined) usual[f.key] = f.default; // the format's usual values, until the saved answers replace them
        setOrder(o); setSetup(s); setDefs(formats.map((f) => f.definition));
        setValues({ ...usual, ...(w.options ?? {}) });
      })
      .catch((e) => live && setError(e?.message || 'Could not load the work order'));
    return () => { live = false; };
  }, [orderId, woId]);

  const fields = useMemo(() => unionWoFields(defs ?? []), [defs]);
  const shown = fields.filter((f) => isVisible(f, values, fields));
  const missing = missingWoFields(fields, values);

  if (error) return <PageLayout title="Options and packaging" breadcrumbs={[{ label: 'Orders', href: '/orders' }]}><div className="py-12 text-center text-slate-500">{error}</div></PageLayout>;
  if (!order || !setup || !wo || !defs) return <PageLayout title="Options and packaging" breadcrumbs={[{ label: 'Orders', href: '/orders' }]}><div className="py-12 text-center text-slate-500">Loading...</div></PageLayout>;

  const saved = wo.options != null;
  const unsaved = wo.jobs.filter((j) => j.revision == null);
  const ro = !canFill || saved;

  const save = async () => {
    if (missing.length > 0) { showToast(`Fill these first: ${missing.join(', ')}`, 'error'); return; }
    setSaving(true);
    try {
      const body: JobSpec = {};
      for (const f of shown) if (values[f.key] !== undefined) body[f.key] = values[f.key]; // only the lines that apply
      setSetup(await marketingAPI.saveWorkOrderOptions(orderId, wo.id, body));
      showToast('Options and packaging saved. Every job of this work order can now be printed.', 'success');
      navigate(back);
    } catch (e: any) { showToast(e?.message || 'Could not save', 'error'); } finally { setSaving(false); }
  };

  return (
    <PageLayout
      title={`Options and packaging - work order ${wo.wo_number}`}
      description={saved ? 'Saved. These answers print on every job of this work order and cannot be changed.' : 'The last step: asked once for the whole work order. Once saved it cannot be changed.'}
      breadcrumbs={[{ label: 'Orders', href: '/orders' }, { label: order.series || `Order #${order.id}`, href: back }, { label: 'Options and packaging' }]}
    >
      {unsaved.length > 0 ? (
        <div className="rounded-bf-md border border-amber-200 bg-amber-50 px-4 py-6 text-sm text-amber-900">
          Save every job of this work order first. Still to save: {unsaved.map((j) => j.job_number).join(', ')}. <Link to={back} className="font-medium underline">Back to order</Link>
        </div>
      ) : fields.length === 0 ? (
        <div className="rounded-bf-md border border-bf-border px-4 py-6 text-sm text-slate-700">The machines in this work order have no options and packaging lines. Nothing to fill. <Link to={back} className="font-medium underline">Back to order</Link></div>
      ) : (
        <>
          <div>
            <Block title="Options and packaging" hint={`For all ${wo.jobs.length} job${wo.jobs.length === 1 ? '' : 's'} of this work order.`}>
              {shown.map((f) => <FieldInput key={f.key} f={f} value={values[f.key]} disabled={ro} onChange={(v) => setValues((s) => ({ ...s, [f.key]: v }))} />)}
            </Block>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-bf-border pt-5 pb-8">
            {saved ? <Badge variant="success">Saved</Badge> : missing.length > 0 ? <Badge variant="warning">Still to fill: {missing.join(', ')}</Badge> : <Badge variant="success">All details filled</Badge>}
            <div className="ml-auto flex gap-2">
              <Button variant="ghost" onClick={() => navigate(back)}>Back to order</Button>
              {!saved && canFill && <Button loading={saving} onClick={save}><Save /> Save options and packaging</Button>}
            </div>
          </div>
        </>
      )}
    </PageLayout>
  );
};
