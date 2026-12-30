import { Checkbox } from '../components/befui/checkbox';
import React, { useState, useEffect, useCallback } from 'react';
import { Select } from '../components/befui/adapters';
import { SearchInput } from '../components/ui/SearchInput';
import { Segmented } from '../components/befui/segmented';
import { fyOf, eventBudget, EVENT_TYPE_LABEL } from '../lib/event-costs';
import { useRestorableState, useScrollMemory } from '../hooks/useListMemory';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, CalendarCheck, FileText, BookOpen } from 'lucide-react';
import { Tooltip } from '../UI/Tooltip';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/befui/badge';
import { DataTable, Column } from '../components/ui/DataTable';
import { Pagination } from '../components/ui/Pagination';
import { EventDrawer } from '../components/events/EventDrawer';
import { ConfirmModal } from '../components/ui/ConfirmModal';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useCanSeeEventAmounts } from '../hooks/useCanSeeEventAmounts';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { marketingAPI, ExhibitionEvent, EventType, DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from '../lib/marketing-api';

const TYPE_OPTIONS = [
  { value: 'exhibition' as EventType, label: 'Exhibition' },
  { value: 'roadshow' as EventType, label: 'Roadshow' },
  { value: 'seminar' as EventType, label: 'Seminar' },
];

export const EventsListPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const canView = useAppSelector(selectHasPermission('marketing.view_events'));
  const canCreate = useAppSelector(selectHasPermission('marketing.create_events'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_events'));
  const canDelete = useAppSelector(selectHasPermission('marketing.delete_events'));
  const showMoney = useCanSeeEventAmounts();
  const canViewPrices = useAppSelector(selectHasPermission('marketing.view_price_book'));
  const hasBudgetReport = useAppSelector(selectHasPermission('marketing.create_event_budget_report'));
  const canMakeBudgetReport = hasBudgetReport && showMoney; // the report is all amounts

  const hasAllBudget = useAppSelector(selectHasPermission('marketing.view_all_events_budget'));

  const [eventType, setEventType] = useRestorableState<EventType>('events:eventType', 'exhibition');
  const [allEvents, setAllEvents] = useState<ExhibitionEvent[]>([]);
  // sessionStorage: the year and ticks survive a refresh and coming back from the budget preview
  const [{ year, selected }, setPick] = useState<{ year: string; selected: number[] }>(() => {
    try { return JSON.parse(sessionStorage.getItem('events:pick') || '') } catch { return { year: '', selected: [] }; }
  });
  const setYear = (y: string) => setPick((p) => ({ ...p, year: y }));
  const setSelected = (next: number[] | ((ids: number[]) => number[])) =>
    setPick((p) => ({ ...p, selected: typeof next === 'function' ? next(p.selected) : next }));
  useEffect(() => { sessionStorage.setItem('events:pick', JSON.stringify({ year, selected })); }, [year, selected]);
  const [page, setPage] = useRestorableState('events:page', 1);
  const [pageSize, setPageSize] = useRestorableState('events:pageSize', DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(false);
  useScrollMemory('events', !isLoading && allEvents.length > 0);
  const [viewEvent, setViewEvent] = useState<ExhibitionEvent | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [endId, setEndId] = useState<number | null>(null);
  const [search, setSearch] = useRestorableState('events:search', '');

  // ponytail: loads every matching event and pages in the browser, because the server has no
  // year filter. Add one there if events ever number in the thousands.
  const loadData = useCallback(async () => {
    if (!canView) return;
    setIsLoading(true);
    try {
      setAllEvents(await marketingAPI.getAllEvents({ type: eventType, search: search || undefined }));
    } catch (error: any) {
      showToast(error.message || 'Failed to load events', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [canView, eventType, search, showToast]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleDelete = async () => {
    if (deleteId == null) return;
    try {
      await marketingAPI.deleteEvent(deleteId);
      showToast('Event deleted successfully', 'success');
      setDeleteId(null);
      loadData();
    } catch (error: any) {
      showToast(error.message || 'Failed to delete event', 'error');
    }
  };

  const handleEnd = async () => {
    if (endId == null) return;
    try {
      await marketingAPI.endEvent(endId);
      showToast('Event ended successfully', 'success');
      setEndId(null);
      loadData();
    } catch (error: any) {
      showToast(error.message || 'Failed to end event', 'error');
    }
  };

  const endEvent = async (id: number) => {
    try {
      await marketingAPI.endEvent(id);
      showToast('Event ended successfully', 'success');
      loadData();
    } catch (error: any) {
      showToast(error.message || 'Failed to end event', 'error');
    }
  };

  const years = Array.from(new Set([...allEvents.map((e) => fyOf(e.start_date)), ...(year ? [year] : [])])).sort().reverse();
  const filtered = year ? allEvents.filter((e) => fyOf(e.start_date) === year) : allEvents;
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize) || 1;
  const shownPage = Math.min(page, totalPages);
  const data = filtered.slice((shownPage - 1) * pageSize, shownPage * pageSize);
  const typeWord = `${EVENT_TYPE_LABEL[eventType].toLowerCase()}${total === 1 ? '' : 's'}`;
  const tickedHere = filtered.filter((e) => selected.includes(e.id)).length;
  const allTicked = total > 0 && tickedHere === total;
  const toggleAll = () => setSelected((ids) => {
    const here = filtered.map((e) => e.id);
    return allTicked ? ids.filter((id) => !here.includes(id)) : Array.from(new Set([...ids, ...here]));
  });
  const toggle = (id: number) => setSelected((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const allColumns: Column<ExhibitionEvent>[] = [
    {
          key: 'select',
          label: '',
          width: 40,
          render: (row: ExhibitionEvent) => (
            <span className="inline-flex align-middle" onClick={(e) => e.stopPropagation()}>
              <Checkbox aria-label={`Select ${row.name}`} checked={selected.includes(row.id)} onCheckedChange={() => toggle(row.id)} />
            </span>
          ),
        },
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <button onClick={() => setViewEvent(row)} className="text-blue-600 hover:text-blue-800 font-medium text-left">
          {row.name}
        </button>
      ),
    },
    {
      key: 'type',
      label: 'Type',
      render: (row) => (
        <Badge variant={row.type === 'exhibition' ? 'success' : 'default'}>
          {EVENT_TYPE_LABEL[row.type]}
        </Badge>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      render: (row) => <span className="text-sm">{row.location || '—'}</span>,
    },
    {
      key: 'start_date',
      label: 'Start Date',
      render: (row) => <span className="text-sm">{row.start_date ? new Date(row.start_date).toLocaleDateString('en-IN') : '—'}</span>,
    },
    {
      key: 'end_date',
      label: 'End Date',
      render: (row) => <span className="text-sm">{row.end_date ? new Date(row.end_date).toLocaleDateString('en-IN') : '—'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'default'}>
          {row.status === 'active' ? 'Active' : 'Ended'}
        </Badge>
      ),
    },
    {
      key: 'budget',
      label: showMoney ? 'Budget' : 'Budget used',
      render: (row) => !eventBudget(row)
        ? <span className="text-sm text-slate-400">Not set</span>
        : showMoney ? `₹${eventBudget(row)!.toLocaleString('en-IN')}` : `${Math.round(((row.total_spent || 0) / eventBudget(row)!) * 100)}%`,
    },
    {
      key: 'total_spent',
      label: 'Spent',
      render: (row) => (showMoney ? `₹${(row.total_spent || 0).toLocaleString('en-IN')}` : '—'),
    },
    {
      key: 'actions',
      label: '',
      sortable: false,
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Tooltip content="Quick view">
            <Button
              variant="ghost"
              size="xs"
              className="w-8 h-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-transparent transition-colors"
              onClick={() => setViewEvent(row)}
            >
              <Eye size={16} strokeWidth={2} />
            </Button>
          </Tooltip>
          {canEdit && (
            <Tooltip content="Edit Event">
              <Button
                variant="ghost"
                size="xs"
                className="w-8 h-8 p-0 text-blue-600 hover:text-blue-700 hover:bg-transparent transition-colors"
                onClick={(e) => { e.stopPropagation(); navigate(`/events/${row.id}`); }}
              >
                <Edit size={16} strokeWidth={2} />
              </Button>
            </Tooltip>
          )}
          {canDelete && (
            <Tooltip content="Delete Event">
              <Button
                variant="ghost"
                size="xs"
                className="w-8 h-8 p-0 text-rose-500 hover:text-rose-600 hover:bg-transparent transition-colors"
                onClick={(e) => { e.stopPropagation(); setDeleteId(row.id); }}
              >
                <Trash2 size={16} strokeWidth={2} />
              </Button>
            </Tooltip>
          )}
          {row.status === 'active' && (
            <Tooltip content="End Event">
              <Button
                variant="ghost"
                size="xs"
                className="w-8 h-8 p-0 text-rose-500 hover:text-rose-600 hover:bg-transparent transition-colors"
                onClick={(e) => { e.stopPropagation(); setEndId(row.id); }}
              >
                <CalendarCheck size={16} strokeWidth={2} />
              </Button>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];
  const columns = allColumns.filter((c) => showMoney || c.key !== 'total_spent'); // no rupee column without the amounts permission

  if (!canView) {
    return (
      <PageLayout title="Events" breadcrumbs={[{ label: 'Events' }]}>
        <Card>
          <div className="text-center py-12">
            <p className="text-slate-600">You do not have permission to view events.</p>
            <p className="text-sm text-slate-500 mt-2">Required permission: marketing.view_events</p>
          </div>
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Events"
      description="Manage exhibitions, roadshows and seminars."
      breadcrumbs={[{ label: 'Events' }]}
      actions={
        <div className="flex items-center gap-2">
          {hasAllBudget && showMoney && (
            <Button size="sm" variant="outline" onClick={() => navigate(`/events/all-budget${year ? `?year=${year}` : ''}`)} leftIcon={<FileText size={14} />}>
              Budget for all events
            </Button>
          )}
          {canViewPrices && (
            <Button size="sm" variant="outline" onClick={() => navigate('/events/price-book')} leftIcon={<BookOpen size={14} />}>
              Price Book
            </Button>
          )}
          {canCreate && (
            <Button
              size="sm"
              onClick={() => navigate(`/events/new?type=${eventType}`)}
              leftIcon={<Plus size={14} strokeWidth={3} />}
            >
              Create Event
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
          <SearchInput placeholder="Search events..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} containerClassName="max-w-xs shadow-none" />
          <Select aria-label="Financial year" containerClassName="w-40" searchable={false} clearable={false} placeholder="All years" value={year}
            options={[{ value: '', label: 'All years' }, ...years.map((y) => ({ value: String(y), label: `FY ${y}` }))]}
            onChange={(v) => { setYear(String(v ?? '')); setSelected([]); setPage(1); }} />
          </div>
          <Segmented<EventType>
            options={TYPE_OPTIONS}
            value={eventType}
            onValueChange={(val) => { setEventType(val); setYear(''); setSelected([]); setPage(1); }}
          />
        </div>

        {canMakeBudgetReport && filtered.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-2">
            <label htmlFor="select-all-events" className="inline-flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 hover:border-slate-400">
              <Checkbox id="select-all-events" checked={allTicked} onCheckedChange={toggleAll} />
              Select all {total} {typeWord}
            </label>
            <p className="text-sm text-slate-700" aria-live="polite">
              {selected.length ? <><strong className="text-slate-900">{tickedHere} of {total}</strong> selected{selected.length > tickedHere && `, and ${selected.length - tickedHere} not shown by this search`}</> : 'or tick them one by one for a combined budget'}
            </p>
            {selected.length > 0 && <Button variant="ghost" size="xs" onClick={() => setSelected([])}>Clear</Button>}
            <Button size="sm" className="ml-auto" leftIcon={<FileText size={14} />} disabled={!selected.length}
              onClick={() => {
                marketingAPI.logEventExport({ report: 'combined', format: 'preview', event_ids: selected }).catch(() => {});
                navigate(`/events/budget-report?type=${eventType}&ids=${selected.join(',')}`);
              }}>
              Create Budget
            </Button>
          </div>
        )}

        <Card noPadding>
          <DataTable<ExhibitionEvent>
            columns={columns}
            data={data}
            rowKey={(row) => row.id}
            isLoading={isLoading}
            onRowClick={setViewEvent}
            dense
          />
          {data.length > 0 && (
            <div className="border-t border-slate-100 px-4 py-3">
              <Pagination
                page={shownPage}
                pageSize={pageSize}
                total={total}
                totalPages={totalPages}
                pageSizeOptions={PAGE_SIZE_OPTIONS}
                onPageChange={setPage}
                onPageSizeChange={(s) => { setPageSize(s); setPage(1); }}
              />
            </div>
          )}
        </Card>
      </div>

      <ConfirmModal
        isOpen={deleteId != null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Event"
        message="Deleting this event will permanently remove all event data, including phases, files, and history. This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
      <ConfirmModal
        isOpen={endId != null}
        onClose={() => setEndId(null)}
        onConfirm={handleEnd}
        title="End Event"
        message="Ending this event will lock all editing. Are you sure you want to proceed?"
        confirmLabel="End Event"
        variant="danger"
      />
    <EventDrawer event={viewEvent} onClose={() => setViewEvent(null)} onOpen={(id) => navigate(`/events/${id}`)} />
    </PageLayout>
  );
};
