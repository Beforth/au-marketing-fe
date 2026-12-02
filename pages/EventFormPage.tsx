import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { DatePicker } from '../components/ui/DatePicker';
import { AsyncSelect, AsyncSelectOption } from '../components/ui/AsyncSelect';
import { PageLayout } from '../components/layout/PageLayout';
import { SegmentToggle } from '../components/ui/SegmentToggle';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { marketingAPI, ExhibitionEvent, EventType } from '../lib/marketing-api';
import { eventBudget } from '../lib/event-costs';
import { useCanSeeEventAmounts } from '../hooks/useCanSeeEventAmounts';
import { getStoredMarketingScope } from '../lib/marketing-scope';

export const EventFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { showToast } = useApp();
  const isEdit = Boolean(id);

  const canCreate = useAppSelector(selectHasPermission('marketing.create_events'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_events'));
  const showMoney = useCanSeeEventAmounts();
  const canCreateExport = useAppSelector(selectHasPermission('marketing.create_export_events'));
  // Export events: only the Export domain head (or someone given the export permission). The server checks this too.
  const canUseDomain = (d: { is_export?: boolean; head_employee_id?: number }) => {
    if (!d.is_export || canCreateExport) return true;
    const scope = getStoredMarketingScope();
    return scope?.role === 'super_admin' || (!!d.head_employee_id && (d.head_employee_id === scope?.employee_id || d.head_employee_id === scope?.user_id));
  };

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [eventType, setEventType] = useState<EventType>((searchParams.get('type') as EventType) || 'exhibition');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState<string | undefined>();
  const [endDate, setEndDate] = useState<string | undefined>();
  const [budget, setBudget] = useState('');
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [domainId, setDomainId] = useState<number | undefined>(() => {
    const scope = getStoredMarketingScope();
    return scope?.domain_id;
  });
  const [domainName, setDomainName] = useState('');
  const [domainOptions, setDomainOptions] = useState<AsyncSelectOption[]>([]);
  const employeeCacheRef = useRef<Map<number, string>>(new Map());

  useEffect(() => {
    if (isEdit && id) {
      if (!canEdit) {
        showToast('You do not have permission to edit events', 'error');
        navigate('/events');
        return;
      }
      loadEvent();
    } else {
      if (!canCreate) {
        showToast('You do not have permission to create events', 'error');
        navigate('/events');
        return;
      }
    }
  }, [id, isEdit, canCreate, canEdit]);

  // Pre-fetch domains so the dropdown opens instantly
  useEffect(() => {
    if (isEdit) return;
    marketingAPI.getDomains({ page: 1, page_size: 100, is_active: true })
      .then(res => setDomainOptions(res.items.filter(canUseDomain).map(d => ({ value: d.id, label: d.name }))))
      .catch(() => {});
  }, [isEdit]);

  const loadEvent = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const event = await marketingAPI.getEvent(parseInt(id));
      setEventType(event.type);
      setName(event.name);
      setLocation(event.location);
      setStartDate(event.start_date);
      setEndDate(event.end_date);
      setBudget(String(eventBudget(event) || '')); // read-only here: it adds up from the Budget Plan
      const empIds = event.selected_employee_ids || [];
      if (empIds.length > 0) {
        try {
          const names = await marketingAPI.getEmployeeNames(empIds);
          Object.entries(names).forEach(([empId, name]) => employeeCacheRef.current.set(Number(empId), name));
        } catch {} // fallback shows the ID
      }
      setSelectedEmployees(empIds);
      setDomainId(event.domain_id);
      if (event.domain_id) {
        try {
          const dom = await marketingAPI.getDomain(event.domain_id);
          setDomainName(dom.name);
        } catch {}
      }
    } catch (error: any) {
      showToast(error.message || 'Failed to load event', 'error');
      navigate('/events');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !location || !startDate || !endDate || (!isEdit && !domainId)) {
      showToast('Name, location, start date, end date, and domain are required', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && id) {
        await marketingAPI.updateEvent(parseInt(id), {
          name,
          location,
          start_date: startDate,
          end_date: endDate,
          selected_employee_ids: selectedEmployees,
        });
        showToast('Event updated successfully', 'success');
        navigate(`/events/${id}`);
      } else {
        const created = await marketingAPI.createEvent({
          domain_id: domainId!,
          type: eventType,
          name,
          location,
          start_date: startDate,
          end_date: endDate,
          selected_employee_ids: [],
        });
        showToast('Event created successfully', 'success');
        navigate(canEdit ? `/events/${created.id}/budget` : `/events/${created.id}`);
      }
    } catch (error: any) {
      showToast(error.message || `Failed to ${isEdit ? 'update' : 'create'} event`, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectEmployee = (val: number | undefined) => {
    if (!val) return;
    if (!selectedEmployees.includes(val)) {
      setSelectedEmployees([...selectedEmployees, val]);
    }
  };

  const removeEmployee = (id: number) => {
    setSelectedEmployees(selectedEmployees.filter(e => e !== id));
  };

  const breadcrumbs = [
    { label: 'Events', href: '/events' },
    { label: isEdit ? 'Edit Event' : 'Create Event' },
  ];

  if (isLoading) {
    return (
      <PageLayout title={isEdit ? 'Edit Event' : 'Create Event'} breadcrumbs={breadcrumbs}>
        <Card>
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            <p className="mt-4 text-slate-600">Loading event...</p>
          </div>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={isEdit ? 'Edit Event' : 'Create Event'}
      breadcrumbs={breadcrumbs}
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/events')}
          leftIcon={<ArrowLeft size={14} />}
        >
          Back
        </Button>
      }
    >
      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Event Type toggle — always at top for create; hidden on edit */}
          {!isEdit && (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Event Type <span className="text-rose-600">*</span>
              </label>
              <SegmentToggle<EventType>
                options={[
                  { value: 'exhibition', label: 'Exhibition' },
                  { value: 'roadshow', label: 'Roadshow' },
                  { value: 'seminar', label: 'Seminar' },
                ]}
                value={eventType}
                onChange={setEventType}
              />
            </div>
          )}

          {/* Domain — below event type for create; read-only for edit */}
          {isEdit ? (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">Domain</label>
              <Input
                type="text"
                value={domainName || 'Loading domain...'}
                disabled
              />
              <p className="text-[11px] text-slate-400 font-medium mt-1">Domain is locked and cannot be changed after creation.</p>
            </div>
          ) : (
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Domain <span className="text-rose-600">*</span>
              </label>
              <AsyncSelect
                label=""
                initialOptions={domainOptions}
                loadOptions={async (search) => {
                  const res = await marketingAPI.getDomains({
                    page: 1,
                    page_size: 100,
                    search: search || undefined,
                    is_active: true,
                  });
                  return res.items.filter(canUseDomain).map((d) => ({
                    value: d.id,
                    label: d.name,
                  }));
                }}
                value={domainId}
                onChange={(val) => setDomainId(val ? Number(val) : undefined)}
                placeholder="Search and select domain..."
                required
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Name <span className="text-rose-600">*</span>
              </label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Automation Expo 2026"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Location <span className="text-rose-600">*</span>
              </label>
              <Input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Mumbai Convention Centre"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <DatePicker
              label="Start Date *"
              value={startDate}
              onChange={setStartDate}
              placeholder="Select start date..."
              required
            />
            <DatePicker
              label="End Date *"
              value={endDate}
              onChange={setEndDate}
              placeholder="Select end date..."
              required
            />
          </div>

          {isEdit && (
          <div className="grid grid-cols-2 gap-4">
            {showMoney ? <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Overall Budget
              </label>
              <Input
                type="text"
                value={Number(budget) > 0 ? `₹${Number(budget).toLocaleString('en-IN')}` : 'Not set'}
                disabled
                hint="Adds up from the Budget Plan, so it can only be changed there."
              />
              {canEdit && id && (
                <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => navigate(`/events/${id}/budget`)}>
                  Change in Budget Plan
                </Button>
              )}
            </div> : <div />}
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-widest text-slate-500 mb-2">
                Employees (travel, hotel)
              </label>
              <AsyncSelect
                label=""
                loadOptions={async (search) => {
                  const res = await marketingAPI.getEmployees({
                    page: 1,
                    page_size: 20,
                    search: search || undefined,
                  });
                  // on-notice staff stay selectable; only inactive ones are hidden
                  const active = res.employees.filter((e) => e.status !== 'inactive' && e.is_active !== false);
                  active.forEach((e) => {
                    employeeCacheRef.current.set(e.id, [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || `#${e.id}`);
                  });
                  return active.map((e) => ({
                    value: e.id,
                    label: [e.first_name, e.last_name].filter(Boolean).join(' ').trim() || e.username || `#${e.id}`,
                  }));
                }}
                value={undefined}
                onChange={(val) => handleSelectEmployee(val ? Number(val) : undefined)}
                placeholder="Search and select employees..."
              />
              {selectedEmployees.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedEmployees.map((empId) => (
                    <span
                      key={empId}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-blue-50 text-blue-700 rounded-full border border-blue-200"
                    >
                      {employeeCacheRef.current.get(empId) || `Employee #${empId}`}
                      <button
                        type="button"
                        onClick={() => removeEmployee(empId)}
                        className="text-blue-400 hover:text-blue-700"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          )}

          <div className="flex gap-3 justify-end pt-5 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/events')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
            </Button>
          </div>
        </form>
      </Card>
    </PageLayout>
  );
};
