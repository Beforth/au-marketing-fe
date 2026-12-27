/**
 * Service module — Stage 2: global list of all service visits.
 * Sidebar "Service Plan". Route: /service/visits
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/befui/badge';
import { Select } from '../components/befui/adapters';
import { Spinner } from '../components/befui/spinner';
import { PageLayout } from '../components/layout/PageLayout';
import { SearchInput } from '../components/ui/SearchInput';
import { DataTable } from '../components/ui/DataTable';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { CalendarClock, CalendarDays, ClipboardList, FileText, MessageSquareWarning } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Tooltip } from '../UI/Tooltip';
import {
  marketingAPI,
  visitWorkOrderPath,
  ServiceVisit,
  ServiceVisitStatus,
  SERVICE_VISIT_STATUSES,
} from '../lib/marketing-api';

const VISIT_STATUS_VARIANT: Record<ServiceVisitStatus, 'success' | 'warning' | 'outline' | 'danger'> = {
  planned: 'outline',
  scheduled: 'warning',
  done: 'success',
  cancelled: 'danger',
};

export const ServiceVisitsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useApp();
  const canView = useAppSelector(selectHasPermission('service.view'));

  const [visits, setVisits] = useState<ServiceVisit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | ServiceVisitStatus>('');
  const [kindFilter, setKindFilter] = useState<'' | 'scheduled' | 'unscheduled'>('');

  const load = async () => {
    setIsLoading(true);
    try {
      const res = await marketingAPI.getServiceVisits({
        status: statusFilter || undefined,
        kind: kindFilter || undefined,
      });
      setVisits(res);
    } catch (e: any) {
      showToast(e?.message || 'Failed to load visits', 'error');
      setVisits([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!canView) {
      setIsLoading(false);
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canView, statusFilter, kindFilter]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return visits;
    return visits.filter(
      (v) =>
        (v.title || '').toLowerCase().includes(term) ||
        (v.customer_name || '').toLowerCase().includes(term) ||
        (v.contract_number || '').toLowerCase().includes(term) ||
        (v.complaint_number || '').toLowerCase().includes(term) ||
        (v.plant_name || '').toLowerCase().includes(term),
    );
  }, [visits, search]);

  const breadcrumbs = [{ label: 'Service', href: '/service/contracts' }, { label: 'Service Plan' }];

  if (!canView) {
    return (
      <PageLayout title="Service Visits" breadcrumbs={breadcrumbs}>
        <Card><p className="text-slate-600">You do not have permission to view service visits.</p></Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Service Visits"
      description="All planned, scheduled and completed visits across contracts."
      breadcrumbs={breadcrumbs}
    >
      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <SearchInput
          placeholder="Filter by title, customer, contract, plant..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          containerClassName="max-w-sm"
        />
        <div className="w-40">
          <Select
            triggerClassName="h-9"
            options={[{ value: '', label: 'All statuses' }, ...SERVICE_VISIT_STATUSES.map((s) => ({ value: s, label: s }))]}
            value={statusFilter}
            onChange={(v) => setStatusFilter((v as ServiceVisitStatus) || '')}
            searchable={false}
          />
        </div>
        <div className="w-40">
          <Select
            triggerClassName="h-9"
            options={[
              { value: '', label: 'All kinds' },
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'unscheduled', label: 'Unscheduled' },
            ]}
            value={kindFilter}
            onChange={(v) => setKindFilter((v as 'scheduled' | 'unscheduled') || '')}
            searchable={false}
          />
        </div>
      </div>

      <Card noPadding contentClassName="py-0" className="overflow-hidden">
        {isLoading ? (
          <div className="py-24 text-center">
            <Spinner className="size-8 text-blue-600" />
            <p className="mt-4 text-slate-600">Loading visits...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="m-4 rounded-lg border border-dashed border-slate-200 py-16 text-center">
            <span className="mx-auto mb-3 grid size-10 place-items-center rounded-full bg-slate-100 text-slate-500"><CalendarClock className="size-5" /></span>
            <p className="text-slate-900 font-semibold">No visits found</p>
            <p className="text-slate-500 text-sm mt-2">Visits appear here once a contract has a service plan, or once one is scheduled for a complaint.</p>
          </div>
        ) : (
          <DataTable<ServiceVisit>
            bordered={false}
            data={filtered}
            rowKey={(v) => v.id}
            onRowClick={(v) =>
              v.contract_id
                ? navigate(`/service/contracts/${v.contract_id}/plan`)
                : v.complaint_id
                  ? navigate(`/service/complaints/${v.complaint_id}`)
                  : undefined
            }
            dense
            showVerticalLines
            columns={[
              {
                key: 'title',
                label: 'Visit',
                render: (v) => (
                  <div>
                    <div className="font-semibold text-slate-900">{v.title || `Visit ${v.visit_number ?? v.id}`}</div>
                    <div className="text-xs text-slate-500">
                      {v.contract_number || (v.complaint_number ? `Complaint ${v.complaint_number}` : v.contract_id ? `Contract #${v.contract_id}` : 'No contract')}
                    </div>
                  </div>
                ),
              },
              {
                key: 'customer_name',
                label: 'Customer',
                render: (v) => (
                  <div>
                    <div className="text-sm text-slate-900">{v.customer_name || '—'}</div>
                    {v.plant_name && <div className="text-xs text-slate-500">{v.plant_name}</div>}
                  </div>
                ),
              },
              { key: 'kind', label: 'Kind', render: (v) => <Badge variant="outline">{v.kind}</Badge> },
              {
                key: 'date',
                label: 'Date',
                render: (v) => (
                  <span className="text-sm text-slate-600">{v.planned_date || v.scheduled_date || '—'}</span>
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (v) => <Badge variant={VISIT_STATUS_VARIANT[v.status]}>{v.status}</Badge>,
              },
              {
                key: 'actions',
                label: '',
                sortable: false,
                align: 'right',
                render: (v) => (
                  <div className="flex items-center justify-end gap-1">
                    {v.contract_id ? (
                      <Tooltip content="Open the contract's service plan">
                        <Button
                          variant="ghost"
                          size="xs"
                          className="w-8 h-8 p-0 border border-slate-200 bg-white text-slate-500 hover:text-blue-700 hover:bg-slate-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/service/contracts/${v.contract_id}/plan`);
                          }}
                        >
                          <CalendarDays size={16} />
                        </Button>
                      </Tooltip>
                    ) : v.complaint_id ? (
                      <Tooltip content="Open the complaint this visit is for">
                        <Button
                          variant="ghost"
                          size="xs"
                          className="w-8 h-8 p-0 border border-slate-200 bg-white text-slate-500 hover:text-blue-700 hover:bg-slate-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/service/complaints/${v.complaint_id}`);
                          }}
                        >
                          <MessageSquareWarning size={16} />
                        </Button>
                      </Tooltip>
                    ) : null}
                    <Tooltip content="Open this visit's work order">
                      <Button
                        variant="ghost"
                        size="xs"
                        className="w-8 h-8 p-0 border border-slate-200 bg-white text-blue-600 hover:text-blue-700 hover:bg-slate-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(visitWorkOrderPath(v));
                        }}
                      >
                        <ClipboardList size={16} />
                      </Button>
                    </Tooltip>
                    <Tooltip content={v.report_status === 'submitted' ? 'Visit report (submitted)' : 'Visit report'}>
                      <Button
                        variant="ghost"
                        size="xs"
                        className={`w-8 h-8 p-0 border border-slate-200 bg-white hover:bg-slate-50 ${v.report_status === 'submitted' ? 'text-emerald-600' : 'text-slate-500 hover:text-blue-700'}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/service/visits/${v.id}/report`);
                        }}
                      >
                        <FileText size={16} />
                      </Button>
                    </Tooltip>
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>
    </PageLayout>
  );
};
