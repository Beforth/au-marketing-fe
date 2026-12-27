/**
 * Lead Form Page
 * Create or edit a lead
 */
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { SegmentToggle } from '../components/ui/SegmentToggle';
import { SearchInput } from '../components/ui/SearchInput';
import { Input, CurrencyInput, Select, SelectOption, DatePicker, AsyncSelect, SectionTitle } from '../components/befui/adapters';
import { Button as BefButton } from '../components/befui/button';
import { Badge as BefBadge } from '../components/befui/badge';
import { Alert as BefAlert } from '../components/befui/alert';
import { PlusIcon as BefPlusIcon, CheckIcon as BefCheckIcon } from '../components/befui/icons';
import { SearchSuggestion } from '../components/ui/SearchSuggestion';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission, selectUser, selectEmployee } from '../store/slices/authSlice';
import { marketingAPI, Lead, UpdateLeadRequest, LeadStatusOption, LeadThroughOption, LeadActivity, LeadActivityAttachment, Domain, Region, Customer, Contact, Plant, Series, Organization, ReportScopeResponse, leadDisplayName, leadDisplayCompany, leadDisplayEmail, leadDisplayPhone } from '../lib/marketing-api';
import { setPresenceLabel } from '../lib/presence-label-store';
import { NAME_PREFIXES, COUNTRY_CODES, DEFAULT_COUNTRY_CODE, getCountryCodeSearchText, DEFAULT_LEAD_SERIES_STORAGE_KEY, INDIAN_STATES, INDUSTRY_OPTIONS } from '../constants';
import CountryList from 'country-list-with-dial-code-and-flag';

const countryOptions = CountryList.getAll({ withSecondary: false })
  .map((c) => ({
    value: c.code,
    label: `${c.flag} ${c.name} (${c.code})`,
    name: c.name
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const COMPANY_SIZES = [
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-500', label: '201-500 employees' },
  { value: '501-1000', label: '501-1000 employees' },
  { value: '1000+', label: '1000+ employees' },
];
import { parseNameWithPrefix, serializeNameWithPrefix, parsePhoneWithCountryCode, serializePhoneWithCountryCode } from '../lib/name-phone-utils';
import { getStoredMarketingScope } from '../lib/marketing-scope';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { Modal } from '../components/ui/Modal';
import { PdfPreviewModal } from '../components/ui/PdfPreviewModal';
import { DeleteButton } from '../components/ui/DeleteButton';
import { Tooltip } from '../UI/Tooltip';
import { ArrowLeft, ArrowRight, Clock, ChevronDown, ChevronRight, Globe, User, Building2, FileText, History, Edit2, Trash2, Paperclip, Download, Plus, Upload, X, Package, Search, Network, Info, Mail, List, Factory, MessageSquare, Eye, AlertTriangle, Sparkles, Phone, Briefcase, Megaphone, UserPlus, MapPin, Tag, UserCheck, UserCog, Hash } from 'lucide-react';
import { Segmented } from '../components/befui/segmented';
import { Fact, LeadHeader } from '../components/leads/LeadSummary';
import { cn } from '../lib/utils';

interface LeadFormData extends Partial<Lead> {
  first_name?: string;
  last_name?: string;
  company?: string;
  email?: string;
  job_title?: string;
  title?: string;
  organization_id?: number;
  plant_id?: number;
}

/** An ISO datetime string as a local "YYYY-MM-DDTHH:mm" string (for local-time-based inputs/pickers). */
function toLocalDateTimeInputValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const LeadFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useApp();
  const user = useAppSelector(selectUser);
  const employee = useAppSelector(selectEmployee);
  const isEdit = Boolean(id);
  const leadId = isEdit ? parseInt(id!, 10) || null : null;
  const isValidId = isEdit && leadId !== null;

  const canCreate = useAppSelector(selectHasPermission('marketing.create_lead'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_lead'));
  const canChangeLeadSeries = useAppSelector(selectHasPermission('marketing.admin'));
  const canCreateContact = useAppSelector(selectHasPermission('marketing.create_contact'));
  const canCreateOrg = useAppSelector(selectHasPermission('marketing.create_organization'));
  const canCreatePlant = useAppSelector(selectHasPermission('marketing.create_plant'));

  const cachedScope = useMemo(() => getStoredMarketingScope(), []);
  const isCoordinator = useMemo(() => {
    return Boolean(
      cachedScope?.is_domain_coordinator ||
      cachedScope?.is_region_coordinator ||
      cachedScope?.role === 'super_admin'
    );
  }, [cachedScope]);
  const canUseAssignTo = useMemo(() => {
    const role = cachedScope?.role;
    return (
      role === 'super_admin' ||
      role === 'domain_head' ||
      (role === 'region_head' && !cachedScope?.is_region_coordinator)
    );
  }, [cachedScope]);

  type LeadSourceType = 'contact' | 'customer' | 'none';
  const tabParam = searchParams.get('tab');
  const viewParam = searchParams.get('view');
  const viewMode = viewParam === '1';
  const activeTab: 'enquiry' | 'status_logs' = tabParam === 'status_logs' ? 'status_logs' : 'enquiry';
  const setActiveTab = (tab: 'enquiry' | 'status_logs') => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('tab', tab);
      return next;
    });
  };
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [leadStatuses, setLeadStatuses] = useState<LeadStatusOption[]>([]);
  const [leadThroughOptions, setLeadThroughOptions] = useState<LeadThroughOption[]>([]);
  const [leadSourceType, setLeadSourceType] = useState<LeadSourceType>('none');
  const [domainRegionCollapsed, setDomainRegionCollapsed] = useState(true);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const hasExistingQuotation = useMemo(() => {
    return activities.some(a => a.attachments?.some(att => att.is_quotation));
  }, [activities]);
  const existingBaseQuotations = useMemo(() => {
    const qns = new Set<string>();
    for (const a of activities) {
      for (const att of (a.attachments || [])) {
        if (att.is_quotation && att.quotation_number) {
          const base = att.quotation_number.replace(/\(rev\d+\)\s*$/, '').trim();
          if (base) qns.add(base);
        }
      }
    }
    return Array.from(qns);
  }, [activities]);
  /** Rows on this lead that are `base` or a revision of it. */
  const quotationRowsFor = useCallback((base: string) => {
    const rows: LeadActivityAttachment[] = [];
    for (const a of activities) {
      for (const att of (a.attachments || [])) {
        if (att.is_quotation && att.quotation_number && att.quotation_number.replace(/\(rev\d+\)\s*$/, '').trim() === base) rows.push(att);
      }
    }
    return rows;
  }, [activities]);
  /** Number the server will give a revised upload of `base` (same rule as the upload endpoint): none yet → base, N rows → base(revN). */
  const nextQuotationNumber = useCallback((base: string) => {
    const n = quotationRowsFor(base).length;
    return n === 0 ? base : `${base}(rev${n})`;
  }, [quotationRowsFor]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activityForm, setActivityForm] = useState({
    activity_type: 'call',
    title: '',
    description: '',
    contact_person_name_prefix: '',
    contact_person_name: '',
    contact_person_email: '',
    contact_person_phone_code: DEFAULT_COUNTRY_CODE,
    contact_person_phone: '',
    from_status_id: undefined as number | undefined,
    to_status_id: undefined as number | undefined,
  });
  type AttachmentEntry = { id: string; kind: 'quotation' | 'attachment'; isRevised: boolean; file: File | null; quotationNumber: string; title: string; quoteValue: string };
  const [attachmentEntries, setAttachmentEntries] = useState<AttachmentEntry[]>([]);
  const [activityDraftFile, setActivityDraftFile] = useState<File | null>(null);
  const [activityDraftValue, setActivityDraftValue] = useState('');
  const [activityDraftTitle, setActivityDraftTitle] = useState('');
  const [activityDraftNumber, setActivityDraftNumber] = useState('');
  const [activityDraftSeriesCode, setActivityDraftSeriesCode] = useState('');
  const [activityDraftGeneratedNumber, setActivityDraftGeneratedNumber] = useState<string | null>(null);
  const [activityDraftGeneratedSeriesCode, setActivityDraftGeneratedSeriesCode] = useState<string | null>(null);
  const [activityDraftCustomNumber, setActivityDraftCustomNumber] = useState('');
  const [activityDraftGenerating, setActivityDraftGenerating] = useState(false);
  const [savingActivityDraftQuoteNumber, setSavingActivityDraftQuoteNumber] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [activitySubmitting, setActivitySubmitting] = useState(false);
  const [uploadPhase, setUploadPhase] = useState<'idle' | 'creating' | 'uploading'>('idle');
  const [addAttachmentActivityId, setAddAttachmentActivityId] = useState<number | null>(null);
  const [addAttachmentRows, setAddAttachmentRows] = useState<{ id: string; kind: 'quotation' | 'attachment'; file: File | null; quotationNumber: string; title: string; quoteValue: string }[]>([]);
  const [previewFile, setPreviewFile] = useState<{ url: string; name: string } | null>(null);
  const [quotationSeriesCode, setQuotationSeriesCode] = useState('');
  const [addAttachmentQuotationSeriesCode, setAddAttachmentQuotationSeriesCode] = useState('');
  const [quotationIsRevised, setQuotationIsRevised] = useState(false);
  const [activityAttachmentMode, setActivityAttachmentMode] = useState<'new-quotation' | 'revise-quotation' | 'attachment'>('attachment');
  const [activityReviseTargetQuotation, setActivityReviseTargetQuotation] = useState('');
  const [addAttachmentIsRevised, setAddAttachmentIsRevised] = useState(false);
  const [addAttachmentMode, setAddAttachmentMode] = useState<'new-quotation' | 'revise-quotation' | 'attachment'>('attachment');
  const [reviseTargetQuotation, setReviseTargetQuotation] = useState('');
  const [editingActivityId, setEditingActivityId] = useState<number | null>(null);
  const [followUpSaving, setFollowUpSaving] = useState(false);
  // Synthetic "Inquiry 0" placeholder: shown automatically for a bare lead (no quote number,
  // no real Inquiry 0 logged yet) so the first quotation(s) can be created directly, without
  // going through the general Log Activity composer first.
  const [systemQuoteDraft, setSystemQuoteDraft] = useState<{ file: File | null; seriesCode: string; number: string; generating: boolean; quoteValue: string }>({
    file: null, seriesCode: '', number: '', generating: false, quoteValue: '',
  });
  const [systemQuoteList, setSystemQuoteList] = useState<{ id: string; file: File; number: string; quoteValue: string; seriesCode?: string }[]>([]);
  const [systemQuoteSubmitting, setSystemQuoteSubmitting] = useState(false);
  const [editActivityForm, setEditActivityForm] = useState({
    activity_type: 'call',
    title: '',
    description: '',
    contact_person_name_prefix: '',
    contact_person_name: '',
    contact_person_email: '',
    contact_person_phone_code: DEFAULT_COUNTRY_CODE,
    contact_person_phone: '',
    from_status_id: undefined as number | undefined,
    to_status_id: undefined as number | undefined,
  });
  const [editActivitySubmitting, setEditActivitySubmitting] = useState(false);
  const [deleteActivityId, setDeleteActivityId] = useState<number | null>(null);
  const [uploadingAttachmentsForActivityId, setUploadingAttachmentsForActivityId] = useState<number | null>(null);
  const [createLeadUploadProgress, setCreateLeadUploadProgress] = useState<number | null>(null);
  const [logUploadProgress, setLogUploadProgress] = useState<number | null>(null);
  const [quickAddUploadProgress, setQuickAddUploadProgress] = useState<number | null>(null);
  const [attachmentUploadProgress, setAttachmentUploadProgress] = useState<number | null>(null);
  const [deletingAttachmentId, setDeletingAttachmentId] = useState<number | null>(null);
  // "Remove" on a quotation/attachment row asks for confirmation first — the delete is permanent.
  const [removeAttachmentTarget, setRemoveAttachmentTarget] = useState<{ activityId: number; att: LeadActivityAttachment } | null>(null);
  const [reattachingId, setReattachingId] = useState<number | null>(null);
  const [savingAttachmentValueId, setSavingAttachmentValueId] = useState<number | null>(null);
  const [editingAttachmentValueId, setEditingAttachmentValueId] = useState<number | null>(null);
  const [editingAttachmentValue, setEditingAttachmentValue] = useState('');
  const reattachInputRefs = useRef<Map<number, HTMLInputElement>>(new Map());
  /** When creating lead: multiple quotations added one at a time */
  const [createQuotations, setCreateQuotations] = useState<{ id: string; file: File | null; value: string; number: string; seriesCode?: string | null }[]>([]);
  const [createQuoteFile, setCreateQuoteFile] = useState<File | null>(null);
  const [createQuoteValue, setCreateQuoteValue] = useState('');
  const [createQuoteNumber, setCreateQuoteNumber] = useState('');
  /** Create flow: optional backdated enquiry date/time (local datetime-local value). */
  const [initialInquiryReceivedAtLocal, setInitialInquiryReceivedAtLocal] = useState('');
  /** Quick add quotation (edit mode, enquiry tab): one file → one enquiry with auto title/description. */
  const [quickAddQuotationFile, setQuickAddQuotationFile] = useState<File | null>(null);
  const [quickAddQuotationSubmitting, setQuickAddQuotationSubmitting] = useState(false);
  const [quickAddQuotationValue, setQuickAddQuotationValue] = useState('');
  const [leadNamePrefix, setLeadNamePrefix] = useState('');
  const [leadPhoneCountryCode, setLeadPhoneCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [leadPhonePart, setLeadPhonePart] = useState('');
  const [leadSearchEmail, setLeadSearchEmail] = useState('');
  const [leadSearchPhone, setLeadSearchPhone] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState<string>('');

  const [contactSuggestions, setContactSuggestions] = useState<Contact[]>([]);
  const contactSearchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showCreateContactModal, setShowCreateContactModal] = useState(false);
  const [creatingContact, setCreatingContact] = useState(false);
  const [createContactForm, setCreateContactForm] = useState({
    domain_id: undefined as number | undefined,
    region_id: undefined as number | undefined,
    organization_id: undefined as number | undefined,
    plant_id: undefined as number | undefined,
    title: '',
    first_name: '',
    last_name: '',
    contact_email: '',
    contact_phone_code: DEFAULT_COUNTRY_CODE,
    contact_phone: '',
  });
  const [createContactSelectedOrg, setCreateContactSelectedOrg] = useState<Organization | null>(null);
  const [contactCreatePlants, setContactCreatePlants] = useState<Plant[]>([]);
  const [orgSuggestions, setOrgSuggestions] = useState<Organization[]>([]);
  const [orgSearchQuery, setOrgSearchQuery] = useState('');
  const orgSearchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showCreateOrgModal, setShowCreateOrgModal] = useState(false);
  const [creatingOrg, setCreatingOrg] = useState(false);
  const [newOrgForm, setNewOrgForm] = useState<{ name: string; code: string; description: string; website: string; industry: string; organization_size: string }>({ name: '', code: '', description: '', website: '', industry: '', organization_size: '' });
  const [showAddPlantInContactModal, setShowAddPlantInContactModal] = useState(false);
  const [addingPlant, setAddingPlant] = useState(false);
  const [newPlantForm, setNewPlantForm] = useState<Partial<Plant>>({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined });
  const [plantModalData, setPlantModalData] = useState<Partial<Plant>>({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined });
  const [showPlantInline, setShowPlantInline] = useState(false);
  const [savingModal, setSavingModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [currentLead, setCurrentLead] = useState<Lead | null>(null);
  // Inquiry 0 "Add another quotation": the quote numbers a file can go under — the lead's own
  // Quote No. first (if it has no row yet), then every quotation already on the lead.
  const quoteZeroTargets = useMemo(() => {
    const own = currentLead?.quote_number?.trim();
    return own && !existingBaseQuotations.includes(own) ? [own, ...existingBaseQuotations] : existingBaseQuotations;
  }, [currentLead?.quote_number, existingBaseQuotations]);

  // Announce which record is open so the Who's Online panel can show
  // "Editing Lead — Acme Corp" instead of just "Editing Lead". Cleared on unmount.
  useEffect(() => {
    if (!isEdit) {
      setPresenceLabel(null);
      return;
    }
    const company = currentLead ? leadDisplayCompany(currentLead) : '';
    const name = currentLead ? leadDisplayName(currentLead) : '';
    setPresenceLabel(company || name || (leadId ? `#${leadId}` : null));
    return () => setPresenceLabel(null);
  }, [isEdit, leadId, currentLead]);
  const [selectedContactForDisplay, setSelectedContactForDisplay] = useState<Contact | null>(null);
  const [selectedOrganization, setSelectedOrganization] = useState<Organization | null>(null);
  const [selectedPrimaryContact, setSelectedPrimaryContact] = useState<Contact | null>(null);
  const [primaryContactContactId, setPrimaryContactContactId] = useState<number | null>(null);
  const [primaryContactSearchQuery, setPrimaryContactSearchQuery] = useState('');
  const [leadSearchName, setLeadSearchName] = useState(''); // Search by contact name or company name
  const [inlineContactForm, setInlineContactForm] = useState({
    domain_id: undefined as number | undefined,
    region_id: undefined as number | undefined,
    organization_id: undefined as number | undefined,
    plant_id: undefined as number | undefined,
    title: '',
    first_name: '',
    last_name: '',
    contact_job_title: '',
    contact_email: '',
    contact_phone_code: DEFAULT_COUNTRY_CODE,
    contact_phone: '',
  });
  const [inlineContactOrgQuery, setInlineContactOrgQuery] = useState('');
  const [inlineContactOrgSuggestions, setInlineContactOrgSuggestions] = useState<Organization[]>([]);
  const inlineContactOrgTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [inlineContactPlants, setInlineContactPlants] = useState<Plant[]>([]);
  const [inlineNewOrgForm, setInlineNewOrgForm] = useState({ code: '', website: '', industry: '', organization_size: '' });
  const [creatingOrgInline, setCreatingOrgInline] = useState(false);
  const [showInlineNewPlant, setShowInlineNewPlant] = useState(false);
  const [inlineNewPlantForm, setInlineNewPlantForm] = useState({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined as number | undefined, region_id: undefined as number | undefined });
  const [creatingPlantInline, setCreatingPlantInline] = useState(false);
  const [formData, setFormData] = useState<LeadFormData>({
    domain_id: undefined,
    region_id: undefined,
    contact_id: undefined,
    customer_id: undefined,
    plant_id: undefined,
    status_id: undefined,
    lead_type_id: undefined,
    lead_through_id: undefined,
    through_contact_id: undefined,
    referred_by_customer_id: undefined,
    potential_value: undefined,
    notes: '',
    series_code: undefined,
    series: undefined,
    assigned_to_employee_id: undefined,
    created_by_employee_id: undefined,
  });

  const isExportDomain = useMemo(() => {
    const selectedDomainObj = domains.find(d => d.id === formData.domain_id);
    return selectedDomainObj?.is_export || currentLead?.domain?.is_export || false;
  }, [domains, formData.domain_id, currentLead]);

  // Referred by (person name): type none | employee | customer | contact (independent of Lead through)
  const [referredByType, setReferredByType] = useState<'none' | 'employee' | 'customer' | 'contact'>('none');
  const [selectedReferredByCustomerForDisplay, setSelectedReferredByCustomerForDisplay] = useState<Customer | null>(null);
  // Through contact (when referred-by type = contact): select existing or create inline
  const [throughContactSearchName, setThroughContactSearchName] = useState('');
  const [throughContactSearchResults, setThroughContactSearchResults] = useState<Contact[]>([]);
  const [throughContactSearchLoading, setThroughContactSearchLoading] = useState(false);
  const throughContactSearchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedThroughContactForDisplay, setSelectedThroughContactForDisplay] = useState<Contact | null>(null);
  const [showInlineThroughContact, setShowInlineThroughContact] = useState(false);
  const [inlineThroughContactForm, setInlineThroughContactForm] = useState({
    organization_id: undefined as number | undefined,
    plant_id: undefined as number | undefined,
    title: '',
    first_name: '',
    last_name: '',
    contact_job_title: '',
    contact_email: '',
    contact_phone_code: DEFAULT_COUNTRY_CODE,
    contact_phone: '',
  });
  const [inlineThroughContactOrgQuery, setInlineThroughContactOrgQuery] = useState('');
  const [inlineThroughContactOrgSuggestions, setInlineThroughContactOrgSuggestions] = useState<Organization[]>([]);
  const inlineThroughContactOrgTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [inlineThroughContactPlants, setInlineThroughContactPlants] = useState<Plant[]>([]);
  const [inlineThroughNewOrgForm, setInlineThroughNewOrgForm] = useState({ code: '', website: '', industry: '', organization_size: '' });
  const [showInlineThroughNewPlant, setShowInlineThroughNewPlant] = useState(false);
  const [inlineThroughNewPlantForm, setInlineThroughNewPlantForm] = useState({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined as number | undefined, region_id: undefined as number | undefined });
  const [creatingThroughOrgInline, setCreatingThroughOrgInline] = useState(false);
  const [creatingThroughPlantInline, setCreatingThroughPlantInline] = useState(false);
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [reportScope, setReportScope] = useState<ReportScopeResponse | null>(null);
  const assignableEmployeeOptions = useMemo(
    () =>
      (reportScope?.employees ?? []).map((e) => ({
        value: e.id,
        label: e.name,
      })),
    [reportScope]
  );
  const [generatingQuoteNumber, setGeneratingQuoteNumber] = useState(false);
  const [leadSeriesChangeCode, setLeadSeriesChangeCode] = useState('');
  const [leadSeriesUpdating, setLeadSeriesUpdating] = useState(false);
  const [quoteSeriesToGenerate, setQuoteSeriesToGenerate] = useState('');
  const [generatingQuoteNumberForLead, setGeneratingQuoteNumberForLead] = useState(false);
  // Quote number (separate from lead number) — create only: generated value to send on create
  const [createFormQuoteSeriesCode, setCreateFormQuoteSeriesCode] = useState('');
  const [createQuoteMode, setCreateQuoteMode] = useState<'generate' | 'manual'>('generate');
  const [generatedQuoteNumber, setGeneratedQuoteNumber] = useState<string | null>(null);
  const [generatedQuoteSeriesCode, setGeneratedQuoteSeriesCode] = useState<string | null>(null);
  const [generatingQuoteNumberOnCreate, setGeneratingQuoteNumberOnCreate] = useState(false);
  /** Create lead: optional manual quote number (no series); mutually exclusive with Generate */
  const [customCreateQuoteNumber, setCustomCreateQuoteNumber] = useState('');
  const [editQuoteSeriesCode, setEditQuoteSeriesCode] = useState('');
  const [generatingQuoteNumberInEdit, setGeneratingQuoteNumberInEdit] = useState(false);
  const [editGeneratedQuoteNumber, setEditGeneratedQuoteNumber] = useState<string | null>(null);
  const [editCustomQuoteNumber, setEditCustomQuoteNumber] = useState('');
  const [savingQuoteNumberInEdit, setSavingQuoteNumberInEdit] = useState(false);
  const [quoteNumberWidgetOpen, setQuoteNumberWidgetOpen] = useState(false);

  useEffect(() => {
    if (isEdit) {
      setDomainRegionCollapsed(false);
      if (!canEdit) {
        showToast('You do not have permission to edit leads', 'error');
        navigate('/leads');
        return;
      }
      loadLead();
    } else {
      setDomainRegionCollapsed(true);
      if (!canCreate) {
        showToast('You do not have permission to create leads', 'error');
        navigate('/leads');
        return;
      }
    }
    loadDomains();
    if (!isEdit) loadCustomers();
    marketingAPI.getLeadStatuses().then(setLeadStatuses).catch(() => setLeadStatuses([]));
    marketingAPI.getLeadThroughOptions().then(setLeadThroughOptions).catch(() => setLeadThroughOptions([]));
    marketingAPI.getSeries({ page: 1, page_size: 100, is_active: true }).then((r) => setSeriesList(r.items)).catch(() => setSeriesList([]));
    marketingAPI.getReportsScope().then(setReportScope).catch(() => setReportScope(null));
  }, [id, isEdit, canCreate, canEdit, employee?.id, user?.id]);

  useEffect(() => {
    if (!isEdit) {
      const sid = searchParams.get('status_id');
      if (sid) {
        const n = parseInt(sid, 10);
        if (!Number.isNaN(n)) setFormData(prev => ({ ...prev, status_id: n }));
      }
    }
  }, [isEdit, searchParams]);

  useEffect(() => {
    if (formData.domain_id) {
      loadRegions(formData.domain_id);
    } else {
      setRegions([]);
    }
  }, [formData.domain_id]);

  useEffect(() => {
    if (formData.customer_id) {
      marketingAPI.getPlants({ customer_id: formData.customer_id }).then(setPlants).catch(() => setPlants([]));
    } else {
      setPlants([]);
    }
  }, [formData.customer_id]);

  const searchOrganizationsByName = useCallback((query: string) => {
    const q = query.trim();
    if (q.length < 2) {
      setOrgSuggestions([]);
      return;
    }
    marketingAPI.getOrganizations({ page: 1, page_size: 15, search: q, is_active: true })
      .then(res => setOrgSuggestions(res.items ?? []))
      .catch(() => setOrgSuggestions([]));
  }, []);

  // Contact suggestions load 10 at a time (best matches first); scrolling to the end of the list loads the next 10.
  // `seq` makes a slow answer to an older search get ignored once a newer search has started.
  const contactSearchRef = useRef({ seq: 0, q: '', offset: 0, hasMore: false, busy: false });
  const [contactSuggestionsLoadingMore, setContactSuggestionsLoadingMore] = useState(false);
  const CONTACT_SUGGESTION_PAGE = 10;

  const searchContactsByEmailOrPhone = useCallback((query: string) => {
    const q = query.trim();
    const state = contactSearchRef.current;
    const seq = ++state.seq;
    Object.assign(state, { q, offset: 0, hasMore: false, busy: false });
    setContactSuggestionsLoadingMore(false);
    if (q.length < 2) {
      setContactSuggestions([]);
      return;
    }
    marketingAPI.searchContacts(q, CONTACT_SUGGESTION_PAGE, 0).then((items) => {
      if (seq !== state.seq) return;
      state.offset = items.length;
      state.hasMore = items.length === CONTACT_SUGGESTION_PAGE;
      setContactSuggestions(items);
    }).catch(() => {
      if (seq === state.seq) setContactSuggestions([]);
    });
  }, []);

  const loadMoreContactSuggestions = useCallback(() => {
    const state = contactSearchRef.current;
    if (!state.hasMore || state.busy) return;
    const seq = state.seq;
    state.busy = true;
    setContactSuggestionsLoadingMore(true);
    marketingAPI.searchContacts(state.q, CONTACT_SUGGESTION_PAGE, state.offset).then((items) => {
      if (seq !== state.seq) return;
      state.offset += items.length;
      state.hasMore = items.length === CONTACT_SUGGESTION_PAGE;
      setContactSuggestions((prev) => [...prev, ...items.filter((c) => !prev.some((p) => p.id === c.id))]);
    }).catch(() => {
      if (seq === state.seq) state.hasMore = false;
    }).finally(() => {
      if (seq === state.seq) {
        state.busy = false;
        setContactSuggestionsLoadingMore(false);
      }
    });
  }, []);

  const onOrganizationSearchChange = useCallback((value: string) => {
    setSelectedOrganization(null);
    setFormData(prev => ({ ...prev, organization_id: undefined, plant_id: undefined }));
    setPlants([]);
    setNewOrgForm(prev => ({ ...prev, name: value }));
    setOrgSearchQuery(value);
    if (orgSearchTimeoutRef.current) clearTimeout(orgSearchTimeoutRef.current);
    orgSearchTimeoutRef.current = setTimeout(() => searchOrganizationsByName(value), 300);
  }, [searchOrganizationsByName]);

  const clearOrganization = useCallback(() => {
    setSelectedOrganization(null);
    setFormData(prev => ({ ...prev, organization_id: undefined, plant_id: undefined, company: orgSearchQuery.trim() || prev.company }));
    setPlants([]);
    setNewOrgForm(prev => ({ ...prev, name: orgSearchQuery.trim() || prev.name }));
    setOrgSearchQuery('');
    setOrgSuggestions([]);
  }, [orgSearchQuery]);

  const contactCompanyName = useCallback((c: Contact) => {
    if (c.organization?.name) return c.organization.name;
    return '';
  }, []);

  const contactDisplayName = useCallback((c: Contact) => {
    const parts = [c.title, c.first_name, c.last_name].filter(Boolean);
    if (parts.length) return parts.join(' ').trim();
    return c.contact_person_name || contactCompanyName(c) || '';
  }, [contactCompanyName]);

  const onPrimaryContactSearchChange = useCallback((value: string) => {
    setPrimaryContactSearchQuery(value);
    if (contactSearchTimeoutRef.current) clearTimeout(contactSearchTimeoutRef.current);
    contactSearchTimeoutRef.current = setTimeout(() => searchContactsByEmailOrPhone(value.trim()), 400);
  }, [searchContactsByEmailOrPhone]);

  // Keep leadSearchName (first + last name typed in the inline contact form) in step; the quote-number check reads it
  useEffect(() => {
    if (isEdit || formData.contact_id != null || formData.customer_id != null) return;
    setLeadSearchName([inlineContactForm.first_name, inlineContactForm.last_name].filter(Boolean).join(' ').trim());
  }, [inlineContactForm.first_name, inlineContactForm.last_name, isEdit, formData.contact_id, formData.customer_id]);

  // When Lead through = Through contact: search contacts for "at the contact" (referrer) by name
  const referredByContactForSearch = referredByType === 'contact';
  useEffect(() => {
    if (!referredByContactForSearch || formData.through_contact_id != null) return;
    const q = throughContactSearchName.trim();
    if (q.length < 2) {
      setThroughContactSearchResults([]);
      setThroughContactSearchLoading(false);
      return;
    }
    if (throughContactSearchTimeoutRef.current) clearTimeout(throughContactSearchTimeoutRef.current);
    setThroughContactSearchLoading(true);
    throughContactSearchTimeoutRef.current = setTimeout(() => {
      marketingAPI.searchContacts(q, 15)
        .then((contacts) => {
          setThroughContactSearchResults(contacts || []);
          setThroughContactSearchLoading(false);
        })
        .catch(() => {
          setThroughContactSearchResults([]);
          setThroughContactSearchLoading(false);
        });
    }, 300);
    return () => {
      if (throughContactSearchTimeoutRef.current) clearTimeout(throughContactSearchTimeoutRef.current);
    };
  }, [referredByContactForSearch, throughContactSearchName, formData.through_contact_id]);

  /** Company name for quote generation: from linked contact's org, linked customer, or selected organization (inline new contact) */
  const effectiveCompanyNameForQuote = useMemo(() => {
    if (formData.contact_id && selectedContactForDisplay?.organization?.name) return selectedContactForDisplay.organization.name;
    if (formData.customer_id) return customers.find((c) => c.id === formData.customer_id)?.company_name?.trim() ?? '';
    if (inlineContactForm.organization_id) return inlineContactOrgQuery.trim();
    return formData.company?.trim() ?? inlineContactOrgQuery.trim();
  }, [formData.contact_id, formData.customer_id, formData.company, selectedContactForDisplay?.organization?.name, customers, inlineContactForm.organization_id, inlineContactOrgQuery]);

  /** True when lead has contact/customer linked, or is creating new contact (org selected + some contact details) so quote number can be generated */
  const hasEffectiveContactOrCustomerForQuote = !isEdit
    ? (formData.contact_id != null || formData.customer_id != null) ||
    (Boolean(inlineContactForm.organization_id) && Boolean(inlineContactForm.first_name?.trim() || inlineContactForm.last_name?.trim() || inlineContactForm.contact_email?.trim() || leadSearchName.trim()))
    : (formData.contact_id != null || formData.customer_id != null);

  const linkLeadToContact = useCallback((c: Contact) => {
    const namePart = [c.first_name, c.last_name].filter(Boolean).join(' ').trim() || c.contact_person_name || '';
    const hasApiTitle = Boolean(c.title);
    const { prefix: np, namePart: part } = hasApiTitle ? { prefix: c.title ?? '', namePart } : parseNameWithPrefix(namePart);
    const first = part.trim().split(/\s+/)[0] || '';
    const last = part.trim().split(/\s+/).slice(1).join(' ') || '';
    const { code: pc, number: pNum } = parsePhoneWithCountryCode(c.contact_phone);
    setLeadNamePrefix(np);
    setLeadPhoneCountryCode(pc || DEFAULT_COUNTRY_CODE);
    setLeadPhonePart(pNum);
    setFormData(prev => ({
      ...prev,
      contact_id: c.id,
      customer_id: undefined,
      organization_id: c.organization_id ?? undefined,
      plant_id: c.plant_id ?? prev.plant_id,
      domain_id: c.domain_id ?? prev.domain_id,
      region_id: c.region_id ?? prev.region_id,
      company: c.organization?.name || prev.company,
    }));
    setSelectedContactForDisplay(c);
    setSelectedPrimaryContact(c);
    setPrimaryContactContactId(c.id);
    setSelectedOrganization(c.organization ?? null);
    if (c.organization_id) {
      marketingAPI.getOrganizationPlants(c.organization_id).then(setPlants).catch(() => setPlants([]));
    }
    setOrgSearchQuery('');
    setContactSuggestions([]);
    contactSearchRef.current.seq++; // drop any search still on its way
    setLeadSearchName([c.first_name, c.last_name].filter(Boolean).join(' ').trim() || c.contact_person_name || c.organization?.name || '');
    if (c.domain_id) loadRegions(c.domain_id);
    setLeadSourceType('contact');
    showToast('Contact linked', 'success');
  }, []);

  const linkLeadToCustomer = useCallback((cust: Customer) => {
    setFormData(prev => ({
      ...prev,
      customer_id: cust.id,
      contact_id: undefined,
      organization_id: cust.organization_id ?? undefined,
      plant_id: undefined,
      domain_id: cust.domain_id ?? prev.domain_id,
      region_id: cust.region_id ?? prev.region_id,
      company: cust.organization?.name || prev.company,
    }));
    setLeadSearchName(cust.company_name || '');
    if (cust.domain_id) loadRegions(cust.domain_id);
    setLeadSourceType('customer');
    setSelectedContactForDisplay(null);
    setSelectedPrimaryContact(cust.primary_contact_contact ?? null);
    setPrimaryContactContactId(cust.primary_contact_contact_id ?? null);
    setSelectedOrganization(cust.organization ?? null);
    if (cust.organization_id) {
      marketingAPI.getOrganizationPlants(cust.organization_id).then(setPlants).catch(() => setPlants([]));
    }
    setOrgSearchQuery('');
    showToast('Customer linked', 'success');
  }, []);

  /** When Lead through = Through contact: link the referrer contact (who gave the lead) from contacts table */
  const linkThroughContact = useCallback((c: Contact) => {
    setFormData(prev => ({ ...prev, through_contact_id: c.id, referred_by_employee_id: undefined, referred_by_customer_id: undefined }));
    setReferredByType('contact');
    setSelectedThroughContactForDisplay(c);
    setSelectedReferredByCustomerForDisplay(null);
    setThroughContactSearchResults([]);
    setThroughContactSearchName('');
    setThroughContactSearchLoading(false);
    showToast('Referrer contact linked', 'success');
  }, []);


  const openCreateContactModal = useCallback(() => {
    setCreateContactForm({
      domain_id: formData.domain_id,
      region_id: formData.region_id,
      organization_id: undefined,
      plant_id: undefined,
      title: '',
      first_name: '',
      last_name: '',
      contact_email: leadSearchEmail.trim() || '',
      contact_phone_code: leadPhoneCountryCode,
      contact_phone: leadPhonePart,
    });
    setCreateContactSelectedOrg(null);
    setOrgSuggestions([]);
    setOrgSearchQuery('');
    setContactCreatePlants([]);
    setShowAddPlantInContactModal(false);
    setNewPlantForm({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '' });
    setShowCreateContactModal(true);
  }, [formData.domain_id, formData.region_id, leadPhoneCountryCode, leadPhonePart, leadSearchEmail]);

  const handleCreateOrganizationInContactModal = useCallback(async () => {
    if (!newOrgForm.name.trim()) {
      showToast('Organization name is required', 'error');
      return;
    }
    if (!newPlantForm.plant_name?.trim()) {
      showToast('Plant name is required when creating a new organization', 'error');
      return;
    }
    setCreatingOrg(true);
    try {
      const org = await marketingAPI.createOrganization({
        name: newOrgForm.name.trim(),
        code: newOrgForm.code.trim() || undefined,
        description: newOrgForm.description.trim() || undefined,
        website: newOrgForm.website.trim() || undefined,
        industry: newOrgForm.industry.trim() || undefined,
        organization_size: newOrgForm.organization_size?.trim() || undefined,
        is_active: true,
        plants: [{ plant_name: newPlantForm.plant_name.trim(), address_line1: newPlantForm.address_line1?.trim() || undefined, address_line2: newPlantForm.address_line2?.trim() || undefined, city: newPlantForm.city?.trim() || undefined, state: newPlantForm.state?.trim() || undefined, postal_code: newPlantForm.postal_code?.trim() || undefined, domain_id: newPlantForm.domain_id ?? undefined, region_id: newPlantForm.region_id ?? undefined }],
      });
      const plants = await marketingAPI.getOrganizationPlants(org.id).catch(() => []);
      setCreateContactForm(prev => ({
        ...prev,
        organization_id: org.id,
        plant_id: plants && plants.length > 0 ? plants[0].id : undefined,
      }));
      setCreateContactSelectedOrg(org);
      setContactCreatePlants(plants || []);
      setShowCreateOrgModal(false);
      setNewOrgForm({ name: '', code: '', description: '', website: '', industry: '', organization_size: '' });
      showToast('Organization created', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to create organization', 'error');
    } finally {
      setCreatingOrg(false);
    }
  }, [newOrgForm, showToast]);

  const handleAddPlantInContactModal = useCallback(async () => {
    if (createContactForm.organization_id == null || !newPlantForm.plant_name?.trim()) {
      showToast('Plant name is required', 'error');
      return;
    }
    setAddingPlant(true);
    try {
      const plant = await marketingAPI.createOrganizationPlant(createContactForm.organization_id, newPlantForm);
      const updated = await marketingAPI.getOrganizationPlants(createContactForm.organization_id);
      setContactCreatePlants(updated);
      setCreateContactForm(prev => ({ ...prev, plant_id: plant.id, domain_id: plant.domain_id ?? prev.domain_id, region_id: plant.region_id ?? prev.region_id }));
      setNewPlantForm({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined });
      setShowAddPlantInContactModal(false);
      showToast('Plant added', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to add plant', 'error');
    } finally {
      setAddingPlant(false);
    }
  }, [createContactForm.organization_id, newPlantForm, showToast]);

  const handleCreateContact = useCallback(async () => {
    if (!createContactForm.first_name?.trim()) {
      showToast('First name is required', 'error');
      return;
    }
    const fullPhone = serializePhoneWithCountryCode(createContactForm.contact_phone_code, createContactForm.contact_phone);
    if (!fullPhone?.trim()) {
      showToast('Phone number is required', 'error');
      return;
    }
    if (createContactForm.domain_id == null) {
      showToast('Domain is required', 'error');
      return;
    }
    setCreatingContact(true);
    try {
      const contact = await marketingAPI.createContact({
        domain_id: createContactForm.domain_id!,
        region_id: createContactForm.region_id ?? undefined,
        organization_id: createContactForm.organization_id ?? undefined,
        plant_id: createContactForm.plant_id ?? undefined,
        title: createContactForm.title?.trim() || undefined,
        first_name: createContactForm.first_name?.trim() || undefined,
        last_name: createContactForm.last_name?.trim() || undefined,
        contact_email: createContactForm.contact_email?.trim() || undefined,
        contact_phone: fullPhone?.trim() || undefined,
      });
      linkLeadToContact(contact);
      setShowCreateContactModal(false);
      setContactSuggestions([]);
      showToast('Contact created and linked to lead', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Failed to create contact', 'error');
    } finally {
      setCreatingContact(false);
    }
  }, [createContactForm, linkLeadToContact, showToast]);

  const handleViewFile = async (activityId: number, attachmentId: number, fileName: string) => {
    if (!leadId) return;
    try {
      const url = await marketingAPI.getLeadActivityAttachmentUrl(leadId, activityId, attachmentId);
      setPreviewFile({ url, name: fileName });
    } catch (err: any) {
      showToast(err?.message || 'Failed to load file', 'error');
    }
  };

  const handleReattach = async (activityId: number, attachmentId: number, file: File) => {
    if (!leadId) return;
    if (!file || file.size === 0) {
      showToast('Please select a file', 'error');
      return;
    }
    setReattachingId(attachmentId);
    try {
      await marketingAPI.reattachLeadActivityAttachment(leadId, activityId, attachmentId, file);
      showToast('File reattached successfully', 'success');
      loadActivities();
      loadLead();
    } catch (err: any) {
      showToast(err?.message || 'Failed to reattach file', 'error');
    } finally {
      setReattachingId(null);
    }
  };

  const loadActivities = () => {
    if (!isValidId) return Promise.resolve();
    setActivitiesLoading(true);
    return marketingAPI.getLeadActivities(leadId).then(setActivities).catch(() => setActivities([])).finally(() => setActivitiesLoading(false));
  };

  useEffect(() => {
    if (isValidId) loadActivities();
  }, [isValidId]);

  useEffect(() => {
    if (hasExistingQuotation) {
      setQuotationIsRevised(true);
      setAddAttachmentIsRevised(true);
    } else {
      setQuotationIsRevised(false);
      setAddAttachmentIsRevised(false);
    }
  }, [hasExistingQuotation]);

  useEffect(() => {
    if (quotationSeriesCode) return;
    if (isEdit && currentLead?.quote_series_code) {
      setQuotationSeriesCode(currentLead.quote_series_code);
      return;
    }
    if (seriesList.length > 0) {
      setQuotationSeriesCode(seriesList[0].code);
    }
  }, [quotationSeriesCode, isEdit, currentLead?.quote_series_code, seriesList]);

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidId) return;
    const isQuotationLog = activityForm.activity_type === 'qtn_submitted';
    const effectiveTitle = isQuotationLog ? 'Added quotation' : activityForm.title.trim();
    if (!effectiveTitle) {
      showToast('Title is required', 'error');
      return;
    }
    if (isQuotationLog) {
      const quotationFiles = attachmentEntries.filter((entry) => entry.file && entry.kind === 'quotation');
      if (quotationFiles.length === 0) {
        showToast('Please upload a quotation file', 'error');
        return;
      }
      const missingValue = quotationFiles.find((entry) => !entry.quoteValue);
      if (missingValue) {
        showToast('Please provide a value for each quotation', 'error');
        return;
      }
    }
    if (activityForm.activity_type === 'lead_status_change' && !activityForm.to_status_id) {
      showToast('Please select "To status"', 'error');
      return;
    }
    setActivitySubmitting(true);
    setUploadPhase('creating');
    let created: LeadActivity | null = null;
    try {
      created = await marketingAPI.createLeadActivity(leadId, {
        activity_type: activityForm.activity_type,
        title: effectiveTitle,
        description: activityForm.description?.trim() || undefined,
        from_status_id: activityForm.activity_type === 'lead_status_change' ? activityForm.from_status_id : undefined,
        to_status_id: activityForm.activity_type === 'lead_status_change' ? activityForm.to_status_id : undefined,
        contact_person_title: activityForm.activity_type === 'contacted_different_person' ? (activityForm.contact_person_name_prefix?.trim() || undefined) : undefined,
        contact_person_name: activityForm.activity_type === 'contacted_different_person' ? (activityForm.contact_person_name?.trim() || undefined) : undefined,
        contact_person_email: activityForm.activity_type === 'contacted_different_person' ? (activityForm.contact_person_email?.trim() || undefined) : undefined,
        contact_person_phone: activityForm.activity_type === 'contacted_different_person' ? (serializePhoneWithCountryCode(activityForm.contact_person_phone_code, activityForm.contact_person_phone)?.trim() || undefined) : undefined,
      });
      const readyEntries = attachmentEntries.filter((entry) => entry.file);
      if (readyEntries.length > 0) {
        setUploadPhase('uploading');
        setLogUploadProgress(0);
        const hasNewQuotation = readyEntries.some((entry) => entry.kind === 'quotation' && !entry.quotationNumber);
        const createdAttachments = await marketingAPI.uploadLeadActivityAttachments(
          leadId,
          created.id,
          readyEntries.map((entry) => entry.file!),
          readyEntries.map((entry) => entry.kind),
          readyEntries.map((entry) => (entry.kind === 'quotation' ? (entry.quotationNumber || undefined) : undefined)),
          readyEntries.map((entry) => (entry.kind === 'attachment' ? (entry.title || undefined) : undefined)),
          hasNewQuotation ? (quotationSeriesCode.trim() || undefined) : undefined,
          readyEntries.some((entry) => entry.isRevised) || undefined,
          readyEntries.map((entry) => (entry.kind === 'quotation' && entry.quoteValue ? Number(entry.quoteValue) : undefined)),
          setLogUploadProgress
        );
        // If the lead has no quote number yet, adopt the first new (non-revised)
        // quotation's number as the lead's own — so it stays in sync going forward
        // instead of only living on this one file. Read the number back from the
        // server response (not the client-side form entry) since a generated
        // number only exists after the server assigns it.
        if (!currentLead?.quote_number?.trim()) {
          const firstNewQuotation = createdAttachments.find((att, idx) => {
            const entry = readyEntries[idx];
            return entry?.kind === 'quotation' && !entry.isRevised && att.quotation_number?.trim();
          });
          if (firstNewQuotation?.quotation_number) {
            try {
              const updated = await marketingAPI.updateLead(leadId, {
                quote_number: firstNewQuotation.quotation_number.trim(),
                quote_series_code: hasNewQuotation ? (quotationSeriesCode.trim() || undefined) : undefined,
              } as UpdateLeadRequest);
              setCurrentLead(updated);
            } catch {
              showToast('Quotation saved, but the lead record could not be synced with its number — please refresh or contact support if this persists', 'error');
            }
          }
        }
      }
      showToast('Log added', 'success');
      setActivityForm({
        activity_type: 'call',
        title: '',
        description: '',
        contact_person_name_prefix: '',
        contact_person_name: '',
        contact_person_email: '',
        contact_person_phone_code: DEFAULT_COUNTRY_CODE,
        contact_person_phone: '',
        from_status_id: undefined,
        to_status_id: undefined,
      });
      setAttachmentEntries([]);
      setActivityDraftFile(null);
      setActivityDraftValue('');
      setActivityDraftTitle('');
      setActivityDraftNumber('');
      setActivityDraftSeriesCode('');
      setActivityDraftGeneratedNumber(null);
      setActivityDraftGeneratedSeriesCode(null);
      setActivityDraftCustomNumber('');
      setShowAttachments(false);
      setQuotationIsRevised(false);
      setActivityAttachmentMode('attachment');
      setActivityReviseTargetQuotation('');
      loadActivities();
    } catch (err: any) {
      if (created) {
        try { await marketingAPI.deleteLeadActivity(leadId, created.id); } catch { }
      }
      showToast(err.message || 'Failed to add log', 'error');
    } finally {
      setActivitySubmitting(false);
      setUploadPhase('idle');
      setLogUploadProgress(null);
    }
  };

  const handleQuickAddQuotation = async () => {
    if (!isValidId || !quickAddQuotationFile) return;
    setQuickAddQuotationSubmitting(true);
    let created: LeadActivity | null = null;
    try {
      created = await marketingAPI.createLeadActivity(leadId, {
        activity_type: 'qtn_submitted',
        title: 'Added quotation',
        description: undefined,
      });
      setQuickAddUploadProgress(0);
      await marketingAPI.uploadLeadActivityAttachments(
        leadId,
        created.id,
        [quickAddQuotationFile],
        ['quotation'],
        undefined,
        undefined,
        quotationSeriesCode.trim() || undefined,
        quotationIsRevised,
        [quickAddQuotationValue ? Number(quickAddQuotationValue) : undefined],
        setQuickAddUploadProgress
      );
      showToast('Quotation added', 'success');
      setQuickAddQuotationFile(null);
      setQuotationIsRevised(false);
      setQuickAddQuotationValue('');
      loadActivities();
    } catch (err: any) {
      if (created) {
        try { await marketingAPI.deleteLeadActivity(leadId, created.id); } catch { }
      }
      showToast(err?.message || 'Failed to add quotation', 'error');
    } finally {
      setQuickAddQuotationSubmitting(false);
      setQuickAddUploadProgress(null);
    }
  };

  const canEditOrDeleteActivity = (a: LeadActivity) => user?.id != null && a.created_by_employee_id != null && user.id === a.created_by_employee_id;

  // Enquiry log: all activity types except system "lead_edit"; include lead_status_change so kanban popup (title, description, attachments) shows here
  const enquiryActivities = activities.filter((a) => a.activity_type !== 'lead_edit');
  const statusLogsActivities = activities.filter(
    (a) => a.activity_type === 'lead_edit' || a.activity_type === 'lead_status_change'
  );

  const latestQuotation = useMemo(() => {
    const isQuotation = (att: LeadActivityAttachment) => att.is_quotation === true || (att.quotation_number != null && att.quotation_number !== '');
    const pairs: { att: LeadActivityAttachment; activity: LeadActivity }[] = [];
    activities.forEach((activity) => {
      activity.attachments?.forEach((att) => {
        if (isQuotation(att)) pairs.push({ att, activity });
      });
    });
    if (pairs.length === 0) return null;
    pairs.sort((a, b) => {
      const dateA = a.activity.activity_date || a.activity.created_at || '';
      const dateB = b.activity.activity_date || b.activity.created_at || '';
      return dateB.localeCompare(dateA) || (b.att.id - a.att.id);
    });
    return pairs[0];
  }, [activities]);

  const startEditActivity = (a: LeadActivity) => {
    setEditingActivityId(a.id);
    const hasApiTitle = Boolean(a.contact_person_title);
    const { prefix: cpPrefix, namePart: cpName } = hasApiTitle ? { prefix: a.contact_person_title ?? '', namePart: a.contact_person_name ?? '' } : parseNameWithPrefix(a.contact_person_name);
    const { code: cpCode, number: cpNum } = parsePhoneWithCountryCode(a.contact_person_phone);
    setEditActivityForm({
      activity_type: a.activity_type,
      title: a.title,
      description: a.description ?? '',
      contact_person_name_prefix: cpPrefix,
      contact_person_name: cpName,
      contact_person_email: a.contact_person_email ?? '',
      contact_person_phone_code: cpCode || DEFAULT_COUNTRY_CODE,
      contact_person_phone: cpNum,
      from_status_id: a.from_status_id ?? undefined,
      to_status_id: a.to_status_id ?? undefined,
    });
  };

  const handleSaveEditActivity = async () => {
    if (!isValidId || editingActivityId == null || !editActivityForm.title.trim()) {
      showToast('Title is required', 'error');
      return;
    }
    setEditActivitySubmitting(true);
    try {
      await marketingAPI.updateLeadActivity(leadId, editingActivityId, {
        activity_type: editActivityForm.activity_type,
        title: editActivityForm.title.trim(),
        description: editActivityForm.description?.trim() || undefined,
        contact_person_title: editActivityForm.activity_type === 'contacted_different_person' ? (editActivityForm.contact_person_name_prefix?.trim() || undefined) : undefined,
        contact_person_name: editActivityForm.activity_type === 'contacted_different_person' ? (editActivityForm.contact_person_name?.trim() || undefined) : undefined,
        contact_person_email: editActivityForm.activity_type === 'contacted_different_person' ? (editActivityForm.contact_person_email?.trim() || undefined) : undefined,
        contact_person_phone: editActivityForm.activity_type === 'contacted_different_person' ? (serializePhoneWithCountryCode(editActivityForm.contact_person_phone_code, editActivityForm.contact_person_phone)?.trim() || undefined) : undefined,
        from_status_id: editActivityForm.activity_type === 'lead_status_change' ? editActivityForm.from_status_id : undefined,
        to_status_id: editActivityForm.activity_type === 'lead_status_change' ? editActivityForm.to_status_id : undefined,
      });
      showToast('Enquiry updated', 'success');
      setEditingActivityId(null);
      loadActivities();
    } catch (err: any) {
      showToast(err.message || 'Failed to update enquiry', 'error');
    } finally {
      setEditActivitySubmitting(false);
    }
  };

  const handleConfirmDeleteActivity = async () => {
    if (!isValidId || deleteActivityId == null) return;
    try {
      await marketingAPI.deleteLeadActivity(leadId, deleteActivityId);
      showToast('Enquiry deleted', 'success');
      setDeleteActivityId(null);
      loadActivities();
    } catch (err: any) {
      showToast(err.message || 'Failed to delete enquiry', 'error');
    }
  };

  const handleConfirmRemoveAttachment = async () => {
    if (!isValidId || !removeAttachmentTarget) return;
    const { activityId, att } = removeAttachmentTarget;
    setDeletingAttachmentId(att.id);
    try {
      await marketingAPI.deleteLeadActivityAttachment(leadId, activityId, att.id);
      showToast('Removed', 'success');
      setRemoveAttachmentTarget(null);
      loadActivities();
    } catch (err: any) {
      showToast(err.message || 'Failed to remove', 'error');
    } finally {
      setDeletingAttachmentId(null);
    }
  };

  const ACTIVITY_TYPE_OPTIONS: { value: string; label: string }[] = [
    { value: 'contacted', label: 'Contacted' },
    { value: 'call', label: 'Call' },
    { value: 'email', label: 'Email' },
    { value: 'meeting', label: 'Meeting' },
  ];

  const activityTypeLabel = (type: string) => {
    const opt = ACTIVITY_TYPE_OPTIONS.find((o) => o.value === type);
    return opt ? opt.label : type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const loadUserAssignments = async (): Promise<{ domain_id: number; region_id?: number } | null> => {
    const cachedScope = getStoredMarketingScope();
    if (cachedScope?.domain_id != null) {
      return {
        domain_id: cachedScope.domain_id,
        region_id: cachedScope.region_id ?? cachedScope.region_ids?.[0],
      };
    }
    const candidateIds = Array.from(new Set([employee?.id, user?.id].filter((v): v is number => typeof v === 'number' && Number.isFinite(v))));
    for (const candidateId of candidateIds) {
      try {
        const assignments = await marketingAPI.getEmployeeAssignments(candidateId);
        if (!assignments?.length) continue;
        const active = assignments.find((x: any) => x?.is_active) ?? assignments[0];
        if (!active) continue;
        if (active.region?.id != null && active.region?.domain_id != null) {
          return { domain_id: active.region.domain_id, region_id: active.region.id };
        }
        if (active.region_id != null) {
          try {
            const region = await marketingAPI.getRegion(active.region_id);
            if (region?.id != null && region?.domain_id != null) {
              return { domain_id: region.domain_id, region_id: region.id };
            }
          } catch (_) { }
        }
      } catch (_) { }
    }
    return null;
  };

  const loadDomains = async () => {
    try {
      const res = await marketingAPI.getDomains({ is_active: true, page: 1, page_size: 100 });
      const domainsData = res.items;
      setDomains(domainsData);
      if (!isEdit) {
        const assigned = await loadUserAssignments();
        if (assigned) {
          setFormData(prev => ({ ...prev, domain_id: assigned.domain_id, region_id: assigned.region_id ?? prev.region_id }));
          await loadRegions(assigned.domain_id);
        } else if (!formData.domain_id && domainsData.length > 0) {
          setFormData(prev => ({ ...prev, domain_id: domainsData[0].id }));
        }
      }
    } catch (error: any) {
      showToast('Failed to load domains', 'error');
    }
  };

  const loadRegions = async (domainId: number) => {
    try {
      const res = await marketingAPI.getRegions({ domain_id: domainId, is_active: true, page: 1, page_size: 100 });
      const regionsData = res.items;
      setRegions(regionsData);
    } catch (error: any) {
      showToast('Failed to load regions', 'error');
      setRegions([]);
    }
  };

  const resolveExportRegion = async (countryCode: string, domainId: number): Promise<number | undefined> => {
    const matched = regions.find(r => r.code.toUpperCase() === countryCode.toUpperCase());
    if (matched) return matched.id;
    const countryOpt = countryOptions.find(o => o.value === countryCode);
    const countryName = countryOpt ? countryOpt.name : countryCode;
    try {
      const newRegion = await marketingAPI.createRegion({
        domain_id: domainId,
        name: countryName,
        code: countryCode.toUpperCase(),
        is_active: true
      });
      setRegions(prev => [...prev, newRegion]);
      return newRegion.id;
    } catch (err: any) {
      showToast(err?.message || 'Failed to create region for country', 'error');
      return undefined;
    }
  };

  const loadCustomers = async () => {
    try {
      const res = await marketingAPI.getCustomers({ is_active: true, page: 1, page_size: 100 });
      setCustomers(res.items);
    } catch (error: any) {
      showToast('Failed to load customers', 'error');
    }
  };

  const loadLead = async () => {
    if (!isValidId) return;
    setIsLoading(true);
    try {
      const [lead, customersRes] = await Promise.all([
        marketingAPI.getLead(leadId),
        marketingAPI.getCustomers({ is_active: true, page: 1, page_size: 100 })
      ]);
      const customersData = customersRes.items;

      setCurrentLead(lead);
      const contact = lead.contact;
      const customer = lead.customer;
      const primaryContact = customer?.primary_contact_contact;
      const firstName = contact?.first_name ?? primaryContact?.first_name ?? '';
      const lastName = contact?.last_name ?? primaryContact?.last_name ?? '';
      const company = contact?.organization?.name ?? customer?.company_name ?? '';
      const email = contact?.contact_email ?? primaryContact?.contact_email ?? '';
      const jobTitle = contact?.contact_job_title ?? primaryContact?.contact_job_title ?? '';
      const phone = contact?.contact_phone ?? primaryContact?.contact_phone ?? '';
      setLeadNamePrefix((contact?.title ?? primaryContact?.title ?? '') || '');
      const { code: phoneCode, number: phonePart } = parsePhoneWithCountryCode(phone);
      setLeadPhoneCountryCode(phoneCode || DEFAULT_COUNTRY_CODE);
      setLeadPhonePart(phonePart || '');
      setFormData({
        domain_id: lead.domain_id,
        region_id: lead.region_id || undefined,
        contact_id: lead.contact_id || undefined,
        customer_id: lead.customer_id || undefined,
        plant_id: lead.plant_id || undefined,
        status_id: lead.status_id ?? undefined,
        lead_type_id: lead.lead_type_id ?? undefined,
        lead_through_id: lead.lead_through_id ?? lead.lead_through_option?.id ?? undefined,
        through_contact_id: lead.through_contact_id ?? undefined,
        referred_by_customer_id: lead.referred_by_customer_id ?? undefined,
        potential_value: lead.potential_value || undefined,
        closed_value: lead.closed_value ?? undefined,
        closed_at: lead.closed_at ?? undefined,
        notes: lead.notes || '',
        series_code: lead.series_code ?? undefined,
        series: lead.series ?? undefined,
        quote_series_code: lead.quote_series_code ?? undefined,
        quote_number: lead.quote_number ?? undefined,
        next_follow_up_at: lead.next_follow_up_at ?? undefined,
        follow_up_reminder_type: lead.follow_up_reminder_type ?? undefined,
        assigned_to_employee_id: lead.assigned_to_employee_id ?? undefined,
        referred_by_employee_id: lead.referred_by_employee_id ?? undefined,
        expected_closing_date: lead.expected_closing_date || '',
        first_name: firstName,
        last_name: lastName,
        company,
        email,
        job_title: jobTitle,
      });
      if (lead.domain?.is_export && lead.region) {
        setSelectedCountryCode(lead.region.code);
      } else {
        setSelectedCountryCode('');
      }
      if (lead.through_contact) {
        setSelectedThroughContactForDisplay(lead.through_contact);
      } else {
        setSelectedThroughContactForDisplay(null);
      }
      if (lead.referred_by_customer) {
        setSelectedReferredByCustomerForDisplay(lead.referred_by_customer);
      } else {
        setSelectedReferredByCustomerForDisplay(null);
      }
      if (lead.through_contact_id) setReferredByType('contact');
      else if (lead.referred_by_employee_id) setReferredByType('employee');
      else if (lead.referred_by_customer_id) setReferredByType('customer');
      else setReferredByType('none');


      setCustomers(customersData);
      if (lead.contact_id) {
        setLeadSourceType('contact');
        const c = lead.contact ?? null;
        setSelectedContactForDisplay(c);
        setSelectedPrimaryContact(c);
        setPrimaryContactContactId(lead.contact_id);
      } else if (lead.customer_id) {
        setLeadSourceType('customer');
        setSelectedContactForDisplay(null);
        setSelectedPrimaryContact(lead.customer?.primary_contact_contact ?? null);
        setPrimaryContactContactId(lead.customer?.primary_contact_contact_id ?? null);
      } else {
        setLeadSourceType('none');
        setSelectedContactForDisplay(null);
        setSelectedPrimaryContact(null);
        setPrimaryContactContactId(null);
      }

      if (lead.contact?.organization) {
        setSelectedOrganization(lead.contact.organization);
      } else if (lead.customer?.organization) {
        setSelectedOrganization(lead.customer.organization);
      } else {
        setSelectedOrganization(null);
      }

      if (lead.customer_id) {
        const plantsData = await marketingAPI.getPlants({ customer_id: lead.customer_id });
        setPlants(plantsData);
      }

      if (lead.domain_id) {
        await loadRegions(lead.domain_id);
      }
    } catch (error: any) {
      showToast(error.message || 'Failed to load lead', 'error');
      navigate('/leads');
    } finally {
      setIsLoading(false);
    }
  };

  // What is still missing before Save will work. Mirrors the checks in handleSubmit (create mode only); it adds no rules.
  const missingItems: { key: string; label: string; target: string }[] = [];
  if (!isEdit) {
    const hasInlineContact = !!(inlineContactForm.first_name?.trim() && serializePhoneWithCountryCode(inlineContactForm.contact_phone_code, inlineContactForm.contact_phone)?.trim());
    if (!formData.contact_id && !formData.customer_id && !primaryContactContactId && !hasInlineContact) missingItems.push({ key: 'contact', label: 'Contact', target: 'lf-contact' });
    const orgNameTyped = (formData.company || inlineContactOrgQuery || newOrgForm.name || '').trim();
    const orgLinked = selectedOrganization?.id || inlineContactForm.organization_id;
    if (!formData.contact_id && !formData.customer_id && !orgLinked && orgNameTyped && canCreateOrg && !inlineNewPlantForm.plant_name?.trim()) missingItems.push({ key: 'plant', label: 'Plant name', target: 'lf-org' });
    if (!formData.lead_through_id) missingItems.push({ key: 'through', label: 'Through', target: 'lf-enquiry' });
    if ((createQuoteFile && !createQuoteValue.trim()) || createQuotations.some(q => q.file && (!q.value || !q.value.trim()))) missingItems.push({ key: 'quote', label: 'Quote value', target: 'lf-quote' });
    if (!formData.domain_id) missingItems.push({ key: 'domain', label: 'Domain', target: 'lf-domain' });
    if (isExportDomain && !selectedCountryCode) missingItems.push({ key: 'country', label: 'Region (Country)', target: 'lf-domain' });
  }
  const canAddQuotation = !!((createQuoteFile && createQuoteValue) || (!createQuoteFile && (createQuoteNumber.trim() || generatedQuoteNumber)));
  const jumpToSection = (id: string) => {
    if (id === 'lf-domain') setDomainRegionCollapsed(false);
    setTimeout(() => {
      const el = document.getElementById(id);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el?.querySelector<HTMLElement>('input:not([type=file]),button[role=combobox],textarea')?.focus({ preventScroll: true });
    }, 60);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      if (!formData.domain_id) {
        setDomainRegionCollapsed(false);
        showToast('Domain is required', 'error');
        return;
      }
      if (!isEdit && !formData.lead_through_id) {
        showToast('Through is required. Please select where the enquiry came from.', 'error');
        return;
      }
      if (!isEdit && isExportDomain && !selectedCountryCode) {
        showToast('Region (Country) is required for Export leads.', 'error');
        return;
      }
      if (!isEdit && createQuoteFile && !createQuoteValue.trim()) {
        showToast('Quote value is mandatory. Please enter a value before submitting.', 'error');
        return;
      }
      if (!isEdit && createQuotations.some(q => q.file && (!q.value || !q.value.trim()))) {
        showToast('Quote value is mandatory for quotations with a file.', 'error');
        return;
      }
      let effectiveContactId = formData.contact_id ?? undefined;
      let effectiveCustomerId = formData.customer_id ?? undefined;
      let effectiveThroughContactId = formData.through_contact_id ?? undefined;
      const selectedLeadDomainId = formData.domain_id;
      const selectedLeadRegionId = formData.region_id ?? undefined;
      let effectiveDomainId = selectedLeadDomainId;
      let effectiveRegionId = selectedLeadRegionId;

      if (isExportDomain && selectedCountryCode) {
        const matched = regions.find(r => r.code.toUpperCase() === selectedCountryCode.toUpperCase());
        if (matched) {
          effectiveRegionId = matched.id;
        } else {
          try {
            const countryOpt = countryOptions.find(o => o.value === selectedCountryCode);
            const countryName = countryOpt ? countryOpt.name : selectedCountryCode;
            const newRegion = await marketingAPI.createRegion({
              domain_id: effectiveDomainId,
              name: countryName,
              code: selectedCountryCode.toUpperCase(),
              is_active: true
            });
            setRegions(prev => [...prev, newRegion]);
            effectiveRegionId = newRegion.id;
          } catch (regionErr: any) {
            showToast(regionErr.message || 'Failed to auto-create region for the selected country', 'error');
            return;
          }
        }
      }
      const referredByContactSubmit = referredByType === 'contact';

      if (!isEdit && !effectiveContactId && !effectiveCustomerId) {
        const inlineContactFilled = inlineContactForm.first_name?.trim() && serializePhoneWithCountryCode(inlineContactForm.contact_phone_code, inlineContactForm.contact_phone)?.trim();
        const companyOrOrgName = (formData.company || inlineContactOrgQuery || newOrgForm.name || '').trim();

        if (!primaryContactContactId && !inlineContactFilled) {
          showToast('Please link an existing contact or fill the details below to create one on save', 'error');
          return;
        }

        try {
          let organization_id = selectedOrganization?.id || inlineContactForm.organization_id;
          let plant_id = formData.plant_id ?? inlineContactForm.plant_id;
          let company_name = selectedOrganization?.name || formData.company;

          // 1. Create organization first if needed
          if (!organization_id && companyOrOrgName && canCreateOrg) {
            if (!inlineNewPlantForm.plant_name?.trim()) {
              showToast('Plant name is required when creating a new organization', 'error');
              return;
            }
            const plantDomainId = formData.domain_id;
            const plantRegionId = inlineNewPlantForm.region_id ?? (formData.region_id ?? undefined);
            const plantsToCreate = [{ plant_name: inlineNewPlantForm.plant_name.trim(), domain_id: plantDomainId, region_id: plantRegionId, address_line1: inlineNewPlantForm.address_line1?.trim() || undefined, address_line2: inlineNewPlantForm.address_line2?.trim() || undefined, city: inlineNewPlantForm.city?.trim() || undefined, state: inlineNewPlantForm.state?.trim() || undefined, country: inlineNewPlantForm.country?.trim() || undefined, postal_code: inlineNewPlantForm.postal_code?.trim() || undefined }];
            const org = await marketingAPI.createOrganization({
              name: newOrgForm.name.trim() || companyOrOrgName,
              code: newOrgForm.code.trim() || undefined,
              description: newOrgForm.description.trim() || undefined,
              website: newOrgForm.website.trim() || undefined,
              industry: newOrgForm.industry.trim() || undefined,
              organization_size: newOrgForm.organization_size?.trim() || undefined,
              is_active: true,
              plants: plantsToCreate,
            });
            organization_id = org.id;
            company_name = org.name;
            setSelectedOrganization(org);
            if (plantsToCreate?.length) {
              const plantsList = await marketingAPI.getOrganizationPlants(org.id).catch(() => []);
              plant_id = plantsList?.[0]?.id;
            }
            setInlineContactForm(prev => ({
              ...prev,
              domain_id: inlineNewPlantForm.domain_id ?? formData.domain_id ?? prev.domain_id,
              region_id: inlineNewPlantForm.region_id ?? formData.region_id ?? prev.region_id,
              organization_id: org.id,
              plant_id: plant_id
            }));
          }

          // 2. Create contact if needed
          if (!primaryContactContactId && inlineContactFilled && canCreateContact) {
            const fullPhone = serializePhoneWithCountryCode(inlineContactForm.contact_phone_code, inlineContactForm.contact_phone);
            const contactDomainId = inlineContactForm.domain_id ?? effectiveDomainId!;
            const contactRegionId = inlineContactForm.region_id ?? effectiveRegionId;
            const contact = await marketingAPI.createContact({
              domain_id: contactDomainId,
              region_id: contactRegionId,
              organization_id: organization_id,
              plant_id: plant_id,
              title: inlineContactForm.title?.trim() || undefined,
              first_name: inlineContactForm.first_name.trim(),
              last_name: inlineContactForm.last_name.trim(),
              contact_job_title: inlineContactForm.contact_job_title?.trim() || undefined,
              contact_email: inlineContactForm.contact_email?.trim() || undefined,
              contact_phone: fullPhone?.trim() || undefined,
            });
            effectiveContactId = contact.id;
            setPrimaryContactContactId(contact.id);
            setSelectedPrimaryContact(contact);
          } else {
            effectiveContactId = primaryContactContactId ?? undefined;
          }

          effectiveDomainId = formData.domain_id!;
          effectiveRegionId = formData.region_id;
        } catch (err: any) {
          showToast(err?.message || 'Failed to create entities', 'error');
          return;
        }
      }

      // When Lead through = Through contact and user added a new referrer contact inline, create it before saving lead
      if (referredByContactSubmit && !effectiveThroughContactId && (inlineThroughContactForm.first_name?.trim() || inlineThroughContactForm.last_name?.trim()) && effectiveDomainId) {
        try {
          let throughOrgId = inlineThroughContactForm.organization_id ?? undefined;
          let throughPlantId = inlineThroughContactForm.plant_id ?? undefined;
          const throughTypedOrgName = inlineThroughContactOrgQuery.trim();
          if (!throughOrgId && throughTypedOrgName.length >= 2) {
            const orgSearch = await marketingAPI.getOrganizations({ page: 1, page_size: 25, search: throughTypedOrgName, is_active: true });
            const exact = (orgSearch.items || []).find((o) => o.name.trim().toLowerCase() === throughTypedOrgName.toLowerCase());
            if (exact) {
              throughOrgId = exact.id;
            } else if (canCreateOrg) {
              if (!inlineThroughNewPlantForm.plant_name.trim()) {
                showToast('Plant name is required when creating a new organization', 'error');
                return;
              }
              const createdOrg = await marketingAPI.createOrganization({
                name: throughTypedOrgName,
                code: inlineThroughNewOrgForm.code.trim() || undefined,
                website: inlineThroughNewOrgForm.website.trim() || undefined,
                industry: inlineThroughNewOrgForm.industry.trim() || undefined,
                organization_size: inlineThroughNewOrgForm.organization_size.trim() || undefined,
                is_active: true,
              });
              throughOrgId = createdOrg.id;
            }
          }
          if (throughOrgId && !throughPlantId && inlineThroughNewPlantForm.plant_name.trim() && canCreatePlant) {
            const createdPlant = await marketingAPI.createOrganizationPlant(throughOrgId, {
              plant_name: inlineThroughNewPlantForm.plant_name.trim(),
              address_line1: inlineThroughNewPlantForm.address_line1.trim() || undefined,
              address_line2: inlineThroughNewPlantForm.address_line2.trim() || undefined,
              city: inlineThroughNewPlantForm.city.trim() || undefined,
              state: inlineThroughNewPlantForm.state.trim() || undefined,
              country: inlineThroughNewPlantForm.country.trim() || undefined,
              postal_code: inlineThroughNewPlantForm.postal_code.trim() || undefined,
            });
            throughPlantId = createdPlant.id;
          }

          setInlineThroughContactForm(prev => ({
            ...prev,
            organization_id: throughOrgId,
            plant_id: throughPlantId
          }));

          const resolvedThroughPhone = serializePhoneWithCountryCode(inlineThroughContactForm.contact_phone_code, inlineThroughContactForm.contact_phone)?.trim() || undefined;
          const throughContact = await marketingAPI.createContact({
            domain_id: effectiveDomainId,
            region_id: effectiveRegionId ?? undefined,
            organization_id: throughOrgId,
            plant_id: throughPlantId,
            title: inlineThroughContactForm.title?.trim() || undefined,
            first_name: inlineThroughContactForm.first_name?.trim() || undefined,
            last_name: inlineThroughContactForm.last_name?.trim() || undefined,
            contact_job_title: inlineThroughContactForm.contact_job_title?.trim() || undefined,
            contact_email: inlineThroughContactForm.contact_email?.trim() || undefined,
            contact_phone: resolvedThroughPhone,
          });
          effectiveThroughContactId = throughContact.id;
          setFormData(prev => ({ ...prev, through_contact_id: throughContact.id }));
          setSelectedThroughContactForDisplay(throughContact);
        } catch (err: any) {
          showToast(err?.message || 'Failed to create referrer contact', 'error');
          return;
        }
      }

      const payload: Record<string, unknown> = {
        ...formData,
        contact_id: effectiveContactId,
        customer_id: effectiveCustomerId,
        through_contact_id: effectiveThroughContactId,
        plant_id: formData.plant_id ?? undefined,
        domain_id: effectiveDomainId,
        region_id: effectiveRegionId,
        created_by_employee_id: !isEdit ? formData.created_by_employee_id : undefined,
      };
      // Contact/company display fields (sourced from the linked contact) are not Lead columns — the
      // backend Lead schema ignores them. Keep the payload to real Lead fields.
      for (const k of ['first_name', 'last_name', 'company', 'email', 'job_title', 'title', 'organization_id'] as const) {
        delete (payload as any)[k];
      }
      if (!(payload as any).expected_closing_date) {
        (payload as any).expected_closing_date = undefined;
      }
      if (!isEdit && typeof window !== 'undefined') {
        const assigned = (window.localStorage.getItem(DEFAULT_LEAD_SERIES_STORAGE_KEY) || '').trim();
        if (assigned) (payload as any).series_code = assigned;
      }
      const filelessEntries = !isEdit ? createQuotations.filter(q => !q.file) : [];
      const numberOnlyNumbers = filelessEntries.map(q => q.number.trim()).filter(Boolean);
      const hasFileRows = !isEdit && createQuotations.some(q => q.file);
      const generatedFileless = filelessEntries.filter(q => q.seriesCode);
      const filelessValue = (n: string): number | null => {
        const entry = filelessEntries.find(q => q.number.trim() === n);
        return entry && entry.value.trim() ? Number(entry.value) : null;
      };
      // Quote number (separate from lead number): generated (series + number) or manual text only.
      // When quotation files are attached in this same create flow, ALL numbers (file rows and file-less
      // rows) are committed by the file path below — so skip this payload entirely to avoid generating
      // the same series twice (once for lead.quote_number, once for the placeholder).
      if (!isEdit && !hasFileRows && (generatedFileless.length > 0 || numberOnlyNumbers.length > 0 || generatedQuoteSeriesCode || customCreateQuoteNumber.trim())) {
        if (generatedFileless.length > 0) {
          // The first file-less entry becomes the lead's primary quote number — pass just its
          // series so the backend generates and commits the real next value once, at save.
          // Every OTHER file-less entry becomes an "extra". For entries that were also
          // series-generated, send the series code (not the earlier on-screen preview number) so
          // the backend generates a real, current number for it in the same request as the
          // primary — generating everything together, only at save, is what keeps two generated
          // numbers from ever colliding, instead of trusting a preview that can go stale by the
          // time the lead is actually saved. Manually-typed entries still go through as literal text.
          const primaryEntry = generatedFileless[0];
          (payload as any).quote_series_code = primaryEntry.seriesCode;
          const remainingEntries = filelessEntries.filter(q => q.id !== primaryEntry.id);
          if (remainingEntries.length > 0) {
            (payload as any).extra_quote_numbers = remainingEntries.map(q => (q.seriesCode ? '' : q.number.trim()));
            (payload as any).extra_quote_series_codes = remainingEntries.map(q => q.seriesCode || null);
            (payload as any).extra_quote_values = remainingEntries.map(q => (q.value.trim() ? Number(q.value) : null));
          }
          const generatedValue = filelessValue(primaryEntry.number.trim());
          if (generatedValue != null) {
            (payload as any).quote_value = generatedValue;
          }
        } else if (numberOnlyNumbers.length > 0) {
          // Multiple pre-generated numbers with no files: first becomes the lead's quote number,
          // the rest become file-less quotation rows on the "Inquiry 0" activity (backend).
          (payload as any).quote_number = numberOnlyNumbers[0];
          const primaryValue = filelessValue(numberOnlyNumbers[0]);
          if (primaryValue != null) {
            (payload as any).quote_value = primaryValue;
          }
          if (numberOnlyNumbers.length > 1) {
            (payload as any).extra_quote_numbers = numberOnlyNumbers.slice(1);
            (payload as any).extra_quote_values = numberOnlyNumbers.slice(1).map(n => filelessValue(n));
          }
        } else if (generatedQuoteSeriesCode && generatedQuoteNumber) {
          // Generated number is a preview only — pass just the series so the backend
          // generates and commits the real next value once, when the lead is saved.
          (payload as any).quote_series_code = generatedQuoteSeriesCode;
        } else if (customCreateQuoteNumber.trim()) {
          (payload as any).quote_number = customCreateQuoteNumber.trim();
        }
      }
      // A quotation file is being attached in this same create flow, so the "Added quotation" activity
      // below already covers the quote number — skip the auto "Inquiry 0" placeholder.
      if (hasFileRows) {
        (payload as any).skip_quote_placeholder = true;
      }

      const initialInquiryIso =
        !isEdit &&
          initialInquiryReceivedAtLocal.trim() &&
          !Number.isNaN(new Date(initialInquiryReceivedAtLocal).getTime())
          ? new Date(initialInquiryReceivedAtLocal).toISOString()
          : undefined;
      if (!isEdit && initialInquiryIso && createQuotations.length === 0) {
        (payload as any).initial_inquiry_at = initialInquiryIso;
      }

      try {
        if (isValidId) {
          await marketingAPI.updateLead(leadId, payload as UpdateLeadRequest);
          // Title / name / designation / phone live on the linked contact, not the Lead — push any
          // changed values there so edits actually persist (the Lead schema would silently drop them).
          let contactWarning = '';
          if (primaryContactContactId && selectedPrimaryContact) {
            const loaded = selectedPrimaryContact;
            const contactPatch: Partial<Contact> = {};
            if ((formData.title?.trim() ?? '') !== (loaded.title ?? '')) contactPatch.title = formData.title?.trim() || undefined;
            if ((formData.first_name?.trim() ?? '') !== (loaded.first_name ?? '')) contactPatch.first_name = formData.first_name?.trim() || undefined;
            if ((formData.last_name?.trim() ?? '') !== (loaded.last_name ?? '')) contactPatch.last_name = formData.last_name?.trim() || undefined;
            if ((formData.job_title?.trim() ?? '') !== (loaded.contact_job_title ?? '')) contactPatch.contact_job_title = formData.job_title?.trim() || undefined;
            const serializedPhone = serializePhoneWithCountryCode(leadPhoneCountryCode, leadPhonePart);
            if (serializedPhone !== (loaded.contact_phone ?? '')) contactPatch.contact_phone = serializedPhone || undefined;
            if (Object.keys(contactPatch).length > 0) {
              try {
                await marketingAPI.updateContact(primaryContactContactId, contactPatch);
              } catch (contactErr: any) {
                contactWarning = ` Contact details weren't updated (${contactErr?.message || 'contact update failed'}).`;
              }
            }
          }
          showToast(contactWarning ? `Lead saved, but${contactWarning}` : 'Lead updated successfully', contactWarning ? 'error' : 'success');
          setShowEditModal(false);
          loadLead();
          loadActivities();
        } else {
          const lead = await marketingAPI.createLead(payload as any);
          const fileRows = createQuotations.filter(q => q.file);
          if (fileRows.length > 0) {
            let createdActivity: LeadActivity | null = null;
            try {
              createdActivity = await marketingAPI.createLeadActivity(lead.id, {
                activity_type: 'call',
                title: 'Added quotation',
                description: undefined,
                ...(initialInquiryIso ? { activity_date: initialInquiryIso } : {}),
              });
              setCreateLeadUploadProgress(0);
              // Generated vs manual numbers must be uploaded separately: with series_code the backend
              // generates + commits real numbers (base, then rev2/rev3 per file in the call) and ignores
              // literals; without it the literal quotation_numbers are stored as-is. Preview numbers are
              // never sent — only the series, so the counter advances exactly once at save time.
              const generatedRows = fileRows.filter(q => q.seriesCode);
              const manualRows = fileRows.filter(q => !q.seriesCode);
              const uploadBatch = async (rows: typeof fileRows, seriesCode?: string): Promise<LeadActivityAttachment[]> => {
                const files = rows.map(q => q.file!);
                return marketingAPI.uploadLeadActivityAttachments(
                  lead.id,
                  createdActivity!.id,
                  files,
                  files.map(() => 'quotation' as const),
                  seriesCode ? undefined : rows.map(q => q.number.trim() || undefined),
                  undefined,
                  seriesCode || undefined,
                  false,
                  rows.map(q => q.value.trim() ? Number(q.value) : undefined),
                  setCreateLeadUploadProgress
                );
              };
              const generatedBySeries = new Map<string, typeof fileRows>();
              for (const r of generatedRows) {
                const code = r.seriesCode || '';
                const arr = generatedBySeries.get(code) || [];
                arr.push(r);
                generatedBySeries.set(code, arr);
              }
              for (const [code, rows] of generatedBySeries) {
                await uploadBatch(rows, code);
              }
              if (manualRows.length > 0) {
                await uploadBatch(manualRows);
              }
              // File-less quotation numbers become placeholder rows. Generated ones go through
              // series_code (committed once each) — never the preview literal. Each generated file-less
              // row is a distinct quotation and gets its own real value from its series, so the counter
              // advances once per row (no duplicates, no drops).
              const generatedFilelessNums = new Set(generatedFileless.map(q => q.number.trim()));
              const manualPlaceholderNums = numberOnlyNumbers.filter(n => !generatedFilelessNums.has(n));
              for (const r of generatedFileless) {
                const code = r.seriesCode || '';
                if (!code) continue;
                const val = filelessValue(r.number.trim());
                await marketingAPI.createLeadQuotationPlaceholders(
                  lead.id,
                  createdActivity.id,
                  [],
                  val != null ? [val] : [null],
                  code
                );
              }
              if (manualPlaceholderNums.length > 0) {
                await marketingAPI.createLeadQuotationPlaceholders(
                  lead.id,
                  createdActivity.id,
                  manualPlaceholderNums,
                  manualPlaceholderNums.map(n => filelessValue(n))
                );
              }
              showToast('Lead and enquiry created successfully', 'success');
              navigate(`/leads/${lead.id}/edit`);
              return;
            } catch (err: any) {
              if (createdActivity) {
                try { await marketingAPI.deleteLeadActivity(lead.id, createdActivity.id); } catch { }
              }
              showToast('Lead created but enquiry failed: ' + (err?.message || 'unknown error'), 'error');
              navigate(`/leads/${lead.id}/edit`);
              return;
            }
          }
          // Show the REAL quote number the server gave (it can differ from the on-screen preview), then stay on the lead.
          const savedQuoteNumber = (lead as any)?.quote_number ? String((lead as any).quote_number).trim() : '';
          showToast(savedQuoteNumber ? `Lead created. Quote number: ${savedQuoteNumber}` : 'Lead created successfully', 'success');
          navigate(`/leads/${lead.id}/edit`);
        }
      } catch (error: any) {
        // Creating a lead is all-or-nothing on the server: if it fails, nothing was saved.
        showToast(
          isEdit
            ? (error.message || 'Failed to update lead')
            : `Lead not saved — nothing was changed. ${error.message || 'Please try again.'}`,
          'error'
        );
      }
    } finally {
      setIsSubmitting(false);
      submittingRef.current = false;
      setCreateLeadUploadProgress(null);
    }
  };

  const handleGenerateQuoteNumber = async () => {
    const code = formData.series_code?.trim();
    if (!code) return;
    const company = effectiveCompanyNameForQuote || formData.company?.trim();
    if (!company) {
      showToast('Select or enter an Organization in the Contact section first. The generated number may use the company/organization name.', 'error');
      return;
    }
    setGeneratingQuoteNumber(true);
    try {
      const res = isValidId
        ? await marketingAPI.generateNextSeriesNumberByCode(code, { lead_id: leadId }, true)
        : await marketingAPI.generateNextSeriesNumberByCode(code, { lead_context: { company } }, true);
      const generated = res.generated_value ?? undefined;
      setFormData((prev) => ({ ...prev, series: generated }));
      showToast('Lead number preview generated (the number is committed when the lead is saved)', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Failed to generate lead number', 'error');
    } finally {
      setGeneratingQuoteNumber(false);
    }
  };

  /** Create lead: generate quote document number from a quotation series (not the lead number). */
  const handleGenerateQuoteNumberOnCreate = async () => {
    const code = createFormQuoteSeriesCode.trim();
    if (!code) {
      showToast('Select a quotation numbering series', 'error');
      return;
    }
    const company = effectiveCompanyNameForQuote || formData.company?.trim();
    if (!company) {
      showToast('Link an organization in the contact section first (quote patterns often use company name).', 'error');
      return;
    }
    setGeneratingQuoteNumberOnCreate(true);
    try {
      const res = await marketingAPI.generateNextSeriesNumberByCode(code, { lead_context: { company } }, true);
      const generated = res.generated_value ?? null;
      setGeneratedQuoteNumber(generated);
      setGeneratedQuoteSeriesCode(code);
      setCustomCreateQuoteNumber('');
      showToast(generated ? 'Quote number generated' : 'No value returned from series', generated ? 'success' : 'error');
    } catch (e: any) {
      showToast(e?.message || 'Failed to generate quote number', 'error');
    } finally {
      setGeneratingQuoteNumberOnCreate(false);
    }
  };

  const handleGenerateActivityDraftQuoteNumber = async () => {
    const code = activityDraftSeriesCode.trim();
    if (!code) {
      showToast('Select a quotation series', 'error');
      return;
    }
    const company = effectiveCompanyNameForQuote || formData.company?.trim();
    if (!company) {
      showToast('Link an organization in the contact section first (quote patterns often use company name).', 'error');
      return;
    }
    setActivityDraftGenerating(true);
    try {
      const res = await marketingAPI.generateNextSeriesNumberByCode(code, { lead_context: { company } }, true);
      const generated = res.generated_value ?? null;
      setActivityDraftGeneratedNumber(generated);
      setActivityDraftGeneratedSeriesCode(code);
      setActivityDraftCustomNumber('');
      if (generated) {
        setActivityDraftNumber(generated);
        showToast('Quote number generated', 'success');
      } else {
        showToast('No value returned from series', 'error');
      }
    } catch (e: any) {
      showToast(e?.message || 'Failed to generate quote number', 'error');
    } finally {
      setActivityDraftGenerating(false);
    }
  };

  /** Log Activity form, new-quotation mode: persist the generated/manual number directly on the lead without requiring a file. */
  const handleSaveActivityDraftQuoteNumberToLead = async () => {
    if (!isValidId) return;
    const manual = activityDraftCustomNumber.trim();
    if (!activityDraftGeneratedNumber && !manual) {
      showToast('Generate a quote number or type one manually first', 'error');
      return;
    }
    setSavingActivityDraftQuoteNumber(true);
    try {
      // Generated number is a preview — commit it server-side at save (series only), so an
      // abandoned "Generate" never consumes a value from the series.
      const updated = activityDraftGeneratedNumber && activityDraftGeneratedSeriesCode?.trim()
        ? await marketingAPI.updateLead(leadId!, { quote_series_code: activityDraftGeneratedSeriesCode.trim() })
        : await marketingAPI.updateLead(leadId!, { quote_number: manual });
      setCurrentLead(updated);
      setActivityDraftSeriesCode('');
      setActivityDraftGeneratedNumber(null);
      setActivityDraftGeneratedSeriesCode(null);
      setActivityDraftCustomNumber('');
      setActivityDraftNumber('');
      showToast('Quote number saved to lead', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Failed to save quote number', 'error');
    } finally {
      setSavingActivityDraftQuoteNumber(false);
    }
  };

  const updateSystemQuoteDraft = (patch: Partial<typeof systemQuoteDraft>) => {
    setSystemQuoteDraft((prev) => ({ ...prev, ...patch }));
  };

  /** Previews a number from the draft's series — does not touch the series counter. The real
   * number is only generated, for real, when "Save quotation" is clicked (see handleCreateSystemQuote). */
  const handleGenerateSystemQuoteDraftNumber = async () => {
    if (!systemQuoteDraft.seriesCode.trim()) {
      showToast('Select a quotation series', 'error');
      return;
    }
    const company = effectiveCompanyNameForQuote || formData.company?.trim();
    if (!company) {
      showToast('Link an organization in the contact section first (quote patterns often use company name).', 'error');
      return;
    }
    updateSystemQuoteDraft({ generating: true });
    try {
      const res = await marketingAPI.generateNextSeriesNumberByCode(systemQuoteDraft.seriesCode.trim(), { lead_context: { company } }, true);
      if (res.generated_value) {
        updateSystemQuoteDraft({ number: res.generated_value });
        showToast('Preview generated — the real number is reserved when you click Save quotation', 'success');
      } else {
        showToast('No value returned from series', 'error');
      }
    } catch (e: any) {
      showToast(e?.message || 'Failed to preview quote number', 'error');
    } finally {
      updateSystemQuoteDraft({ generating: false });
    }
  };

  /** Moves the current draft (file + number required) into the review list — nothing is sent to
   * the server until "Save quotation" is clicked, so you can review/remove entries first. A number
   * that came from "Generate" is only a preview at this point (its seriesCode is carried along so
   * the real number gets reserved fresh, atomically, only at Save — never this stale preview text). */
  const handleAddSystemQuoteToList = () => {
    const number = systemQuoteDraft.number.trim();
    if (!systemQuoteDraft.file || !number) {
      showToast('Add a file and a quote number (generated or manual) before adding to the list', 'error');
      return;
    }
    if (systemQuoteList.some((r) => r.number === number)) {
      showToast('Quote number already exists in the list', 'error');
      return;
    }
    setSystemQuoteList((prev) => [...prev, { id: crypto.randomUUID(), file: systemQuoteDraft.file!, number, quoteValue: systemQuoteDraft.quoteValue, seriesCode: systemQuoteDraft.seriesCode.trim() || undefined }]);
    setSystemQuoteDraft({ file: null, seriesCode: '', number: '', generating: false, quoteValue: '' });
  };

  const removeSystemQuoteListItem = (id: string) => {
    setSystemQuoteList((prev) => prev.filter((r) => r.id !== id));
  };

  /** Creates the first quotation(s) directly, no separate activity needed: sets the lead's own
   * quote number (which the backend auto-creates the real Inquiry 0 entry for, since none exists
   * yet), then attaches every listed entry's file + number to that entry in one upload. Every
   * entry that came from "Generate" gets its real, current number reserved right here — atomically,
   * in this same save — never the stale on-screen preview, so nothing can go stale or collide. */
  const handleCreateSystemQuote = async () => {
    if (!isValidId) return;
    if (systemQuoteList.length === 0) {
      showToast('Add at least one quotation to the list first', 'error');
      return;
    }
    setSystemQuoteSubmitting(true);
    try {
      const [primaryEntry] = systemQuoteList;
      const updatedLead = primaryEntry.seriesCode
        ? await marketingAPI.updateLead(leadId!, { quote_series_code: primaryEntry.seriesCode })
        : await marketingAPI.updateLead(leadId!, { quote_number: primaryEntry.number });
      setCurrentLead(updatedLead);
      const freshActivities = await marketingAPI.getLeadActivities(leadId!);
      const inquiryZero = freshActivities.find((a) => a.inquiry_number === 0);
      if (!inquiryZero) {
        throw new Error('Could not find the newly created Inquiry 0 entry — please refresh and try again.');
      }
      // The primary's real number was already resolved above (by the backend, if generated) —
      // use that literal value here rather than regenerating it a second time, which would
      // otherwise burn a second number and leave lead.quote_number mismatched with its own file.
      const primaryRealNumber = (updatedLead.quote_number || '').trim() || primaryEntry.number;
      const resolvedEntries = systemQuoteList.map((entry, idx) =>
        idx === 0 ? { ...entry, number: primaryRealNumber, seriesCode: undefined } : entry
      );
      const generatedRows = resolvedEntries.filter((r) => r.seriesCode);
      const manualRows = resolvedEntries.filter((r) => !r.seriesCode);
      const uploadBatch = (rows: typeof resolvedEntries, seriesCode?: string) => {
        const files = rows.map((r) => r.file);
        return marketingAPI.uploadLeadActivityAttachments(
          leadId!,
          inquiryZero.id,
          files,
          files.map(() => 'quotation' as const),
          seriesCode ? undefined : rows.map((r) => r.number),
          rows.map(() => undefined),
          seriesCode || undefined,
          false,
          rows.map((r) => (r.quoteValue ? Number(r.quoteValue) : undefined)),
        );
      };
      const generatedBySeries = new Map<string, typeof resolvedEntries>();
      for (const r of generatedRows) {
        const code = r.seriesCode!;
        const arr = generatedBySeries.get(code) || [];
        arr.push(r);
        generatedBySeries.set(code, arr);
      }
      for (const [code, rows] of generatedBySeries) {
        await uploadBatch(rows, code);
      }
      if (manualRows.length > 0) {
        await uploadBatch(manualRows);
      }
      showToast('Quotation added', 'success');
      setSystemQuoteList([]);
      setSystemQuoteDraft({ file: null, seriesCode: '', number: '', generating: false, quoteValue: '' });
      await loadActivities();
    } catch (e: any) {
      showToast(e?.message || 'Failed to create quotation', 'error');
    } finally {
      setSystemQuoteSubmitting(false);
    }
  };

  /** Edit lead: generate a quote number preview from a series (does not save until handleSaveEditQuoteNumber is called). */
  const handleGenerateQuoteNumberInEdit = async () => {
    const code = editQuoteSeriesCode.trim();
    if (!code) {
      showToast('Select a quotation numbering series', 'error');
      return;
    }
    const company = effectiveCompanyNameForQuote || formData.company?.trim();
    if (!company) {
      showToast('Link an organization in the contact section first (quote patterns often use company name).', 'error');
      return;
    }
    setGeneratingQuoteNumberInEdit(true);
    try {
      const res = await marketingAPI.generateNextSeriesNumberByCode(code, { lead_context: { company } }, true);
      const generated = res.generated_value ?? null;
      setEditGeneratedQuoteNumber(generated);
      setEditCustomQuoteNumber('');
      showToast(generated ? 'Quote number generated' : 'No value returned from series', generated ? 'success' : 'error');
    } catch (e: any) {
      showToast(e?.message || 'Failed to generate quote number', 'error');
    } finally {
      setGeneratingQuoteNumberInEdit(false);
    }
  };

  /** Edit lead: persist a generated/manual quote number directly on the lead — no attachment required. */
  const handleSaveEditQuoteNumber = async () => {
    if (!isValidId) return;
    const manual = editCustomQuoteNumber.trim();
    if (!editGeneratedQuoteNumber && !manual) {
      showToast('Generate a quote number or type one manually first', 'error');
      return;
    }
    setSavingQuoteNumberInEdit(true);
    try {
      // Generated number is a preview — commit it server-side at save (series only).
      const updated = editGeneratedQuoteNumber && editQuoteSeriesCode.trim()
        ? await marketingAPI.updateLead(leadId!, { quote_series_code: editQuoteSeriesCode.trim() })
        : await marketingAPI.updateLead(leadId!, { quote_number: manual });
      setCurrentLead(updated);
      setEditGeneratedQuoteNumber(null);
      setEditCustomQuoteNumber('');
      setEditQuoteSeriesCode('');
      setQuoteNumberWidgetOpen(false);
      showToast('Quote number saved', 'success');
    } catch (e: any) {
      showToast(e?.message || 'Failed to save quote number', 'error');
    } finally {
      setSavingQuoteNumberInEdit(false);
    }
  };

  const wonStatusId = useMemo(() => leadStatuses.find((s) => s.is_final && !s.is_lost)?.id ?? null, [leadStatuses]);

  const saveFollowUp = async () => {
    if (!isValidId) return;
    if (!formData.next_follow_up_at) {
      showToast('Please set the date and time for follow-up.', 'error');
      return;
    }
    setFollowUpSaving(true);
    try {
      await marketingAPI.scheduleLeadFollowUp(leadId, {
        next_follow_up_at: formData.next_follow_up_at,
        follow_up_reminder_type: 'once',
        follow_up_time: null,
      });
      showToast('Follow-up saved', 'success');
      await loadLead();
    } catch (e: any) {
      showToast(e?.message || 'Failed to save follow-up', 'error');
    } finally {
      setFollowUpSaving(false);
    }
  };

  const breadcrumbs = [
    { label: 'Leads', href: '/leads' },
    { label: viewMode ? 'Lead details' : (isEdit ? 'Edit Lead' : 'Create Lead') },
  ];

  if (isLoading) {
    return (
      <PageLayout title={isEdit ? 'Edit Lead' : 'Create Lead'} breadcrumbs={breadcrumbs}>
        <Card>
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-slate-600">Loading lead...</p>
          </div>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={viewMode ? 'Lead details' : (isEdit ? 'Edit Lead' : 'Create Lead')}
      breadcrumbs={breadcrumbs}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(viewMode ? '/orders?tab=lost' : '/leads')}
            leftIcon={<ArrowLeft size={14} />}
          >
            Back
          </Button>
          {isEdit && (
            <Button size="sm" onClick={() => setShowEditModal(true)} leftIcon={<Edit2 size={14} />}>
              Edit lead
            </Button>
          )}
        </div>
      }
    >
      {!isEdit && !viewMode && (
        <BefAlert variant="info" title="Before you create this lead" className="mb-4">
          <ul className="list-disc space-y-1 ps-4 marker:text-bf-info">
            <li>Required: a <b className="font-medium text-bf-foreground">contact</b>, <b className="font-medium text-bf-foreground">Through</b> and <b className="font-medium text-bf-foreground">Domain</b>. A new organisation also needs a plant name, and a quotation file needs its value.</li>
            <li>The quote number you generate is only a <b className="font-medium text-bf-foreground">preview</b>. It is the next free number right now, but it is <b className="font-medium text-bf-foreground">not reserved</b> until you click Create Lead. If someone else saves a quote first, yours becomes the next number. You will see the final number after saving.</li>
            <li>Typing an old quote number? Choose <b className="font-medium text-bf-foreground">Backdated</b> in the quotation box.</li>
            <li>After saving, you stay on the lead, so you can add a quotation or more details right away.</li>
          </ul>
        </BefAlert>
      )}
      {isEdit && (
        <Card className="mb-4" noPadding>
          <LeadHeader
            name={currentLead ? leadDisplayName(currentLead) : '—'}
            company={currentLead ? leadDisplayCompany(currentLead) || '—' : '—'}
            status={leadStatuses.find(s => s.id === formData.status_id)?.label ?? '—'}
            statusColor={(leadStatuses.find(s => s.id === formData.status_id) as { color?: string } | undefined)?.color}
          >
            {formData.potential_value != null && (
              <div className="border-l border-slate-200 pl-4 text-right">
                <p className="text-[11px] text-slate-500">Potential value</p>
                <p className="text-lg font-bold tabular-nums text-slate-900">₹{Number(formData.potential_value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
              </div>
            )}
            {formData.closed_value != null && formData.closed_value !== undefined && (
              <div className="border-l border-slate-200 pl-4 text-right">
                <p className="text-[11px] text-slate-500">Closed value</p>
                <p className="text-lg font-bold tabular-nums text-emerald-700">₹{Number(formData.closed_value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                {formData.closed_at && (
                  <p className="text-xs text-slate-500">
                    (closed {new Date(formData.closed_at).toLocaleDateString(undefined, { dateStyle: 'medium' })})
                  </p>
                )}
              </div>
            )}
          </LeadHeader>
          <div className="p-3">
          <h3 className="sr-only">Lead details</h3>
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
            <Fact label="Lead No."><span className="font-mono tabular-nums">{formData.series?.trim() || '—'}</span></Fact>
            <Fact label="Quote No.">
              <span className="font-mono tabular-nums">{currentLead?.quote_number?.trim() || '—'}</span>
              {!viewMode && canEdit && isValidId && (
                <button
                  type="button"
                  onClick={() => setQuoteNumberWidgetOpen((v) => !v)}
                  className="ml-2 text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  {currentLead?.quote_number?.trim() ? 'Change' : 'Generate'}
                </button>
              )}
            </Fact>
            {latestQuotation && (
              <Fact label="Latest quotation">
                <span className="font-medium">{latestQuotation.att.quotation_number || '—'}</span>
                {isValidId && (
                  <>
                    {latestQuotation.att.media_exists === false ? (
                      <>
                        <span className="ml-2 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
                          <AlertTriangle size={10} /> Media Missing
                        </span>
                        <input
                          type="file"
                          className="hidden"
                          ref={(el) => { if (el) reattachInputRefs.current.set(latestQuotation.att.id, el); }}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleReattach(latestQuotation.activity.id, latestQuotation.att.id, file);
                            e.target.value = '';
                          }}
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.csv,.txt"
                        />
                        <button
                          type="button"
                          disabled={reattachingId === latestQuotation.att.id}
                          onClick={() => reattachInputRefs.current.get(latestQuotation.att.id)?.click()}
                          className="ml-2 text-xs text-amber-600 hover:text-amber-700 font-medium inline-flex items-center gap-0.5"
                        >
                          {reattachingId === latestQuotation.att.id ? (
                            <span className="animate-spin w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full" />
                          ) : (
                            <Upload size={12} />
                          )} Reattach
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleViewFile(latestQuotation.activity.id, latestQuotation.att.id, latestQuotation.att.file_name || 'download')}
                          className="ml-2 text-xs text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-0.5"
                        >
                          <Eye size={12} /> Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => marketingAPI.downloadLeadActivityAttachment(leadId!, latestQuotation.activity.id, latestQuotation.att.id, latestQuotation.att.file_name || 'download')}
                          className="text-xs text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-0.5"
                        >
                          <Download size={12} /> Download
                        </button>
                      </>
                    )}
                  </>
                )}
              </Fact>
            )}
            <Fact label="Email">{currentLead ? leadDisplayEmail(currentLead) || '—' : '—'}</Fact>
            <Fact label="Phone">{currentLead ? leadDisplayPhone(currentLead) || '—' : '—'}</Fact>
            <Fact label="Domain · Region">{domains.find(d => d.id === formData.domain_id)?.name ?? '—'}{formData.region_id ? ` · ${regions.find(r => r.id === formData.region_id)?.name ?? ''}` : ''}</Fact>
          </div>
          {!viewMode && canEdit && isValidId && quoteNumberWidgetOpen && (
            <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
              <p className="text-xs font-semibold text-slate-700">Quote number — generate from a series or type manually. No attachment needed.</p>
              <div className="flex flex-wrap items-end gap-2">
                <div className="min-w-[200px] flex-1">
                  <Select
                    label="Quotation series"
                    options={[
                      { value: '', label: '— None —' },
                      ...seriesList
                        .filter((s) => (s.entity_type ?? '').toLowerCase() === 'lead' || !s.entity_type || (s.code ?? '').includes('quote'))
                        .map((s) => ({ value: s.code, label: `${s.name} (${s.code})` })),
                    ]}
                    value={editQuoteSeriesCode}
                    onChange={(v) => { setEditQuoteSeriesCode(v != null ? String(v) : ''); setEditGeneratedQuoteNumber(null); }}
                    placeholder="Series"
                    searchable={seriesList.length > 8}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={generatingQuoteNumberInEdit || !editQuoteSeriesCode.trim() || !!editCustomQuoteNumber.trim()}
                  onClick={handleGenerateQuoteNumberInEdit}
                >
                  {generatingQuoteNumberInEdit ? 'Generating…' : 'Generate quote number'}
                </Button>
              </div>
              {editGeneratedQuoteNumber ? (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm text-slate-800">
                    <span className="font-medium text-slate-500">New quote number:</span>{' '}
                    <span className="font-mono tabular-nums">{editGeneratedQuoteNumber}</span>
                  </p>
                  <button
                    type="button"
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                    onClick={() => setEditGeneratedQuoteNumber(null)}
                  >
                    Use manual number instead
                  </button>
                </div>
              ) : (
                <Input
                  label="Manual quote number (only if not using generate)"
                  value={editCustomQuoteNumber}
                  onChange={(e) => { setEditCustomQuoteNumber(e.target.value); setEditGeneratedQuoteNumber(null); }}
                  placeholder="e.g. AP/QUOTE-N/001"
                  maxLength={1000}
                />
              )}
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={savingQuoteNumberInEdit || (!editGeneratedQuoteNumber && !editCustomQuoteNumber.trim())}
                  onClick={handleSaveEditQuoteNumber}
                >
                  {savingQuoteNumberInEdit ? 'Saving…' : 'Save quote number'}
                </Button>
                <button
                  type="button"
                  className="text-xs text-slate-500 hover:text-slate-700"
                  onClick={() => {
                    setQuoteNumberWidgetOpen(false);
                    setEditGeneratedQuoteNumber(null);
                    setEditCustomQuoteNumber('');
                    setEditQuoteSeriesCode('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          {!viewMode && isEdit && id && formData.status_id === wonStatusId && (
            <div className="mt-3 pt-3 border-t border-slate-200">
              <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50" leftIcon={<Package size={14} />} onClick={() => navigate(`/orders/new?lead_id=${id}`)}>
                Create Order from this lead
              </Button>
            </div>
          )}
          </div>
        </Card>
      )}

      {isEdit && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <Segmented
            value={activeTab}
            onValueChange={setActiveTab}
            options={[
              { value: 'enquiry', label: <><FileText size={16} /> Enquiry log</> },
              { value: 'status_logs', label: <><History size={16} /> Lead status logs</> },
            ]}
          />
          {isValidId && !viewMode && (
            <div className="flex flex-wrap items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5 shadow-xs">
              <span className="px-2 text-[11px] font-semibold uppercase tracking-wide text-slate-600">Custom follow-up</span>
              <DatePicker
                value={formData.next_follow_up_at ? toLocalDateTimeInputValue(formData.next_follow_up_at) : undefined}
                onChange={(v) => {
                  setFormData({ ...formData, next_follow_up_at: v ? new Date(v).toISOString() : undefined });
                }}
                showTime
                showNow
                timePanelPosition="right"
                inputSize="sm"
                placeholder="Select date & time..."
                className="w-[180px]"
              />
              <button
                type="button"
                disabled={followUpSaving}
                onClick={saveFollowUp}
                className="h-8 rounded-full bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {followUpSaving ? 'Saving...' : 'Save follow-up'}
              </button>
              {formData.next_follow_up_at && (
                <span className="text-xs text-slate-500 whitespace-nowrap">
                  {new Date(formData.next_follow_up_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {!isEdit && (
        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 1. Primary Contact Section */}
            <div id="lf-contact" className="space-y-3">
              <SectionTitle n={1} description="Who is the main contact? Search or add one.">Primary contact</SectionTitle>

              {primaryContactContactId != null ? (
                <div className="p-4 bg-linear-to-br from-blue-50/50 to-white rounded-xl border border-blue-100/80 flex items-start justify-between gap-4 animate-in zoom-in-95 duration-200">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 shrink-0 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 border border-blue-200 shadow-xs">
                      <User size={20} />
                    </div>
                    <div className="min-w-0">
                      {selectedPrimaryContact ? (
                        <>
                          <p className="font-bold text-slate-900 truncate tracking-tight">{contactDisplayName(selectedPrimaryContact) || contactCompanyName(selectedPrimaryContact) || 'Contact'}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-slate-500 text-xs">
                            {selectedPrimaryContact.contact_email && <span className="flex items-center gap-1"><Mail size={12} className="text-slate-400" />{selectedPrimaryContact.contact_email}</span>}
                            {selectedPrimaryContact.contact_phone && <span className="flex items-center gap-1"><Info size={12} className="text-slate-400" />{selectedPrimaryContact.contact_phone}</span>}
                          </div>
                        </>
                      ) : (
                        <p className="font-bold text-slate-900">Contact linked</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPrimaryContactContactId(null);
                        setSelectedPrimaryContact(null);
                        setPrimaryContactSearchQuery('');
                        setContactSuggestions([]);
                        // Clear organization when changing contact
                        setSelectedOrganization(null);
                        setFormData(prev => ({
                          ...prev,
                          contact_id: undefined,
                          organization_id: undefined,
                          plant_id: undefined
                        }));
                        setPlants([]);
                        setOrgSearchQuery('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors border border-rose-100"
                    >
                      <X size={14} /> Change
                    </button>
                    <Tooltip content="Open contact in new tab">
                      <a
                        href={`/contacts/${primaryContactContactId}/edit`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors shadow-xs"
                      >
                        <ArrowRight size={14} /> View
                      </a>
                    </Tooltip>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-slate-200 bg-slate-50/30 p-5 mt-1 relative">
                  <div className="grid grid-cols-12 gap-x-4 gap-y-4">
                    {/* Row 1: Name Fields */}
                    <div className="col-span-12 lg:col-span-2">
                      <Select
                        label="Title" icon={<Tag />}
                        options={NAME_PREFIXES}
                        value={inlineContactForm.title}
                        onChange={(v) => setInlineContactForm(prev => ({ ...prev, title: (v ?? '') as string }))}
                        placeholder="—"
                        searchable={false}
                        inputSize="md"
                      />
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-5">
                      <Input
                        label="First name" icon={<User />}
                        value={inlineContactForm.first_name}
                        onChange={(e) => {
                          const v = e.target.value;
                          setInlineContactForm(prev => ({ ...prev, first_name: v }));
                          onPrimaryContactSearchChange([v, inlineContactForm.last_name].filter(Boolean).join(' '));
                        }}
                        placeholder="First name"
                        className="h-10"
                      />
                    </div>
                    <div className="col-span-12 md:col-span-6 lg:col-span-5 relative">
                      <Input
                        label="Last name" icon={<User />}
                        value={inlineContactForm.last_name}
                        onChange={(e) => {
                          const v = e.target.value;
                          setInlineContactForm(prev => ({ ...prev, last_name: v }));
                          onPrimaryContactSearchChange([inlineContactForm.first_name, v].filter(Boolean).join(' '));
                        }}
                        placeholder="Last name"
                        className="h-10"
                      />
                      <SearchSuggestion
                        items={contactSuggestions}
                        onLoadMore={loadMoreContactSuggestions}
                        loadingMore={contactSuggestionsLoadingMore}
                        onSelect={linkLeadToContact}
                        title="Did you mean an existing contact?"
                        renderItem={(c) => ({
                          id: c.id,
                          title: contactDisplayName(c),
                          subtitle: c.organization?.name || 'No Organization',
                          rightText: c.contact_phone
                        })}
                      />
                    </div>

                    {/* Row 2: Phone Fields */}
                    <div className="col-span-12 md:col-span-4 lg:col-span-3">
                      <Select
                        label="Country Code"
                        options={COUNTRY_CODES}
                        value={inlineContactForm.contact_phone_code}
                        onChange={(v) => setInlineContactForm(prev => ({ ...prev, contact_phone_code: (v ?? '') as string }))}
                        placeholder="Code"
                        searchable
                        getSearchText={getCountryCodeSearchText}
                        inputSize="md"
                        clearable={false}
                      />
                    </div>
                    <div className="col-span-12 md:col-span-8 lg:col-span-9">
                      <Input
                        label="Phone number" icon={<Phone />}
                        type="tel"
                        value={inlineContactForm.contact_phone}
                        onChange={(e) => setInlineContactForm(prev => ({ ...prev, contact_phone: e.target.value }))}
                        placeholder="Number"
                        className="h-10"
                      />
                    </div>

                    {/* Row 3: Details */}
                    <div className="col-span-12 md:col-span-6">
                      <Input
                        label="Email address" icon={<Mail />}
                        type="email"
                        value={inlineContactForm.contact_email}
                        onChange={(e) => setInlineContactForm(prev => ({ ...prev, contact_email: e.target.value }))}
                        placeholder="email@example.com"
                        className="h-10"
                      />
                    </div>
                    <div className="col-span-12 md:col-span-6">
                      <Input
                        label="Designation / Job title" icon={<Briefcase />}
                        value={inlineContactForm.contact_job_title}
                        onChange={(e) => setInlineContactForm(prev => ({ ...prev, contact_job_title: e.target.value }))}
                        placeholder="e.g. Director"
                        className="h-10"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Organization Section */}
            <div id="lf-org" className="space-y-5 relative border-t-2 border-slate-200 pt-8 before:absolute before:-top-0.5 before:left-0 before:h-0.5 before:w-40 before:bg-[linear-gradient(to_right,var(--color-bf-primary)_0,var(--color-bf-primary)_50%,transparent_100%)] before:content-['']">
              <SectionTitle n={2} description="Link the company or add a new one.">Organization</SectionTitle>

              <div className="space-y-3 pt-2">
                <label className="-mb-1.5 block text-[13px] font-medium leading-none text-bf-foreground">Company / Organization name</label>
                <div className="relative">
                  <Input
                    icon={<Building2 />}
                    type="text"
                    value={selectedOrganization?.name ?? orgSearchQuery}
                    onChange={(e) => {
                      const v = e.target.value;
                      setOrgSearchQuery(v);
                      setNewOrgForm(prev => ({ ...prev, name: v }));
                      setFormData(prev => ({ ...prev, company: v }));
                      onOrganizationSearchChange(v);
                    }}
                    onBlur={() => setTimeout(() => setOrgSuggestions([]), 150)}
                    placeholder="Type to search and link existing organization..."
                    className={formData.organization_id != null ? 'pr-20' : undefined}
                    rightElement={
                      formData.organization_id != null ? (
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={clearOrganization}
                            className="p-1.5 text-slate-400 rounded-md transition-colors"
                          >
                            <X size={16} />
                          </button>
                          <a
                            href={`/organizations/${formData.organization_id}/edit`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-md text-slate-500 transition-colors"
                          >
                            <ArrowRight size={16} />
                          </a>
                        </div>
                      ) : undefined
                    }
                  />

                  <SearchSuggestion
                    items={orgSuggestions}
                    onSelect={(org) => {
                      setSelectedOrganization(org);
                      setOrgSuggestions([]);
                      setOrgSearchQuery('');
                      marketingAPI.getOrganizationPlants(org.id).then((plantsList) => {
                        const firstPlant = plantsList?.[0];
                        setPlants(plantsList ?? []);
                        setFormData(prev => ({
                          ...prev,
                          organization_id: org.id,
                          company: org.name,
                          plant_id: firstPlant?.id,
                        }));
                      }).catch(() => {
                        setPlants([]);
                        setFormData(prev => ({ ...prev, organization_id: org.id, company: org.name, plant_id: undefined }));
                      });
                    }}
                    title="Link to existing organization:"
                    icon={Building2}
                    renderItem={(org) => ({
                      id: org.id,
                      title: org.name,
                      subtitle: [org.industry, org.website].filter(Boolean).join(' · '),
                      rightText: isEdit ? org.code : undefined,
                    })}
                  />
                </div>

                {selectedOrganization ? (
                  <>
                    <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-sm mt-3 animate-in zoom-in-95 duration-200 shadow-xs">
                      <p className="font-bold text-slate-800">Linked organization</p>
                      <p className="text-slate-600 mt-0.5">{selectedOrganization.name}{isEdit && selectedOrganization.code ? ` · ${selectedOrganization.code}` : ''}</p>
                      {(selectedOrganization.website || selectedOrganization.industry) && (
                        <p className="text-slate-500 text-xs mt-1 italic">{[selectedOrganization.website, selectedOrganization.industry].filter(Boolean).join(' · ')}</p>
                      )}
                    </div>
                    <div className="flex gap-2 items-end mt-3">
                      <div className="flex-1 min-w-[200px]">
                        <Select
                          label="Plant / Location"
                          options={[
                            { value: '', label: 'None' },
                            ...plants.map(p => ({ value: String(p.id), label: p.plant_name || `Plant ${p.id}` })),
                          ]}
                          value={formData.plant_id != null ? String(formData.plant_id) : ''}
                          onChange={(val) => {
                            const newPlantId = val ? Number(val) : undefined;
                            setFormData(prev => ({ ...prev, plant_id: newPlantId }));
                            const selectedPlant = newPlantId ? plants.find(p => p.id === newPlantId) : undefined;
                            setInlineContactForm(prev => ({
                              ...prev,
                              domain_id: selectedPlant?.domain_id ?? formData.domain_id ?? prev.domain_id,
                              region_id: selectedPlant?.region_id ?? formData.region_id ?? prev.region_id,
                            }));
                          }}
                          placeholder={plants.length === 0 ? 'No plants yet — add one below' : 'Select plant'}
                          searchable
                        />
                      </div>
                      {canCreatePlant && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setShowPlantInline(!showPlantInline);
                            if (!showPlantInline) setPlantModalData({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined });
                          }}
                          leftIcon={<Plus size={16} />}
                        >
                          Add plant
                        </Button>
                      )}
                    </div>
                    {showPlantInline && formData.organization_id != null && canCreatePlant && (
                      <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3 mt-3">
                        <h4 className="text-sm font-medium text-slate-700">New plant</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input label="Plant name" icon={<Factory />} value={plantModalData.plant_name || ''} onChange={(e) => setPlantModalData(prev => ({ ...prev, plant_name: e.target.value }))} required placeholder="e.g. Main Plant" />
                          <Input label="Address line 1" value={plantModalData.address_line1 || ''} onChange={(e) => setPlantModalData(prev => ({ ...prev, address_line1: e.target.value }))} placeholder="Address line 1" />
                          <Input label="Address line 2" value={plantModalData.address_line2 || ''} onChange={(e) => setPlantModalData(prev => ({ ...prev, address_line2: e.target.value }))} placeholder="Address line 2" />
                          <Input label="City" icon={<MapPin />} value={plantModalData.city || ''} onChange={(e) => setPlantModalData(prev => ({ ...prev, city: e.target.value }))} />
                          <Select label="State" options={INDIAN_STATES} value={plantModalData.state || ''} onChange={(val) => setPlantModalData(prev => ({ ...prev, state: val as string }))} placeholder="Select or type state..." isCombobox creatable searchable />
                          <Input label="Postal code" value={plantModalData.postal_code || ''} onChange={(e) => setPlantModalData(prev => ({ ...prev, postal_code: e.target.value }))} />
                          {isExportDomain ? (
                            <Select
                              label="Region (Country) *" icon={<MapPin />}
                              options={countryOptions}
                              value={plantModalData.region_id ? (regions.find(r => r.id === plantModalData.region_id)?.code || '') : (formData.region_id ? (regions.find(r => r.id === formData.region_id)?.code || '') : '')}
                              onChange={async (v) => {
                                const code = v ? String(v) : '';
                                if (code) {
                                  const regionId = await resolveExportRegion(code, formData.domain_id!);
                                  if (regionId) {
                                    setPlantModalData(prev => ({ ...prev, region_id: regionId }));
                                  }
                                } else {
                                  setPlantModalData(prev => ({ ...prev, region_id: undefined }));
                                }
                              }}
                              placeholder="Select country"
                              searchable={true}
                            />
                          ) : (
                            <Select
                              label="Region" icon={<MapPin />}
                              options={[{ value: '', label: 'None' }, ...regions.map(r => ({ value: String(r.id), label: r.name }))]}
                              value={plantModalData.region_id ? String(plantModalData.region_id) : (formData.region_id ? String(formData.region_id) : '')}
                              onChange={(val) => setPlantModalData(prev => ({ ...prev, region_id: val ? Number(val) : undefined }))}
                              placeholder="Select region"
                            />
                          )}
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingModal || !plantModalData.plant_name?.trim()}
                          onClick={async () => {
                            if (!formData.organization_id) return;
                            setSavingModal(true);
                            try {
                              const created = await marketingAPI.createOrganizationPlant(formData.organization_id, plantModalData);
                              showToast('Plant added', 'success');
                              const pl = await marketingAPI.getOrganizationPlants(formData.organization_id);
                              setPlants(pl);
                              setFormData(prev => ({ ...prev, plant_id: created.id }));
                              setInlineContactForm(prev => ({
                                ...prev,
                                domain_id: created.domain_id ?? formData.domain_id ?? prev.domain_id,
                                region_id: created.region_id ?? formData.region_id ?? prev.region_id,
                              }));
                              setShowPlantInline(false);
                              setPlantModalData({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined });
                            } catch (e: unknown) {
                              const err = e as { message?: string };
                              showToast(err?.message || 'Failed to add plant', 'error');
                            } finally {
                              setSavingModal(false);
                            }
                          }}
                        >
                          {savingModal ? 'Adding...' : 'Add plant'}
                        </Button>
                      </div>
                    )}
                    {formData.plant_id && (() => {
                      const selectedPlant = plants.find(p => p.id === formData.plant_id);
                      if (!selectedPlant) return null;
                      const plantDomain = domains.find(d => d.id === selectedPlant.domain_id);
                      const plantRegion = regions.find(r => r.id === selectedPlant.region_id);
                      const address = [selectedPlant.address_line1, selectedPlant.address_line2, selectedPlant.city, selectedPlant.state, selectedPlant.country, selectedPlant.postal_code].filter(Boolean).join(', ');
                      return (
                        <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-sm mt-2 animate-in zoom-in-95 duration-200 shadow-xs">
                          <p className="font-bold text-slate-800">Selected plant</p>
                          <p className="text-slate-600 mt-0.5">{selectedPlant.plant_name}</p>
                          {address && <p className="text-slate-500 text-xs mt-1">{address}</p>}
                          {(plantDomain || plantRegion) && (
                            <p className="text-slate-500 text-xs mt-0.5">
                              {plantDomain?.name}{plantDomain && plantRegion ? ' · ' : ''}{plantRegion?.name}
                            </p>
                          )}
                        </div>
                      );
                    })()}
                  </>
                ) : (
                  canCreateOrg && orgSearchQuery.trim() !== '' && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50/30 p-4 space-y-3 mt-3 animate-in slide-in-from-top-2">
                      <p className="text-sm font-bold text-slate-700">Create new organization on save</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Select label="Industry" options={INDUSTRY_OPTIONS} value={newOrgForm.industry} onChange={(val) => setNewOrgForm(prev => ({ ...prev, industry: (val as string) || '' }))} placeholder="Select industry..." />
                        <Select label="Size of organization" options={COMPANY_SIZES} value={newOrgForm.organization_size} onChange={(val) => setNewOrgForm(prev => ({ ...prev, organization_size: String(val ?? '') }))} placeholder="Select size" searchable />
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                          <textarea
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                            rows={2}
                            value={newOrgForm.description}
                            onChange={(e) => setNewOrgForm(prev => ({ ...prev, description: e.target.value }))}
                            placeholder="Short description of the company..."
                          />
                        </div>
                        <Input label="Website" icon={<Globe />} value={newOrgForm.website} onChange={(e) => setNewOrgForm(prev => ({ ...prev, website: e.target.value }))} placeholder="https://..." />
                      </div>
                      <div className="pt-2 border-t border-slate-200">
                        <p className="text-sm font-medium text-slate-700 mb-2">Plant (required — created with organization)</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input label="Plant name" icon={<Factory />} value={inlineNewPlantForm.plant_name} onChange={(e) => setInlineNewPlantForm(prev => ({ ...prev, plant_name: e.target.value }))} placeholder="e.g. Main Plant" />
                          <Input label="Address line 1" value={inlineNewPlantForm.address_line1} onChange={(e) => setInlineNewPlantForm(prev => ({ ...prev, address_line1: e.target.value }))} placeholder="Address line 1" />
                          <Input label="Address line 2" value={inlineNewPlantForm.address_line2} onChange={(e) => setInlineNewPlantForm(prev => ({ ...prev, address_line2: e.target.value }))} placeholder="Address line 2" />
                          <Input label="City" icon={<MapPin />} value={inlineNewPlantForm.city} onChange={(e) => setInlineNewPlantForm(prev => ({ ...prev, city: e.target.value }))} />
                          <Select label="State" options={INDIAN_STATES} value={inlineNewPlantForm.state} onChange={(val) => setInlineNewPlantForm(prev => ({ ...prev, state: (val as string) || '' }))} placeholder="Select or type state..." isCombobox creatable searchable />
                          <Input label="Postal code" value={inlineNewPlantForm.postal_code} onChange={(e) => setInlineNewPlantForm(prev => ({ ...prev, postal_code: e.target.value }))} />
                          {isExportDomain ? (
                            <Select
                              label="Region (Country) *" icon={<MapPin />}
                              options={countryOptions}
                              value={inlineNewPlantForm.region_id ? (regions.find(r => r.id === inlineNewPlantForm.region_id)?.code || '') : (formData.region_id ? (regions.find(r => r.id === formData.region_id)?.code || '') : '')}
                              onChange={async (v) => {
                                const code = v ? String(v) : '';
                                if (code) {
                                  const regionId = await resolveExportRegion(code, formData.domain_id!);
                                  if (regionId) {
                                    setInlineNewPlantForm(prev => ({ ...prev, region_id: regionId }));
                                  }
                                } else {
                                  setInlineNewPlantForm(prev => ({ ...prev, region_id: undefined }));
                                }
                              }}
                              placeholder="Select country"
                              searchable={true}
                            />
                          ) : (
                            <Select
                              label="Region" icon={<MapPin />}
                              options={[{ value: '', label: 'None' }, ...regions.map(r => ({ value: String(r.id), label: r.name }))]}
                              value={inlineNewPlantForm.region_id ? String(inlineNewPlantForm.region_id) : (formData.region_id ? String(formData.region_id) : '')}
                              onChange={(val) => setInlineNewPlantForm(prev => ({ ...prev, region_id: val ? Number(val) : undefined }))}
                              placeholder="Select region"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* 3. Enquiry Details Section */}
            <div id="lf-enquiry" className="space-y-5 relative border-t-2 border-slate-200 pt-8 before:absolute before:-top-0.5 before:left-0 before:h-0.5 before:w-40 before:bg-[linear-gradient(to_right,var(--color-bf-primary)_0,var(--color-bf-primary)_50%,transparent_100%)] before:content-['']">
              <SectionTitle n={3} description="Source, value, and closing date for this enquiry.">Enquiry Details</SectionTitle>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Select
                  label="Through *" icon={<Megaphone />}
                  hint="Where the enquiry came from."
                  options={leadThroughOptions.map(t => ({ value: String(t.id), label: t.label }))}
                  value={formData.lead_through_id ? String(formData.lead_through_id) : ''}
                  onChange={(v) => setFormData({ ...formData, lead_through_id: v ? Number(v) : undefined })}
                  placeholder="Select source"
                />
                <div className="space-y-3">
                  <Select
                    label="Referred By" icon={<UserPlus />}
                    hint="Who sent this lead to you."
                    options={[
                      { value: 'none', label: 'None' },
                      { value: 'employee', label: 'Employee' },
                      { value: 'customer', label: 'Customer' },
                      { value: 'contact', label: 'Contact' },
                    ]}
                    value={referredByType}
                    onChange={(v) => setReferredByType(v as any)}
                    searchable={false}
                    clearable={false}
                  />

                  {referredByType === 'employee' && (
                    <AsyncSelect
                      loadOptions={async (search) => {
                        const res = await marketingAPI.getEmployees({ page: 1, page_size: 30, search: search || undefined, status: 'active' });
                        return res.employees.map((e) => ({ value: e.id, label: [e.first_name, e.last_name].filter(Boolean).join(' ') || e.email }));
                      }}
                      value={formData.referred_by_employee_id ?? undefined}
                      onChange={(val) => setFormData(prev => ({ ...prev, referred_by_employee_id: val ? Number(val) : undefined }))}
                      placeholder="Search employee..."
                    />
                  )}
                  {referredByType === 'customer' && (
                    <Select
                      options={[{ value: '', label: 'Select customer' }, ...customers.map((c) => ({ value: String(c.id), label: c.company_name }))]}
                      value={formData.referred_by_customer_id != null ? String(formData.referred_by_customer_id) : ''}
                      onChange={(val) => setFormData(prev => ({ ...prev, referred_by_customer_id: val ? Number(val) : undefined }))}
                    />
                  )}
                  {referredByType === 'contact' && (
                    <div className="space-y-3">
                      {formData.through_contact_id != null ? (
                        <div className="p-3 bg-white border border-slate-200 rounded-lg flex items-center justify-between gap-2 shadow-xs animate-in zoom-in-95">
                          <div className="text-sm">
                            <p className="font-bold text-slate-800">{contactDisplayName(selectedThroughContactForDisplay!) || 'Contact Linked'}</p>
                            <p className="text-slate-500 text-xs">{[selectedThroughContactForDisplay?.contact_email, selectedThroughContactForDisplay?.contact_phone].filter(Boolean).join(' · ')}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => { setFormData(prev => ({ ...prev, through_contact_id: undefined })); setSelectedThroughContactForDisplay(null); }}
                            className="text-xs font-bold text-rose-600 hover:text-rose-700"
                          >
                            Change
                          </button>
                        </div>
                      ) : (
                        <div className="relative">
                          <Input
                            placeholder="Search contact by name, email or phone..."
                            value={throughContactSearchName}
                            onChange={(e) => setThroughContactSearchName(e.target.value)}
                            onBlur={() => setTimeout(() => setThroughContactSearchResults([]), 150)}
                          />
                          <SearchSuggestion
                            items={throughContactSearchResults}
                            onSelect={linkThroughContact}
                            title="Referrer Contacts Found"
                            renderItem={(c) => ({
                              id: c.id,
                              title: contactDisplayName(c),
                              subtitle: c.organization?.name || 'No Organization',
                              rightText: c.contact_phone
                            })}
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <DatePicker
                  label="Expected closing date"
                  value={formData.expected_closing_date?.trim() ? formData.expected_closing_date : undefined}
                  onChange={(v) => setFormData({ ...formData, expected_closing_date: v ?? '' })}
                  placeholder="Select date..."
                />
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium leading-none text-bf-foreground">Potential value (optional)</label>
                  <div className="relative">
                    <CurrencyInput
                      allowDecimal
                      value={formData.potential_value === undefined || formData.potential_value === null ? '' : String(formData.potential_value)}
                      onChange={(raw) => setFormData({ ...formData, potential_value: raw === '' ? undefined : Number(raw) })}
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3b. Quotation & enquiry log (optional, on create) */}
            <div id="lf-quote" className="space-y-5 relative border-t-2 border-slate-200 pt-8 before:absolute before:-top-0.5 before:left-0 before:h-0.5 before:w-40 before:bg-[linear-gradient(to_right,var(--color-bf-primary)_0,var(--color-bf-primary)_50%,transparent_100%)] before:content-['']">
              <SectionTitle n={4} description="Add a quotation and the enquiry date, if you have them.">Quotation &amp; enquiry log</SectionTitle>
              <div className="space-y-4">
                <div className="space-y-1.5">
                <DatePicker
                  label="Enquiry / inquiry received at"
                  value={initialInquiryReceivedAtLocal.trim() ? initialInquiryReceivedAtLocal : undefined}
                  onChange={(v) => setInitialInquiryReceivedAtLocal(v ?? '')}
                  placeholder="Select date and time..."
                  showTime
                  showNow
                  timePanelPosition="right"
                />
                <p className="text-xs text-bf-muted-foreground">Sets the date/time the enquiry came in.</p>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium leading-none text-bf-foreground">Add Quotation</label>
                  <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
                    <div className="rounded-lg bg-slate-50 p-4 space-y-3">
                        <p className="text-[13px] font-medium leading-none text-bf-foreground">Quote number (optional)</p>
                        <div>
                          <SegmentToggle
                            className="w-full [&_button]:px-2 [&_span]:text-[13px] [&_span]:font-semibold [&_span]:normal-case [&_span]:tracking-normal"
                            layoutId="create-quote-mode"
                            value={createQuoteMode}
                            onChange={(m) => {
                              setCreateQuoteMode(m);
                              if (m === 'manual') {
                                setCreateFormQuoteSeriesCode(''); setGeneratedQuoteNumber(null); setGeneratedQuoteSeriesCode(null);
                              } else {
                                setCustomCreateQuoteNumber(''); setCreateQuoteNumber('');
                              }
                            }}
                            options={[
                              { value: 'generate', label: 'New quote' },
                              { value: 'manual', label: 'Backdated' },
                            ]}
                          />
                        </div>
                        {createQuoteMode === 'generate' ? (
                          <>
                            <div className="flex flex-wrap items-end gap-2">
                              <div className="min-w-[200px] flex-1">
                                <Select
                                  label="Quotation series" icon={<Hash />}
                                  options={[
                                    { value: '', label: '— None —' },
                                    ...seriesList
                                      .filter((s) => (s.entity_type ?? '').toLowerCase() === 'lead' || !s.entity_type || (s.code ?? '').includes('quote'))
                                      .map((s) => ({ value: s.code, label: `${s.name} (${s.code})` })),
                                  ]}
                                  value={createFormQuoteSeriesCode}
                                  onChange={(v) => { setCreateFormQuoteSeriesCode(v != null ? String(v) : ''); setGeneratedQuoteNumber(null); setGeneratedQuoteSeriesCode(null); setCustomCreateQuoteNumber(''); }}
                                  placeholder="Series"
                                  searchable={seriesList.length > 8}
                                />
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                size="md"
                                className="w-full shrink-0 !text-xs sm:w-auto"
                                leftIcon={<Sparkles size={14} className="text-blue-600" />}
                                disabled={generatingQuoteNumberOnCreate || !createFormQuoteSeriesCode.trim()}
                                onClick={handleGenerateQuoteNumberOnCreate}
                              >
                                {generatingQuoteNumberOnCreate ? 'Generating…' : 'Generate quote number'}
                              </Button>
                            </div>
                            {generatedQuoteNumber && (
                              <div className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-2">
                                <p className="text-[10px] font-bold uppercase tracking-wide text-blue-700">Sample number (not final)</p>
                                <p className="font-mono text-sm tabular-nums text-slate-900 break-all">{generatedQuoteNumber}</p>
                                <p className="mt-0.5 text-xs text-slate-600">Not reserved yet. If someone else saves a quote first, you get the next number. The final number is shown after you click Create Lead.</p>
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <Input
                              label="Quote number" icon={<Hash />}
                              value={customCreateQuoteNumber}
                              onChange={(e) => { setCustomCreateQuoteNumber(e.target.value); setGeneratedQuoteNumber(null); setGeneratedQuoteSeriesCode(null); setCreateQuoteNumber(e.target.value); }}
                              placeholder="e.g. AP/QUOTE-N/001"
                            />
                            <p className="text-xs font-bold text-slate-800">Type the number only for backdated (older) quotes. For new quotes, switch to “New quote” and use Generate.</p>
                          </>
                        )}
                    </div>
                    <div className="space-y-3 rounded-lg bg-slate-50 p-4">
                      <p className="text-[13px] font-medium leading-none text-bf-foreground">File and value (optional)</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className={cn(
                        "flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium shrink-0 min-w-[130px] justify-center",
                        createQuoteFile ? "border-blue-400 bg-blue-50 text-blue-700" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      )}>
                        <Upload size={14} className={createQuoteFile ? "text-blue-600" : "text-slate-400"} />
                        <span className="truncate max-w-[110px]">{createQuoteFile ? createQuoteFile.name : 'Choose file'}</span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            setCreateQuoteFile(f);
                            // Keep the generated/manual quote number visible when a file is picked —
                            // only the value needs re-entering per file.
                            if (f) {
                              setCreateQuoteValue('');
                            }
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {createQuoteFile && (
                        <DeleteButton
                          onClick={() => setCreateQuoteFile(null)}
                          tooltip="Remove file"
                        />
                      )}
                      <CurrencyInput
                        placeholder="Quote value (₹)"
                        value={createQuoteValue}
                        onChange={setCreateQuoteValue}
                        inputSize="md"
                        containerClassName="min-w-[160px] flex-1 !space-y-0"
                      />
                    </div>
                      <p className={cn('text-xs', createQuoteFile && !createQuoteValue ? 'font-medium text-bf-destructive' : 'text-slate-600')}>If you attach a file, its value is required.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                    <BefButton
                      variant="soft"
                      type="button"
                      disabled={!canAddQuotation}
                      onClick={() => {
                        const effectiveNumber = (createQuoteNumber.trim() || generatedQuoteNumber || '').trim();
                        const hasFile = !!createQuoteFile;
                        if (!hasFile && !effectiveNumber) return;
                        if (effectiveNumber && createQuotations.some(q => q.number.trim() === effectiveNumber)) {
                          showToast('Quote number already exists in the list', 'error');
                          return;
                        }
                        setCreateQuotations(prev => [...prev, { id: crypto.randomUUID(), file: createQuoteFile, value: createQuoteValue, number: effectiveNumber, seriesCode: generatedQuoteSeriesCode }]);
                        setCreateQuoteFile(null);
                        setCreateQuoteValue('');
                        setCreateQuoteNumber('');
                        setCreateFormQuoteSeriesCode('');
                        setCustomCreateQuoteNumber('');
                        setGeneratedQuoteNumber(null);
                        setGeneratedQuoteSeriesCode(null);
                      }}
                    >
                      <BefPlusIcon />Add to list
                    </BefButton>
                    {!canAddQuotation && <p className="text-xs text-slate-600">Generate or type a quote number, or attach a file with its value.</p>}
                    </div>
                  </div>
                  {createQuotations.length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
                      <p className="flex items-center gap-2 text-[13px] font-medium text-bf-foreground">
                        Added quotations <BefBadge variant="info">{createQuotations.length}</BefBadge>
                      </p>
                      {createQuotations.map((q) => (
                        <div key={q.id} className="rounded-bf-lg border border-bf-border bg-white p-3 shadow-bf-xs">
                          <div className="flex items-center gap-3">
                            <span className="grid size-9 shrink-0 place-items-center rounded-bf-md bg-bf-primary-soft text-bf-primary">
                              <FileText size={18} />
                            </span>
                            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="break-words text-sm font-medium text-bf-foreground">{q.file?.name || (q.number ? 'Quote number only' : 'File')}</span>
                              {!q.file && q.number && <BefBadge variant="warning">No file yet</BefBadge>}
                            </div>
                            {q.value && <span className="shrink-0 text-sm font-semibold tabular-nums text-bf-foreground">₹{Number(q.value).toLocaleString('en-IN')}</span>}
                            <DeleteButton
                              onClick={() => setCreateQuotations(prev => prev.filter(r => r.id !== q.id))}
                              tooltip="Remove quotation"
                            />
                          </div>
                          {q.number && <p className="mt-2 break-all rounded-bf-md bg-slate-50 px-2.5 py-1.5 font-mono text-xs text-bf-muted-foreground">{q.number}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4. Domain & Region Section */}
            <div id="lf-domain" className="space-y-5 relative border-t-2 border-slate-200 pt-8 before:absolute before:-top-0.5 before:left-0 before:h-0.5 before:w-40 before:bg-[linear-gradient(to_right,var(--color-bf-primary)_0,var(--color-bf-primary)_50%,transparent_100%)] before:content-['']">
              <div>
              <button
                type="button"
                onClick={() => setDomainRegionCollapsed(!domainRegionCollapsed)}
                className="group flex w-full items-center justify-between gap-3 py-1 text-left"
              >
                <SectionTitle
                  n={5}
                  description={domainRegionCollapsed ? (
                    <>
                      {domains.find(d => d.id === formData.domain_id)?.name ?? 'Not set'}
                      {' · '}
                      {isExportDomain && selectedCountryCode
                        ? (countryOptions.find(o => o.value === selectedCountryCode)?.name ?? selectedCountryCode)
                        : (regions.find(r => r.id === formData.region_id)?.name ?? 'No region')}
                    </>
                  ) : undefined}
                >Domain & Region {(!formData.domain_id || (isExportDomain && !selectedCountryCode)) && <span className="ml-1 text-xs font-medium text-bf-destructive">Required</span>}</SectionTitle>
                <ChevronDown size={20} className={cn("text-slate-400 transition-transform group-hover:text-bf-primary", !domainRegionCollapsed && "rotate-180")} />
              </button>

              {/* Smooth open/close: the row height animates from 0 to its natural size (no fixed heights) */}
              <div
                className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", domainRegionCollapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100")}
                aria-hidden={domainRegionCollapsed}
                inert={domainRegionCollapsed}
              >
                <div className="-mx-1 min-h-0 overflow-hidden px-1">
                <div className="pb-1 pt-5">
                <div className={cn(
                  "grid grid-cols-1 gap-5",
                  (!isEdit && isCoordinator && canUseAssignTo) ? "md:grid-cols-4" : "md:grid-cols-3"
                )}>
                  <Select
                    label="Domain *" icon={<Globe />}
                    options={domains.map(d => ({ value: String(d.id), label: d.name }))}
                    value={formData.domain_id ? String(formData.domain_id) : ''}
                    onChange={(v) => {
                      const did = v ? Number(v) : undefined;
                      setFormData({ ...formData, domain_id: did, region_id: undefined });
                      setSelectedCountryCode('');
                      if (did) loadRegions(did);
                    }}
                    placeholder="Select domain"
                  />
                  {isExportDomain ? (
                    <Select
                      label="Region (Country) *" icon={<MapPin />}
                      options={countryOptions}
                      value={selectedCountryCode}
                      onChange={(v) => {
                        setSelectedCountryCode(v ? String(v) : '');
                        const matched = regions.find(r => r.code.toUpperCase() === String(v).toUpperCase());
                        setFormData(prev => ({ ...prev, region_id: matched ? matched.id : undefined }));
                      }}
                      placeholder="Select country"
                      searchable={true}
                    />
                  ) : (
                    <Select
                      label="Region" icon={<MapPin />}
                      options={[{ value: '', label: 'None' }, ...regions.map(r => ({ value: String(r.id), label: r.name }))]}
                      value={formData.region_id ? String(formData.region_id) : ''}
                      onChange={(v) => setFormData({ ...formData, region_id: v ? Number(v) : undefined })}
                      placeholder="Select region"
                      disabled={!formData.domain_id}
                    />
                  )}
                  {canUseAssignTo && (
                    <AsyncSelect
                      label="Assigned To" icon={<UserCheck />}
                      initialOptions={assignableEmployeeOptions}
                      loadOptions={async (search) => {
                        if (reportScope?.employees?.length) {
                          const q = search.trim().toLowerCase();
                          return q ? assignableEmployeeOptions.filter((o) => o.label.toLowerCase().includes(q)) : assignableEmployeeOptions;
                        }
                        const res = await marketingAPI.getEmployees({ page: 1, page_size: 30, search: search || undefined, status: 'active' });
                        return res.employees.map((e) => ({ value: e.id, label: [e.first_name, e.last_name].filter(Boolean).join(' ') || e.email }));
                      }}
                      value={formData.assigned_to_employee_id ?? undefined}
                      onChange={(val) => setFormData(prev => ({ ...prev, assigned_to_employee_id: val ? Number(val) : undefined }))}
                      placeholder="Search employee..."
                    />
                  )}
                  {!isEdit && isCoordinator && (
                    <AsyncSelect
                      label="Created On Behalf Of" icon={<UserCog />}
                      loadOptions={async (search) => {
                        const res = await marketingAPI.getEmployees({ page: 1, page_size: 30, search: search || undefined, status: 'active' });
                        return res.employees.map((e) => ({ value: e.id, label: [e.first_name, e.last_name].filter(Boolean).join(' ') || e.email }));
                      }}
                      value={formData.created_by_employee_id ?? undefined}
                      onChange={(val) => setFormData(prev => ({ ...prev, created_by_employee_id: val ? Number(val) : undefined }))}
                      placeholder="Search employee..."
                    />
                  )}
                </div>
                </div>
                </div>
              </div>
              </div>
            </div>

            {/* 5. Additional Context */}
            <div className="relative border-t-2 border-slate-200 pt-8 before:absolute before:-top-0.5 before:left-0 before:h-0.5 before:w-40 before:bg-[linear-gradient(to_right,var(--color-bf-primary)_0,var(--color-bf-primary)_50%,transparent_100%)] before:content-[''] space-y-4">
              <SectionTitle n={6}>Additional Notes <span className="ml-1 text-sm font-normal text-slate-600">(optional)</span></SectionTitle>
              <textarea
                className="min-h-[100px] w-full rounded-[8px] border border-bf-input bg-bf-background px-3 py-2 text-sm text-bf-foreground placeholder:text-bf-muted-foreground focus:border-bf-ring focus:outline-hidden focus:ring-3 focus:ring-bf-ring/15"
                value={formData.notes || ''}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Enter any special instructions, meeting notes, or additional details..."
              />
            </div>

            {/* Form Actions: at the end of the form; lists what is still missing */}
            <div className="relative flex flex-col gap-4 border-t-2 border-slate-200 pt-8 before:absolute before:-top-0.5 before:left-0 before:h-0.5 before:w-40 before:bg-[linear-gradient(to_right,var(--color-bf-primary)_0,var(--color-bf-primary)_50%,transparent_100%)] before:content-['']">
              {isSubmitting && createLeadUploadProgress !== null && (
                <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                  <div className="bg-blue-600 h-1 rounded-full transition-all duration-300 ease-out" style={{ width: `${createLeadUploadProgress}%` }}></div>
                </div>
              )}
              <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
                <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
                  {missingItems.length > 0 ? (
                    <>
                      <p className="mb-1 text-[13px] font-semibold text-bf-destructive">{missingItems.length} required field{missingItems.length > 1 ? 's' : ''} missing</p>
                      <div className="flex flex-wrap gap-1.5">
                        {missingItems.map((m) => (
                          <button type="button" key={m.key} onClick={() => jumpToSection(m.target)} aria-label={`Go to ${m.label}`}>
                            <BefBadge variant="danger">{m.label}</BefBadge>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="rounded-bf-lg border border-bf-success/25 bg-bf-success/5 p-3">
                      <p className="flex items-center gap-1.5 text-[13px] font-semibold text-bf-success"><BefCheckIcon className="size-4" />All set. You are ready to save</p>
                      <p className="mt-1 text-xs text-slate-700">One last look: are these details right? A correct lead now saves you a phone call later.</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {[
                          ['Contact', (selectedPrimaryContact ? contactDisplayName(selectedPrimaryContact) : [inlineContactForm.first_name, inlineContactForm.last_name].filter(Boolean).join(' ')) || leadSearchName],
                          ['Source', leadThroughOptions.find(t => t.id === formData.lead_through_id)?.label],
                          ['Domain', [domains.find(d => d.id === formData.domain_id)?.name, isExportDomain && selectedCountryCode ? (countryOptions.find(o => o.value === selectedCountryCode)?.name ?? selectedCountryCode) : regions.find(r => r.id === formData.region_id)?.name].filter(Boolean).join(' · ')],
                          ['Quotations', createQuotations.length ? String(createQuotations.length) : ''],
                        ].filter(([, v]) => v).map(([k, v]) => (
                          <BefBadge key={k} variant="success" className="max-w-full"><span className="font-normal">{k}:</span> <span className="truncate">{v}</span></BefBadge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <BefButton variant="ghost" type="button" onClick={() => navigate('/leads')}>Cancel</BefButton>
                <BefButton type="submit" disabled={isSubmitting}>
                  <BefPlusIcon />
                  {isSubmitting ? (createLeadUploadProgress !== null ? `Uploading (${createLeadUploadProgress}%)...` : 'Creating...') : 'Create Lead'}
                </BefButton>
              </div>
            </div>
          </form>
        </Card>
      )}

      {isEdit && activeTab === 'enquiry' && (
        <Card>
          {!viewMode && (
            <>
              <form onSubmit={handleAddActivity} className="mb-4">
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 transition-shadow focus-within:shadow-md">
                  {/* Row 1: Type | Title | Add log */}
                  <div className="grid grid-cols-[auto_1fr_auto] gap-2 items-end">
                    <div className="w-32 [&_button]:!h-9 [&_button]:!min-h-0 [&_label]:!text-[10px] [&_label]:!font-semibold">
                      <Select
                        label="Type"
                        value={activityForm.activity_type}
                        onChange={(val) => setActivityForm((f) => ({ ...f, activity_type: val as string }))}
                        options={ACTIVITY_TYPE_OPTIONS}
                        searchable={false}
                        clearable={false}
                        containerClassName="!space-y-1"
                      />
                    </div>
                    {activityForm.activity_type === 'qtn_submitted' ? (
                      <div className="flex items-end pb-2.5">
                        <span className="text-[10px] text-emerald-600 font-bold tracking-tight">Title: Added quotation</span>
                      </div>
                    ) : (
                      <div className="min-w-0 !space-y-1">
                        <label className="text-[10px] font-semibold text-slate-500 tracking-tight block">Title</label>
                        <Input
                          value={activityForm.title}
                          onChange={(e) => setActivityForm((f) => ({ ...f, title: e.target.value }))}
                          placeholder={
                            activityForm.activity_type === 'lead_status_change'
                              ? 'e.g. Status → Qualified'
                              : activityForm.activity_type === 'lead_type_change'
                                ? 'e.g. Type → Chamber'
                                : 'e.g. Called to discuss requirements'
                          }
                          required
                          className="h-9 text-xs"
                        />
                      </div>
                    )}
                    <Button type="submit" size="sm" disabled={activitySubmitting} className="h-9 shrink-0 px-4">
                      {activitySubmitting ? (uploadPhase === 'uploading' ? `Uploading (${logUploadProgress ?? 0}%)...` : 'Adding log...') : 'Add log'}
                    </Button>
                  </div>

                  {activitySubmitting && uploadPhase === 'uploading' && logUploadProgress !== null && (
                    <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                      <div className="bg-blue-600 h-1 rounded-full transition-all duration-300 ease-out" style={{ width: `${logUploadProgress}%` }}></div>
                    </div>
                  )}

                  {/* Notes */}
                  <div className="!space-y-1">
                    <label className="block text-[10px] font-semibold text-slate-500 tracking-tight">Notes</label>
                    <textarea
                      rows={2}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/10 focus:border-blue-400 transition-all"
                      placeholder="e.g. timeline, budget, next steps"
                      value={activityForm.description ?? ''}
                      onChange={(e) => setActivityForm((f) => ({ ...f, description: e.target.value }))}
                    />
                  </div>

                  {/* Status change: From → To */}
                  {activityForm.activity_type === 'lead_status_change' && (
                    <div className="grid grid-cols-[auto_auto_auto] gap-3 items-end">
                      <div className="w-40 [&_button]:!h-9">
                        <Select
                          label="From"
                          value={activityForm.from_status_id != null ? String(activityForm.from_status_id) : ''}
                          onChange={(val) => setActivityForm((f) => ({ ...f, from_status_id: val != null ? parseInt(String(val), 10) : undefined }))}
                          options={[{ value: '', label: '—' }, ...leadStatuses.map((s) => ({ value: String(s.id), label: s.label }))]}
                          searchable={false}
                        />
                      </div>
                      <span className="text-slate-400 text-sm pb-2">→</span>
                      <div className="w-40 [&_button]:!h-9">
                        <Select
                          label="To"
                          value={activityForm.to_status_id != null ? String(activityForm.to_status_id) : ''}
                          onChange={(val) => setActivityForm((f) => ({ ...f, to_status_id: val != null ? parseInt(String(val), 10) : undefined }))}
                          options={[{ value: '', label: '—' }, ...leadStatuses.map((s) => ({ value: String(s.id), label: s.label }))]}
                          searchable={false}
                        />
                      </div>
                    </div>
                  )}

                  {/* Contacted different person */}
                  {activityForm.activity_type === 'contacted_different_person' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50/80 border border-slate-200">
                      <div className="sm:col-span-2 grid grid-cols-[auto_1fr] gap-2 items-end">
                        <div className="w-24 [&_button]:!h-9">
                          <Select label="Title" options={NAME_PREFIXES} value={activityForm.contact_person_name_prefix} onChange={(v) => setActivityForm((f) => ({ ...f, contact_person_name_prefix: (v ?? '') as string }))} placeholder="—" searchable={false} />
                        </div>
                        <Input label="Name" value={activityForm.contact_person_name} onChange={(e) => setActivityForm((f) => ({ ...f, contact_person_name: e.target.value }))} placeholder="Name" inputSize="sm" />
                      </div>
                      <Input label="Email" value={activityForm.contact_person_email} onChange={(e) => setActivityForm((f) => ({ ...f, contact_person_email: e.target.value }))} placeholder="email@example.com" inputSize="sm" />
                      <div className="grid grid-cols-[auto_1fr] gap-2 items-end">
                        <div className="w-28 [&_button]:!h-9">
                          <Select label="Code" options={COUNTRY_CODES} value={activityForm.contact_person_phone_code} onChange={(v) => setActivityForm((f) => ({ ...f, contact_person_phone_code: (v ?? '') as string }))} placeholder="+" searchable getSearchText={getCountryCodeSearchText} exactValueMatchWhenQueryMatches={/^\+?\d+$/} triggerClassName="w-28" clearable={false} />
                        </div>
                        <Input label="Phone" value={activityForm.contact_person_phone} onChange={(e) => setActivityForm((f) => ({ ...f, contact_person_phone: e.target.value }))} placeholder="Number" inputSize="sm" />
                      </div>
                    </div>
                  )}

                  {/* Attach files toggle */}
                  <div className="mt-1">
                    <button
                      type="button"
                      onClick={() => setShowAttachments((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 border border-dashed border-blue-300 rounded-lg px-3 py-1.5 hover:bg-blue-50"
                    >
                      <Paperclip size={12} />
                      {showAttachments ? 'Hide files' : 'Attach files'}
                    </button>
                    {showAttachments && (
                      <>
                        <div className="mt-2 p-2 rounded-lg border border-slate-200 bg-white shadow-xs space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="w-36 shrink-0 [&_button]:!h-9 [&_button]:!min-h-0 [&_button]:!py-0">
                              <Select
                                options={[
                                  { value: 'revise-quotation', label: 'Revise Quotation' },
                                  { value: 'attachment', label: 'Attachment' },
                                ]}
                                value={activityAttachmentMode}
                                onChange={(val) => {
                                  const mode = (val || 'attachment') as typeof activityAttachmentMode;
                                  setActivityAttachmentMode(mode);
                                  setActivityReviseTargetQuotation('');
                                  setActivityDraftFile(null);
                                  setActivityDraftValue('');
                                  setActivityDraftTitle('');
                                  setActivityDraftNumber('');
                                  setActivityDraftSeriesCode('');
                                  setActivityDraftGeneratedNumber(null);
                                  setActivityDraftGeneratedSeriesCode(null);
                                  setActivityDraftCustomNumber('');
                                }}
                                className="w-full"
                                searchable={false}
                              />
                            </div>
                            {activityAttachmentMode === 'revise-quotation' && existingBaseQuotations.length > 0 && (
                              <div className="w-44 shrink-0 [&_button]:!h-9 [&_button]:!min-h-0 [&_button]:!py-0">
                                <Select
                                  options={existingBaseQuotations.map((q) => ({ value: q, label: q }))}
                                  value={activityReviseTargetQuotation}
                                  onChange={(val) => setActivityReviseTargetQuotation((val || '') as string)}
                                  placeholder="Which quotation?"
                                  className="w-full"
                                  searchable
                                />
                              </div>
                            )}
                            <label className={cn(
                              "flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium shrink-0 min-w-[130px] justify-center",
                              activityDraftFile ? "border-blue-400 bg-blue-50 text-blue-700" : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            )}>
                              <Upload size={14} className={activityDraftFile ? "text-blue-600" : "text-slate-400"} />
                              <span className="truncate max-w-[110px]">{activityDraftFile ? activityDraftFile.name : 'Choose file'}</span>
                              <input
                                type="file"
                                accept=".pdf,.doc,.docx,.xls,.xlsx,image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0] ?? null;
                                  setActivityDraftFile(file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            {activityDraftFile && (
                              <DeleteButton
                                onClick={() => setActivityDraftFile(null)}
                                tooltip="Remove file"
                              />
                            )}
                            {activityAttachmentMode !== 'attachment' && (
                              <CurrencyInput
                                placeholder={activityAttachmentMode === 'revise-quotation' ? 'Revised Quote Value (₹) *' : 'Quote Value (₹) *'}
                                value={activityDraftValue}
                                onChange={setActivityDraftValue}
                                inputSize="sm"
                                containerClassName="min-w-[120px] max-w-[150px] !space-y-0"
                              />
                            )}
                            {activityAttachmentMode === 'attachment' && (
                              <Input
                                placeholder="File title"
                                value={activityDraftTitle}
                                onChange={(e) => setActivityDraftTitle(e.target.value)}
                                inputSize="sm"
                                containerClassName="min-w-[120px] flex-1 !space-y-0"
                              />
                            )}
                          </div>
                          {activityAttachmentMode === 'revise-quotation' && (
                            <p className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-sm border border-amber-200">
                              This revised value replaces the earlier one in the quotation totals
                            </p>
                          )}
                          {activityAttachmentMode === 'new-quotation' && (
                            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                              <p className="text-xs font-semibold text-slate-700">Quote number (optional)</p>
                              <p className="text-xs text-slate-500">
                                Generate from a series or type a manual number. Save it to the lead directly below, with or without attaching a file — or leave both empty so the server can assign from the series you select below on upload.
                              </p>
                              <div className="flex flex-wrap items-end gap-2">
                                <div className="min-w-[200px] flex-1">
                                  <Select
                                    label="Quotation series (for generate or auto)"
                                    options={[
                                      { value: '', label: '— None —' },
                                      ...seriesList
                                        .filter((s) => (s.entity_type ?? '').toLowerCase() === 'lead' || !s.entity_type || (s.code ?? '').includes('quote'))
                                        .map((s) => ({ value: s.code, label: `${s.name} (${s.code})` })),
                                    ]}
                                    value={activityDraftSeriesCode}
                                    onChange={(v) => { setActivityDraftSeriesCode(v != null ? String(v) : ''); setActivityDraftGeneratedNumber(null); setActivityDraftGeneratedSeriesCode(null); setActivityDraftCustomNumber(''); }}
                                    placeholder="Series"
                                    searchable={seriesList.length > 8}
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={activityDraftGenerating || !activityDraftSeriesCode.trim() || !!activityDraftCustomNumber.trim()}
                                  onClick={handleGenerateActivityDraftQuoteNumber}
                                >
                                  {activityDraftGenerating ? 'Generating…' : 'Generate quote number'}
                                </Button>
                              </div>
                              {activityDraftCustomNumber.trim() ? (
                                <p className="text-xs text-slate-500">Clear the manual number below to use generate again.</p>
                              ) : null}
                              {activityDraftGeneratedNumber ? (
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm text-slate-800">
                                    <span className="font-medium text-slate-500">Quote number:</span>{' '}
                                    <span className="font-mono tabular-nums">{activityDraftGeneratedNumber}</span>
                                    {activityDraftGeneratedSeriesCode && (
                                      <span className="text-slate-500 text-xs ml-2">({activityDraftGeneratedSeriesCode})</span>
                                    )}
                                  </p>
                                  <button
                                    type="button"
                                    className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                                    onClick={() => { setActivityDraftGeneratedNumber(null); setActivityDraftGeneratedSeriesCode(null); }}
                                  >
                                    Use manual number instead
                                  </button>
                                </div>
                              ) : (
                                <Input
                                  label="Manual quote number (only if not using generate)"
                                  value={activityDraftCustomNumber}
                                  onChange={(e) => { setActivityDraftCustomNumber(e.target.value); setActivityDraftGeneratedNumber(null); setActivityDraftGeneratedSeriesCode(null); setActivityDraftNumber(e.target.value); }}
                                  placeholder="e.g. AP/QUOTE-N/001"
                                  maxLength={1000}
                                />
                              )}
                              <div className="flex items-center gap-2 pt-1 border-t border-slate-200/70 mt-1">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  disabled={savingActivityDraftQuoteNumber || (!activityDraftGeneratedNumber && !activityDraftCustomNumber.trim())}
                                  onClick={handleSaveActivityDraftQuoteNumberToLead}
                                >
                                  {savingActivityDraftQuoteNumber ? 'Saving…' : 'Save to lead (no attachment)'}
                                </Button>
                                <span className="text-[11px] text-slate-500">Saves this number on the lead right away — attaching a file below is optional.</span>
                              </div>
                            </div>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            disabled={
                              !activityDraftFile ||
                              (activityAttachmentMode !== 'attachment' && !activityDraftValue) ||
                              (activityAttachmentMode === 'revise-quotation' && existingBaseQuotations.length > 0 && !activityReviseTargetQuotation)
                            }
                            className="active:scale-[0.98]"
                            onClick={() => {
                              if (!activityDraftFile) return;
                              if (activityAttachmentMode === 'revise-quotation' && existingBaseQuotations.length > 0 && !activityReviseTargetQuotation) return;
                              const isRevise = activityAttachmentMode === 'revise-quotation';
                              const isNewQuotation = activityAttachmentMode === 'new-quotation';
                              if (!isRevise && activityAttachmentMode !== 'attachment' && !activityDraftValue) return;
                              const isAttachment = activityAttachmentMode === 'attachment';
                              const effectiveNumber = isRevise
                                ? activityReviseTargetQuotation
                                : isNewQuotation
                                  ? (activityDraftNumber.trim() || activityDraftGeneratedNumber || activityDraftCustomNumber.trim() || currentLead?.quote_number?.trim() || '')
                                  : '';
                              setAttachmentEntries((prev) => [
                                ...prev,
                                {
                                  id: crypto.randomUUID(),
                                  kind: isAttachment ? 'attachment' : 'quotation',
                                  isRevised: isRevise,
                                  file: activityDraftFile,
                                  quotationNumber: effectiveNumber,
                                  title: isAttachment ? activityDraftTitle.trim() : '',
                                  quoteValue: isAttachment ? '' : activityDraftValue,
                                },
                              ]);
                              setActivityDraftFile(null);
                              setActivityDraftValue('');
                              setActivityDraftTitle('');
                              setActivityDraftNumber('');
                              setActivityDraftSeriesCode('');
                              setActivityDraftGeneratedNumber(null);
                              setActivityDraftGeneratedSeriesCode(null);
                              setActivityDraftCustomNumber('');
                              if (isRevise) setActivityReviseTargetQuotation('');
                            }}
                          >
                            + Add to list
                          </Button>
                        </div>
                        {attachmentEntries.length > 0 && (
                          <div className="mt-2 space-y-1.5">
                            <p className="text-xs font-semibold text-slate-500">Added files ({attachmentEntries.length})</p>
                            {attachmentEntries.map((entry) => (
                              <div key={entry.id} className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 bg-white">
                                <FileText size={14} className="text-slate-400 shrink-0" />
                                <span className="text-sm font-medium text-slate-700 truncate flex-1">{entry.file?.name || 'File'}</span>
                                {entry.kind === 'quotation' && entry.quotationNumber && (
                                  <span className="text-xs font-mono text-slate-500 shrink-0">{entry.quotationNumber}</span>
                                )}
                                {entry.kind === 'quotation' && entry.quoteValue && (
                                  <span className="text-sm font-semibold text-slate-900 shrink-0">₹{Number(entry.quoteValue).toLocaleString('en-IN')}</span>
                                )}
                                {entry.kind === 'attachment' && entry.title && (
                                  <span className="text-xs text-slate-500 shrink-0 truncate max-w-[200px]">{entry.title}</span>
                                )}
                                <DeleteButton
                                  onClick={() => setAttachmentEntries((prev) => prev.filter((r) => r.id !== entry.id))}
                                  tooltip="Remove from list"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </form>
            </>
          )}
          <h3 className="mb-3 mt-2 flex items-center gap-2 border-t border-slate-100 pt-4 text-base font-bold tracking-tight text-slate-800"><History size={16} className="text-blue-600" />Enquiry log</h3>
          {!viewMode && canEdit && isValidId && !activitiesLoading && !currentLead?.quote_number?.trim() && !hasExistingQuotation && !activities.some((a) => a.inquiry_number === 0) && (
            <div className="mb-3 rounded-xl border border-blue-200 bg-blue-50/30 p-3 motion-safe:animate-bf-pop">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2 flex-wrap">
                <span className="font-semibold text-slate-600">Inquiry #0</span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-slate-200 text-slate-600 uppercase tracking-wide">System</span>
                <span>·</span>
                <span className="font-medium">System Quote</span>
              </div>
              <p className="text-xs text-slate-500 mb-3">Generate or type this lead's first quotation number and attach the file, then add it to the list below — nothing is saved until you click "Save quotation".</p>
              <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-end gap-2">
                  <div className="min-w-[200px] flex-1">
                    <span className="mb-1.5 block text-xs font-semibold leading-4 text-slate-700">Series</span>
                    <Select
                      triggerClassName="!h-9 !min-h-0"
                      containerClassName="!space-y-0"
                      value={systemQuoteDraft.seriesCode}
                      onChange={(val) => updateSystemQuoteDraft({ seriesCode: (val ?? '') as string, number: '' })}
                      options={seriesList.map((s) => ({ value: s.code, label: `${s.name} (${s.code})` }))}
                      placeholder="Choose series"
                      searchable={seriesList.length > 8}
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="!h-9"
                    leftIcon={<Sparkles size={14} />}
                    disabled={systemQuoteDraft.generating || !systemQuoteDraft.seriesCode.trim() || !!systemQuoteDraft.number.trim()}
                    onClick={handleGenerateSystemQuoteDraftNumber}
                  >
                    {systemQuoteDraft.generating ? 'Generating…' : 'Generate quote number'}
                  </Button>
                </div>
                {/* a series plus a number means it came from Generate; typing by hand clears the series */}
                {systemQuoteDraft.seriesCode && systemQuoteDraft.number && (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 motion-safe:animate-bf-pop">
                    <span className="text-xs font-medium text-slate-500">New quote number:</span>
                    <span className="font-mono text-sm font-bold tabular-nums text-blue-800">{systemQuoteDraft.number}</span>
                    <button type="button" className="ml-auto text-xs font-semibold text-blue-600 hover:text-blue-800" onClick={() => updateSystemQuoteDraft({ number: '' })}>
                      Use manual number instead
                    </button>
                  </div>
                )}
                <div>
                  <span className="mb-1.5 block text-xs font-semibold leading-4 text-slate-700">Or type manually</span>
                  <Input
                    aria-label="Or type manually"
                    containerClassName="!space-y-0"
                    value={systemQuoteDraft.seriesCode && systemQuoteDraft.number ? '' : systemQuoteDraft.number}
                    onChange={(e) => updateSystemQuoteDraft({ number: e.target.value, seriesCode: '' })}
                    placeholder="e.g. AP/QUOTE-N/001"
                    disabled={!!(systemQuoteDraft.seriesCode && systemQuoteDraft.number)}
                    className="!h-9 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:opacity-60"
                  />
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-amber-700">
                    <AlertTriangle size={12} className="shrink-0" />
                    Enter a number here only for an older, backdated lead. Otherwise leave it empty and use Generate quote number.
                  </p>
                </div>
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[220px] flex-1">
                    <span className="mb-1.5 block text-xs font-semibold leading-4 text-slate-700">Quotation file</span>
                    <label className={cn(
                      "group/file flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-dashed px-3 transition-colors focus-within:ring-3 focus-within:ring-blue-500/20",
                      systemQuoteDraft.file ? "border-solid border-emerald-300 bg-emerald-50" : "border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50/50"
                    )}>
                      {systemQuoteDraft.file ? <FileText size={14} className="shrink-0 text-emerald-700" /> : <Upload size={14} className="shrink-0 text-blue-600" />}
                      <span className="truncate text-xs font-semibold text-slate-800">{systemQuoteDraft.file ? systemQuoteDraft.file.name : 'Choose file'}</span>
                      <span className="ml-auto shrink-0 text-[11px] text-slate-500">{systemQuoteDraft.file ? 'Click to replace' : 'PDF, Word, Excel or image'}</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.xls,.xlsx,image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) updateSystemQuoteDraft({ file });
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <div className="min-w-[200px] flex-1">
                    <span className="mb-1.5 block text-xs font-semibold leading-4 text-slate-700">Quote value</span>
                    <div className="relative">
                      <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-sm font-bold text-blue-600">₹</span>
                      <CurrencyInput
                        aria-label="Quote Value (₹)"
                        placeholder="0.00"
                        value={systemQuoteDraft.quoteValue}
                        onChange={(val) => updateSystemQuoteDraft({ quoteValue: val })}
                        className="!h-9 pl-7 text-sm font-semibold tabular-nums"
                        containerClassName="!space-y-0"
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="!h-9"
                    disabled={!systemQuoteDraft.file || !systemQuoteDraft.number.trim()}
                    onClick={handleAddSystemQuoteToList}
                  >
                    + Add to list
                  </Button>
                </div>
              </div>
              {systemQuoteList.length > 0 && (
                <div className="mt-3 space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500">Added quotations ({systemQuoteList.length})</p>
                  {systemQuoteList.map((r) => (
                    <div key={r.id} className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 bg-white">
                      <FileText size={14} className="text-slate-400 shrink-0" />
                      <span className="text-sm font-medium text-slate-700 truncate flex-1">{r.file.name}</span>
                      <span className="text-xs font-mono text-slate-500 shrink-0">{r.number}</span>
                      {r.seriesCode && (
                        <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wide shrink-0" title="Only a preview — the real number is reserved when you click Save quotation">
                          Preview
                        </span>
                      )}
                      {r.quoteValue && <span className="text-sm font-semibold text-slate-900 shrink-0">₹{Number(r.quoteValue).toLocaleString('en-IN')}</span>}
                      <DeleteButton
                        onClick={() => removeSystemQuoteListItem(r.id)}
                        tooltip="Remove quotation"
                      />
                    </div>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-end gap-2 mt-2">
                <Button
                  size="sm"
                  className="!h-9"
                  disabled={systemQuoteSubmitting || systemQuoteList.length === 0}
                  onClick={handleCreateSystemQuote}
                >
                  {systemQuoteSubmitting ? 'Saving…' : 'Save quotation'}
                </Button>
              </div>
            </div>
          )}
          {activitiesLoading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : enquiryActivities.length === 0 ? (
            <p className="text-sm text-slate-500">{viewMode ? 'No logs yet.' : 'No logs yet. Add one above.'}</p>
          ) : (
            <ul className="space-y-3">
              {enquiryActivities.map((a) => {
                const displayName = a.created_by_name || a.created_by_username || 'Unknown';
                const tooltipParts = [
                  a.created_by_name && `Name: ${a.created_by_name}`,
                  a.created_by_username && `Username: ${a.created_by_username}`,
                  a.created_by_email && `Email: ${a.created_by_email}`,
                ].filter(Boolean);
                const tooltip = tooltipParts.length > 0 ? tooltipParts.join('\n') : undefined;
                const isEditing = editingActivityId === a.id;
                const canEditDelete = !viewMode && canEditOrDeleteActivity(a);
                return (
                  <li key={a.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <Select
                            label="Type"
                            value={editActivityForm.activity_type}
                            onChange={(val) => setEditActivityForm((f) => ({ ...f, activity_type: val as string }))}
                            options={ACTIVITY_TYPE_OPTIONS}
                          />
                          <Input
                            label="Title"
                            value={editActivityForm.title}
                            onChange={(e) => setEditActivityForm((f) => ({ ...f, title: e.target.value }))}
                            placeholder="Title"
                          />
                        </div>
                        {editActivityForm.activity_type === 'lead_status_change' && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                            <Select
                              label="From status"
                              value={editActivityForm.from_status_id != null ? String(editActivityForm.from_status_id) : ''}
                              onChange={(val) => setEditActivityForm((f) => ({ ...f, from_status_id: val != null ? parseInt(String(val), 10) : undefined }))}
                              options={[{ value: '', label: '— Select —' }, ...leadStatuses.map((s) => ({ value: String(s.id), label: s.label }))]}
                            />
                            <Select
                              label="To status"
                              value={editActivityForm.to_status_id != null ? String(editActivityForm.to_status_id) : ''}
                              onChange={(val) => setEditActivityForm((f) => ({ ...f, to_status_id: val != null ? parseInt(String(val), 10) : undefined }))}
                              options={[{ value: '', label: '— Select —' }, ...leadStatuses.map((s) => ({ value: String(s.id), label: s.label }))]}
                            />
                          </div>
                        )}
                        {editActivityForm.activity_type === 'contacted_different_person' && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 p-2 rounded-lg bg-slate-50 border border-slate-200">
                            <div className="flex gap-2 items-end">
                              <div className="w-24 shrink-0">
                                <Select
                                  label="Title"
                                  options={NAME_PREFIXES}
                                  value={editActivityForm.contact_person_name_prefix}
                                  onChange={(v) => setEditActivityForm((f) => ({ ...f, contact_person_name_prefix: (v ?? '') as string }))}
                                  placeholder="—"
                                  searchable={false}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <Input
                                  label="Contact person name"
                                  value={editActivityForm.contact_person_name}
                                  onChange={(e) => setEditActivityForm((f) => ({ ...f, contact_person_name: e.target.value }))}
                                  placeholder="Name"
                                />
                              </div>
                            </div>
                            <Input
                              label="Contact person email"
                              value={editActivityForm.contact_person_email}
                              onChange={(e) => setEditActivityForm((f) => ({ ...f, contact_person_email: e.target.value }))}
                              placeholder="email@example.com"
                            />
                            <div className="flex gap-2 items-end">
                              <div className="w-36 shrink-0">
                                <Select
                                  label="Country code"
                                  options={COUNTRY_CODES}
                                  value={editActivityForm.contact_person_phone_code}
                                  onChange={(v) => setEditActivityForm((f) => ({ ...f, contact_person_phone_code: (v ?? '') as string }))}
                                  placeholder="Code"
                                  searchable
                                  getSearchText={getCountryCodeSearchText}
                                  exactValueMatchWhenQueryMatches={/^\+?\d+$/}
                                  getOptionKey={(o) => o.label}
                                  triggerClassName="w-36"
                                  clearable={false}
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <Input
                                  label="Contact person phone"
                                  value={editActivityForm.contact_person_phone}
                                  onChange={(e) => setEditActivityForm((f) => ({ ...f, contact_person_phone: e.target.value }))}
                                  placeholder="Number"
                                />
                              </div>
                            </div>
                          </div>
                        )}
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
                          <textarea
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                            rows={2}
                            value={editActivityForm.description}
                            onChange={(e) => setEditActivityForm((f) => ({ ...f, description: e.target.value }))}
                            placeholder="Description"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleSaveEditActivity} disabled={editActivitySubmitting || !editActivityForm.title.trim()}>
                            {editActivitySubmitting ? 'Saving...' : 'Save'}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingActivityId(null)}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1 flex-wrap">
                            {a.inquiry_number != null && (
                              <>
                                <span className="font-semibold text-slate-600">Inquiry #{a.inquiry_number}</span>
                                {a.inquiry_number === 0 && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-slate-200 text-slate-600 uppercase tracking-wide">
                                    System
                                  </span>
                                )}
                                <span>·</span>
                              </>
                            )}
                            <span className="font-medium">{activityTypeLabel(a.activity_type)}</span>
                            <span>·</span>
                            {tooltip ? (
                              <Tooltip content={tooltip}>
                                <span className="cursor-help border-b border-dotted border-slate-400">
                                  {displayName}
                                </span>
                              </Tooltip>
                            ) : (
                              <span>{displayName}</span>
                            )}
                            <span>·</span>
                            <span>{a.activity_date ? new Date(a.activity_date).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : new Date(a.created_at).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                          </div>
                          {canEditDelete && a.inquiry_number !== 0 && (
                            <div className="flex items-center gap-1 shrink-0">
                              <Tooltip content="Edit enquiry">
                                <button
                                  type="button"
                                  onClick={() => startEditActivity(a)}
                                  className="p-1.5 rounded-sm text-slate-500 hover:bg-slate-200 hover:text-slate-700"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                              </Tooltip>
                              <Tooltip content="Delete enquiry">
                                <button
                                  type="button"
                                  onClick={() => setDeleteActivityId(a.id)}
                                  className="p-1.5 rounded-sm text-slate-500 hover:bg-rose-100 hover:text-rose-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </Tooltip>
                            </div>
                          )}
                        </div>
                        <div className="font-medium text-slate-900 text-sm">{a.title}</div>
                        {a.activity_type === 'lead_status_change' && (a.from_status_name || a.to_status_name) && (
                          <div className="text-xs text-slate-600 mt-1">
                            Status: {a.from_status_name || '—'} → {a.to_status_name || '—'}
                          </div>
                        )}
                        {a.description && <div className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{a.description}</div>}
                        {a.activity_type === 'contacted_different_person' && (a.contact_person_name || a.contact_person_email || a.contact_person_phone) && (
                          <div className="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-100">
                            Contacted person: {[a.contact_person_name, a.contact_person_email, a.contact_person_phone].filter(Boolean).join(' · ')}
                          </div>
                        )}
                        {(a.attachments?.length ?? 0) > 0 && (() => {
                          const isQuotation = (att: LeadActivityAttachment) => att.is_quotation === true || (att.is_quotation !== false && att.quotation_number != null && att.quotation_number !== '');
                          const quotations = a.attachments!.filter(isQuotation);
                          const attachments = a.attachments!.filter((att) => !isQuotation(att));
                          return (
                            <div className="mt-2 pt-2 border-t border-slate-100 space-y-2">
                              {quotations.length > 0 && (
                                <div>
                                  <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
                                    <FileText size={12} /> Quotations
                                  </span>
                                  <ul className="mt-1.5 space-y-1.5">
                                    {quotations.map((att) => (
                                      <li key={att.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs transition-shadow hover:shadow-sm [&_button]:inline-flex [&_button]:h-8 [&_button]:items-center [&_button]:gap-1.5 [&_button]:rounded-md [&_button]:border [&_button]:border-slate-200 [&_button]:bg-white [&_button]:px-2.5 [&_button]:font-semibold [&_button]:no-underline [&_button:hover]:bg-slate-50 [&_input]:h-8">
                                        {att.quotation_number && (
                                          <span className="shrink-0 font-mono text-[13px] font-bold text-slate-800">{att.quotation_number}</span>
                                        )}
                                        {att.quotation_number && <span className="text-slate-400">·</span>}
                                        {att.media_exists === false ? (
                                          <>
                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
                                              <AlertTriangle size={10} /> {att.file_name ? 'Media Missing' : 'No file yet'}
                                            </span>
                                            <input
                                              type="file"
                                              className="hidden"
                                              ref={(el) => { if (el) reattachInputRefs.current.set(att.id, el); }}
                                              onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) handleReattach(a.id, att.id, file);
                                                e.target.value = '';
                                              }}
                                              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.csv,.txt"
                                            />
                                            <button
                                              type="button"
                                              disabled={reattachingId === att.id}
                                              onClick={() => reattachInputRefs.current.get(att.id)?.click()}
                                              className="text-amber-600 hover:underline flex items-center gap-1 font-medium"
                                            >
                                              {reattachingId === att.id ? (
                                                <span className="animate-spin w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full" />
                                              ) : (
                                                <Upload size={12} />
                                              )} {att.file_name ? 'Reattach' : 'Attach file'}
                                            </button>
                                          </>
                                        ) : (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => handleViewFile(a.id, att.id, att.file_name ?? "")}
                                              className="text-blue-600 hover:underline flex items-center gap-1"
                                            >
                                              <Eye size={12} />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => marketingAPI.downloadLeadActivityAttachment(leadId!, a.id, att.id, att.file_name ?? "")}
                                              className="text-blue-600 hover:underline flex items-center gap-1"
                                            >
                                              <Download size={12} /> {att.quotation_number || att.file_name}
                                            </button>
                                          </>
                                        )}
                                        {canEditDelete && (
                                          <>
                                            {editingAttachmentValueId === att.id ? (
                                              <>
                                                <CurrencyInput
                                                  placeholder="Value (₹)"
                                                  value={editingAttachmentValue}
                                                  onChange={setEditingAttachmentValue}
                                                  inputSize="sm"
                                                  containerClassName="min-w-[110px] max-w-[140px] !space-y-0"
                                                />
                                                <button
                                                  type="button"
                                                  disabled={savingAttachmentValueId === att.id}
                                                  onClick={async () => {
                                                    if (!isValidId) return;
                                                    setSavingAttachmentValueId(att.id);
                                                    try {
                                                      const parsed = editingAttachmentValue.trim() ? Number(editingAttachmentValue) : null;
                                                      await marketingAPI.updateLeadActivityAttachmentQuoteValue(leadId!, a.id, att.id, parsed);
                                                      showToast('Value updated', 'success');
                                                      setEditingAttachmentValueId(null);
                                                      loadActivities();
                                                    } catch (err: any) {
                                                      showToast(err.message || 'Failed to update value', 'error');
                                                    } finally {
                                                      setSavingAttachmentValueId(null);
                                                    }
                                                  }}
                                                  className="text-blue-600 hover:underline disabled:opacity-50"
                                                >
                                                  {savingAttachmentValueId === att.id ? 'Saving…' : 'Save'}
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => setEditingAttachmentValueId(null)}
                                                  className="text-slate-500 hover:underline"
                                                >
                                                  Cancel
                                                </button>
                                              </>
                                            ) : (
                                              <>
                                                {att.quote_value != null && (
                                                  <span className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
                                                    ₹{Number(att.quote_value).toLocaleString('en-IN')}
                                                  </span>
                                                )}
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setEditingAttachmentValueId(att.id);
                                                    setEditingAttachmentValue(att.quote_value != null ? String(att.quote_value) : '');
                                                  }}
                                                  className="text-blue-600 hover:underline"
                                                >
                                                  {att.quote_value != null ? 'Edit value' : 'Add value'}
                                                </button>
                                              </>
                                            )}
                                          </>
                                        )}
                                        {canEditDelete && (
                                          <button
                                            type="button"
                                            onClick={() => setRemoveAttachmentTarget({ activityId: a.id, att })}
                                            className="ml-auto text-rose-600 hover:!bg-rose-50"
                                          >
                                            Remove
                                          </button>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {attachments.length > 0 && (
                                <div>
                                  <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
                                    <Paperclip size={12} /> Attachments
                                  </span>
                                  <ul className="mt-1 space-y-1">
                                    {attachments.map((att) => (
                                      <li key={att.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs transition-shadow hover:shadow-sm [&_button]:inline-flex [&_button]:h-8 [&_button]:items-center [&_button]:gap-1.5 [&_button]:rounded-md [&_button]:border [&_button]:border-slate-200 [&_button]:bg-white [&_button]:px-2.5 [&_button]:font-semibold [&_button]:no-underline [&_button:hover]:bg-slate-50 [&_input]:h-8">
                                        {att.title && <span className="font-medium text-slate-600 shrink-0">{att.title}</span>}
                                        {att.title && <span className="text-slate-400">·</span>}
                                        {att.media_exists === false ? (
                                          <>
                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
                                              <AlertTriangle size={10} /> Media Missing
                                            </span>
                                            <input
                                              type="file"
                                              className="hidden"
                                              ref={(el) => { if (el) reattachInputRefs.current.set(att.id, el); }}
                                              onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                if (file) handleReattach(a.id, att.id, file);
                                                e.target.value = '';
                                              }}
                                              accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.gif,.csv,.txt"
                                            />
                                            <button
                                              type="button"
                                              disabled={reattachingId === att.id}
                                              onClick={() => reattachInputRefs.current.get(att.id)?.click()}
                                              className="text-amber-600 hover:underline flex items-center gap-1 font-medium"
                                            >
                                              {reattachingId === att.id ? (
                                                <span className="animate-spin w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full" />
                                              ) : (
                                                <Upload size={12} />
                                              )} Reattach
                                            </button>
                                          </>
                                        ) : (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => handleViewFile(a.id, att.id, att.file_name ?? "")}
                                              className="text-blue-600 hover:underline flex items-center gap-1"
                                            >
                                              <Eye size={12} />
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => marketingAPI.downloadLeadActivityAttachment(leadId!, a.id, att.id, att.file_name ?? "")}
                                              className="text-blue-600 hover:underline flex items-center gap-1"
                                            >
                                              <Download size={12} /> {att.title || att.file_name}
                                            </button>
                                          </>
                                        )}
                                        {canEditDelete && (
                                          <button
                                            type="button"
                                            onClick={() => setRemoveAttachmentTarget({ activityId: a.id, att })}
                                            className="ml-auto text-rose-600 hover:!bg-rose-50"
                                          >
                                            Remove
                                          </button>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })()}
                        {canEditDelete && (
                          <div className="mt-2">
                            {addAttachmentActivityId !== a.id ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setAddAttachmentActivityId(a.id);
                                  const isQuoteZero = a.inquiry_number === 0;
                                  setAddAttachmentMode('attachment');
                                  // Inquiry 0: pre-pick the lead's Quote No. (or its first quotation) — changeable in the box.
                                  setReviseTargetQuotation(isQuoteZero ? (quoteZeroTargets[0] || '') : '');
                                  setAddAttachmentRows([{ id: crypto.randomUUID(), kind: isQuoteZero ? 'quotation' as const : 'attachment' as const, file: null, quotationNumber: '', title: '', quoteValue: '' }]);
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 border border-dashed border-blue-300 rounded-lg px-3 py-1.5 hover:bg-blue-50"
                              >
                                <Plus size={12} /> {a.inquiry_number !== 0 ? 'Add attachments' : (a.attachments || []).some((att) => att.is_quotation && att.media_exists !== false) ? 'Add another quotation' : 'Attach quotation file'}
                              </button>
                            ) : (
                              <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-2">
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                  <span className="text-xs font-semibold text-slate-700">{a.inquiry_number !== 0 ? 'Add attachments' : (a.attachments || []).some((att) => att.is_quotation && att.media_exists !== false) ? 'Add another quotation' : 'Attach quotation file'}</span>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddAttachmentActivityId(null);
                                        setAddAttachmentRows([]);
                                        setAddAttachmentQuotationSeriesCode('');
                                        setAddAttachmentIsRevised(false);
                                        setAddAttachmentMode('attachment');
                                        setReviseTargetQuotation('');
                                      }}
                                      className="text-xs text-slate-500 hover:text-slate-700"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  {a.inquiry_number !== 0 && (
                                    <div className="w-36 shrink-0 [&_button]:!h-8 [&_button]:!min-h-0 [&_button]:!py-0">
                                      <Select
                                        options={[
                                          { value: 'revise-quotation', label: 'Revise Quotation' },
                                          { value: 'attachment', label: 'Attachment' },
                                        ]}
                                        value={addAttachmentMode}
                                        onChange={(val) => {
                                          const mode = (val || 'attachment') as typeof addAttachmentMode;
                                          setAddAttachmentMode(mode);
                                          setReviseTargetQuotation('');
                                          setAddAttachmentRows([{ id: crypto.randomUUID(), kind: mode === 'attachment' ? 'attachment' as const : 'quotation' as const, file: null, quotationNumber: '', title: '', quoteValue: '' }]);
                                        }}
                                        className="w-full"
                                        searchable={false}
                                      />
                                    </div>
                                  )}
                                  {(a.inquiry_number === 0 && quoteZeroTargets.length > 0) && (
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <span className="text-xs text-slate-600">This file is for:</span>
                                      <div className="w-64 [&_button]:!h-8 [&_button]:!min-h-0 [&_button]:!py-0">
                                        <Select
                                          options={quoteZeroTargets.map((q) => ({ value: q, label: q }))}
                                          value={reviseTargetQuotation}
                                          onChange={(val) => setReviseTargetQuotation((val || '') as string)}
                                          placeholder="Which quotation?"
                                          className="w-full"
                                          searchable
                                        />
                                      </div>
                                    </div>
                                  )}
                                  {addAttachmentMode === 'revise-quotation' && existingBaseQuotations.length > 0 && (
                                    <div className="w-44 shrink-0 [&_button]:!h-8 [&_button]:!min-h-0 [&_button]:!py-0">
                                      <Select
                                        options={existingBaseQuotations.map((q) => ({ value: q, label: q }))}
                                        value={reviseTargetQuotation}
                                        onChange={(val) => setReviseTargetQuotation((val || '') as string)}
                                        placeholder="Which quotation?"
                                        className="w-full"
                                        searchable
                                      />
                                    </div>
                                  )}
                                  <label className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 text-xs text-slate-700 hover:bg-slate-100 shrink-0">
                                    <Upload size={12} />
                                    <span className="truncate max-w-[100px]">{addAttachmentRows[0]?.file ? addAttachmentRows[0].file.name : 'Choose file'}</span>
                                    <input
                                      type="file"
                                      accept=".pdf,.doc,.docx,.xls,.xlsx,image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          setAddAttachmentRows((prev) =>
                                            prev.map((r) => ({ ...r, file: file || null }))
                                          );
                                        }
                                        e.target.value = '';
                                      }}
                                    />
                                  </label>
                                  {(addAttachmentMode !== 'attachment' || (a.inquiry_number === 0 && quoteZeroTargets.length > 0)) && (
                                    <CurrencyInput
                                      placeholder={addAttachmentMode === 'revise-quotation' ? 'Revised Quote Value (₹) *' : 'Quote Value (₹) *'}
                                      value={addAttachmentRows[0]?.quoteValue || ''}
                                      onChange={(val) => {
                                        setAddAttachmentRows((prev) =>
                                          prev.map((r) => ({ ...r, quoteValue: val }))
                                        );
                                      }}
                                      inputSize="sm"
                                      containerClassName="min-w-[120px] max-w-[150px] !space-y-0"
                                    />
                                  )}
                                  {addAttachmentMode === 'attachment' && a.inquiry_number !== 0 && (
                                    <Input
                                      placeholder="Title"
                                      value={addAttachmentRows[0]?.title || ''}
                                      onChange={(e) =>
                                        setAddAttachmentRows((prev) =>
                                          prev.map((r) => ({ ...r, title: e.target.value }))
                                        )
                                      }
                                      inputSize="sm"
                                      containerClassName="min-w-[120px] flex-1 !space-y-0"
                                    />
                                  )}
                                </div>
                                {addAttachmentMode === 'revise-quotation' && (
                                  <p className="text-[11px] text-amber-600 bg-amber-50 px-2 py-1 rounded-sm border border-amber-200">
                                    This revised value replaces the earlier one in the quotation totals
                                  </p>
                                )}
                                {(a.inquiry_number === 0 && quoteZeroTargets.length > 0) && reviseTargetQuotation && (() => {
                                  // A quote number whose row has no file yet should get its file via that row's
                                  // "Attach file" — uploading here would add a revision next to the empty row.
                                  const emptyRow = quotationRowsFor(reviseTargetQuotation).find((r) => !r.file_name);
                                  return emptyRow ? (
                                    <p className="text-[11px] text-amber-700 bg-amber-50 px-2 py-1 rounded-sm border border-amber-200">
                                      <span className="font-mono font-semibold">{emptyRow.quotation_number}</span> has no file yet — use <span className="font-semibold">Attach file</span> on its row above instead.
                                    </p>
                                  ) : (
                                    <p className="text-[11px] text-slate-600 bg-slate-50 px-2 py-1 rounded-sm border border-slate-200">
                                      Will be saved as: <span className="font-mono font-semibold">{nextQuotationNumber(reviseTargetQuotation)}</span>
                                    </p>
                                  );
                                })()}
                                {addAttachmentMode === 'new-quotation' && !hasExistingQuotation && !(a.inquiry_number === 0 && quoteZeroTargets.length > 0) && (
                                  <div className="flex items-end gap-3 p-2 rounded-sm border border-blue-100 bg-blue-50/30">
                                    <div className="flex-1">
                                      <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Series</label>
                                      <Select
                                        value={addAttachmentQuotationSeriesCode}
                                        onChange={(val) => setAddAttachmentQuotationSeriesCode((val ?? '') as string)}
                                        options={seriesList.map((s) => ({ value: s.code, label: `${s.name} (${s.code})` }))}
                                        placeholder="Choose series"
                                        className="!h-8"
                                      />
                                    </div>
                                  </div>
                                )}
                                <div className="flex items-center gap-2 pt-1">
                                  {uploadingAttachmentsForActivityId === a.id && attachmentUploadProgress !== null && (
                                    <div className="w-full mb-1.5 bg-slate-100 rounded-full h-1 overflow-hidden">
                                      <div className="bg-blue-600 h-1 rounded-full transition-all duration-300 ease-out" style={{ width: `${attachmentUploadProgress}%` }}></div>
                                    </div>
                                  )}
                                  <Button
                                    size="sm"
                                    disabled={
                                      uploadingAttachmentsForActivityId === a.id ||
                                      !addAttachmentRows[0]?.file ||
                                      (addAttachmentMode === 'revise-quotation' && !reviseTargetQuotation) ||
                                      ((a.inquiry_number === 0 && quoteZeroTargets.length > 0) && (
                                        !reviseTargetQuotation ||
                                        !addAttachmentRows[0]?.quoteValue ||
                                        quotationRowsFor(reviseTargetQuotation).some((r) => !r.file_name)
                                      ))
                                    }
                                    onClick={async () => {
                                      const row = addAttachmentRows[0];
                                      if (!isValidId || !row?.file) return;
                                      setUploadingAttachmentsForActivityId(a.id);
                                      setAttachmentUploadProgress(0);
                                      try {
                                        // Inquiry 0 uploads go under the picked quote number (revise mode), so the saved
                                        // number is exactly the "Will be saved as" preview.
                                        const isQuoteZero = (a.inquiry_number === 0 && quoteZeroTargets.length > 0);
                                        const isRevised = addAttachmentMode === 'revise-quotation' || isQuoteZero;
                                        const qn = isRevised && reviseTargetQuotation ? [reviseTargetQuotation] : undefined;
                                        await marketingAPI.uploadLeadActivityAttachments(
                                          leadId,
                                          a.id,
                                          [row.file],
                                          [isRevised ? 'quotation' : 'attachment'],
                                          qn,
                                          [addAttachmentMode === 'attachment' ? (row.title.trim() || undefined) : undefined],
                                          undefined,
                                          isRevised || undefined,
                                          [((addAttachmentMode !== 'attachment' || isQuoteZero) && row.quoteValue ? Number(row.quoteValue) : undefined)],
                                          setAttachmentUploadProgress
                                        );
                                        showToast('Added', 'success');
                                        setAddAttachmentActivityId(null);
                                        setAddAttachmentRows([{ id: crypto.randomUUID(), kind: 'attachment', file: null, quotationNumber: '', title: '', quoteValue: '' }]);
                                        setAddAttachmentQuotationSeriesCode('');
                                        setAddAttachmentIsRevised(false);
                                        setAddAttachmentMode('attachment');
                                        setReviseTargetQuotation('');
                                        loadActivities();
                                      } catch (err: any) {
                                        showToast(err.message || 'Upload failed', 'error');
                                      } finally {
                                        setUploadingAttachmentsForActivityId(null);
                                        setAttachmentUploadProgress(null);
                                      }
                                    }}
                                  >
                                    {uploadingAttachmentsForActivityId === a.id ? (attachmentUploadProgress !== null ? `Uploading (${attachmentUploadProgress}%)...` : 'Uploading…') : 'Upload'}
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      )}

      {isEdit && activeTab === 'status_logs' && (
        <Card>
          <h3 className="text-base font-bold text-slate-800 mb-3 tracking-tight border-l-2 border-blue-500/30 pl-3">Lead status logs</h3>
          {activitiesLoading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : statusLogsActivities.length === 0 ? (
            <p className="text-sm text-slate-500">No status or edit logs yet.</p>
          ) : (
            <ul className="space-y-3">
              {statusLogsActivities.map((a) => (
                <li key={a.id} className="border border-slate-200 rounded-lg p-3 bg-slate-50/50">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-medium text-slate-600">{a.activity_type === 'lead_edit' ? 'Lead updated' : 'Status change'}</span>
                    <span>·</span>
                    <span>{a.created_by_name || a.created_by_username || 'System'}</span>
                    <span>·</span>
                    <span>{a.activity_date ? new Date(a.activity_date).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : new Date(a.created_at).toLocaleString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                  </div>
                  <div className="font-medium text-slate-900 text-sm">{a.title}</div>
                  {a.description && <div className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{a.description}</div>}
                  {a.activity_type === 'lead_status_change' && (a.from_status_name || a.to_status_name) && (
                    <div className="text-xs text-slate-600 mt-1">
                      Status: {a.from_status_name || '—'} → {a.to_status_name || '—'}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {!isEdit && showCreateContactModal && (
        <>
          <Modal
            isOpen={showCreateContactModal}
            onClose={() => {
              setShowCreateContactModal(false);
              setCreateContactForm(prev => ({ ...prev, organization_id: undefined, plant_id: undefined }));
              setContactCreatePlants([]);
              setShowAddPlantInContactModal(false);
              setNewPlantForm({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '' });
            }}
            title="Create new contact"
            contentClassName="max-w-lg max-h-[90vh] overflow-y-auto"
          >
            <div className="space-y-4">
              <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100">Link to an organization (or create one), optionally add a plant, then create the contact. The lead will be linked to this new contact.</p>
              {/* Person fields first: Title, First name, Last name, Phone, Email */}
              <div className="flex gap-2">
                <div className="w-24 shrink-0">
                  <Select label="Title" options={NAME_PREFIXES} value={createContactForm.title} onChange={(v) => setCreateContactForm(prev => ({ ...prev, title: (v ?? '') as string }))} placeholder="—" inputSize="sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <Input label="First name" value={createContactForm.first_name} onChange={(e) => setCreateContactForm(prev => ({ ...prev, first_name: e.target.value }))} placeholder="First name" required inputSize="sm" />
                </div>
                <div className="flex-1 min-w-0">
                  <Input label="Last name" value={createContactForm.last_name} onChange={(e) => setCreateContactForm(prev => ({ ...prev, last_name: e.target.value }))} placeholder="Last name" inputSize="sm" />
                </div>
              </div>
              <div className="flex gap-2 items-end">
                <div className="w-36 shrink-0">
                  <Select
                    label="Phone code"
                    options={COUNTRY_CODES}
                    value={createContactForm.contact_phone_code}
                    onChange={(v) => setCreateContactForm(prev => ({ ...prev, contact_phone_code: (v ?? DEFAULT_COUNTRY_CODE) as string }))}
                    placeholder="Code"
                    searchable
                    getSearchText={getCountryCodeSearchText}
                    getOptionKey={(o) => o.label}
                    inputSize="sm"
                    triggerClassName="w-32"
                    clearable={false}
                  />
                </div>
                <Input label="Phone" value={createContactForm.contact_phone} onChange={(e) => setCreateContactForm(prev => ({ ...prev, contact_phone: e.target.value }))} placeholder="Number" containerClassName="flex-1 min-w-0" required inputSize="sm" />
              </div>
              <Input label="Email" type="email" value={createContactForm.contact_email} onChange={(e) => setCreateContactForm(prev => ({ ...prev, contact_email: e.target.value }))} placeholder="email@example.com" inputSize="sm" />
              {/* Organization: search/select or create */}
              <div className="relative">
                <label className="block text-[12px] font-semibold text-slate-700 mb-1.5 ml-0.5">Organization</label>
                {createContactForm.organization_id != null ? (
                  <div className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                    <span className="flex-1 text-sm font-medium text-slate-800 truncate">{createContactSelectedOrg?.name || 'Organization linked'}</span>
                    <button
                      type="button"
                      className="shrink-0 p-1.5 hover:bg-slate-200 rounded-md text-slate-500 hover:text-slate-700 transition-colors flex items-center gap-1"
                      onClick={() => {
                        setCreateContactForm(prev => ({ ...prev, organization_id: undefined, plant_id: undefined }));
                        setCreateContactSelectedOrg(null);
                        setContactCreatePlants([]);
                        setOrgSearchQuery('');
                      }}
                      title="Unlink organization"
                    >
                      <X size={18} />
                      <span className="text-xs font-medium">Unlink</span>
                    </button>
                  </div>
                ) : (
                  <SearchInput
                    value={orgSearchQuery || createContactSelectedOrg?.name || ''}
                    onChange={(e) => {
                      const v = e.target.value;
                      setOrgSearchQuery(v);
                      if (orgSearchTimeoutRef.current) clearTimeout(orgSearchTimeoutRef.current);
                      orgSearchTimeoutRef.current = setTimeout(() => searchOrganizationsByName(v), 300);
                    }}
                    onBlur={() => setTimeout(() => { setOrgSuggestions([]); }, 150)}
                    placeholder="Type to search..."
                    inputSize="sm"
                  />
                )}
                {(orgSuggestions.length > 0 || (orgSearchQuery.trim().length >= 2 && canCreateOrg)) && (
                  <div className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-auto">
                    {orgSuggestions.length > 0 && (
                      <>
                        <p className="text-xs text-slate-500 px-3 py-2 border-b border-slate-100">Link to organization:</p>
                        {orgSuggestions.map(org => (
                          <button
                            key={org.id}
                            type="button"
                            className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50 flex flex-col gap-0.5"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setOrgSuggestions([]);
                              setOrgSearchQuery('');
                              marketingAPI.getOrganizationPlants(org.id).then(plants => {
                                setContactCreatePlants(plants || []);
                                const firstPlant = plants && plants.length > 0 ? plants[0] : null;
                                setCreateContactForm(prev => ({
                                  ...prev,
                                  organization_id: org.id,
                                  plant_id: firstPlant ? firstPlant.id : undefined,
                                }));
                                setCreateContactSelectedOrg(org);
                              }).catch(() => {
                                setCreateContactForm(prev => ({ ...prev, organization_id: org.id, plant_id: undefined }));
                                setCreateContactSelectedOrg(org);
                              });
                            }}
                          >
                            <span className="font-medium">{org.name}</span>
                            {(org.industry || org.website || org.code) && (
                              <span className="text-slate-500 text-xs">{[org.code, org.industry, org.website].filter(Boolean).join(' · ')}</span>
                            )}
                          </button>
                        ))}
                      </>
                    )}
                    {canCreateOrg && (
                      <button
                        type="button"
                        className="w-full px-3 py-2.5 text-left text-sm hover:bg-blue-50 flex items-center gap-2 border-t border-slate-100 text-blue-600 font-medium"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setNewOrgForm({
                            name: (orgSearchQuery || createContactSelectedOrg?.name || '').trim(),
                            code: '',
                            description: '',
                            website: '',
                            industry: '',
                            organization_size: '',
                          });
                          setShowCreateOrgModal(true);
                          setOrgSuggestions([]);
                          setOrgSearchQuery('');
                        }}
                      >
                        <Plus size={16} />
                        {orgSuggestions.length === 0 ? `Create organization "${(orgSearchQuery || createContactSelectedOrg?.name || '').trim() || 'New'}"` : 'Create new organization'}
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Select
                  label="Domain"
                  placeholder="Select domain"
                  required
                  value={createContactForm.domain_id ?? ''}
                  onChange={(val) => {
                    const v = val ? Number(val) : undefined;
                    setCreateContactForm(prev => ({ ...prev, domain_id: v, region_id: undefined }));
                    if (v) loadRegions(v);
                  }}
                  options={domains.map(d => ({ value: d.id, label: d.name }))}
                  inputSize="sm"
                />
                <Select
                  label="Region"
                  placeholder="— None —"
                  value={createContactForm.region_id ?? ''}
                  onChange={(val) => setCreateContactForm(prev => ({ ...prev, region_id: val ? Number(val) : undefined }))}
                  disabled={!createContactForm.domain_id}
                  options={regions.map(r => ({ value: r.id, label: r.name }))}
                  inputSize="sm"
                />
              </div>
              <div className="space-y-3 p-3 bg-slate-50/50 rounded-xl border border-slate-200 mt-2">
                <label className="block text-[12px] font-semibold text-slate-700 mb-1.5 ml-0.5">Plant / Location</label>
                {createContactForm.organization_id != null ? (
                  <>
                    <div className="flex gap-2 items-end">
                      <div className="flex-1">
                        <Select
                          options={[
                            { value: '', label: 'None' },
                            ...contactCreatePlants.map(p => ({ value: String(p.id), label: p.plant_name || `Plant ${p.id}` })),
                          ]}
                          value={createContactForm.plant_id != null ? String(createContactForm.plant_id) : ''}
                          onChange={(val) => setCreateContactForm(prev => ({ ...prev, plant_id: val ? Number(val) : undefined }))}
                          placeholder={contactCreatePlants.length === 0 ? 'No plants yet — add one below' : 'Select plant'}
                          searchable
                          inputSize="sm"
                        />
                      </div>
                      {canCreatePlant && (
                        <Button type="button" variant="outline" size="sm" onClick={() => setShowAddPlantInContactModal(prev => !prev)} leftIcon={<Plus size={14} />} className="!h-9">Add plant</Button>
                      )}
                    </div>
                    {showAddPlantInContactModal && canCreatePlant && (
                      <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-3 mt-2 shadow-xs">
                        <p className="text-[11px] font-bold text-slate-700 tracking-wider mb-2">New plant for this organization</p>
                        <Input label="Plant name" value={newPlantForm.plant_name} onChange={(e) => setNewPlantForm(prev => ({ ...prev, plant_name: e.target.value }))} placeholder="e.g. Main Plant" required inputSize="sm" />
                        <Input label="Address line 1" value={newPlantForm.address_line1} onChange={(e) => setNewPlantForm(prev => ({ ...prev, address_line1: e.target.value }))} placeholder="Address line 1" inputSize="sm" />
                        <Input label="Address line 2" value={newPlantForm.address_line2} onChange={(e) => setNewPlantForm(prev => ({ ...prev, address_line2: e.target.value }))} placeholder="Address line 2" inputSize="sm" />
                        <div className="grid grid-cols-2 gap-2">
                          <Input label="City" value={newPlantForm.city} onChange={(e) => setNewPlantForm(prev => ({ ...prev, city: e.target.value }))} placeholder="City" inputSize="sm" />
                          <Select label="State" options={INDIAN_STATES} value={newPlantForm.state} onChange={(val) => setNewPlantForm(prev => ({ ...prev, state: (val as string) || '' }))} placeholder="Select or type state..." isCombobox creatable searchable inputSize="sm" />
                          <Input label="Postal code" value={newPlantForm.postal_code} onChange={(e) => setNewPlantForm(prev => ({ ...prev, postal_code: e.target.value }))} placeholder="Postal code" inputSize="sm" />
                          {isExportDomain ? (
                            <Select
                              label="Region (Country)"
                              options={countryOptions}
                              value={newPlantForm.region_id ? (regions.find(r => r.id === newPlantForm.region_id)?.code || '') : (formData.region_id ? (regions.find(r => r.id === formData.region_id)?.code || '') : '')}
                              onChange={async (v) => {
                                const code = v ? String(v) : '';
                                if (code) {
                                  const regionId = await resolveExportRegion(code, formData.domain_id!);
                                  if (regionId) {
                                    setNewPlantForm(prev => ({ ...prev, region_id: regionId }));
                                  }
                                } else {
                                  setNewPlantForm(prev => ({ ...prev, region_id: undefined }));
                                }
                              }}
                              placeholder="Select country"
                              searchable={true}
                              inputSize="sm"
                            />
                          ) : (
                            <Select
                              label="Region"
                              options={[{ value: '', label: 'None' }, ...regions.map(r => ({ value: String(r.id), label: r.name }))]}
                              value={newPlantForm.region_id ? String(newPlantForm.region_id) : (formData.region_id ? String(formData.region_id) : '')}
                              onChange={(val) => setNewPlantForm(prev => ({ ...prev, region_id: val ? Number(val) : undefined }))}
                              placeholder="Select region"
                              inputSize="sm"
                            />
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button type="button" size="sm" onClick={handleAddPlantInContactModal} disabled={addingPlant || !newPlantForm.plant_name?.trim()}>{addingPlant ? 'Adding...' : 'Add plant'}</Button>
                          <Button type="button" variant="outline" size="sm" onClick={() => { setShowAddPlantInContactModal(false); setNewPlantForm({ plant_name: '', address_line1: '', address_line2: '', city: '', state: '', country: '', postal_code: '', domain_id: undefined, region_id: undefined }); }}>Cancel</Button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-[11px] text-slate-400 italic font-medium">Select or create an organization above to choose a plant.</p>
                )}
              </div>
              <div className="flex gap-2 pt-2 border-t border-slate-200">
                <Button type="button" variant="outline" onClick={() => setShowCreateContactModal(false)}>Cancel</Button>
                <Button type="button" onClick={handleCreateContact} disabled={creatingContact || !createContactForm.first_name?.trim() || !(serializePhoneWithCountryCode(createContactForm.contact_phone_code, createContactForm.contact_phone)?.trim()) || createContactForm.domain_id == null}>
                  {creatingContact ? 'Creating...' : 'Create contact & link to lead'}
                </Button>
              </div>
            </div>
          </Modal>
          {/* Nested: Create organization modal */}
          <Modal
            isOpen={showCreateOrgModal}
            onClose={() => { setShowCreateOrgModal(false); setNewOrgForm({ name: '', code: '', description: '', website: '', industry: '', organization_size: '' }); }}
            title="Create organization"
          >
            <div className="space-y-3">
              <Input label="Name" value={newOrgForm.name} onChange={(e) => setNewOrgForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Organization name" required />
              <Input label="Website" value={newOrgForm.website} onChange={(e) => setNewOrgForm(prev => ({ ...prev, website: e.target.value }))} placeholder="https://..." />
              <Select label="Industry" options={INDUSTRY_OPTIONS} value={newOrgForm.industry} onChange={(val) => setNewOrgForm(prev => ({ ...prev, industry: (val as string) || '' }))} placeholder="Select industry..." />
              <Select
                label="Size of organization"
                options={COMPANY_SIZES}
                value={newOrgForm.organization_size}
                onChange={(val) => setNewOrgForm(prev => ({ ...prev, organization_size: (val as string) || '' }))}
                placeholder="Select size"
                searchable
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                <textarea
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  value={newOrgForm.description}
                  onChange={(e) => setNewOrgForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Notes / important details"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowCreateOrgModal(false)}>Cancel</Button>
                <Button type="button" onClick={handleCreateOrganizationInContactModal} disabled={creatingOrg || !newOrgForm.name.trim()}>
                  {creatingOrg ? 'Creating...' : 'Create'}
                </Button>
              </div>
            </div>
          </Modal>
        </>
      )}


      {isEdit && showEditModal && (
        <Modal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          title="Edit Lead Information"
          contentClassName="max-w-6xl"
        >
          <form onSubmit={handleSubmit} className="space-y-6 py-2">
            {/* Basic Information Section */}
            <div className="space-y-4 rounded-xl border border-slate-200 p-4 transition-shadow focus-within:shadow-md">
              <div className="flex items-center gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <User size={14} className="text-slate-400" />
                  <h4 className="text-[11px] font-bold tracking-wider text-slate-500 whitespace-nowrap">Basic Information</h4>
                </div>
                <div className="h-px bg-slate-200 flex-1" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                <div className="md:col-span-2">
                  <Select label="Title" options={NAME_PREFIXES} value={formData.title} onChange={(v) => setFormData({ ...formData, title: (v ?? '') as string })} placeholder="Prefix" inputSize="sm" />
                </div>
                <div className="md:col-span-5">
                  <Input label="First Name" value={formData.first_name || ''} onChange={(e) => setFormData({ ...formData, first_name: e.target.value })} placeholder="First name" required inputSize="sm" />
                </div>
                <div className="md:col-span-5">
                  <Input label="Last Name" value={formData.last_name || ''} onChange={(e) => setFormData({ ...formData, last_name: e.target.value })} placeholder="Last name" inputSize="sm" />
                </div>

                <div className="md:col-span-6">
                  <label className="text-xs font-semibold text-slate-700 ml-0.5 mb-1.5 block">Company</label>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 truncate">
                    {formData.company?.trim() || '—'}
                  </div>
                </div>
                <div className="md:col-span-6">
                  <Input label="Designation" value={formData.job_title || ''} onChange={(e) => setFormData({ ...formData, job_title: e.target.value })} placeholder="e.g. Director" inputSize="sm" />
                </div>
              </div>
            </div>

            {/* Contact & Territory Section */}
            <div className="space-y-4 rounded-xl border border-slate-200 p-4 transition-shadow focus-within:shadow-md">
              <div className="flex items-center gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <Globe size={14} className="text-slate-400" />
                  <h4 className="text-[11px] font-bold tracking-wider text-slate-500 whitespace-nowrap">Communication & Territory</h4>
                </div>
                <div className="h-px bg-slate-200 flex-1" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                <div className="md:col-span-6">
                  <label className="text-xs font-semibold text-slate-700 ml-0.5 mb-1.5 block">Phone Number</label>
                  <div className="flex gap-2">
                    <Select
                      options={COUNTRY_CODES}
                      value={leadPhoneCountryCode}
                      onChange={(v) => setLeadPhoneCountryCode((v ?? DEFAULT_COUNTRY_CODE) as string)}
                      placeholder="+91"
                      searchable
                      getSearchText={getCountryCodeSearchText}
                      getOptionKey={(o) => o.value}
                      containerClassName="w-32 shrink-0"
                      inputSize="sm"
                      triggerClassName="w-32"
                      clearable={false}
                    />
                    <Input type="text" value={leadPhonePart} onChange={(e) => setLeadPhonePart(e.target.value)} placeholder="Number" containerClassName="flex-1 min-w-0" inputSize="sm" />
                  </div>
                </div>

                <div className="md:col-span-6">
                  <AsyncSelect
                    label="Domain"
                    loadOptions={async (search) => {
                      if (!search && domains.length > 0) return domains.slice(0, 10).map(d => ({ value: d.id, label: d.name }));
                      const res = await marketingAPI.getDomains({ is_active: true, page: 1, page_size: 10, search: search || undefined });
                      return res.items.map((d: { id: number; name: string }) => ({ value: d.id, label: d.name }));
                    }}
                    value={formData.domain_id}
                    onChange={(val) => {
                      const did = val ? Number(val) : undefined;
                      setFormData({ ...formData, domain_id: did, region_id: undefined });
                      setSelectedCountryCode('');
                      if (did) loadRegions(did);
                    }}
                    placeholder="Select Domain"
                    required
                    initialOptions={domains.slice(0, 10).map(d => ({ value: d.id, label: d.name }))}
                    inputSize="sm"
                  />
                </div>
                <div className="md:col-span-6">
                  {isExportDomain ? (
                    <Select
                      label="Region (Country) *"
                      options={countryOptions}
                      value={selectedCountryCode}
                      onChange={(v) => {
                        setSelectedCountryCode(v ? String(v) : '');
                        const matched = regions.find(r => r.code.toUpperCase() === String(v).toUpperCase());
                        setFormData(prev => ({ ...prev, region_id: matched ? matched.id : undefined }));
                      }}
                      placeholder="Select country"
                      searchable={true}
                      inputSize="sm"
                    />
                  ) : (
                    <AsyncSelect
                      label="Region"
                      loadOptions={async (search) => {
                        if (!formData.domain_id) return [];
                        if (!search && regions.length > 0) return regions.slice(0, 10).map(r => ({ value: r.id, label: r.name }));
                        const res = await marketingAPI.getRegions({ domain_id: formData.domain_id, is_active: true, page: 1, page_size: 25, search: search || undefined });
                        return res.items.map(r => ({ value: r.id, label: r.name }));
                      }}
                      value={formData.region_id}
                      onChange={(val) => setFormData({ ...formData, region_id: val ? Number(val) : undefined })}
                      placeholder="Select Region"
                      disabled={!formData.domain_id}
                      initialOptions={regions.slice(0, 10).map(r => ({ value: r.id, label: r.name }))}
                      inputSize="sm"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Lead Tracking Section */}
            <div className="space-y-4 rounded-xl border border-slate-200 p-4 transition-shadow focus-within:shadow-md">
              <div className="flex items-center gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <Info size={14} className="text-slate-400" />
                  <h4 className="text-[11px] font-bold tracking-wider text-slate-500 whitespace-nowrap">Lead Information</h4>
                </div>
                <div className="h-px bg-slate-200 flex-1" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4">
                <div className="md:col-span-4">
                  <label className="text-xs font-semibold text-slate-700 ml-0.5 mb-1.5 block">Lead Number</label>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 tabular-nums">
                    {formData.series?.trim() || '—'}
                  </div>
                </div>
                <div className="md:col-span-8 !space-y-1">
                  <label className="text-xs font-semibold text-slate-700 ml-0.5 mb-1.5 block">Potential Value</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs z-10">₹</span>
                    <CurrencyInput allowDecimal inputSize="sm" className="pl-7" value={formData.potential_value != null ? String(formData.potential_value) : ''} onChange={(raw) => setFormData({ ...formData, potential_value: raw ? Number(raw) : undefined })} placeholder="0.00" />
                  </div>
                </div>
                <div className="md:col-span-12">
                  <label className="text-xs font-semibold text-slate-700 ml-0.5 mb-1.5 block">Additional Notes</label>
                  <textarea
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs placeholder:text-slate-400/80 focus:outline-hidden focus:ring-2 focus:ring-blue-500/10 focus:border-blue-400 transition-all"
                    rows={3}
                    value={formData.notes || ''}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Enter any additional context..."
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
              <Button type="button" variant="ghost" onClick={() => setShowEditModal(false)} className="text-slate-500 font-bold tracking-widest text-[10px]">
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} leftIcon={<Edit2 size={16} />} className="px-6 shadow-lg shadow-blue-100">
                {isSubmitting ? 'Saving...' : 'Update Lead'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmModal
        isOpen={deleteActivityId !== null}
        onClose={() => setDeleteActivityId(null)}
        onConfirm={handleConfirmDeleteActivity}
        title="Delete enquiry"
        message="Are you sure you want to delete this enquiry log? This cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />

      <ConfirmModal
        isOpen={removeAttachmentTarget !== null}
        onClose={() => setRemoveAttachmentTarget(null)}
        onConfirm={handleConfirmRemoveAttachment}
        title={removeAttachmentTarget?.att.is_quotation ? 'Remove quotation' : 'Remove attachment'}
        message={`This will permanently delete ${
          removeAttachmentTarget?.att.is_quotation
            ? `quotation ${removeAttachmentTarget.att.quotation_number || ''}`.trim()
            : `"${removeAttachmentTarget?.att.title || removeAttachmentTarget?.att.file_name || 'this attachment'}"`
        }${removeAttachmentTarget?.att.file_name ? ' and its file' : ''}. This cannot be undone.`}
        confirmLabel="Remove"
        variant="danger"
      />

      <PdfPreviewModal
        isOpen={previewFile != null}
        onClose={() => setPreviewFile(null)}
        fileUrl={previewFile?.url || ''}
        fileName={previewFile?.name || ''}
      />
    </PageLayout>
  );
};

