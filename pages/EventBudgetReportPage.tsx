import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileDown, FileText } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { marketingAPI, ExhibitionEvent, EventType } from '../lib/marketing-api';
import { yearlyBudgetDoc, eventBudget, EVENT_TYPE_LABEL, reportHtml, downloadExcel, printPdf } from '../lib/event-costs';

/** Preview of one combined budget for the exhibitions, roadshows or seminars ticked on the Events list (one type at a time). Nothing is stored. */
export const EventBudgetReportPage: React.FC = () => {
  const [params] = useSearchParams();
  const ids = params.get('ids') || '';
  const type: EventType = (['roadshow', 'seminar'] as const).find((t) => t === params.get('type')) ?? 'exhibition';
  const label = EVENT_TYPE_LABEL[type];
  const { showToast } = useApp();
  const canView = useAppSelector(selectHasPermission('marketing.view_events'));
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_events'));
  const [events, setEvents] = useState<ExhibitionEvent[] | null>(null);

  useEffect(() => {
    if (!canView) return;
    const wanted = new Set(ids.split(',').map(Number));
    marketingAPI.getAllEvents({ type })
      .then((all) => setEvents(all.filter((e) => wanted.has(e.id))))
      .catch((error) => {
        showToast(error.message || `Failed to load ${label.toLowerCase()}s`, 'error');
        setEvents([]);
      });
  }, [ids, type, label, canView, showToast]);

  const crumbs = [{ label: 'Events', href: '/events' }, { label: `${label} Budget` }];

  if (!canView || !events || !events.length) {
    return (
      <PageLayout title={`${label} Budget`} breadcrumbs={crumbs}>
        <Card>
          <p className="text-center py-12 text-slate-600">
            {!canView ? 'You do not have permission to view events.' : !events ? 'Preparing the budget...' : `No ${label.toLowerCase()}s selected. Tick them on the Events page.`}
          </p>
        </Card>
      </PageLayout>
    );
  }

  const doc = yearlyBudgetDoc(events, type);
  const missing = events.filter((e) => !eventBudget(e));

  return (
    <PageLayout
      title={`${label} Budget`}
      description="Preview of the file you will share. Planned budgets only."
      breadcrumbs={crumbs}
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" leftIcon={<FileDown size={14} />}
            onClick={() => downloadExcel(doc).catch(() => showToast('Could not create the Excel file', 'error'))}>
            Download Excel
          </Button>
          <Button size="sm" leftIcon={<FileText size={14} />}
            onClick={() => { if (!printPdf(doc)) showToast('Allow pop-ups to create the PDF', 'error'); }}>
            Download PDF
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {missing.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">{missing.length} without a budget (shown as “No budget yet”)</p>
            <ul className="mt-1 space-y-0.5">
              {missing.map((e) => (
                <li key={e.id}>
                  {e.name}
                  {canEdit && e.status !== 'ended' && (
                    <> — <Link to={`/events/${e.id}/budget`} className="text-blue-700 underline">Add budget</Link></>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
        <iframe title="Budget preview" srcDoc={reportHtml(doc)} className="w-full h-[75vh] bg-white border border-slate-200 rounded-2xl" />
      </div>
    </PageLayout>
  );
};
