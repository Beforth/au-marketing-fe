import React, { useEffect, useMemo, useState } from 'react';
import { Select } from '../components/befui/adapters';
import { Alert } from '../components/befui/alert';
import { Link, useSearchParams } from 'react-router-dom';
import { FileDown, FileText } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { useCanSeeEventAmounts } from '../hooks/useCanSeeEventAmounts';
import { marketingAPI, ExhibitionEvent, EventType } from '../lib/marketing-api';
import { yearlyBudgetDoc, allEventsBudgetDoc, fyOf, eventBudget, EVENT_TYPE_LABEL, reportHtml, downloadExcel, printPdf } from '../lib/event-costs';

/**
 * Preview of one combined budget. Nothing is stored.
 * Default: the exhibitions, roadshows or seminars ticked on the Events list (one type at a time).
 * `all`: every event of one financial year, with a tab per type.
 */
export const EventBudgetReportPage: React.FC<{ all?: boolean }> = ({ all: allTypes = false }) => {
  const [params, setParams] = useSearchParams();
  const ids = params.get('ids') || '';
  const type: EventType = (['roadshow', 'seminar'] as const).find((t) => t === params.get('type')) ?? 'exhibition';
  const label = allTypes ? 'Event' : EVENT_TYPE_LABEL[type];
  const title = allTypes ? 'Budget for All Events' : `${label} Budget`;
  const { showToast } = useApp();
  const hasView = useAppSelector(selectHasPermission('marketing.view_events'));
  const showMoney = useCanSeeEventAmounts();
  const canView = hasView && showMoney; // the whole report is amounts
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_events'));
  const hasCreateAll = useAppSelector(selectHasPermission('marketing.create_all_events_budget'));
  const canDownload = !allTypes || hasCreateAll;
  const [loaded, setEvents] = useState<ExhibitionEvent[] | null>(null);

  const years = useMemo(() => Array.from(new Set((loaded || []).map((e) => fyOf(e.start_date)))).sort().reverse(), [loaded]);
  const now = new Date();
  const thisYear = fyOf(`${now.getFullYear()}-${now.getMonth() + 1}-1`);
  const year = [params.get('year') || '', thisYear].find((y) => years.includes(y)) ?? years[0] ?? '';
  const events = useMemo(() => (allTypes && loaded ? loaded.filter((e) => fyOf(e.start_date) === year) : loaded), [allTypes, loaded, year]);

  useEffect(() => {
    if (!canView) return;
    const wanted = new Set(ids.split(',').map(Number));
    marketingAPI.getAllEvents(allTypes ? undefined : { type })
      .then((all) => setEvents(allTypes ? all : all.filter((e) => wanted.has(e.id))))
      .catch((error) => {
        showToast(error.message || `Failed to load ${label.toLowerCase()}s`, 'error');
        setEvents([]);
      });
  }, [ids, type, label, allTypes, canView, showToast]);

  useEffect(() => { // the one-type budget is logged by the button on the Events list
    if (allTypes && events?.length) marketingAPI.logEventExport({ report: 'all', format: 'preview', event_ids: events.map((e) => e.id) }).catch(() => {});
  }, [allTypes, events]);

  const crumbs = [{ label: 'Events', href: '/events' }, { label: title }];

  if (!canView || !events || !events.length) {
    return (
      <PageLayout title={title} breadcrumbs={crumbs}>
        <Card>
          <p className="text-center py-12 text-slate-600">
            {!canView ? 'You do not have permission to see event amounts.' : !events ? 'Preparing the budget...' : allTypes ? 'No events yet. Create one on the Events page.' : `No ${label.toLowerCase()}s selected. Tick them on the Events page.`}
          </p>
        </Card>
      </PageLayout>
    );
  }

  const doc = allTypes ? allEventsBudgetDoc(events, year) : yearlyBudgetDoc(events, type);
  const missing = events.filter((e) => !eventBudget(e));

  return (
    <PageLayout
      title={title}
      description={allTypes ? 'Exhibitions, roadshows and seminars of one financial year. Planned budgets only. The Excel has a summary tab and a tab for each type.' : 'Preview of the file you will share. Planned budgets only.'}
      breadcrumbs={crumbs}
      actions={
        <div className="flex items-center gap-2">
          {allTypes && (
            <Select aria-label="Financial year" containerClassName="w-40" searchable={false} clearable={false} value={year}
              options={years.map((y) => ({ value: y, label: `FY ${y}` }))} onChange={(v) => setParams({ year: String(v ?? '') }, { replace: true })} />
          )}
          {canDownload && <><Button variant="outline" size="sm" leftIcon={<FileDown size={14} />}
            onClick={() => downloadExcel(doc).catch(() => showToast('Could not create the Excel file', 'error'))}>
            Download Excel
          </Button>
          <Button size="sm" leftIcon={<FileText size={14} />}
            onClick={() => { if (!printPdf(doc)) showToast('Allow pop-ups to create the PDF', 'error'); }}>
            Download PDF
          </Button></>}
        </div>
      }
    >
      <div className="space-y-4">
        {missing.length > 0 && (
          <Alert variant="warning" title={`${missing.length} without a budget, listed as “Budget pending”`}>
            <ul className="mt-1 space-y-0.5">
              {missing.map((e) => (
                <li key={e.id}>
                  {e.name}{allTypes && ` (${EVENT_TYPE_LABEL[e.type]})`}
                  {canEdit && e.status !== 'ended' && (
                    <> — <Link to={`/events/${e.id}/budget`} className="text-blue-700 underline">Add budget</Link></>
                  )}
                </li>
              ))}
            </ul>
          </Alert>
        )}
        <iframe title="Budget preview" srcDoc={reportHtml(doc)} className="w-full h-[75vh] bg-white border border-slate-200 rounded-xl" />
      </div>
    </PageLayout>
  );
};
