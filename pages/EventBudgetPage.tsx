import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FileDown, FileText } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CurrencyInput } from '../components/ui/CurrencyInput';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { marketingAPI, ExhibitionEvent, BudgetPlan } from '../lib/marketing-api';
import { useCanSeeEventAmounts } from '../hooks/useCanSeeEventAmounts';
import { bookingLabel, suppliesLabel, LECTURER_LABEL, plannedCategories, planTotal, budgetPlanDoc, downloadExcel, printPdf } from '../lib/event-costs';

type Field = keyof BudgetPlan;

/** Step 2 after creating an event: planned budget per category. Actual costs go in the event tabs. */
export const EventBudgetPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showToast } = useApp();
  const canEdit = useAppSelector(selectHasPermission('marketing.edit_events'));
  const [event, setEvent] = useState<ExhibitionEvent | null>(null);
  const [values, setValues] = useState<Partial<Record<Field, string>>>({});
  const [saving, setSaving] = useState(false);
  const showMoney = useCanSeeEventAmounts();
  const isAdmin = useAppSelector(selectHasPermission('marketing.admin')); // true for super users too

  useEffect(() => {
    if (!canEdit) {
      navigate(`/events/${id}`, { replace: true });
      return;
    }
    marketingAPI.getEvent(Number(id))
      .then((ev) => {
        if (ev.status === 'ended') {
          navigate(`/events/${id}`, { replace: true });
          return;
        }
        setEvent(ev);
        setValues(Object.fromEntries(Object.entries(ev.budget_plan || {}).map(([k, v]) => [k, v ? String(v) : ''])));
      })
      .catch((error) => {
        showToast(error.message || 'Failed to load event', 'error');
        navigate('/events');
      });
  }, [id, canEdit, navigate, showToast]);

  if (!event) {
    return (
      <PageLayout title="Budget Plan" breadcrumbs={[{ label: 'Events', href: '/events' }, { label: 'Loading...' }]}>
        <Card><p className="text-center py-12 text-slate-600">Loading event...</p></Card>
      </PageLayout>
    );
  }

  const plan: BudgetPlan = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Number(v || 0)]));
  const categories = plannedCategories(event.type, plan);
  const amounts: Record<string, number> = Object.fromEntries(categories.map((c) => [c.label, c.amount]));
  const money = (v: number) => (showMoney ? `₹${v.toLocaleString('en-IN')}` : '');
  const total = planTotal(event.type, plan);
  // once a budget has been saved only an admin may change it; everyone else just looks
  const locked = !isAdmin && planTotal(event.type, event.budget_plan || {}) > 0;
  const toEvent = () => navigate(`/events/${event.id}`);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // Nothing entered and no earlier plan: don't overwrite an older event's typed budget with 0.
    if (total === 0 && planTotal(event.type, event.budget_plan || {}) === 0) return toEvent();
    setSaving(true);
    try {
      await marketingAPI.updateEvent(event.id, { budget_plan: plan });
      showToast('Budget saved', 'success');
      toEvent();
    } catch (error: any) {
      showToast(error.message || 'Failed to save budget', 'error');
    } finally {
      setSaving(false);
    }
  };

  const input = (key: Field, label: string, unit: string, decimal = false) => (
    <div>
      {/* column headings are hidden on phones, so show the unit there */}
      <span className="sm:hidden block text-[11px] text-slate-500 mb-1">{unit}</span>
      <CurrencyInput aria-label={label} allowDecimal={decimal} disabled={locked} placeholder={unit} className="text-right tabular-nums"
        value={values[key] || ''} onChange={(v) => setValues((prev) => ({ ...prev, [key]: v }))} />
    </div>
  );

  const COLS = 'grid grid-cols-2 sm:grid-cols-[minmax(140px,1.4fr)_1fr_16px_1fr_minmax(110px,0.9fr)] gap-x-4 gap-y-2 items-center px-5';

  const row = (label: string, hint: string, qty: React.ReactNode, rate: React.ReactNode, times = false) => (
    <div className={`${COLS} py-3`}>
      <div className="col-span-2 sm:col-span-1">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <p className="text-xs text-slate-500">{hint}</p>
      </div>
      {qty || <span className="hidden sm:block text-center text-slate-300" aria-hidden="true">—</span>}
      <span className="hidden sm:block text-center text-lg font-semibold text-slate-500" aria-hidden="true">{times ? '×' : ''}</span>
      {rate}
      <p className={`col-span-2 sm:col-span-1 text-right text-sm font-bold tabular-nums ${amounts[label] ? 'text-slate-900' : 'text-slate-300'}`}>
        {money(amounts[label] || 0)}
      </p>
    </div>
  );

  const fixed = (key: Field, label: string, hint: string) =>
    row(label, hint, null, input(key, `${label} budget in rupees`, 'Amount ₹'));

  return (
    <PageLayout
      title="Budget Plan"
      description={event.name}
      breadcrumbs={[{ label: 'Events', href: '/events' }, { label: event.name, href: `/events/${event.id}` }, { label: 'Budget Plan' }]}
      actions={
        <div className="flex items-center gap-2">
          {/* exports what is on screen, saved or not */}
          <Button variant="outline" size="sm" leftIcon={<FileDown size={14} />}
            onClick={() => downloadExcel(budgetPlanDoc(event, plan)).catch(() => showToast('Could not create the Excel file', 'error'))}>
            Download Excel
          </Button>
          <Button variant="outline" size="sm" leftIcon={<FileText size={14} />}
            onClick={() => { if (!printPdf(budgetPlanDoc(event, plan))) showToast('Allow pop-ups to create the PDF', 'error'); }}>
            Download PDF
          </Button>
        </div>
      }
    >
      <form onSubmit={save} className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className={`${COLS} hidden sm:grid py-3 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-600`}>
            <span>Item</span>
            <span className="text-right">Details</span>
            <span />
            <span className="text-right">Rate / Amount (₹)</span>
            <span className="text-right">Budget</span>
          </div>
          <div className="divide-y divide-slate-100">
            {event.type === 'exhibition'
              ? row('Space Booking', 'Area × price per sq m',
                input('space_area', 'Area in square metres', 'Area (sq m)', true),
                input('space_rate', 'Price per square metre in rupees', '₹ per sq m'), true)
              : event.type === 'roadshow'
                ? fixed('table', bookingLabel('roadshow'), 'All tables')
                : fixed('seminar_booking', bookingLabel('seminar'), 'Venue and setup')}
            {fixed('stall', 'Stall Design', 'Design and build')}
            {fixed('banner', 'Banner Design', 'Design and printing')}
            {row('Travel', 'People and total budget',
              input('people', 'Number of people', 'No. of people'),
              input('travel_hotel', 'Travel budget in rupees', 'Amount ₹'))}
            {fixed('local_travel', 'Local Travel', 'Cabs and transport')}
            {event.type !== 'seminar' && fixed('machine_transport', 'Machine Transportation', 'Moving machines to the venue')}
            {event.type === 'seminar' && fixed('speaker', LECTURER_LABEL, 'Fees and honorarium')}
            {fixed('hotel', 'Hotel & Accommodation', 'Rooms and stay')}
            {fixed('gifting', 'Gifting', 'Giveaways and gifts')}
            {fixed('food', 'Food', 'Meals and refreshments')}
            {fixed('supplies', suppliesLabel(event.type), 'Items needed at the event')}
            {fixed('other_expense', 'Other Expense', 'Anything else')}
          </div>
        </div>

        <aside className="bg-white border border-slate-200 rounded-2xl p-5 xl:sticky xl:top-4 space-y-4">
          {showMoney && <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Total budget</p>
            <p className="text-3xl font-bold text-blue-700 tabular-nums mt-1" aria-live="polite">{money(total)}</p>
          </div>}
          {!showMoney ? null : total > 0 ? (
            <ul className="space-y-3 border-t border-slate-100 pt-4">
              {categories.filter((c) => c.amount > 0).map((c) => (
                <li key={c.label}>
                  <div className="flex justify-between gap-3 text-xs">
                    <span className="text-slate-600">{c.label}</span>
                    <span className="font-semibold text-slate-900 tabular-nums">{money(c.amount)}</span>
                  </div>
                  <div className="h-1.5 mt-1 rounded-full bg-slate-100" aria-hidden="true">
                    <div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${(c.amount / total) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 border-t border-slate-100 pt-4">Enter amounts to see the breakdown.</p>
          )}
          <div className="space-y-2 border-t border-slate-100 pt-4">
            {locked ? (
              <>
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">Budget is locked. Ask an admin to change it.</p>
                <Button type="button" variant="outline" onClick={toEvent} className="w-full">Back to event</Button>
              </>
            ) : (
              <>
                <Button type="submit" disabled={saving} className="w-full">{saving ? 'Saving...' : 'Save budget'}</Button>
                <Button type="button" variant="outline" onClick={toEvent} disabled={saving} className="w-full">Skip for now</Button>
              </>
            )}
          </div>
          {!locked && <p className="text-xs text-slate-500">All fields are optional. Add actual costs later in the event tabs.</p>}
        </aside>
      </form>
    </PageLayout>
  );
};
