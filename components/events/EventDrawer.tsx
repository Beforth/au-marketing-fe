import React, { useEffect, useState } from 'react';
import { ExternalLink, Edit } from 'lucide-react';
import { DetailDrawer, DrawerField } from '../ui/DetailDrawer';
import { marketingAPI, ExhibitionEvent } from '../../lib/marketing-api';
import { useCanSeeEventAmounts } from '../../hooks/useCanSeeEventAmounts';
import { EVENT_TYPE_LABEL, eventBudget, eventCostCategories, differenceText, differencePercent } from '../../lib/event-costs';

const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const day = (d?: string | null) => (d ? new Date(d).toLocaleDateString('en-IN') : '');
const btn = 'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors';

/** Quick look at an event from the Events list. The full page stays one click away. */
export const EventDrawer: React.FC<{ event: ExhibitionEvent | null; onClose: () => void; onOpen: (id: number) => void; onEdit?: (id: number) => void }> = ({ event, onClose, onOpen, onEdit }) => {
  const [names, setNames] = useState<Record<string, string>>({});
  const ids = event?.selected_employee_ids || [];
  useEffect(() => {
    if (!ids.length) return setNames({});
    let live = true;
    marketingAPI.getEmployeeNames(ids).then((n) => live && setNames(n)).catch(() => live && setNames({}));
    return () => { live = false; };
  }, [event?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const showMoney = useCanSeeEventAmounts();
  const cats = event ? eventCostCategories(event) : [];
  const spent = cats.reduce((s, c) => s + c.amount, 0);
  const budget = event ? eventBudget(event) : 0;
  const fields: DrawerField[] = event ? [
    { label: 'Type', section: 'Overview', value: EVENT_TYPE_LABEL[event.type] },
    { label: 'Location', section: 'Overview', value: event.location },
    { label: 'Dates', section: 'Overview', value: [day(event.start_date), day(event.end_date)].filter(Boolean).join(' – ') },
    { label: 'Budget', section: 'Money', value: showMoney && budget ? rupees(budget) : '' },
    { label: 'Spent', section: 'Money', value: showMoney && spent ? rupees(spent) : '' },
    { label: 'Against budget', section: 'Money', value: budget && spent ? (showMoney ? differenceText : differencePercent)(budget, spent) : '' },
    { label: 'People', section: 'Team', value: ids.map((id) => names[String(id)] || `Employee #${id}`).join(', ') },
  ] : [];

  return (
    <DetailDrawer
      open={!!event}
      onClose={onClose}
      title={event?.name || ''}
      subtitle={event ? EVENT_TYPE_LABEL[event.type] : ''}
      status={event ? { label: event.status === 'ended' ? 'Ended' : 'Active', tone: event.status === 'ended' ? 'slate' : 'green' } : undefined}
      fields={fields}
      footer={event && (
        <>
          {onEdit && event.status !== 'ended' && <button onClick={() => onEdit(event.id)} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50`}><Edit size={15} /> Edit</button>}
          <button onClick={() => onOpen(event.id)} className={`${btn} bg-blue-600 hover:bg-blue-700 text-white`}><ExternalLink size={15} /> Open full page</button>
        </>
      )}
    >
      {showMoney && cats.some((c) => c.amount > 0) && (
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Cost by item</h3>
          <dl className="rounded-xl border border-slate-200 divide-y divide-slate-100">
            {cats.filter((c) => c.amount > 0).map((c) => (
              <div key={c.label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                <dt className="text-slate-500">{c.label}</dt>
                <dd className="font-medium tabular-nums text-slate-900">{rupees(c.amount)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </DetailDrawer>
  );
};
