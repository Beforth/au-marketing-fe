import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Edit, ArrowLeft, Save, X, Upload, FileText, Eye, Plus, Trash2, CalendarCheck, Download, FileDown } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { Select } from '../components/ui/Select';
import { AsyncSelect } from '../components/ui/AsyncSelect';
import { DatePicker } from '../components/ui/DatePicker';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { PdfPreviewModal } from '../components/ui/PdfPreviewModal';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { MultiCombobox } from '../components/ui/MultiCombobox';
import { Combobox } from '../components/ui/Combobox';
import { EventAnalysis } from '../components/events/EventAnalysis';
import { SegmentToggle } from '../components/ui/SegmentToggle';
import { PageLayout } from '../components/layout/PageLayout';
import { useCanSeeEventAmounts } from '../hooks/useCanSeeEventAmounts';
import { EVENT_TYPE_LABEL, differencePercent, eventCostCategories, withEntryIds, newEntryId, stayAmount, stayRoomsTotal, planTotal, differenceText, eventReportDoc, downloadExcel, printPdf } from '../lib/event-costs';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import {
  marketingAPI, ExhibitionEvent, Installment, StallVendor,
  BannerSource, EventType, EventUpdateInput, BudgetPlan, TravelTrip, TravelMode, HotelStay, MachineTransport, CostEntry, PriceSuggestion,
} from '../lib/marketing-api';

const TAB_LABELS: Record<TabKey, string> = {
  overview: 'Overview', employees: 'Employees', space_booking: 'Space Booking', stall_design: 'Stall Design', banner_design: 'Banner Design',
  table_booking: 'Table Booking', travel: 'Travel', machine_transport: 'Machine Transport', hotel: 'Hotel', gifting: 'Gifting',
  food: 'Food', supplies: 'Exhibition Supplies', other_expense: 'Other Expense', seminar_booking: 'Seminar Booking', speaker: 'Speaker Expense', analysis: 'Analysis',
};

/** Two rows: these groups across the top, and the tabs of the open group under them. A group with one tab has no second row. */
type TabGroup = { key: string; label: string; tabs: TabKey[] };
const TAB_GROUPS_EXHIBITION: TabGroup[] = [
  { key: 'overview', label: 'Overview', tabs: ['overview'] },
  { key: 'booking', label: 'Booking & Design', tabs: ['space_booking', 'stall_design', 'banner_design'] },
  { key: 'people', label: 'People', tabs: ['employees', 'travel', 'hotel'] },
  { key: 'costs', label: 'Costs', tabs: ['machine_transport', 'food', 'supplies', 'other_expense', 'gifting'] },
  { key: 'analysis', label: 'Analysis', tabs: ['analysis'] },
];
const TAB_GROUPS_ROADSHOW: TabGroup[] = [
  { key: 'overview', label: 'Overview', tabs: ['overview'] },
  { key: 'booking', label: 'Booking', tabs: ['space_booking', 'table_booking'] },
  { key: 'people', label: 'People', tabs: ['employees', 'travel', 'hotel'] },
  { key: 'costs', label: 'Costs', tabs: ['food', 'supplies', 'other_expense', 'gifting'] },
  { key: 'analysis', label: 'Analysis', tabs: ['analysis'] },
];

const TAB_GROUPS_SEMINAR: TabGroup[] = [
  { key: 'overview', label: 'Overview', tabs: ['overview'] },
  { key: 'booking', label: 'Seminar', tabs: ['seminar_booking', 'speaker'] },
  { key: 'people', label: 'People', tabs: ['employees', 'travel', 'hotel'] },
  { key: 'costs', label: 'Costs', tabs: ['food', 'supplies', 'other_expense', 'gifting'] },
  { key: 'analysis', label: 'Analysis', tabs: ['analysis'] },
];
const GROUPS_BY_TYPE = { exhibition: TAB_GROUPS_EXHIBITION, roadshow: TAB_GROUPS_ROADSHOW, seminar: TAB_GROUPS_SEMINAR } as const;

/** Food, Exhibition Supplies and Other Expense: each is a list of {note, amount} with optional files. */
const COST_KINDS = {
  food: { label: 'Food', entries: 'food_entries', docs: 'food_documents', file: 'food_document', notePlaceholder: 'e.g. Lunch for the team' },
  supply: { label: 'Exhibition Supplies', entries: 'supply_entries', docs: 'supply_documents', file: 'supply_document', notePlaceholder: 'e.g. Brochure stands' },
  other: { label: 'Other Expense', entries: 'other_entries', docs: 'other_documents', file: 'other_document', notePlaceholder: 'e.g. Parking' },
  speaker: { label: 'Speaker Expense', entries: 'speaker_entries', docs: 'speaker_documents', file: 'speaker_document', notePlaceholder: 'e.g. Keynote, travel included' },
} as const;
type CostKind = keyof typeof COST_KINDS;
const COST_TAB: Record<string, CostKind> = { food: 'food', supplies: 'supply', other_expense: 'other', speaker: 'speaker' };

const BANNER_SOURCE_OPTIONS: { value: BannerSource; label: string }[] = [
  { value: 'stall_vendor', label: 'From Stall Vendor' },
  { value: 'own', label: 'Own Design' },
];

type TabKey = 'overview' | 'employees' | 'space_booking' | 'stall_design' | 'banner_design' | 'table_booking' | 'travel' | 'machine_transport' | 'hotel' | 'gifting' | 'food' | 'supplies' | 'other_expense' | 'seminar_booking' | 'speaker' | 'analysis';

const EDITABLE_KEYS = [
  'space_booking_vendor', 'space_booking_area', 'space_booking_rate', 'space_booking_amount', 'space_booking_installments',
  'stall_vendors', 'stall_selected_vendor_id', 'stall_po_created', 'banner_design_source', 'banner_cost',
  'table_booking_venue', 'table_booking_count', 'table_booking_cost_per_table',
  'travel_days_before', 'travel_employee_ids', 'travel_cost', 'hotel_name', 'hotel_employee_ids', 'hotel_cost',
  'local_travel_entries', 'gifting_entries', 'travel_trips', 'hotel_stays',
] as const;

/** Files that belong to one entry (payment, trip, hotel): list name on the event. */
const ENTRY_FILE_LISTS = { space_invoice: 'space_invoices', trip_ticket: 'trip_tickets', trip_invoice: 'trip_invoices', hotel_invoice: 'hotel_invoices', machine_document: 'machine_documents', speaker_document: 'speaker_documents', food_document: 'food_documents', supply_document: 'supply_documents', other_document: 'other_documents' } as const;
type EntryFileType = keyof typeof ENTRY_FILE_LISTS;
type StagedFile = { file: File; type: EntryFileType }; // picked in the popup, uploaded after the entry is saved
const TRAVEL_MODES: { value: TravelMode; label: string }[] = [
  { value: 'flight', label: 'Flight' }, { value: 'train', label: 'Train' }, { value: 'bus', label: 'Bus' },
];

/** Fields typed on screen that differ from the saved copy. */
function pendingChanges(saved: ExhibitionEvent | null, current: ExhibitionEvent): EventUpdateInput {
  const out: Record<string, unknown> = {};
  if (saved) {
    for (const key of EDITABLE_KEYS) {
      if (JSON.stringify(current[key]) !== JSON.stringify(saved[key])) out[key] = current[key];
    }
  }
  return out as EventUpdateInput;
}

/** Drop untouched new rows and keep the space payment status in step with the instalments. */
function withDerived(current: ExhibitionEvent, fields: EventUpdateInput): EventUpdateInput {
  const out = { ...fields };
  if (out.local_travel_entries) {
    out.local_travel_entries = out.local_travel_entries.filter((e) => e.note || e.amount || e.employee_ids?.length
      || current.local_travel_proofs?.some((p) => p.entry_index === e.id));
  }
  if (out.hotel_stays) { out.hotel_name = ''; out.hotel_employee_ids = []; } // the old single hotel now lives in the stays
  if (out.gifting_entries) out.gifting_entries = out.gifting_entries.filter((e) => e.name || e.count || e.amount);
  if (out.space_booking_installments || out.space_booking_amount !== undefined) {
    const paid = (out.space_booking_installments || current.space_booking_installments || [])
      .filter((e) => e.paid).reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const total = out.space_booking_amount ?? current.space_booking_amount ?? 0;
    out.space_booking_paid_amount = paid;
    out.space_booking_payment_status = paid <= 0 ? 'pending' : paid >= total ? 'completed' : 'partial';
  }
  return out;
}

export const EventDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showToast } = useApp();
  const canView = useAppSelector(selectHasPermission('marketing.view_events'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_events'));
  const showMoney = useCanSeeEventAmounts();
  // Saved hotel and gift prices (Events > Price Book), offered while filling a hotel or gift so nobody types them twice
  const [priceBook, setPriceBook] = useState<PriceSuggestion[]>([]);
  useEffect(() => {
    if (canEdit) marketingAPI.getPriceSuggestions().then(setPriceBook).catch(() => {});
  }, [canEdit]);

  const [event, setEvent] = useState<ExhibitionEvent | null>(null);
  // the open tab lives in the address (?tab=hotel), so a refresh or a shared link stays on it
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab') === 'local_travel' ? 'travel' : searchParams.get('tab'); // old link
  const groups = (GROUPS_BY_TYPE[event?.type ?? 'exhibition'])
    .map((g) => ({ ...g, tabs: g.tabs.filter((t) => showMoney || t !== 'analysis') })) // Analysis needs the amounts permission
    .filter((g) => g.tabs.length > 0);
  const activeTab: TabKey = groups.some((g) => g.tabs.includes(tabParam as TabKey)) ? (tabParam as TabKey) : 'overview';
  const setActiveTab = (key: TabKey) => setSearchParams((prev) => {
    const next = new URLSearchParams(prev);
    if (key === 'overview') next.delete('tab'); else next.set('tab', key);
    return next;
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadingName, setUploadingName] = useState<string | null>(null);

  const [previewFile, setPreviewFile] = useState<{ url: string; name: string } | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [tripDraft, setTripDraft] = useState<{ index: number | null; data: TravelTrip; staged: StagedFile[] } | null>(null);
  const [stayDraft, setStayDraft] = useState<{ index: number | null; data: HotelStay; staged: StagedFile[] } | null>(null);
  const [removeEntry, setRemoveEntry] = useState<{ kind: 'trip' | 'hotel' | 'machine' | CostKind; index: number } | null>(null);
  const [costDraft, setCostDraft] = useState<{ kind: CostKind; index: number | null; data: CostEntry; staged: StagedFile[] } | null>(null);
  const [machineDraft, setMachineDraft] = useState<{ index: number | null; data: MachineTransport; staged: StagedFile[] } | null>(null);
  const [invoiceToRemove, setInvoiceToRemove] = useState<{ id: number; file_name: string } | null>(null);
  const [vendorModalOpen, setVendorModalOpen] = useState(false);
  const [newVendorName, setNewVendorName] = useState('');
  const [editingTravelIdx, setEditingTravelIdx] = useState<number | null>(null);
  const [editingGiftIdx, setEditingGiftIdx] = useState<number | null>(null);

  const employeeCacheRef = useRef<Map<number, string>>(new Map());
  const nextVendorIdRef = useRef(1);
  const savedRef = useRef<ExhibitionEvent | null>(null); // last copy known to be on the server
  const pendingRef = useRef<{ id: number; fields: EventUpdateInput } | null>(null);

  const loadEvent = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const ev = withEntryIds(await marketingAPI.getEvent(parseInt(id)));

      // Resolve employee names into cache before rendering (avoid Employee #N flicker)
      const allIds = new Set([
        ...(ev.selected_employee_ids || []),
        ...(ev.travel_employee_ids || []),
        ...(ev.hotel_employee_ids || []),
        ...(ev.travel_tickets || []).map(t => t.employee_id ?? t.vendor_id).filter((e): e is number => e != null),
      ]);
      if (allIds.size > 0) {
        try {
          const names = await marketingAPI.getEmployeeNames([...allIds]);
          Object.entries(names).forEach(([empId, name]) => employeeCacheRef.current.set(Number(empId), name));
        } catch {
          // silently fail, fallback shows ID
        }
      }

      // Initialize vendor ID counter past any existing IDs (avoid overflow / collision)
      const maxVendorId = Math.max(0, ...(ev.stall_vendors || []).map(v => v.id));
      nextVendorIdRef.current = maxVendorId + 1;

      savedRef.current = ev;
      setEvent(ev);
    } catch (error: any) {
      showToast(error.message || 'Failed to load event', 'error');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast]);

  useEffect(() => { if (canView) loadEvent(); }, [canView, loadEvent]);

  // Leads attributed to this exhibition (for the Analysis tab ROI view)
  const [attribution, setAttribution] = useState<import('../lib/marketing-api').EventLeadAttribution | null>(null);
  useEffect(() => {
    if (!canView || !id) return;
    marketingAPI.getEventLeadAttribution(parseInt(id))
      .then(setAttribution)
      .catch(() => setAttribution(null));
  }, [canView, id]);

  const handleEndEvent = async () => {
    if (!event) return;
    if (!(await flush())) return;
    try {
      const updated = await marketingAPI.endEvent(event.id);
      savedRef.current = null;
      pendingRef.current = null;
      setEvent(withEntryIds(updated));
      showToast('Event ended successfully', 'success');
      setConfirmEnd(false);
    } catch (error: any) {
      showToast(error.message || 'Failed to end event', 'error');
    }
  };

  const updateField = async (fields: EventUpdateInput) => {
    if (!event || !canEdit) return false;
    // Always include unsaved edits from every tab, so the server reply never wipes them.
    const payload = withDerived(event, { ...pendingChanges(savedRef.current, event), ...fields });
    setSaving(true);
    try {
      const updated = withEntryIds(await marketingAPI.updateEvent(event.id, payload));
      savedRef.current = updated;
      setEvent(updated);
      showToast('Saved successfully', 'success');
      return true;
    } catch (error: any) {
      showToast(error.message || 'Failed to save', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  /** Save anything unsaved. False means saving failed, so stay where you are. */
  const flush = async () => {
    if (!event || !canEdit || event.status === 'ended') return true;
    if (Object.keys(pendingChanges(savedRef.current, event)).length === 0) return true;
    return updateField({});
  };

  const switchTab = async (key: TabKey) => {
    if (saving || key === activeTab || !(await flush())) return;
    setEditingTravelIdx(null);
    setEditingGiftIdx(null);
    setActiveTab(key);
  };

  const leaveTo = async (path: string) => {
    if (await flush()) {
      pendingRef.current = null;
      navigate(path);
    }
  };

  // Unsaved edits: save them if the page is left another way (side menu, breadcrumbs), warn on refresh/close.
  useEffect(() => {
    const fields = event && canEdit && event.status !== 'ended' ? pendingChanges(savedRef.current, event) : {};
    pendingRef.current = event && Object.keys(fields).length ? { id: event.id, fields: withDerived(event, fields) } : null;
  }, [event, canEdit]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (pendingRef.current) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (pending) {
        marketingAPI.updateEvent(pending.id, pending.fields)
          .catch(() => showToast('Your last event changes could not be saved', 'error'));
      }
    };
  }, [id, showToast]);

  const handleFileUpload = async (fileType: 'stall_design' | 'banner_design' | 'travel_ticket' | 'local_travel_proof' | EntryFileType, file: File, vendorId?: number, entryIndex?: number) => {
    if (!event) return;
    setUploadProgress(0);
    setUploadingName(file.name);
    try {
      const result = await marketingAPI.uploadEventFile(event.id, fileType, file, vendorId, setUploadProgress, entryIndex);
      const createdAt = new Date().toISOString();
      if (fileType in ENTRY_FILE_LISTS) {
        const list = ENTRY_FILE_LISTS[fileType as EntryFileType];
        const newFile = { id: result.id, vendor_id: null, file_name: result.file_name, file_url: result.file_url, revision_no: 1, is_selected: false, created_at: createdAt, entry_index: entryIndex };
        setEvent((prev) => prev && { ...prev, [list]: [...(prev[list] || []), newFile] });
      } else if (fileType === 'local_travel_proof') {
        const newFile = { id: result.id, file_name: result.file_name, file_url: result.file_url, entry_index: entryIndex };
        setEvent((prev) => prev && { ...prev, local_travel_proofs: [...(prev.local_travel_proofs || []), newFile] });
      } else if (fileType === 'stall_design' || fileType === 'banner_design') {
        const existing = fileType === 'stall_design' ? event.stall_design_files.filter(f => f.vendor_id === vendorId) : event.banner_design_files || [];
        const newFile = {
          id: result.id,
          vendor_id: vendorId ?? null,
          file_name: result.file_name,
          file_url: result.file_url,
          revision_no: Math.max(0, ...existing.map((f) => f.revision_no)) + 1,
          is_selected: false,
          created_at: createdAt,
        };
        if (fileType === 'stall_design') {
          setEvent((prev) => prev && { ...prev, stall_design_files: [...(prev.stall_design_files || []), newFile] });
        } else {
          setEvent((prev) => prev && { ...prev, banner_design_files: [...(prev.banner_design_files || []), newFile] });
        }
      } else if (fileType === 'travel_ticket') {
        const newTicket = {
          id: result.id,
          employee_id: vendorId ?? 0,
          file_name: result.file_name,
          file_url: result.file_url,
          created_at: createdAt,
        };
        setEvent((prev) => prev && { ...prev, travel_tickets: [...(prev.travel_tickets || []), newTicket] });
      }
      showToast('File uploaded successfully', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to upload file', 'error');
    } finally {
      setUploadProgress(null);
      setUploadingName(null);
    }
  };

  // Shown next to any upload control while a file is in flight
  const uploadIndicator = (
    uploadProgress !== null ? (
      <div className="flex items-center gap-2 mt-2">
        <div className="w-24 bg-slate-200 rounded-full h-1">
          <div className="bg-blue-600 h-1 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
        </div>
        {uploadingName && (
          <span className="text-xs text-slate-500 truncate max-w-[220px]">
            Uploading {uploadingName}… {uploadProgress}%
          </span>
        )}
      </div>
    ) : null
  );

  const handleViewFile = async (fileId: number) => {
    if (!event) return;
    try {
      const url = await marketingAPI.getEventFileDownloadUrl(event.id, fileId);
      setPreviewFile({ url, name: 'File' });
    } catch (error: any) {
      showToast(error.message || 'Failed to load file', 'error');
    }
  };

  const handleDownloadFile = async (fileId: number, fileName: string) => {
    if (!event) return;
    try {
      await marketingAPI.downloadEventFile(event.id, fileId, fileName);
    } catch (error: any) {
      showToast(error.message || 'Failed to download file', 'error');
    }
  };

  const handleRemoveInvoice = async () => {
    if (!event || !invoiceToRemove) return;
    const fileId = invoiceToRemove.id;
    setInvoiceToRemove(null);
    try {
      await marketingAPI.deleteEventFile(event.id, fileId);
      const keep = <T extends { id: number }>(list?: T[]) => (list || []).filter((f) => f.id !== fileId);
      setEvent((prev) => prev && { ...prev, space_invoices: keep(prev.space_invoices), trip_tickets: keep(prev.trip_tickets), trip_invoices: keep(prev.trip_invoices), hotel_invoices: keep(prev.hotel_invoices), machine_documents: keep(prev.machine_documents), food_documents: keep(prev.food_documents), supply_documents: keep(prev.supply_documents), other_documents: keep(prev.other_documents), speaker_documents: keep(prev.speaker_documents) });
      showToast('File removed', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to remove file', 'error');
    }
  };

  const isEnded = event?.status === 'ended';

  /** Event employees as a dropdown with tick boxes. */
  const empPicker = (selected: number[], onChange: (ids: number[]) => void) => (
    (event?.selected_employee_ids || []).length === 0 ? (
      <p className="text-sm text-slate-400">No employees yet. Add them in the Employees tab.</p>
    ) : (
      <MultiCombobox
        aria-label="Employees"
        placeholder="Select employees"
        disabled={isEnded || !canEdit}
        options={(event?.selected_employee_ids || []).map((id) => ({ value: String(id), label: employeeCacheRef.current.get(id) || `Emp #${id}` }))}
        values={selected.map(String)}
        onChange={(v) => onChange(v.map(Number))}
      />
    )
  );

  const handleSetFinal = async (fileId: number, final: boolean) => {
    if (!event) return;
    try {
      await marketingAPI.setFinalDesign(event.id, fileId, final);
      const apply = (list: ExhibitionEvent['stall_design_files'] = []) => {
        const target = list.find((f) => f.id === fileId);
        return target ? list.map((f) => (f.vendor_id === target.vendor_id ? { ...f, is_selected: final && f.id === fileId } : f)) : list;
      };
      setEvent((prev) => prev && { ...prev, stall_design_files: apply(prev.stall_design_files), banner_design_files: apply(prev.banner_design_files) });
      showToast(final ? 'Marked as final design' : 'Final mark removed', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to update final design', 'error');
    }
  };

  /** Design revisions, newest first. */
  const designList = (files: ExhibitionEvent['stall_design_files']) => (
    <div className="mt-3 space-y-2">
      {[...files].sort((a, b) => b.revision_no - a.revision_no).map((file, i) => (
        <div key={file.id} className={`flex flex-wrap items-center gap-3 p-2 rounded-lg border text-sm ${file.is_selected ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
          <span className="w-12 shrink-0 font-semibold text-slate-700">Rev {file.revision_no}</span>
          <FileText size={14} className="shrink-0 text-slate-400" />
          <span className="min-w-0 max-w-[320px] truncate text-slate-700" title={file.file_name}>{file.file_name}</span>
          {i === 0 && <Badge variant="default" className="text-[10px]">Latest</Badge>}
          {file.is_selected && <Badge variant="success" className="text-[10px]">Final</Badge>}
          <span className="text-xs text-slate-400">{file.created_at ? new Date(file.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}</span>
          <div className="ml-auto flex items-center gap-1">
            {canEdit && !isEnded && (
              <Button size="sm" variant="outline" onClick={() => handleSetFinal(file.id, !file.is_selected)}>
                {file.is_selected ? 'Remove Final' : 'Mark as Final'}
              </Button>
            )}
            <button type="button" onClick={() => handleViewFile(file.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Preview" aria-label={`Preview revision ${file.revision_no}`}><Eye size={14} /></button>
            <button type="button" onClick={() => handleDownloadFile(file.id, file.file_name)} className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded" title="Download" aria-label={`Download revision ${file.revision_no}`}><Download size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  );

  if (loading || !event) {
    return (
      <PageLayout title="Event Details" breadcrumbs={[{ label: 'Events', href: '/events' }, { label: 'Loading...' }]}>
        <Card><div className="text-center py-12"><div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /><p className="mt-4 text-slate-600">Loading event...</p></div></Card>
      </PageLayout>
    );
  }

  const overviewTab = (
    <div className="space-y-6">
      <Card>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Name</p>
            <p className="text-lg font-bold text-slate-900 mt-1">{event.name}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Location</p>
            <p className="text-lg font-bold text-slate-900 mt-1">{event.location}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Start Date</p>
            <p className="text-sm font-medium text-slate-700 mt-1">{new Date(event.start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">End Date</p>
            <p className="text-sm font-medium text-slate-700 mt-1">{new Date(event.end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Type</p>
            <Badge variant={event.type === 'exhibition' ? 'success' : 'default'} className="mt-1">{EVENT_TYPE_LABEL[event.type]}</Badge>
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Status</p>
            <Badge variant={event.status === 'active' ? 'success' : 'default'} className="mt-1">{event.status === 'active' ? 'Active' : 'Ended'}</Badge>
          </div>
        </div>
      </Card>

      {event.status === 'active' && canEdit && (
        <div className="flex justify-end">
          <Button variant="danger" onClick={() => setConfirmEnd(true)} leftIcon={<CalendarCheck size={14} />}>
            End Event
          </Button>
        </div>
      )}
    </div>
  );

  const spaceBookingTab = (
    <div className="space-y-4">
      <Card>
        <div className="grid grid-cols-2 gap-4">
          <Input label={`${EVENT_TYPE_LABEL[event.type]} Name`} value={event.name} disabled />
          <CurrencyInput label={`${event.type === 'seminar' ? 'Seminar' : 'Space'} booking cost (₹)`} hint="Total finalised with the venue" value={event.space_booking_amount ? String(event.space_booking_amount) : ''} onChange={(raw) =>
          // area and price belong to the Budget Plan; clearing them stops the server recalculating this amount
          setEvent({ ...event, space_booking_amount: Number(raw || 0), space_booking_area: 0, space_booking_rate: 0 })
        } disabled={isEnded || !canEdit} placeholder="0" />
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Payment Status</label>
            {(() => {
              const totalPaid = (event.space_booking_installments || [])
                .filter(e => e.paid)
                .reduce((s, e) => s + (Number(e.amount) || 0), 0);
              const totalAmount = event.space_booking_amount || 0;
              const status = totalPaid <= 0 ? 'pending' : totalPaid >= totalAmount ? 'completed' : 'partial';
              const badge = status === 'completed'
                ? { variant: 'success' as const, label: 'Completed' }
                : status === 'partial'
                  ? { variant: 'warning' as const, label: 'Partial' }
                  : { variant: 'default' as const, label: 'Pending' };
              return <Badge variant={badge.variant} className="text-xs">{badge.label}</Badge>;
            })()}
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-slate-700">Payment Entries</label>
            {canEdit && !isEnded && (
              <Button size="sm" variant="outline" onClick={() => setEvent({ ...event, space_booking_installments: [...(event.space_booking_installments || []), { id: newEntryId(event.space_booking_installments || []), due_date: '', amount: 0, paid: false }] })} leftIcon={<Plus size={12} />}>
                Add Payment Entry
              </Button>
            )}
          </div>

          {/* Summary bar */}
          {(() => {
            const totalPaid = (event.space_booking_installments || [])
              .filter(e => e.paid)
              .reduce((s, e) => s + (Number(e.amount) || 0), 0);
            const totalAmount = event.space_booking_amount || 0;
            const remaining = Math.max(0, totalAmount - totalPaid);
            return (
              <div className="flex items-center gap-6 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-sm">
                <span className="text-slate-600">Total Amount: <strong className="text-slate-900">₹{totalAmount.toLocaleString('en-IN')}</strong></span>
                <span className="text-slate-600">Total Paid: <strong className="text-emerald-600">₹{totalPaid.toLocaleString('en-IN')}</strong></span>
                <span className="text-slate-600">Remaining: <strong className={remaining > 0 ? 'text-amber-600' : 'text-slate-900'}>₹{remaining.toLocaleString('en-IN')}</strong></span>
              </div>
            );
          })()}

          {uploadIndicator}
          {(!event.space_booking_installments || event.space_booking_installments.length === 0) ? (
            <p className="text-sm text-slate-400">No payment entries added yet.</p>
          ) : (
            <div className="space-y-2">
              {event.space_booking_installments.map((entry, idx) => (
                <div key={entry.id ?? idx} className="flex flex-wrap items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="w-44 shrink-0">
                  <DatePicker value={entry.due_date || ''} onChange={(val) => {
                    const updated = [...(event.space_booking_installments || [])];
                    updated[idx] = { ...updated[idx], due_date: val || '' };
                    setEvent({ ...event, space_booking_installments: updated });
                  }} placeholder="Date" inputSize="sm" showIcon={false} />
                  </div>
                  <CurrencyInput value={entry.amount ? String(entry.amount) : ''} onChange={(raw) => {
                    const updated = [...(event.space_booking_installments || [])];
                    updated[idx] = { ...updated[idx], amount: raw ? parseFloat(raw) : 0 };
                    setEvent({ ...event, space_booking_installments: updated });
                  }} placeholder="Amount" containerClassName="w-32" />
                  <label className="flex items-center gap-2 text-sm whitespace-nowrap">
                    <input type="checkbox" checked={entry.paid} onChange={(e) => {
                      const updated = [...(event.space_booking_installments || [])];
                      updated[idx] = { ...updated[idx], paid: e.target.checked };
                      setEvent({ ...event, space_booking_installments: updated });
                    }} disabled={isEnded || !canEdit} className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500" />
                    Paid
                  </label>
                  {(event.space_invoices || []).filter((f) => f.entry_index === entry.id).map((f) => (
                    <span key={f.id} className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 rounded-md px-2 py-1">
                      <FileText size={12} className="text-slate-400" />
                      <button type="button" onClick={() => handleViewFile(f.id)} className="max-w-[180px] truncate text-blue-600 hover:text-blue-800 underline underline-offset-2" title={f.file_name}>{f.file_name}</button>
                      <button type="button" onClick={() => handleDownloadFile(f.id, f.file_name)} className="text-slate-400 hover:text-slate-600" title="Download" aria-label={`Download ${f.file_name}`}><Download size={12} /></button>
                      {canEdit && !isEnded && (
                        <button type="button" onClick={() => setInvoiceToRemove(f)} className="text-red-400 hover:text-red-600" title="Remove invoice" aria-label={`Remove ${f.file_name}`}><X size={12} /></button>
                      )}
                    </span>
                  ))}
                  {canEdit && !isEnded && (
                    <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1 text-xs text-blue-700 hover:bg-blue-100 focus-within:ring-2 focus-within:ring-blue-500">
                      <Upload size={12} />
                      <span>Upload Invoice</span>
                      <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" disabled={saving || uploadProgress !== null} onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        // the payment entry must be saved first, or its invoice would point at nothing
                        if (file && await flush()) handleFileUpload('space_invoice', file, undefined, entry.id);
                      }} />
                    </label>
                  )}
                  {canEdit && !isEnded && (
                    <button onClick={() => {
                      if ((event.space_invoices || []).some((f) => f.entry_index === entry.id)) { showToast('Remove this entry\'s invoices first', 'error'); return; }
                      setEvent({ ...event, space_booking_installments: event.space_booking_installments.filter((_, i) => i !== idx) });
                    }} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {canEdit && !isEnded && (
          <div className="flex justify-end pt-4 border-t border-slate-200 mt-4">
            <Button onClick={() => updateField({})} disabled={saving} leftIcon={<Save size={14} />}>
              {saving ? 'Saving...' : 'Save Space Booking'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );

  const stallDesignTab = event.type === 'exhibition' ? (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900">Vendors</h3>
          {canEdit && !isEnded && (
            <Button size="sm" variant="outline" onClick={() => { setNewVendorName(''); setVendorModalOpen(true); }} leftIcon={<Plus size={12} />}>
              Add Vendor
            </Button>
          )}
        </div>
        {(!event.stall_vendors || event.stall_vendors.length === 0) ? (
          <p className="text-sm text-slate-400">No vendors added yet.</p>
        ) : (
          <div className="space-y-3">
            {event.stall_vendors.map((vendor) => (
              <div key={vendor.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{vendor.name}</span>
                    {event.stall_selected_vendor_id === vendor.id && (
                      <Badge variant="success">Selected</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {canEdit && !isEnded && event.stall_selected_vendor_id !== vendor.id && (
                      <Button size="sm" variant="outline" onClick={() => updateField({ stall_vendors: event.stall_vendors, stall_selected_vendor_id: vendor.id })}>
                        Select as Winner
                      </Button>
                    )}
                    {canEdit && !isEnded && (
                      <button onClick={() => {
                        setEvent({
                          ...event,
                          stall_vendors: event.stall_vendors.filter(v => v.id !== vendor.id),
                          stall_design_files: event.stall_design_files.filter(f => f.vendor_id !== vendor.id),
                        });
                      }} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mb-3 max-w-xs">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Vendor cost (₹) <span className="font-normal text-slate-400">· what this vendor charged</span></label>
                  <CurrencyInput
                    value={vendor.amount ? String(vendor.amount) : ''}
                    onChange={(raw) => setEvent({
                      ...event,
                      stall_vendors: event.stall_vendors.map(v => v.id === vendor.id ? { ...v, amount: Number(raw || 0) } : v),
                    })}
                    placeholder="Amount"
                    disabled={isEnded || !canEdit}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 shrink-0">
                    <Upload size={12} />
                    <span>Upload Design</span>
                    <input type="file" accept=".pdf" className="hidden" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload('stall_design', file, vendor.id);
                      e.target.value = '';
                    }} disabled={isEnded || !canEdit} />
                  </label>
                  {uploadIndicator}
                </div>

                {designList(event.stall_design_files.filter(f => f.vendor_id === vendor.id))}
              </div>
            ))}
          </div>
        )}

        {event.stall_selected_vendor_id && (
          <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-emerald-800">Selected Vendor: {event.stall_vendors.find(v => v.id === event.stall_selected_vendor_id)?.name}</p>
                <p className="text-xs text-emerald-600 mt-1">PO Status: {event.stall_po_created ? 'PO Created' : 'PO Not Created'}</p>
              </div>
              {canEdit && !isEnded && !event.stall_po_created && (
                <Button size="sm" onClick={() => updateField({ stall_vendors: event.stall_vendors, stall_po_created: true })}>Create PO</Button>
              )}
            </div>
          </div>
        )}

        {canEdit && !isEnded && (
          <div className="flex justify-end pt-4 border-t border-slate-200 mt-4">
            <Button onClick={() => updateField({
              stall_vendors: event.stall_vendors,
              stall_selected_vendor_id: event.stall_selected_vendor_id,
              stall_po_created: event.stall_po_created,
            })} disabled={saving} leftIcon={<Save size={14} />}>
              {saving ? 'Saving...' : 'Save Stall Design'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  ) : null;

  const bannerDesignTab = event.type === 'exhibition' ? (
    <div className="space-y-4">
      <Card>
        <div className="mb-4 max-w-xs">
          <label className="block text-sm font-medium text-slate-700 mb-2">Banner cost (₹) <span className="font-normal text-slate-400">· what you paid for the banner</span></label>
          <CurrencyInput
            value={event.banner_cost ? String(event.banner_cost) : ''}
            onChange={(raw) => setEvent({ ...event, banner_cost: Number(raw || 0) })}
            placeholder="Amount"
            disabled={isEnded || !canEdit}
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">Design Source</label>
          <SegmentToggle<BannerSource>
            options={BANNER_SOURCE_OPTIONS}
            value={event.banner_design_source || 'own'}
            onChange={(val) => setEvent({ ...event, banner_design_source: val })}
          />
          {event.banner_design_source === 'stall_vendor' && event.stall_selected_vendor_id && (
            <p className="text-sm text-slate-500 mt-2">Using designs from selected vendor: {event.stall_vendors.find(v => v.id === event.stall_selected_vendor_id)?.name}</p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 shrink-0">
            <Upload size={12} />
            <span>Upload Banner</span>
            <input type="file" accept=".pdf" className="hidden" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload('banner_design', file);
              e.target.value = '';
            }} disabled={isEnded || !canEdit} />
          </label>
          {uploadIndicator}
        </div>

        {designList(event.banner_design_files || [])}

        {canEdit && !isEnded && (
          <div className="flex justify-end pt-4 border-t border-slate-200 mt-4">
            <Button onClick={() => updateField({ banner_design_source: event.banner_design_source, banner_cost: event.banner_cost || 0 })} disabled={saving} leftIcon={<Save size={14} />}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  ) : null;

  const tableBookingTab = event.type === 'roadshow' ? (
    <div className="space-y-4">
      <Card>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Venue" value={event.table_booking_venue || ''} onChange={(e) => setEvent({ ...event, table_booking_venue: e.target.value })} disabled={isEnded || !canEdit} placeholder="Venue name..." />
          <CurrencyInput label="Table cost (₹)" hint="Total spent on tables" value={event.table_booking_total_cost ? String(event.table_booking_total_cost) : ''} onChange={(raw) => {
            const spent = Number(raw || 0); // ponytail: stored as 1 table x amount, the server multiplies them
            setEvent({ ...event, table_booking_count: spent ? 1 : 0, table_booking_cost_per_table: spent, table_booking_total_cost: spent });
          }} disabled={isEnded || !canEdit} placeholder="0" />
        </div>
        {canEdit && !isEnded && (
          <div className="flex justify-end pt-4 border-t border-slate-200 mt-4">
            <Button onClick={() => updateField({
              table_booking_venue: event.table_booking_venue,
              table_booking_count: event.table_booking_count,
              table_booking_cost_per_table: event.table_booking_cost_per_table,
            })} disabled={saving} leftIcon={<Save size={14} />}>
              {saving ? 'Saving...' : 'Save Table Booking'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  ) : null;

  const trips = event.travel_trips || [];
  const stays = event.hotel_stays || [];
  const machines = event.machine_transports || [];
  const editable = canEdit && !isEnded;
  const hasFiles = (id: number | undefined, ...lists: ({ entry_index?: number }[] | undefined)[]) => lists.some((l) => (l || []).some((f) => f.entry_index === id));
  const nameOf = (id: number) => employeeCacheRef.current.get(id) || `Emp #${id}`;
  const names = (ids: number[] = []) => ids.map(nameOf).join(', ') || 'No one selected';
  const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  const shortDate = (d: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'No date');
  const lbl = 'block text-xs font-semibold text-slate-700 mb-1';
  const latest = (list: PriceSuggestion[]) => list.reduce<PriceSuggestion | null>((a, b) => (!a || b.id > a.id ? b : a), null);
  const sameHotel = (name: string, address: string) => priceBook.filter((e) => e.kind === 'hotel' && e.name.toLowerCase() === name.trim().toLowerCase() && (e.location || '').toLowerCase() === address.trim().toLowerCase());
  const savedHotels = Array.from(new Map(priceBook.filter((e) => e.kind === 'hotel').map((e) => [`${e.name}|${e.location || ''}`, e])).values())
    .map((e) => ({ value: `${e.name}|${e.location || ''}`, label: e.name, description: e.location || undefined }));
  const savedGifts = Array.from(new Map(priceBook.filter((e) => e.kind === 'gift').sort((a, b) => a.id - b.id).map((e) => [e.name.toLowerCase(), e])).values())
    .map((e) => ({ value: e.name, label: e.name, description: `₹${Math.round(e.price).toLocaleString('en-IN')} per piece` }));

  /** Saved files of one trip / hotel as small links (read-only; removing is done from the Edit popup). */
  const savedFiles = (files: { id: number; file_name: string; entry_index?: number }[] | undefined, entryId: number | undefined, kind: string, removable = false) =>
    (files || []).filter((f) => f.entry_index === entryId).map((f) => (
      <span key={f.id} className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 rounded-md px-2 py-1">
        <FileText size={12} className="text-slate-400" />
        <span className="text-slate-400">{kind}:</span>
        <button type="button" onClick={() => handleViewFile(f.id)} className="max-w-[160px] truncate text-blue-600 hover:text-blue-800 underline underline-offset-2" title={f.file_name}>{f.file_name}</button>
        <button type="button" onClick={() => handleDownloadFile(f.id, f.file_name)} className="text-slate-400 hover:text-slate-600" title="Download" aria-label={`Download ${f.file_name}`}><Download size={12} /></button>
        {removable && <button type="button" onClick={() => setInvoiceToRemove(f)} className="text-red-400 hover:text-red-600" title="Remove" aria-label={`Remove ${f.file_name}`}><X size={12} /></button>}
      </span>
    ));

  /** Pick files in a popup: they are uploaded once the entry is saved. */
  const stagePicker = (type: EntryFileType, label: string, staged: StagedFile[], setStaged: (l: StagedFile[]) => void) => (
    <div className="flex flex-wrap items-center gap-2">
      <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1 text-xs text-blue-700 hover:bg-blue-100 focus-within:ring-2 focus-within:ring-blue-500">
        <Upload size={12} /><span>{label}</span>
        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => {
          const picked = Array.from(e.target.files || []).map((file) => ({ file, type }));
          e.target.value = '';
          setStaged([...staged, ...picked]);
        }} />
      </label>
      {staged.map((f, i) => f.type === type && (
        <span key={i} className="inline-flex items-center gap-1.5 text-xs bg-white border border-slate-200 rounded-md px-2 py-1">
          <FileText size={12} className="text-slate-400" />
          <span className="max-w-[160px] truncate text-slate-600" title={f.file.name}>{f.file.name}</span>
          <button type="button" onClick={() => setStaged(staged.filter((_, k) => k !== i))} className="text-red-400 hover:text-red-600" aria-label={`Remove ${f.file.name}`}><X size={12} /></button>
        </span>
      ))}
    </div>
  );

  // ---- trips
  const patchTrip = (patch: Partial<TravelTrip>) => setTripDraft((d) => d && { ...d, data: { ...d.data, ...patch } });
  const saveTrip = async () => {
    if (!tripDraft) return;
    const { index, data, staged } = tripDraft;
    const id = data.id ?? newEntryId(trips);
    const entry = { ...data, id };
    const list = index === null ? [...trips, entry] : trips.map((t, k) => (k === index ? entry : t));
    if (!(await updateField({ travel_trips: list }))) return;
    setTripDraft(null);
    for (const f of staged) await handleFileUpload(f.type, f.file, undefined, id);
  };

  // ---- machine transportation
  const machinesOf = (m: MachineTransport) => m.machines ?? (m.machine ? [m.machine] : []);
  const patchMachine = (patch: Partial<MachineTransport>) => setMachineDraft((d) => d && { ...d, data: { ...d.data, ...patch } });
  const saveMachine = async () => {
    if (!machineDraft) return;
    const { index, data, staged } = machineDraft;
    const id = data.id ?? newEntryId(machines);
    const { machine: _legacy, ...rest } = data;
    const entry = { ...rest, machines: (data.machines || []).map((x) => x.trim()).filter(Boolean), id };
    const list = index === null ? [...machines, entry] : machines.map((m, k) => (k === index ? entry : m));
    if (!(await updateField({ machine_transports: list }))) return;
    setMachineDraft(null);
    for (const f of staged) await handleFileUpload(f.type, f.file, undefined, id);
  };

  // ---- food / exhibition supplies / other expense (same shape, one popup)
  const patchCost = (patch: Partial<CostEntry>) => setCostDraft((d) => d && { ...d, data: { ...d.data, ...patch } });
  const saveCost = async () => {
    if (!costDraft) return;
    const { kind, index, data, staged } = costDraft;
    const c = COST_KINDS[kind];
    const list = event[c.entries] || [];
    const id = data.id ?? newEntryId(list);
    const entry = { ...data, id };
    const next = index === null ? [...list, entry] : list.map((e, k) => (k === index ? entry : e));
    if (!(await updateField({ [c.entries]: next } as EventUpdateInput))) return;
    setCostDraft(null);
    for (const f of staged) await handleFileUpload(f.type, f.file, undefined, id);
  };
  const costEntriesTab = (kind: CostKind) => {
    const c = COST_KINDS[kind];
    const list = event[c.entries] || [];
    return (
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-slate-900">{c.label}</h3>
          {editable && (
            <Button size="sm" variant="outline" leftIcon={<Plus size={12} />} onClick={() => setCostDraft({ kind, index: null, data: { note: '', amount: 0 }, staged: [] })}>
              Add Entry
            </Button>
          )}
        </div>
        {list.length === 0 ? <p className="text-sm text-slate-400">No entries added yet.</p> : (
          <div className="space-y-2">
            {list.map((e, i) => (
              <div key={e.id ?? i} className="flex items-start justify-between gap-3 p-3 bg-white rounded-lg border border-slate-200">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-slate-900">{kind === 'speaker' ? (e.name || 'Unnamed speaker') : (e.note || 'No note')}{kind === 'speaker' && e.note && <span className="font-normal text-slate-600"> · {e.note}</span>}</p>
                  <div className="flex flex-wrap gap-1.5">{savedFiles(event[c.docs], e.id, 'File')}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <strong className="text-sm text-slate-900 tabular-nums">{rupees(Number(e.amount || 0))}</strong>
                  {rowButtons(() => setCostDraft({ kind, index: i, data: { ...e }, staged: [] }), () => setRemoveEntry({ kind, index: i }), c.label)}
                </div>
              </div>
            ))}
          </div>
        )}
        {uploadIndicator}
      </Card>
    );
  };

  // ---- hotels
  const patchStayDraft = (patch: Partial<HotelStay>) => setStayDraft((d) => d && { ...d, data: { ...d.data, ...patch } });
  const patchRoom = (r: number, patch: Partial<HotelStay['rooms'][number]>) =>
    patchStayDraft({ rooms: (stayDraft?.data.rooms || []).map((room, k) => (k === r ? { ...room, ...patch } : room)) });
  // one person sleeps in one room of a hotel: picking them here takes them out of the other rooms
  const assignRoom = (r: number, ids: number[]) =>
    patchStayDraft({ rooms: (stayDraft?.data.rooms || []).map((room, k) => (k === r ? { ...room, employee_ids: ids } : { ...room, employee_ids: (room.employee_ids || []).filter((e) => !ids.includes(e)) })) });
  const saveStay = async () => {
    if (!stayDraft) return;
    const { index, data, staged } = stayDraft;
    const id = data.id ?? newEntryId(stays);
    const entry = { ...data, id };
    const list = index === null ? [...stays, entry] : stays.map((h, k) => (k === index ? entry : h));
    if (!(await updateField({ hotel_stays: list }))) return;
    setStayDraft(null);
    for (const f of staged) await handleFileUpload(f.type, f.file, undefined, id);
  };

  /** Files that belong to the trip / hotel being deleted. */
  const entryFiles = (kind: 'trip' | 'hotel' | 'machine' | CostKind, index: number) => {
    if (kind in COST_KINDS) {
      const c = COST_KINDS[kind as CostKind];
      const id = (event[c.entries] || [])[index]?.id;
      return (event[c.docs] || []).filter((f) => f.entry_index === id);
    }
    const id = (kind === 'trip' ? trips[index] : kind === 'machine' ? machines[index] : stays[index])?.id;
    const lists = kind === 'trip' ? [event.trip_tickets, event.trip_invoices] : kind === 'machine' ? [event.machine_documents] : [event.hotel_invoices];
    return lists.flatMap((l) => (l || []).filter((f) => f.entry_index === id));
  };
  const removeText = (() => {
    if (!removeEntry) return '';
    const { kind, index } = removeEntry;
    const n = entryFiles(kind, index).length;
    const what = kind in COST_KINDS
      ? (() => { const e = (event[COST_KINDS[kind as CostKind].entries] || [])[index]; return [(kind === 'speaker' ? e?.name : e?.note) || 'No entry', rupees(Number(e?.amount || 0))].join(' · '); })()
      : kind === 'machine'
      ? (() => { const m = machines[index]; return [m?.machine || 'Unnamed machine', m?.from || m?.to ? `${m?.from || '?'} → ${m?.to || '?'}` : '', rupees(Number(m?.amount || 0))].filter(Boolean).join(' · '); })()
      : kind === 'trip'
      ? (() => { const t = trips[index]; return [TRAVEL_MODES.find((m) => m.value === t?.mode)?.label || 'Trip', t?.from || t?.to ? `${t?.from || '?'} → ${t?.to || '?'}` : '', shortDate(t?.date || ''), rupees(Number(t?.amount || 0))].filter(Boolean).join(' · '); })()
      : (() => { const h = stays[index]; return [h?.name || 'Unnamed hotel', `${(h?.rooms || []).length} room(s)`, rupees(h ? stayAmount(h) : 0)].join(' · '); })();
    return `${what}\n${n ? `Its ${n} uploaded file${n > 1 ? 's' : ''} will also be deleted.` : 'It has no uploaded files.'}\nThis cannot be undone.`;
  })();

  const handleRemoveEntry = async () => {
    if (!removeEntry) return;
    const { kind, index } = removeEntry;
    const files = entryFiles(kind, index);
    setRemoveEntry(null);
    const saved = await updateField(kind in COST_KINDS
      ? ({ [COST_KINDS[kind as CostKind].entries]: (event[COST_KINDS[kind as CostKind].entries] || []).filter((_, k) => k !== index) } as EventUpdateInput)
      : kind === 'trip' ? { travel_trips: trips.filter((_, k) => k !== index) } : kind === 'machine' ? { machine_transports: machines.filter((_, k) => k !== index) } : { hotel_stays: stays.filter((_, k) => k !== index) });
    if (!saved) return;
    for (const f of files) { try { await marketingAPI.deleteEventFile(event.id, f.id); } catch { showToast(`Could not delete ${f.file_name}`, 'error'); } }
    const gone = new Set(files.map((f) => f.id));
    const keep = <T extends { id: number }>(l?: T[]) => (l || []).filter((f) => !gone.has(f.id));
    setEvent((prev) => prev && { ...prev, trip_tickets: keep(prev.trip_tickets), trip_invoices: keep(prev.trip_invoices), hotel_invoices: keep(prev.hotel_invoices), machine_documents: keep(prev.machine_documents), food_documents: keep(prev.food_documents), supply_documents: keep(prev.supply_documents), other_documents: keep(prev.other_documents), speaker_documents: keep(prev.speaker_documents) });
  };

  const unsaved = Object.keys(pendingChanges(savedRef.current, event)).length > 0;
  const rowButtons = (onEdit: () => void, onDelete: () => void, what: string) => editable && (
    <div className="flex items-center gap-1 shrink-0">
      <button type="button" onClick={onEdit} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md" title="Edit" aria-label={`Edit ${what}`}><Edit size={14} /></button>
      <button type="button" onClick={onDelete} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md" title="Delete" aria-label={`Delete ${what}`}><Trash2 size={14} /></button>
    </div>
  );

  const machineTab = (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-slate-900">Machine Transportation</h3>
        {editable && (
          <Button size="sm" variant="outline" leftIcon={<Plus size={12} />}
            onClick={() => setMachineDraft({ index: null, data: { vehicle: '', vehicle_number: '', machines: [''], from: '', to: '', amount: 0 }, staged: [] })}>
            Add Vehicle
          </Button>
        )}
      </div>
      {machines.length === 0 ? <p className="text-sm text-slate-400">No vehicles added yet.</p> : (
        <div className="space-y-2">
          {machines.map((m, i) => (
            <div key={m.id ?? i} className="flex items-start justify-between gap-3 p-3 bg-white rounded-lg border border-slate-200">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  {[m.vehicle, m.vehicle_number].filter(Boolean).join(' · ') || 'Vehicle'}
                  {(m.from || m.to) && <span className="font-normal text-slate-700"> · {m.from || '?'} → {m.to || '?'}</span>}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {machinesOf(m).map((x, k) => <span key={k} className="px-2 py-0.5 text-xs rounded-full bg-slate-100 text-slate-700">{x}</span>)}
                </div>
                <div className="flex flex-wrap gap-1.5">{savedFiles(event.machine_documents, m.id, 'File')}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <strong className="text-sm text-slate-900 tabular-nums">{rupees(Number(m.amount || 0))}</strong>
                {rowButtons(() => setMachineDraft({ index: i, data: { ...m, machines: machinesOf(m) }, staged: [] }), () => setRemoveEntry({ kind: 'machine', index: i }), 'machine')}
              </div>
            </div>
          ))}
        </div>
      )}
      {uploadIndicator}
    </Card>
  );

  const travelTab = (
    <Card>
      <h3 className="font-bold text-slate-900 mb-4">Travel</h3>
      {event.type === 'exhibition' && <div className="max-w-sm">
        <Input label="Days Before Exhibition (for production team)" type="text" value={event.travel_days_before ? String(event.travel_days_before) : ''} onChange={(e) => setEvent({ ...event, travel_days_before: parseInt(e.target.value.replace(/\D/g, '')) || 0 })} disabled={!editable} placeholder="e.g., 2" />
        {event.travel_days_before > 0 && event.start_date && (
          <p className="text-xs text-slate-500 mt-1">
            Team will be notified immediately, and again on{' '}
            <span className="font-semibold text-slate-700">
              {(() => {
                const d = new Date(event.start_date);
                d.setDate(d.getDate() - event.travel_days_before);
                return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
              })()}
            </span>
            {' '}(departure day).
          </p>
        )}
      </div>}

      <div className="mt-5 flex items-center justify-between mb-3">
        <label className="text-sm font-semibold text-slate-700">Trips</label>
        {editable && (
          <Button size="sm" variant="outline" leftIcon={<Plus size={12} />}
            onClick={() => setTripDraft({ index: null, data: { mode: 'flight', from: '', to: '', date: '', employee_ids: [], amount: 0 }, staged: [] })}>
            Add Trip
          </Button>
        )}
      </div>
      {trips.length === 0 ? <p className="text-sm text-slate-400">No trips added yet.</p> : (
        <div className="space-y-2">
          {trips.map((t, i) => (
            <div key={t.id ?? i} className="flex items-start justify-between gap-3 p-3 bg-white rounded-lg border border-slate-200">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  {TRAVEL_MODES.find((m) => m.value === t.mode)?.label || 'Trip'}
                  {(t.from || t.to) && <span className="font-normal text-slate-700"> · {t.from || '?'} → {t.to || '?'}</span>}
                  <span className="font-normal text-slate-500"> · {shortDate(t.date)}</span>
                </p>
                <p className="text-xs text-slate-500">{names(t.employee_ids)}</p>
                <div className="flex flex-wrap gap-1.5">
                  {savedFiles(event.trip_tickets, t.id, 'Ticket')}
                  {savedFiles(event.trip_invoices, t.id, 'Invoice')}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <strong className="text-sm text-slate-900 tabular-nums">{rupees(Number(t.amount || 0))}</strong>
                {rowButtons(() => setTripDraft({ index: i, data: { ...t, employee_ids: [...(t.employee_ids || [])] }, staged: [] }), () => setRemoveEntry({ kind: 'trip', index: i }), 'trip')}
              </div>
            </div>
          ))}
        </div>
      )}
      {uploadIndicator}

      {(Number(event.travel_cost) > 0 || Number(savedRef.current?.travel_cost) > 0 || (event.travel_tickets || []).length > 0) && (
        <div className="mt-5 p-3 rounded-lg border border-amber-200 bg-amber-50/60 space-y-3">
          <p className="text-xs font-semibold text-amber-800">Added before trips existed</p>
          {(Number(event.travel_cost) > 0 || Number(savedRef.current?.travel_cost) > 0) && (
            <div className="max-w-xs">
              <CurrencyInput label="Old travel cost (₹)" hint="Typed before trips existed. Add new trips in the list below" value={event.travel_cost ? String(event.travel_cost) : ''} onChange={(raw) => setEvent({ ...event, travel_cost: raw ? parseFloat(raw) : 0 })} disabled={!editable} />
              <p className="text-[11px] text-slate-500 mt-1">Counted under Travel. Enter your trips above, then clear this and Save to avoid counting twice.</p>
            </div>
          )}
          {(event.travel_tickets || []).map((tk) => (
            <div key={tk.id} className="flex items-center gap-2 text-xs">
              <FileText size={12} className="text-slate-400" />
              <span className="text-slate-600">{nameOf((tk.employee_id ?? tk.vendor_id) as number)}:</span>
              <button type="button" onClick={() => handleViewFile(tk.id)} className="max-w-[220px] truncate text-blue-600 underline underline-offset-2">{tk.file_name}</button>
              <button type="button" onClick={() => handleDownloadFile(tk.id, tk.file_name)} className="text-slate-400 hover:text-slate-600" aria-label={`Download ${tk.file_name}`}><Download size={12} /></button>
            </div>
          ))}
        </div>
      )}

      {editable && unsaved && (
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 mt-4">
          <span className="text-xs font-medium text-amber-600">Unsaved changes</span>
          <Button size="sm" onClick={() => updateField({})} disabled={saving} leftIcon={<Save size={14} />}>{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      )}
    </Card>
  );

  const hotelTab = (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900">Hotel & Accommodation</h3>
        {editable && (
          <Button size="sm" variant="outline" leftIcon={<Plus size={12} />}
            onClick={() => setStayDraft({ index: null, data: { name: '', address: '', rooms: [], final_amount: 0 }, staged: [] })}>
            Add Hotel
          </Button>
        )}
      </div>
      {stays.length === 0 ? <p className="text-sm text-slate-400">No hotels added yet.</p> : (
        <div className="space-y-2">
          {stays.map((h, i) => (
            <div key={h.id ?? i} className="flex items-start justify-between gap-3 p-3 bg-white rounded-lg border border-slate-200">
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-slate-900">{h.name || 'Unnamed hotel'}{h.address && <span className="font-normal text-slate-500"> · {h.address}</span>}</p>
                {(h.rooms || []).map((room, r) => (
                  <p key={room.id ?? r} className="text-xs text-slate-500">
                    Room {r + 1}: {names(room.employee_ids)} · {rupees(Number(room.rate || 0))} × {Number(room.nights || 0)} night{Number(room.nights) === 1 ? '' : 's'} = {rupees(Number(room.rate || 0) * Number(room.nights || 0))}
                  </p>
                ))}
                <p className="text-xs text-slate-500">Room total {rupees(stayRoomsTotal(h))}{Number(h.final_amount) > 0 && ` · Final billed ${rupees(Number(h.final_amount))}`}</p>
                <div className="flex flex-wrap gap-1.5">{savedFiles(event.hotel_invoices, h.id, 'Invoice')}</div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <strong className="text-sm text-slate-900 tabular-nums" title="Counted as spent">{rupees(stayAmount(h))}</strong>
                {rowButtons(() => setStayDraft({ index: i, data: { ...h, rooms: (h.rooms || []).map((room) => ({ ...room, employee_ids: [...(room.employee_ids || [])] })) }, staged: [] }), () => setRemoveEntry({ kind: 'hotel', index: i }), 'hotel')}
              </div>
            </div>
          ))}
        </div>
      )}
      {uploadIndicator}

      {(Number(event.hotel_cost) > 0 || Number(savedRef.current?.hotel_cost) > 0) && (
        <div className="mt-5 p-3 rounded-lg border border-amber-200 bg-amber-50/60 max-w-xs">
          <CurrencyInput label="Old hotel cost (₹)" hint="Typed before hotels existed. Add new hotels in the list below" value={event.hotel_cost ? String(event.hotel_cost) : ''} onChange={(raw) => setEvent({ ...event, hotel_cost: raw ? parseFloat(raw) : 0 })} disabled={!editable} />
          <p className="text-[11px] text-slate-500 mt-1">Added before hotel stays existed. Clear it, then Save, once you enter the hotel above.</p>
        </div>
      )}

      {editable && unsaved && (
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 mt-4">
          <span className="text-xs font-medium text-amber-600">Unsaved changes</span>
          <Button size="sm" onClick={() => updateField({})} disabled={saving} leftIcon={<Save size={14} />}>{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      )}
    </Card>
  );

  const entries = event.local_travel_entries || [];
  const proofsForEntry = (idx: number) => (event.local_travel_proofs || []).filter(pf => pf.entry_index === entries[idx]?.id);

  const localTravelTab = (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-slate-700">Local Travel Entries</label>
          {canEdit && !isEnded && editingTravelIdx === null && (
            <Button size="sm" variant="outline" onClick={() => {
              const idx = entries.length;
              // id in seconds: unique, fits the proof's integer column, never clashes with old position-based ids
              setEvent({ ...event, local_travel_entries: [...entries, { id: Math.floor(Date.now() / 1000), note: '', amount: 0, employee_ids: [] }] });
              setEditingTravelIdx(idx);
            }} leftIcon={<Plus size={12} />}>
              Add Entry
            </Button>
          )}
        </div>

        {/* Editable form */}
        {editingTravelIdx !== null && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider">
                {editingTravelIdx < entries.length ? 'Editing Entry' : 'New Entry'}
              </span>
            </div>
            <Input type="text" value={entries[editingTravelIdx]?.note || ''} onChange={(e) => {
              const updated = [...entries];
              updated[editingTravelIdx] = { ...updated[editingTravelIdx], note: e.target.value };
              setEvent({ ...event, local_travel_entries: updated });
            }} placeholder="Note — what was this for? (e.g., venue visit, setup day)" />
            <div className="flex items-center gap-3">
              <CurrencyInput value={entries[editingTravelIdx]?.amount ? String(entries[editingTravelIdx].amount) : ''} onChange={(raw) => {
                const updated = [...entries];
                updated[editingTravelIdx] = { ...updated[editingTravelIdx], amount: raw ? parseFloat(raw) : 0 };
                setEvent({ ...event, local_travel_entries: updated });
              }} placeholder="Amount" containerClassName="w-28" />
              <span className="text-xs text-slate-500">Employees:</span>
              <div className="flex flex-wrap gap-1.5">
                {event.selected_employee_ids && event.selected_employee_ids.length > 0 ? event.selected_employee_ids.map((empId) => {
                  const isSelected = entries[editingTravelIdx]?.employee_ids?.includes(empId);
                  return (
                    <button
                      key={empId}
                      type="button"
                      onClick={() => {
                        const updated = [...entries];
                        const current = updated[editingTravelIdx].employee_ids || [];
                        updated[editingTravelIdx] = {
                          ...updated[editingTravelIdx],
                          employee_ids: isSelected
                            ? current.filter((id: number) => id !== empId)
                            : [...current, empId],
                        };
                        setEvent({ ...event, local_travel_entries: updated });
                      }}
                      className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                        isSelected
                          ? 'bg-blue-200 text-blue-800 border-blue-400'
                          : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {employeeCacheRef.current.get(empId) || `#${empId}`}
                    </button>
                  );
                }) : <span className="text-xs text-slate-400">None</span>}
              </div>
            </div>
            {/* Proof upload in editable form */}
            <div className="flex items-center gap-2 flex-wrap">
              {proofsForEntry(editingTravelIdx).map((pf) => (
                <div key={pf.id} className="flex items-center gap-1.5 text-xs bg-white border border-slate-200 rounded-md px-2 py-1">
                  <FileText size={12} className="text-slate-400" />
                  <span className="text-slate-600">{pf.file_name}</span>
                  <button onClick={() => handleViewFile(pf.id)} className="text-blue-600 hover:text-blue-800" title="View">
                    <Eye size={12} />
                  </button>
                  <button onClick={() => handleDownloadFile(pf.id, pf.file_name)} className="text-slate-500 hover:text-slate-700" title="Download">
                    <Download size={12} />
                  </button>
                </div>
              ))}
              <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1 text-xs text-blue-700 hover:bg-blue-100">
                <Upload size={12} />
                <span>Add Proof (optional)</span>
                <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={async (e) => {
                  const picked = Array.from(e.target.files || []);
                  e.target.value = '';
                  for (const file of picked) await handleFileUpload('local_travel_proof', file, undefined, entries[editingTravelIdx]?.id);
                }} />
              </label>
            </div>
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={() => setEditingTravelIdx(null)} leftIcon={<X size={14} />}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Read-only saved entries */}
        {entries.length === 0 ? (
          <p className="text-sm text-slate-400">No local travel entries added yet.</p>
        ) : (
          <div className="space-y-2">
            {entries.map((entry, idx) => (
              editingTravelIdx === idx ? null : (
                <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{entry.note || '(no note)'}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">₹{(entry.amount || 0).toLocaleString('en-IN')}</span>
                      {(entry.employee_ids || []).length > 0 && (
                        <span>
                          {(entry.employee_ids || []).map(eid => employeeCacheRef.current.get(eid) || `#${eid}`).join(', ')}
                        </span>
                      )}
                      {proofsForEntry(idx).length > 0 && (
                        <span className="flex items-center gap-1">
                          <FileText size={11} />
                          {proofsForEntry(idx).length} file{(proofsForEntry(idx).length > 1 ? 's' : '')}
                        </span>
                      )}
                    </div>
                    {proofsForEntry(idx).length > 0 && (
                      <div className="flex items-center gap-2 mt-1">
                        {proofsForEntry(idx).map(pf => (
                          <span key={pf.id} className="inline-flex items-center gap-1">
                            <button onClick={() => handleViewFile(pf.id)} className="text-xs text-blue-600 hover:text-blue-800 underline underline-offset-2">
                              {pf.file_name}
                            </button>
                            <button onClick={() => handleDownloadFile(pf.id, pf.file_name)} className="text-slate-400 hover:text-slate-600" title="Download">
                              <Download size={10} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {canEdit && !isEnded && (
                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      <button onClick={() => {
                        setEditingTravelIdx(idx);
                      }} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md" title="Edit">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => {
                        setEvent({ ...event, local_travel_entries: entries.filter((_, i) => i !== idx) });
                        if (editingTravelIdx === idx) setEditingTravelIdx(null);
                      }} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )
            ))}
          </div>
        )}

        <p className="text-xs text-slate-400 mt-2">
          Total: <span className="font-semibold text-slate-700">₹{entries.reduce((s, e) => s + (e.amount || 0), 0).toLocaleString('en-IN')}</span>
        </p>
        {canEdit && !isEnded && (
          <div className="flex justify-end pt-4 border-t border-slate-200 mt-4">
            <Button onClick={() => {
              updateField({ local_travel_entries: entries });
              setEditingTravelIdx(null);
            }} disabled={saving} leftIcon={<Save size={14} />}>
              {saving ? 'Saving...' : 'Save Local Travel'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );

  const giftEntries = event.gifting_entries || [];

  const giftingTab = (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-semibold text-slate-700">Gifting Entries</label>
          {canEdit && !isEnded && editingGiftIdx === null && (
            <Button size="sm" variant="outline" onClick={() => {
              const idx = giftEntries.length;
              setEvent({ ...event, gifting_entries: [...giftEntries, { name: '', count: 0, amount: 0 }] });
              setEditingGiftIdx(idx);
            }} leftIcon={<Plus size={12} />}>
              Add Gift
            </Button>
          )}
        </div>

        {/* Editable form */}
        {editingGiftIdx !== null && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200 space-y-2">
            <span className="text-xs font-semibold text-blue-700 uppercase tracking-wider">
              {editingGiftIdx < giftEntries.length ? 'Editing Gift' : 'New Gift'}
            </span>
            {savedGifts.length > 0 && (
              <Combobox options={savedGifts} value="" placeholder="Pick a saved gift (from Price Book) to fill name and price" searchPlaceholder="Search saved gifts"
                onValueChange={(name) => {
                  const hit = latest(priceBook.filter((e) => e.kind === 'gift' && e.name === name));
                  const updated = [...giftEntries];
                  updated[editingGiftIdx] = { ...updated[editingGiftIdx], name, amount: hit ? hit.price : updated[editingGiftIdx].amount };
                  setEvent({ ...event, gifting_entries: updated });
                }} />
            )}
            <div className="flex items-center gap-3">
              <Input type="text" value={giftEntries[editingGiftIdx]?.name || ''} onChange={(e) => {
                const updated = [...giftEntries];
                updated[editingGiftIdx] = { ...updated[editingGiftIdx], name: e.target.value };
                setEvent({ ...event, gifting_entries: updated });
              }} placeholder="Gift name (e.g., Pen, Diary)" containerClassName="flex-1" />
              <Input type="text" value={giftEntries[editingGiftIdx]?.count ? String(giftEntries[editingGiftIdx].count) : ''} onChange={(e) => {
                const updated = [...giftEntries];
                updated[editingGiftIdx] = { ...updated[editingGiftIdx], count: parseInt(e.target.value.replace(/\D/g, '')) || 0 };
                setEvent({ ...event, gifting_entries: updated });
              }} placeholder="Count" containerClassName="w-20" />
              <CurrencyInput value={giftEntries[editingGiftIdx]?.amount ? String(giftEntries[editingGiftIdx].amount) : ''} onChange={(raw) => {
                const updated = [...giftEntries];
                updated[editingGiftIdx] = { ...updated[editingGiftIdx], amount: raw ? parseFloat(raw) : 0 };
                setEvent({ ...event, gifting_entries: updated });
              }} placeholder="Per-unit cost" containerClassName="w-28" />
            </div>
            <div className="flex gap-2 pt-2">
              <Button size="sm" onClick={() => setEditingGiftIdx(null)} leftIcon={<X size={14} />}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Read-only saved entries */}
        {giftEntries.length === 0 ? (
          <p className="text-sm text-slate-400">No gifting entries added yet.</p>
        ) : (
          <div className="space-y-2">
            {giftEntries.map((entry, idx) => (
              editingGiftIdx === idx ? null : (
                <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200">
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-medium text-slate-800">{entry.name || '(unnamed)'}</p>
                    <span className="text-xs text-slate-500">x{entry.count || 0}</span>
                    <span className="text-sm font-semibold text-slate-700">₹{((entry.amount || 0) * (entry.count || 0)).toLocaleString('en-IN')}</span>
                    {entry.count > 0 && entry.amount > 0 && (
                      <span className="text-xs text-slate-400">(₹{entry.amount}/unit)</span>
                    )}
                  </div>
                  {canEdit && !isEnded && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => setEditingGiftIdx(idx)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md" title="Edit">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => {
                        setEvent({ ...event, gifting_entries: giftEntries.filter((_, i) => i !== idx) });
                        if (editingGiftIdx === idx) setEditingGiftIdx(null);
                      }} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )
            ))}
          </div>
        )}

        <p className="text-xs text-slate-400 mt-2">
          Total: <span className="font-semibold text-slate-700">₹{giftEntries.reduce((s, e) => s + (e.amount || 0) * (e.count || 0), 0).toLocaleString('en-IN')}</span>
        </p>
        {canEdit && !isEnded && (
          <div className="flex justify-end pt-4 border-t border-slate-200 mt-4">
            <Button onClick={() => {
              updateField({ gifting_entries: giftEntries });
              setEditingGiftIdx(null);
            }} disabled={saving} leftIcon={<Save size={14} />}>
              {saving ? 'Saving...' : 'Save Gifting'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );

  const expenseCategories = eventCostCategories(event);
  const totalSpent = expenseCategories.reduce((sum, cat) => sum + cat.amount, 0);
  // Older events have a typed budget; newer ones use the total of all costs.
  const hasPlannedBudget = Number(event.budget) > 0;
  const hasPlan = planTotal(event.type, event.budget_plan || ({} as BudgetPlan)) > 0;
  const percentBase = hasPlannedBudget ? Number(event.budget) : totalSpent;
  const percentOf = (amount: number) => (percentBase > 0 ? `${(amount / percentBase * 100).toFixed(1)}%` : '—');

  const analysisTab = (
    <div className="space-y-4">
      <Card>
        {showMoney && <div className="flex justify-end gap-2 mb-4">
          <Button size="sm" variant="outline" onClick={() => downloadExcel(eventReportDoc(event, (empId) => employeeCacheRef.current.get(empId) || `Employee #${empId}`)).catch(() => showToast('Could not create the Excel file', 'error'))} leftIcon={<FileDown size={14} />}>
            Excel report
          </Button>
          <Button size="sm" variant="outline" onClick={() => { if (!printPdf(eventReportDoc(event, (empId) => employeeCacheRef.current.get(empId) || `Employee #${empId}`))) showToast('Allow pop-ups to create the PDF', 'error'); }} leftIcon={<FileText size={14} />}>
            PDF report
          </Button>
        </div>}

        <EventAnalysis event={event} attribution={attribution} isEnded={isEnded} />

        <h4 className="font-semibold text-slate-900 mb-3">Per-Category Breakdown</h4>
        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Category</th>
                {showMoney && hasPlan && <th className="text-right px-4 py-3 font-semibold text-slate-600">Planned</th>}
                {showMoney && <th className="text-right px-4 py-3 font-semibold text-slate-600">{hasPlan ? 'Actual' : 'Spent'}</th>}
                <th className="text-right px-4 py-3 font-semibold text-slate-600">{hasPlan ? 'Difference' : hasPlannedBudget ? '% of Budget' : '% of Total'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenseCategories.map((cat) => (
                <tr key={cat.label}>
                  <td className="px-4 py-3 text-slate-700">{cat.label}</td>
                  {showMoney && hasPlan && <td className="px-4 py-3 text-right text-slate-600">₹{cat.planned.toLocaleString('en-IN')}</td>}
                  {showMoney && <td className="px-4 py-3 text-right font-medium text-slate-900">₹{cat.amount.toLocaleString('en-IN')}</td>}
                  <td className={`px-4 py-3 text-right ${hasPlan && cat.amount > cat.planned ? 'text-rose-600 font-semibold' : 'text-slate-600'}`}>
                    {hasPlan ? (showMoney ? differenceText : differencePercent)(cat.planned, cat.amount) : percentOf(cat.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 font-semibold">
              <tr>
                <td className="px-4 py-3 text-slate-800">Total</td>
                {showMoney && hasPlan && <td className="px-4 py-3 text-right text-slate-900">₹{Number(event.budget).toLocaleString('en-IN')}</td>}
                {showMoney && <td className="px-4 py-3 text-right text-slate-900">₹{totalSpent.toLocaleString('en-IN')}</td>}
                <td className="px-4 py-3 text-right text-slate-600">
                  {hasPlan ? (showMoney ? differenceText : differencePercent)(Number(event.budget), totalSpent) : percentOf(totalSpent)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold text-slate-900">Leads from this Exhibition</h4>
          {attribution && attribution.leads_count > 0 && (
            <button onClick={() => navigate('/leads')} className="text-xs text-blue-600 hover:text-blue-800">View in Leads →</button>
          )}
        </div>

        {!attribution ? (
          <p className="text-sm text-slate-400">Loading lead attribution…</p>
        ) : attribution.leads_count === 0 ? (
          <p className="text-sm text-slate-400">
            No leads are attributed to this exhibition yet. Leads pick this up automatically from the contact
            they're linked to (when that contact was met here), or you can set it on the lead directly.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Leads</p>
                <p className="text-xl font-bold text-slate-800 mt-1">{attribution.leads_count}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{attribution.open_count} open · {attribution.won_count} won · {attribution.lost_count} lost</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider">Open Pipeline</p>
                <p className="text-xl font-bold text-blue-700 mt-1">₹{attribution.pipeline_value.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Won Value</p>
                <p className="text-xl font-bold text-emerald-700 mt-1">₹{attribution.won_value.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                <p className="text-xs text-amber-600 font-semibold uppercase tracking-wider">Return vs Spend</p>
                <p className="text-xl font-bold text-amber-700 mt-1">
                  {(totalSpent || event.total_spent || 0) > 0
                    ? `${(attribution.won_value / (totalSpent || event.total_spent || 1)).toFixed(1)}x`
                    : '—'}
                </p>
              </div>
            </div>

            <div className="overflow-hidden border border-slate-200 rounded-xl mt-3">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="text-left px-4 py-2 font-semibold text-slate-600">Lead</th>
                    <th className="text-left px-4 py-2 font-semibold text-slate-600">Status</th>
                    <th className="text-right px-4 py-2 font-semibold text-slate-600">Potential</th>
                    <th className="text-right px-4 py-2 font-semibold text-slate-600">Won</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attribution.leads.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => navigate(`/leads/${l.id}/edit`)}>
                      <td className="px-4 py-2 text-slate-700">
                        {l.contact_name || l.company_name || `Lead #${l.id}`}
                        {l.series && <span className="text-xs text-slate-400 ml-1">{l.series}</span>}
                      </td>
                      <td className="px-4 py-2">
                        {l.is_won ? <Badge variant="success" className="text-[10px]">Won</Badge>
                          : l.is_lost ? <Badge variant="error" className="text-[10px]">Lost</Badge>
                          : <span className="text-xs text-slate-500">{l.status || 'Open'}</span>}
                      </td>
                      <td className="px-4 py-2 text-right text-slate-700">₹{(l.potential_value || 0).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-2 text-right text-slate-700">{l.closed_value ? `₹${l.closed_value.toLocaleString('en-IN')}` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
    </div>
  );

  const employeeName = (empId: number) => employeeCacheRef.current.get(empId) || `Employee #${empId}`;
  const assigned = event.selected_employee_ids || [];
  const employeesTab = (
    <Card>
      {canEdit && !isEnded && (
        <div className="max-w-md mb-4">
          <label className="text-sm font-semibold text-slate-700 mb-2 block">Add employee</label>
          <AsyncSelect
            label=""
            loadOptions={async (search) => {
              const res = await marketingAPI.getEmployees({ page: 1, page_size: 20, search: search || undefined });
              // on-notice staff stay selectable; only inactive ones are hidden
              return res.employees.filter((e) => e.status !== 'inactive' && e.is_active !== false).map((e) => {
                const name = [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || `#${e.id}`;
                employeeCacheRef.current.set(e.id, name);
                return { value: e.id, label: name };
              });
            }}
            value={undefined}
            onChange={(val) => {
              const empId = Number(val);
              if (empId && !saving && !assigned.includes(empId)) updateField({ selected_employee_ids: [...assigned, empId] });
            }}
            placeholder="Search and select employees..."
          />
        </div>
      )}
      <p className="text-sm font-semibold text-slate-700 mb-2">On this event ({assigned.length})</p>
      {assigned.length === 0 ? (
        <p className="text-sm text-slate-400">No employees added yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {assigned.map((empId) => (
            <span key={empId} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 rounded-full border border-blue-200">
              {employeeName(empId)}
              {canEdit && !isEnded && (
                <button type="button" disabled={saving} aria-label={`Remove ${employeeName(empId)}`} className="text-blue-400 hover:text-blue-700"
                  onClick={() => updateField({ selected_employee_ids: assigned.filter((x) => x !== empId) })}>
                  <X size={12} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}
    </Card>
  );

  const costTab: Partial<Record<TabKey, string>> = {
    space_booking: 'Space Booking', stall_design: 'Stall Design', banner_design: 'Banner Design', table_booking: 'Table Booking',
    travel: 'Travel', machine_transport: 'Machine Transportation', hotel: 'Hotel & Accommodation', gifting: 'Gifting', seminar_booking: 'Seminar Booking', speaker: 'Speaker Expense',
    food: 'Food', supplies: 'Exhibition Supplies', other_expense: 'Other Expense',
  };
  const tabCost = eventCostCategories(event).find((c) => c.label === costTab[activeTab]);
  const plan = event.budget_plan;
  const planDetail = activeTab === 'space_booking' && plan?.space_area && plan?.space_rate
    ? `${plan.space_area} sq m × ₹${Number(plan.space_rate).toLocaleString('en-IN')}`
    : activeTab === 'travel' && plan?.people ? `${plan.people} ${plan.people === 1 ? 'person' : 'people'}` : '';
  const budgetStrip = tabCost && (!showMoney ? (tabCost.planned > 0 ? (
    <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3 text-sm text-slate-600">
      <strong className={tabCost.amount > tabCost.planned ? 'text-red-600' : 'text-slate-900'}>{Math.round((tabCost.amount / tabCost.planned) * 100)}% of budget used</strong>
      {tabCost.amount > 0 && <span> · {differencePercent(tabCost.planned, tabCost.amount)}</span>}
    </div>
  ) : null) : (
    <div className="mb-4 flex flex-wrap items-center gap-x-8 gap-y-1 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3 text-sm text-slate-600">
      <span>Budget: <strong className="text-slate-900">{tabCost.planned ? `₹${tabCost.planned.toLocaleString('en-IN')}` : 'Not set'}</strong>{planDetail && ` (${planDetail})`}</span>
      <span>Spent: <strong className="text-slate-900">₹{tabCost.amount.toLocaleString('en-IN')}</strong></span>
      {tabCost.planned > 0 && tabCost.amount > 0 && (
        <strong className={tabCost.amount > tabCost.planned ? 'text-red-600' : 'text-emerald-700'}>{differenceText(tabCost.planned, tabCost.amount)}</strong>
      )}
    </div>
  ));

  const renderTab = () => {
    switch (activeTab) {
      case 'overview': return overviewTab;
      case 'employees': return employeesTab;
      case 'space_booking': return spaceBookingTab;
      case 'stall_design': return stallDesignTab;
      case 'banner_design': return bannerDesignTab;
      case 'table_booking': return tableBookingTab;
      case 'travel': return <div className="space-y-6">{travelTab}{localTravelTab}</div>;
      case 'machine_transport': return machineTab;
      case 'hotel': return hotelTab;
      case 'gifting': return giftingTab;
      case 'seminar_booking': return spaceBookingTab;
      case 'food': case 'supplies': case 'other_expense': case 'speaker': return costEntriesTab(COST_TAB[activeTab]);
      case 'analysis': return analysisTab;
      default: return overviewTab;
    }
  };

  return (
    <PageLayout
      title={event.name || 'Event Details'}
      description="Event details and attendee management."
      breadcrumbs={[
        { label: 'Events', href: '/events' },
        { label: event.name },
      ]}
      actions={
        <div className="flex items-center gap-2">
          {canEdit && !isEnded && (
            <Button variant="outline" size="sm" onClick={() => leaveTo(`/events/${event.id}/budget`)}>
              Budget plan
            </Button>
          )}
          {canEdit && (
            <Button variant="outline" size="sm" onClick={() => leaveTo(`/events/${event.id}/edit`)} leftIcon={<Edit size={14} />}>
              Edit
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => leaveTo('/events')} leftIcon={<ArrowLeft size={14} />}>
            Back
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <nav className="flex items-end overflow-x-auto border-b border-slate-200 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Event sections">
          {groups.map((g, gi) => (
            <div key={g.key} className={`shrink-0 flex flex-col ${gi > 0 ? 'ml-3 pl-3 border-l border-slate-200' : ''}`}>
              <span className="px-3 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 h-4">{g.tabs.length > 1 ? g.label : ''}</span>
              <div className="flex">
                {g.tabs.map((t) => {
                  const open = activeTab === t;
                  return (
                    <button
                      key={t}
                      onClick={() => switchTab(t)}
                      aria-current={open ? 'page' : undefined}
                      className={`px-3 py-2.5 text-sm whitespace-nowrap cursor-pointer transition-colors border-b-2 -mb-px ${
                        open ? 'border-blue-600 text-blue-700 font-semibold' : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      {TAB_LABELS[t]}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        {budgetStrip}
        {renderTab()}
      </div>

      <PdfPreviewModal
        isOpen={previewFile != null}
        onClose={() => setPreviewFile(null)}
        fileUrl={previewFile?.url || ''}
        fileName={previewFile?.name || ''}
      />

      <Modal
        isOpen={vendorModalOpen}
        onClose={() => setVendorModalOpen(false)}
        title="Add Vendor"
        footer={
          <>
            <Button variant="outline" onClick={() => setVendorModalOpen(false)}>Cancel</Button>
            <Button onClick={async () => {
              if (newVendorName.trim() && event) {
                const updatedVendors = [...(event.stall_vendors || []), { id: nextVendorIdRef.current++, name: newVendorName.trim() }];
                await updateField({ stall_vendors: updatedVendors });
                setVendorModalOpen(false);
                setNewVendorName('');
              }
            }} disabled={!newVendorName.trim() || saving}>Save</Button>
          </>
        }
      >
        <div>
          <Input
            label="Vendor Name"
            required
            type="text"
            value={newVendorName}
            onChange={(e) => setNewVendorName(e.target.value)}
            placeholder="Enter vendor name..."
            autoFocus
          />
        </div>
      </Modal>

      <Modal
        isOpen={tripDraft !== null}
        onClose={() => setTripDraft(null)}
        title={tripDraft?.index === null ? 'Add Trip' : 'Edit Trip'}
        footer={
          <>
            <Button variant="outline" onClick={() => setTripDraft(null)}>Cancel</Button>
            <Button onClick={saveTrip} disabled={saving || !tripDraft?.data.date || !Number(tripDraft?.data.amount)} leftIcon={<Save size={14} />}>{saving ? 'Saving...' : 'Save Trip'}</Button>
          </>
        }
      >
        {tripDraft && (
          <div className="space-y-4">
            <div>
              <span className={lbl}>How are they travelling?</span>
              <SegmentToggle<TravelMode> options={TRAVEL_MODES} value={tripDraft.data.mode || 'flight'} onChange={(m) => patchTrip({ mode: m })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input label="From (optional)" value={tripDraft.data.from || ''} onChange={(e) => patchTrip({ from: e.target.value })} placeholder="e.g. Nashik" />
              <Input label="To (optional)" value={tripDraft.data.to || ''} onChange={(e) => patchTrip({ to: e.target.value })} placeholder="e.g. Pune" />
              <DatePicker label="Date" required value={tripDraft.data.date || ''} onChange={(v) => patchTrip({ date: v || '' })} placeholder="Select date" />
              <CurrencyInput label="Ticket cost (₹)" hint="Total for this trip" required value={tripDraft.data.amount ? String(tripDraft.data.amount) : ''} onChange={(raw) => patchTrip({ amount: raw ? parseFloat(raw) : 0 })} placeholder="0" />
            </div>
            <div>
              <span className={lbl}>Who is travelling?</span>
              {empPicker(tripDraft.data.employee_ids || [], (ids) => patchTrip({ employee_ids: ids }))}
            </div>
            <div className="space-y-2">
              <span className={lbl}>Tickets and invoices (optional, as many as you need)</span>
              <div className="flex flex-wrap gap-1.5">
                {savedFiles(event.trip_tickets, tripDraft.data.id, 'Ticket', true)}
                {savedFiles(event.trip_invoices, tripDraft.data.id, 'Invoice', true)}
              </div>
              {stagePicker('trip_ticket', 'Add tickets', tripDraft.staged, (l) => setTripDraft((d) => d && { ...d, staged: l }))}
              {stagePicker('trip_invoice', 'Add invoices', tripDraft.staged, (l) => setTripDraft((d) => d && { ...d, staged: l }))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={costDraft !== null}
        onClose={() => setCostDraft(null)}
        title={costDraft ? `${costDraft.index === null ? 'Add' : 'Edit'} ${COST_KINDS[costDraft.kind].label}` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setCostDraft(null)}>Cancel</Button>
            <Button onClick={saveCost} disabled={saving || !(costDraft?.kind === 'speaker' ? costDraft.data.name?.trim() : costDraft?.data.note?.trim()) || !Number(costDraft?.data.amount)} leftIcon={<Save size={14} />}>{saving ? 'Saving...' : 'Save'}</Button>
          </>
        }
      >
        {costDraft && (
          <div className="space-y-4">
            {costDraft.kind === 'speaker' && <Input label="Speaker name" required value={costDraft.data.name || ''} onChange={(e) => patchCost({ name: e.target.value })} placeholder="e.g. Dr. Rao" />}
            <Input label={costDraft.kind === 'speaker' ? 'Note (optional)' : 'Note'} required={costDraft.kind !== 'speaker'} value={costDraft.data.note || ''} onChange={(e) => patchCost({ note: e.target.value })} placeholder={COST_KINDS[costDraft.kind].notePlaceholder} />
            <CurrencyInput label={costDraft.kind === 'speaker' ? "Speaker fee (₹)" : "Amount (₹)"} required value={costDraft.data.amount ? String(costDraft.data.amount) : ''} onChange={(raw) => patchCost({ amount: Number(raw) || 0 })} />
            <div className="space-y-2">
              <span className={lbl}>Bills and files (optional, as many as you need)</span>
              <div className="flex flex-wrap gap-1.5">{savedFiles(event[COST_KINDS[costDraft.kind].docs], costDraft.data.id, 'File', true)}</div>
              {stagePicker(COST_KINDS[costDraft.kind].file, 'Add files', costDraft.staged, (l) => setCostDraft((d) => d && { ...d, staged: l }))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={machineDraft !== null}
        onClose={() => setMachineDraft(null)}
        title={machineDraft?.index === null ? 'Add Vehicle' : 'Edit Vehicle'}
        footer={
          <>
            <Button variant="outline" onClick={() => setMachineDraft(null)}>Cancel</Button>
            <Button onClick={saveMachine} disabled={saving || !machineDraft?.data.vehicle_number?.trim() || !(machineDraft?.data.machines || []).some((x) => x.trim()) || !Number(machineDraft?.data.amount)} leftIcon={<Save size={14} />}>{saving ? 'Saving...' : 'Save'}</Button>
          </>
        }
      >
        {machineDraft && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Vehicle" value={machineDraft.data.vehicle || ''} onChange={(e) => patchMachine({ vehicle: e.target.value })} placeholder="e.g. Truck" />
              <Input label="Vehicle Number" required value={machineDraft.data.vehicle_number || ''} onChange={(e) => patchMachine({ vehicle_number: e.target.value })} placeholder="e.g. MH12 AB 1234" />
            </div>
            <div className="space-y-2">
              <span className={lbl}>Machines in this vehicle</span>
              {(machineDraft.data.machines || []).map((x, k) => (
                <div key={k} className="flex items-center gap-2">
                  <div className="flex-1"><Input value={x} onChange={(e) => patchMachine({ machines: (machineDraft.data.machines || []).map((y, n) => (n === k ? e.target.value : y)) })} placeholder="e.g. CNC Lathe XL-200" /></div>
                  <button type="button" onClick={() => patchMachine({ machines: (machineDraft.data.machines || []).filter((_, n) => n !== k) })} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md" aria-label="Remove machine"><Trash2 size={14} /></button>
                </div>
              ))}
              <Button size="sm" variant="outline" leftIcon={<Plus size={12} />} onClick={() => patchMachine({ machines: [...(machineDraft.data.machines || []), ''] })}>Add machine</Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="From (optional)" value={machineDraft.data.from || ''} onChange={(e) => patchMachine({ from: e.target.value })} placeholder="e.g. Nashik" />
              <Input label="To (optional)" value={machineDraft.data.to || ''} onChange={(e) => patchMachine({ to: e.target.value })} placeholder="e.g. Pune" />
            </div>
            <CurrencyInput label="Transport cost (₹)" hint="Total for this vehicle" required value={machineDraft.data.amount ? String(machineDraft.data.amount) : ''} onChange={(raw) => patchMachine({ amount: Number(raw) || 0 })} />
            <div className="space-y-2">
              <span className={lbl}>Files (optional, as many as you need)</span>
              <div className="flex flex-wrap gap-1.5">{savedFiles(event.machine_documents, machineDraft.data.id, 'File', true)}</div>
              {stagePicker('machine_document', 'Add files', machineDraft.staged, (l) => setMachineDraft((d) => d && { ...d, staged: l }))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={stayDraft !== null}
        onClose={() => setStayDraft(null)}
        title={stayDraft?.index === null ? 'Add Hotel' : 'Edit Hotel'}
        contentClassName="max-w-3xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setStayDraft(null)}>Cancel</Button>
            <Button onClick={saveStay} disabled={saving || !stayDraft?.data.name.trim()} leftIcon={<Save size={14} />}>{saving ? 'Saving...' : 'Save Hotel'}</Button>
          </>
        }
      >
        {stayDraft && (
          <div className="space-y-4">
            {savedHotels.length > 0 && (
              <div>
                <span className={lbl}>Saved hotels (from Price Book)</span>
                <Combobox options={savedHotels} value="" placeholder="Pick a saved hotel to fill name and address" searchPlaceholder="Search saved hotels"
                  onValueChange={(v) => { const [name, address] = v.split('|'); patchStayDraft({ name, address }); }} />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input label="Hotel name" required value={stayDraft.data.name || ''} onChange={(e) => patchStayDraft({ name: e.target.value })} placeholder="Hotel name" />
              <Input label="Address" value={stayDraft.data.address || ''} onChange={(e) => patchStayDraft({ address: e.target.value })} placeholder="Address" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-700">Rooms</span>
                <Button size="sm" variant="outline" leftIcon={<Plus size={12} />}
                  onClick={() => patchStayDraft({ rooms: [...(stayDraft.data.rooms || []), { id: newEntryId(stayDraft.data.rooms || []), employee_ids: [], rate: 0, nights: 0 }] })}>
                  Add Room
                </Button>
              </div>
              {(stayDraft.data.rooms || []).length === 0 ? <p className="text-sm text-slate-400">No rooms yet. Each room has its own price and guests.</p> : (
                <div className="space-y-3">
                  {stayDraft.data.rooms.map((room, r) => (
                    <div key={room.id ?? r} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-700">Room {r + 1}</span>
                        <button type="button" className="p-1 text-red-400 hover:text-red-600" aria-label={`Remove room ${r + 1}`}
                          onClick={() => patchStayDraft({ rooms: stayDraft.data.rooms.filter((_, k) => k !== r) })}><Trash2 size={14} /></button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                        <CurrencyInput label="Price per night (₹)" value={room.rate ? String(room.rate) : ''} onChange={(raw) => patchRoom(r, { rate: raw ? parseFloat(raw) : 0 })} placeholder="0" />
                        {(() => {
                          const people = (room.employee_ids || []).length;
                          const hit = people ? latest(sameHotel(stayDraft.data.name || '', stayDraft.data.address || '').filter((e) => e.people === people)) : null;
                          return hit && hit.price !== room.rate ? (
                            <button type="button" className="col-span-2 sm:col-span-3 text-left text-xs text-blue-600 hover:underline"
                              onClick={() => patchRoom(r, { rate: hit.price })}>Saved price for {people} {people === 1 ? 'person' : 'people'}: ₹{Math.round(hit.price).toLocaleString('en-IN')} per night. Click to use it</button>
                          ) : null;
                        })()}
                        <Input label="Number of nights" value={room.nights ? String(room.nights) : ''} onChange={(e) => patchRoom(r, { nights: parseInt(e.target.value.replace(/\D/g, '')) || 0 })} placeholder="0" />
                        <p className="col-span-2 sm:col-span-1 pb-2 text-sm text-slate-600">Room total: <strong className="text-slate-900">{rupees(Number(room.rate || 0) * Number(room.nights || 0))}</strong></p>
                      </div>
                      <div>
                        <span className={lbl}>Who stays here?</span>
                        {empPicker(room.employee_ids || [], (ids) => assignRoom(r, ids))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <CurrencyInput label="Final bill (₹)" hint="Leave empty to use rooms × nights" value={stayDraft.data.final_amount ? String(stayDraft.data.final_amount) : ''} onChange={(raw) => patchStayDraft({ final_amount: raw ? parseFloat(raw) : 0 })} placeholder="From the invoice" />
              <p className="pb-2 text-sm text-slate-600">Counted as spent: <strong className="text-slate-900">{rupees(stayAmount(stayDraft.data))}</strong></p>
            </div>

            <div className="space-y-2">
              <span className={lbl}>Final invoices (optional, as many as you need)</span>
              <div className="flex flex-wrap gap-1.5">{savedFiles(event.hotel_invoices, stayDraft.data.id, 'Invoice', true)}</div>
              {stagePicker('hotel_invoice', 'Add invoices', stayDraft.staged, (l) => setStayDraft((d) => d && { ...d, staged: l }))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={removeEntry !== null}
        onClose={() => setRemoveEntry(null)}
        onConfirm={handleRemoveEntry}
        title={removeEntry?.kind === 'hotel' ? 'Delete this hotel?' : removeEntry?.kind === 'machine' ? 'Delete this vehicle?' : removeEntry && removeEntry.kind in COST_KINDS ? 'Delete this entry?' : 'Delete this trip?'}
        message={removeText}
        confirmLabel={removeEntry?.kind === 'hotel' ? 'Delete hotel' : removeEntry?.kind === 'machine' ? 'Delete vehicle' : removeEntry && removeEntry.kind in COST_KINDS ? 'Delete entry' : 'Delete trip'}
        variant="danger"
      />
      <ConfirmModal
        isOpen={invoiceToRemove !== null}
        onClose={() => setInvoiceToRemove(null)}
        onConfirm={handleRemoveInvoice}
        title="Remove File"
        message={`Remove "${invoiceToRemove?.file_name}"? The file will be deleted.`}
        confirmLabel="Remove"
        variant="danger"
      />
      <ConfirmModal
        isOpen={confirmEnd}
        onClose={() => setConfirmEnd(false)}
        onConfirm={handleEndEvent}
        title="End Event"
        message="Are you sure you want to end this event? This will lock all editing."
        confirmLabel="End Event"
        variant="danger"
      />
    </PageLayout>
  );
};
