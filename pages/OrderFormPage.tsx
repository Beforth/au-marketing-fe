/**
 * Order form: create order from lead (/new) or view/edit order and inquiry log (/:id).
 */
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { DatePicker } from '../components/ui/DatePicker';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission, selectUser } from '../store/slices/authSlice';
import { marketingAPI, type Order, type OrderStatusOption, type OrderActivity, type OrderActivityAttachment, type Lead, type LeadActivity, type LeadActivityAttachment, type Series, leadDisplayName, leadDisplayCompany } from '../lib/marketing-api';
import { Select } from '../components/ui/Select';
import { ArrowLeft, History, Plus, Edit2, Trash2, Paperclip, Upload, Download, Calendar, FileText, Eye, AlertTriangle, Check } from 'lucide-react';
import { LeadHeader, Fact } from '../components/leads/LeadSummary';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { Modal } from '../components/ui/Modal';
import { Tooltip } from '../UI/Tooltip';
import { OrderTermsCard } from '../components/orders/OrderTermsCard';
import { OrderSetupCard } from '../components/orders/OrderSetupCard';
import { OrderHistory } from '../components/orders/OrderHistory';
import { OrderPipeline, orderPipes, STAGE_LABEL } from '../components/orders/OrderPipeline';
import { Select as BefSelect, CurrencyInput as BefCurrency } from '../components/befui/adapters';
import { Button as BefButton } from '../components/befui/button';

export const OrderFormPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { showToast } = useApp();
  // Route "orders/new" has no :id param, so use pathname to detect new page
  const isNew = location.pathname.endsWith('/new') || id === 'new';
  const orderId = isNew ? null : (id ? parseInt(id, 10) || null : null);
  const leadIdFromUrl = isNew ? (searchParams.get('lead_id') ? parseInt(searchParams.get('lead_id')!, 10) : null) : null;

  const [order, setOrder] = useState<Order | null>(null);
  const [activities, setActivities] = useState<OrderActivity[]>([]);
  const [leadFiles, setLeadFiles] = useState<{ att: LeadActivityAttachment; activity: LeadActivity }[]>([]);
  const [statuses, setStatuses] = useState<OrderStatusOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [wonLeads, setWonLeads] = useState<Lead[]>([]);
  const [createLeadId, setCreateLeadId] = useState<number | ''>('');
  const [createOrderValue, setCreateOrderValue] = useState('');
  const [createSeriesCode, setCreateSeriesCode] = useState('');
  const [createSeriesList, setCreateSeriesList] = useState<Series[]>([]);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [changeLead, setChangeLead] = useState(false);
  const [setupCounts, setSetupCounts] = useState<{ wo: number; jobs: number } | null>(null);
  const [defaultSeriesName, setDefaultSeriesName] = useState('');
  const [seriesPreview, setSeriesPreview] = useState<{ name: string | null; value: string | null } | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Order>>({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [valueChangeReason, setValueChangeReason] = useState('');
  const VALUE_REASON_MIN_CHARS = 100;
  const closeEditModal = () => {
    setShowEditModal(false);
    setValueChangeReason('');
    if (order) setEditForm({ status_id: order.status_id ?? undefined, order_value: order.order_value ?? undefined, expected_delivery_at: order.expected_delivery_at ?? undefined, notes: order.notes ?? undefined });
  };
  const orderValueChanged = Number(editForm.order_value ?? 0) !== Number(order?.order_value ?? 0);
  const valueReasonMissing = orderValueChanged && valueChangeReason.trim().length < VALUE_REASON_MIN_CHARS;
  const [activityForm, setActivityForm] = useState({
    activity_type: 'note',
    title: '',
    description: '',
    from_status_id: undefined as number | undefined,
    to_status_id: undefined as number | undefined,
  });
  const [activityAttachmentEntries, setActivityAttachmentEntries] = useState<{ id: string; file: File | null; title: string }[]>(() => [{ id: crypto.randomUUID(), file: null, title: '' }]);
  const [activitySubmitting, setActivitySubmitting] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [deleteActivityId, setDeleteActivityId] = useState<number | null>(null);
  const [showDeleteOrderConfirm, setShowDeleteOrderConfirm] = useState(false);
  const canDelete = useAppSelector(selectHasPermission('marketing.delete_lead'));
  const user = useAppSelector(selectUser);

  // Inline edit of an existing log entry
  const [editingActivityId, setEditingActivityId] = useState<number | null>(null);
  const [editActivityForm, setEditActivityForm] = useState({ activity_type: 'note', title: '', description: '' });
  const [editActivitySubmitting, setEditActivitySubmitting] = useState(false);

  // Add attachments to an existing log entry
  const [addAttachmentActivityId, setAddAttachmentActivityId] = useState<number | null>(null);
  const [addAttachmentFile, setAddAttachmentFile] = useState<File | null>(null);
  const [uploadingAttachmentsForActivityId, setUploadingAttachmentsForActivityId] = useState<number | null>(null);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState<number | null>(null);

  const canEditOrDeleteActivity = (a: OrderActivity) =>
    user?.id != null && a.created_by_employee_id != null && user.id === a.created_by_employee_id;

  const ORDER_ACTIVITY_TYPE_OPTIONS: { value: string; label: string }[] = [
    { value: 'note', label: 'Note' },
    { value: 'call', label: 'Call' },
    { value: 'email', label: 'Email' },
    { value: 'meeting', label: 'Meeting' },
    { value: 'order_status_change', label: 'Status change' },
  ];
  const orderActivityTypeLabel = (type: string) => ORDER_ACTIVITY_TYPE_OPTIONS.find((o) => o.value === type)?.label || type;

  const loadOrder = useCallback(async () => {
    if (!orderId || orderId < 1) {
      setLoading(false);
      navigate('/orders');
      return;
    }
    setLoading(true);
    try {
      const o = await marketingAPI.getOrder(orderId);
      setOrder(o);
      setEditForm({
        status_id: o.status_id ?? undefined,
        order_value: o.order_value ?? undefined,
        expected_delivery_at: o.expected_delivery_at ?? undefined,
        notes: o.notes ?? undefined,
      });
      const acts = await marketingAPI.getOrderActivities(orderId);
      setActivities(acts);
      if (o.lead_id) {
        marketingAPI.getLeadActivities(o.lead_id)
          .then((leadActivities) => {
            const files: { att: LeadActivityAttachment; activity: LeadActivity }[] = [];
            for (const activity of leadActivities) {
              for (const att of (activity.attachments || [])) {
                files.push({ att, activity });
              }
            }
            setLeadFiles(files);
          })
          .catch(() => setLeadFiles([]));
      }
    } catch (e: any) {
      showToast(e?.message || 'Failed to load order', 'error');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  }, [orderId, navigate, showToast]);

  useEffect(() => {
    if (leadIdFromUrl != null && leadIdFromUrl > 0) {
      setCreateLeadId(leadIdFromUrl);
    }
  }, [leadIdFromUrl]);

  useEffect(() => {
    if (isNew) {
      setLoading(false);
      marketingAPI.getSeries({ page: 1, page_size: 100, is_active: true }).then((r) => setCreateSeriesList(r.items ?? [])).catch(() => setCreateSeriesList([]));
      marketingAPI.getOrderStatuses({ is_active: true }).then(setStatuses).catch(() => setStatuses([]));
      marketingAPI.getLeadStatuses({ is_active: true }).then((leadStatuses) => {
        const wonId = leadStatuses.find((s) => s.is_final && !s.is_lost)?.id;
        const loadWon = (items: Lead[]) => {
          if (leadIdFromUrl != null && leadIdFromUrl > 0 && !items.some((l) => l.id === leadIdFromUrl)) {
            marketingAPI.getLead(leadIdFromUrl)
              .then((lead) => setWonLeads([lead, ...items]))
              .catch(() => setWonLeads(items));
          } else {
            setWonLeads(items);
          }
        };
        if (wonId) {
          marketingAPI.getLeads({ status_id: wonId, page_size: 100, include_won_lost: true }).then((r) => loadWon(r.items ?? [])).catch(() => setWonLeads([]));
        } else {
          marketingAPI.getLeads({ page_size: 50 }).then((r) => loadWon(r.items ?? [])).catch(() => setWonLeads([]));
        }
      }).catch(() => setWonLeads([]));
    } else {
      loadOrder();
      marketingAPI.getOrderStatuses({ is_active: true }).then(setStatuses).catch(() => setStatuses([]));
    }
  }, [isNew, loadOrder, location.pathname, leadIdFromUrl]);

  // Arriving from a lead: start the order value at the lead's closed value (the user can still change it)
  useEffect(() => {
    if (!isNew || createLeadId === '' || createOrderValue !== '') return;
    const l = wonLeads.find((x) => x.id === createLeadId);
    if (l?.closed_value) setCreateOrderValue(String(l.closed_value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew, createLeadId, wonLeads]);

  // "Next number" shown under the series box (nothing is used up; the real number is taken on Create)
  useEffect(() => {
    if (!isNew) return;
    let live = true;
    marketingAPI.previewNewOrderSeries(createSeriesCode, createLeadId === '' ? undefined : createLeadId)
      .then((r) => { if (!live) return; setPreviewFailed(false); setSeriesPreview(r); if (createSeriesCode === '') setDefaultSeriesName(r.name ?? ''); })
      .catch(() => { if (live) { setSeriesPreview(null); setPreviewFailed(true); } });
    return () => { live = false; };
  }, [isNew, createSeriesCode, createLeadId]);

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createLeadId === '') {
      showToast('Select a lead', 'error');
      return;
    }
    const lead = wonLeads.find((l) => l.id === createLeadId);
    if (!lead || !lead.domain_id) {
      showToast('Invalid lead or missing domain', 'error');
      return;
    }
    setCreateSubmitting(true);
    try {
      const created = await marketingAPI.createOrder({
        lead_id: createLeadId as number,
        domain_id: lead.domain_id,
        region_id: lead.region_id ?? undefined,
        order_value: createOrderValue !== '' ? Number(createOrderValue) : (lead.closed_value ? Number(lead.closed_value) : undefined),
        series_code: createSeriesCode.trim() || undefined,
      });
      showToast('Order created', 'success');
      navigate(`/orders/${created.id}`);
    } catch (err: any) {
      showToast(err?.message || 'Failed to create order', 'error');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!orderId || !order) return;
    setSaving(true);
    try {
      const updated = await marketingAPI.updateOrder(orderId, {
        status_id: editForm.status_id,
        order_value: editForm.order_value,
        expected_delivery_at: editForm.expected_delivery_at,
        notes: editForm.notes,
        ...(orderValueChanged ? { value_change_reason: valueChangeReason.trim() } : {}),
      });
      setOrder(updated);
      setShowEditModal(false);
      setValueChangeReason('');
      if (orderValueChanged) loadOrder();
      showToast('Order updated', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update order', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId || !activityForm.title.trim()) return;
    const toUpload = activityAttachmentEntries.filter((a) => a.file);
    setActivitySubmitting(true);
    try {
      const created = await marketingAPI.createOrderActivity(orderId, {
        activity_type: activityForm.activity_type,
        title: activityForm.title.trim(),
        description: activityForm.description.trim() || undefined,
        from_status_id: activityForm.from_status_id,
        to_status_id: activityForm.to_status_id,
      });
      if (toUpload.length > 0) {
        await marketingAPI.uploadOrderActivityAttachments(orderId, created.id, toUpload.map((a) => a.file!));
      }
      const acts = await marketingAPI.getOrderActivities(orderId);
      setActivities(acts);
      setActivityForm({ activity_type: 'note', title: '', description: '', from_status_id: undefined, to_status_id: undefined });
      setActivityAttachmentEntries([{ id: crypto.randomUUID(), file: null, title: '' }]);
      showToast('Inquiry added' + (toUpload.length > 0 ? ' with attachments' : ''), 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to add inquiry', 'error');
    } finally {
      setActivitySubmitting(false);
    }
  };

  const handleDeleteActivity = async (activityId: number) => {
    if (!orderId) return;
    try {
      await marketingAPI.deleteOrderActivity(orderId, activityId);
      setActivities((prev) => prev.filter((a) => a.id !== activityId));
      setDeleteActivityId(null);
      showToast('Inquiry removed', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to delete', 'error');
    }
  };

  const startEditActivity = (a: OrderActivity) => {
    setEditingActivityId(a.id);
    setEditActivityForm({ activity_type: a.activity_type, title: a.title, description: a.description || '' });
  };

  const handleSaveEditActivity = async () => {
    if (!orderId || editingActivityId == null || !editActivityForm.title.trim()) return;
    setEditActivitySubmitting(true);
    try {
      const updated = await marketingAPI.updateOrderActivity(orderId, editingActivityId, {
        activity_type: editActivityForm.activity_type,
        title: editActivityForm.title.trim(),
        description: editActivityForm.description.trim() || undefined,
      });
      setActivities((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setEditingActivityId(null);
      showToast('Inquiry updated', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to update inquiry', 'error');
    } finally {
      setEditActivitySubmitting(false);
    }
  };

  const handleUploadAttachmentToActivity = async (activityId: number) => {
    if (!orderId || !addAttachmentFile) return;
    setUploadingAttachmentsForActivityId(activityId);
    try {
      await marketingAPI.uploadOrderActivityAttachments(orderId, activityId, [addAttachmentFile]);
      const acts = await marketingAPI.getOrderActivities(orderId);
      setActivities(acts);
      setAddAttachmentActivityId(null);
      setAddAttachmentFile(null);
      showToast('Attachment added', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Upload failed', 'error');
    } finally {
      setUploadingAttachmentsForActivityId(null);
    }
  };

  const handleDeleteAttachment = async (activityId: number, attachmentId: number) => {
    if (!orderId) return;
    setDeletingAttachmentId(attachmentId);
    try {
      await marketingAPI.deleteOrderActivityAttachment(orderId, activityId, attachmentId);
      setActivities((prev) => prev.map((a) => (a.id === activityId ? { ...a, attachments: (a.attachments || []).filter((att) => att.id !== attachmentId) } : a)));
      showToast('Removed', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to remove', 'error');
    } finally {
      setDeletingAttachmentId(null);
    }
  };

  const handleViewLeadFile = async (activityId: number, attachmentId: number) => {
    if (!order?.lead_id) return;
    try {
      const url = await marketingAPI.getLeadActivityAttachmentUrl(order.lead_id, activityId, attachmentId);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      showToast(err?.message || 'File not found on server', 'error');
    }
  };

  if (isNew) {
    const breadcrumbs = [{ label: 'Orders', href: '/orders' }, { label: 'New Order', href: '/orders/new' }];
    return (
      <PageLayout title="New Order" description="Create an order from a won lead." breadcrumbs={breadcrumbs}>
        <BefButton variant="outline" size="sm" onClick={() => navigate('/orders')} className="mb-4 self-start"><ArrowLeft /> Back to Orders</BefButton>
        {(() => {
          const selectedLead = wonLeads.find((l) => l.id === createLeadId);
          const fromLead = leadIdFromUrl != null && leadIdFromUrl > 0 && !changeLead && !!selectedLead;
          const leadValue = Number(selectedLead?.closed_value ?? 0);
          const valueMissing = !(Number(createOrderValue) > 0) && !(leadValue > 0);
          const differs = Number(createOrderValue) > 0 && leadValue > 0 && Number(createOrderValue) !== leadValue;
          const seriesOptions = [
            { value: '', label: defaultSeriesName ? `Default series: ${defaultSeriesName}` : 'Default series' },
            ...createSeriesList
              .filter((s) => (s.entity_type ?? '').toLowerCase() === 'order' || s.code === 'order_number' || !s.entity_type)
              .map((s) => ({ value: s.code, label: s.name })),
          ];
          const pickLead = (v: number | '') => {
            setCreateLeadId(v);
            const l = wonLeads.find((x) => x.id === v);
            setCreateOrderValue(l?.closed_value ? String(l.closed_value) : '');
          };
          const step = (n: number, title: string, done: boolean) => (
            <h3 className="mb-3 flex items-center gap-2.5 text-base font-semibold text-slate-900">
              <span className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors ${done ? 'bg-emerald-600 text-white' : 'bg-blue-50 text-blue-700'}`}>
                {done ? <Check size={14} /> : n}
              </span>
              {title}
            </h3>
          );
          const sectionClass = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-xs';
          const value = Number(createOrderValue) > 0 ? Number(createOrderValue) : leadValue;
          return (
              <form onSubmit={handleCreateOrder} className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="space-y-3">
                <section className={sectionClass}>
                  {step(1, 'Which won lead is this order for?', !!selectedLead)}
                  {fromLead && selectedLead ? (
                    <div className="flex flex-wrap items-center gap-4 rounded-bf-lg border border-bf-border bg-bf-secondary/40 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-base font-semibold text-slate-900">{selectedLead.series || `#${selectedLead.id}`} - {leadDisplayName(selectedLead)}</p>
                        {leadDisplayCompany(selectedLead) && <p className="truncate text-sm text-slate-600">{leadDisplayCompany(selectedLead)}</p>}
                        <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800">
                          <Calendar size={14} className="shrink-0 text-emerald-600" />
                          {selectedLead.closed_at ? `Won on ${new Date(selectedLead.closed_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}` : 'Won'}
                          {selectedLead.closed_value ? ` - closed value ${Number(selectedLead.closed_value).toLocaleString('en-IN')}` : ''}
                        </p>
                      </div>
                      <BefButton type="button" variant="ghost" size="sm" onClick={() => setChangeLead(true)}>Change lead</BefButton>
                    </div>
                  ) : (
                    <BefSelect
                      label={leadIdFromUrl ? 'Pick another won lead' : 'Won lead'}
                      hint="Only leads already marked Won are listed. Orders are created from won leads."
                      value={createLeadId === '' ? '' : String(createLeadId)}
                      onChange={(v) => pickLead(v == null || v === '' ? '' : Number(v))}
                      options={wonLeads.map((l) => ({ value: String(l.id), label: `${l.series || `#${l.id}`} - ${leadDisplayName(l)}${leadDisplayCompany(l) ? ` (${leadDisplayCompany(l)})` : ''}` }))}
                      placeholder="Search and pick a won lead"
                      searchable
                      clearable={false}
                      required
                    />
                  )}
                </section>

                <section className={sectionClass}>
                  {step(2, 'Order value', !valueMissing)}
                  <BefCurrency
                    allowDecimal
                    label="Order value"
                    value={createOrderValue}
                    onChange={(raw) => setCreateOrderValue(raw)}
                    placeholder={leadValue > 0 ? String(leadValue) : undefined}
                    error={createLeadId !== '' && valueMissing ? 'The lead has no value, so enter the order value' : undefined}
                  />
                  <p className={`mt-2 rounded-bf-md border px-3 py-2 text-sm ${differs ? 'border-amber-200 bg-amber-50 text-amber-900' : leadValue > 0 ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
                    {differs
                      ? <><b>Different from the lead's won value ({leadValue.toLocaleString('en-IN')}).</b> This new value will also be saved back on the lead, so your target counts it.</>
                      : leadValue > 0
                        ? <><b>Using the lead's won value.</b> Leave it as it is, or change it only if the order value is different from the lead's.</>
                        : <><b>The lead has no value</b> (for example, it was reset after an earlier order was deleted). Enter the order value. It is also saved back on the lead, so your target counts it again.</>}
                  </p>
                </section>

                <section className={sectionClass}>
                  {step(3, 'Order number', !!selectedLead && !!seriesPreview?.value)}
                  <BefSelect
                    label="Number series"
                    value={createSeriesCode}
                    onChange={(val) => setCreateSeriesCode(val != null && val !== '' ? String(val) : '')}
                    options={seriesOptions}
                    placeholder="Default series"
                    searchable={seriesOptions.length > 8}
                    clearable={false}
                  />
                  <p className="mt-2 text-sm text-slate-600">
                    {seriesPreview?.value ? <>Next order number: <b className="text-slate-900">{seriesPreview.value}</b>. </> : previewFailed ? "The next number could not be shown right now, but it is still given when you create the order. " : 'No series is set up for orders yet, so the order will be created without a number. '}
                    The number is fixed when you click Create Order and cannot be changed later. Leave on the default unless you were told to use another series.
                  </p>
                </section>

                </div>

                <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:sticky lg:top-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">This order</p>
                  <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{value > 0 ? `₹${value.toLocaleString('en-IN')}` : '—'}</p>
                  <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Lead</dt><dd className="truncate font-semibold text-slate-800">{selectedLead ? leadDisplayName(selectedLead) : 'Not picked'}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-slate-500">Number</dt><dd className="truncate font-semibold text-slate-800">{seriesPreview?.value || '—'}</dd></div>
                  </dl>
                  <div className="mt-5 grid gap-2">
                    <BefButton type="submit" loading={createSubmitting} disabled={createSubmitting || createLeadId === '' || valueMissing}>Create Order</BefButton>
                    <BefButton type="button" variant="outline" onClick={() => navigate('/orders')}>Cancel</BefButton>
                  </div>
                </aside>
              </form>
          );
        })()}
      </PageLayout>
    );
  }

  if (loading || !order) {
    return (
      <PageLayout title="Order" breadcrumbs={[{ label: 'Orders', href: '/orders' }]}>
        <div className="py-12 text-center text-slate-500">Loading...</div>
      </PageLayout>
    );
  }

  const lead = order.lead;
  // the list endpoint fills the work order / job counts; on this page they come from the setup box (live)
  const progressOrder = { ...order, work_order_count: setupCounts?.wo ?? order.work_order_count ?? 0, job_count: setupCounts?.jobs ?? order.job_count ?? 0 };
  const nextPipe = orderPipes(progressOrder).find((p) => p.state !== 'done');
  const breadcrumbs = [
    { label: 'Orders', href: '/orders' },
    { label: order.series || `Order #${order.id}`, href: `/orders/${order.id}` },
  ];

  return (
    <PageLayout title={order.series || `Order #${order.id}`} description="Order detail and inquiry log." breadcrumbs={breadcrumbs}>
      <BefButton variant="outline" size="sm" onClick={() => navigate('/orders')} className="mb-4 self-start"><ArrowLeft /> Back to Orders</BefButton>

      <Card noPadding className="mb-4 !min-h-0 overflow-hidden" contentClassName="!p-0">
        {(() => {
          // PO = the file(s) attached when the lead was marked Won (status-change entries), not the quotations
          const poFiles = leadFiles.filter(({ att, activity }) => !att.is_quotation && activity.to_status_id != null);
          return (
            <>
              <LeadHeader
                name={lead ? leadDisplayName(lead) : order.series || `Order #${order.id}`}
                company={(lead && leadDisplayCompany(lead)) || ''}
                status={order.status_option?.label ?? order.status ?? '—'}
                statusColor={order.status_option?.hex_color}
              >
                {canDelete && (
                  <Button variant="outline" size="sm" className="text-rose-600 border-rose-200 hover:bg-rose-50" leftIcon={<Trash2 size={14} />} onClick={() => setShowDeleteOrderConfirm(true)}>
                    Delete order
                  </Button>
                )}
              </LeadHeader>
              <div className="grid gap-1 px-2 py-2 sm:grid-cols-2 lg:grid-cols-4">
                <Fact label="From lead">
                  {lead ? (
                    <button type="button" className="text-sm font-semibold text-blue-600 hover:underline" onClick={() => navigate(`/leads/${lead.id}/edit`)}>
                      {lead.series || `#${lead.id}`} – {leadDisplayName(lead)}
                    </button>
                  ) : '—'}
                </Fact>
                <Fact label="Value"><span className="text-lg font-bold tabular-nums">{order.order_value != null ? `₹${Number(order.order_value).toLocaleString('en-IN')}` : '—'}</span></Fact>
                <Fact label="Created">{order.created_at ? new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '—'}</Fact>
                <Fact label="PO file">
                  {poFiles.length === 0 ? <span className="text-slate-500">No PO file</span> : (
                    <ul className="space-y-1">
                      {poFiles.map(({ att, activity }) => (
                        <li key={att.id} className="flex items-center gap-2">
                          <FileText size={16} className="shrink-0 text-blue-500" />
                          <span className="min-w-0 truncate">{att.file_name}</span>
                          {att.media_exists === false ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-red-200 bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-600"><AlertTriangle size={12} /> Missing</span>
                          ) : (
                            <button type="button" onClick={() => handleViewLeadFile(activity.id, att.id)} className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"><Eye size={12} /> Open</button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </Fact>
              </div>
            </>
          );
        })()}
      </Card>

      <Card className="mb-4 !min-h-0" contentClassName="!p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">Order progress</h3>
          <span className="text-sm text-slate-600">{nextPipe ? <>Next: <b className="text-slate-900">{STAGE_LABEL[nextPipe.key]}</b></> : 'All steps done'}</span>
        </div>
        <OrderPipeline order={progressOrder} />
      </Card>

      {order && <OrderTermsCard order={order} onChange={setOrder} showToast={showToast} />}
      {order && <OrderSetupCard order={order} showToast={showToast} onCounts={(wo, jobs) => setSetupCounts({ wo, jobs })} />}

      <OrderHistory activities={activities} onDownload={(aid, attId, name) => orderId && marketingAPI.downloadOrderActivityAttachment(orderId, aid, attId, name)} />

      <ConfirmModal
        isOpen={deleteActivityId !== null}
        onClose={() => setDeleteActivityId(null)}
        onConfirm={() => { if (deleteActivityId != null) void handleDeleteActivity(deleteActivityId); }}
        title="Delete inquiry?"
        message="This action cannot be undone."
      />

      {canDelete && (
        <ConfirmModal
          isOpen={showDeleteOrderConfirm}
          onClose={() => setShowDeleteOrderConfirm(false)}
          onConfirm={async () => {
            if (!orderId) return;
            try {
              await marketingAPI.deleteOrder(orderId);
              showToast('Order deleted', 'success');
              navigate('/orders');
            } catch (e: any) {
              showToast(e?.message || 'Failed to delete order', 'error');
            } finally {
              setShowDeleteOrderConfirm(false);
            }
          }}
          title="Delete order?"
          message={order?.order_value ? `This order will be permanently removed, and its value (₹${Number(order.order_value).toLocaleString('en-IN')}) will be taken off the target. This action cannot be undone.` : 'This order will be permanently removed. This action cannot be undone.'}
          confirmLabel="Delete"
          variant="danger"
        />
      )}

      <Modal isOpen={showEditModal} onClose={closeEditModal} title="Edit order">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              value={editForm.status_id ?? ''}
              onChange={(e) => setEditForm((f) => ({ ...f, status_id: e.target.value === '' ? undefined : Number(e.target.value) }))}
            >
              <option value="">—</option>
              {statuses.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
          <CurrencyInput
            allowDecimal
            label="Order value"
            value={editForm.order_value != null ? String(editForm.order_value) : ''}
            onChange={(raw) => setEditForm((f) => ({ ...f, order_value: raw === '' ? undefined : Number(raw) }))}
          />
          {orderValueChanged && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Reason for changing the value <span className="text-rose-500">*</span></label>
              <textarea
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
                rows={3}
                value={valueChangeReason}
                onChange={(e) => setValueChangeReason(e.target.value)}
                placeholder="Why is the order value being changed? (at least 100 characters)"
              />
              <p className={`mt-1 text-xs ${valueReasonMissing ? 'text-rose-600' : 'text-emerald-600'}`}>
                {valueChangeReason.trim().length} / {VALUE_REASON_MIN_CHARS} characters
              </p>
              <p className="mt-1 text-xs text-slate-500">The lead's closed value changes by the same amount, so the target follows.</p>
            </div>
          )}
          <DatePicker
            label="Expected delivery (date)"
            value={editForm.expected_delivery_at ? new Date(editForm.expected_delivery_at).toISOString().slice(0, 10) : ''}
            onChange={(v) => setEditForm((f) => ({ ...f, expected_delivery_at: v ? new Date(v).toISOString() : undefined }))}
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
            <textarea
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              rows={3}
              value={editForm.notes ?? ''}
              onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSaveEdit} isLoading={saving} disabled={valueReasonMissing}>Save</Button>
            <Button variant="outline" size="sm" onClick={closeEditModal}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </PageLayout>
  );
};
