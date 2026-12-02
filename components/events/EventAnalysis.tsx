/**
 * Charts for an event's Analysis tab, built from the befui chart components in components/ui/charts:
 * headline numbers, budget used, where the money went, budget vs spent, space booking payments,
 * travel and hotel spend, and what the exhibition's leads returned. A chart with no data is left out.
 */
import React from 'react';
import type { ExhibitionEvent, EventLeadAttribution, BudgetPlan } from '../../lib/marketing-api';
import { eventCostCategories, planTotal, stayAmount } from '../../lib/event-costs';
import { KpiStrip } from '../ui/charts/KpiStrip';
import { PieChart } from '../ui/charts/PieChart';
import { BudgetBars } from '../ui/charts/BudgetBars';
import { useCanSeeEventAmounts } from '../../hooks/useCanSeeEventAmounts';
import { BarList } from '../ui/charts/BarList';
import { FunnelChart } from '../ui/charts/FunnelChart';
import { ProgressRing } from '../ui/charts/ProgressRing';

const SLICES = ['text-blue-600', 'text-emerald-500', 'text-amber-500', 'text-violet-500', 'text-cyan-500', 'text-pink-500', 'text-slate-500'];
const rupees = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

const Panel: React.FC<{ title: string; note?: string; children: React.ReactNode }> = ({ title, note, children }) => (
  <section className="rounded-xl border border-slate-200 bg-white p-4">
    <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
    {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
    <div className="mt-4">{children}</div>
  </section>
);

export const EventAnalysis: React.FC<{ event: ExhibitionEvent; attribution: EventLeadAttribution | null; isEnded: boolean }> = ({ event, attribution, isEnded }) => {
  const showMoney = useCanSeeEventAmounts();
  const cats = eventCostCategories(event);
  const spent = cats.reduce((s, c) => s + c.amount, 0);
  const budget = Number(event.budget) || 0;
  const hasPlan = planTotal(event.type, event.budget_plan || ({} as BudgetPlan)) > 0;
  const people = (event.selected_employee_ids || []).length;
  const used = budget > 0 ? (spent / budget) * 100 : 0;
  const ringTone = used > 100 ? 'text-rose-500' : used > 85 ? 'text-amber-500' : 'text-emerald-500';

  const installments = event.space_booking_installments || [];
  const paid = installments.filter((p) => p.paid).reduce((s, p) => s + Number(p.amount || 0), 0);
  const pending = installments.filter((p) => !p.paid).reduce((s, p) => s + Number(p.amount || 0), 0);
  const finalised = Number(event.space_booking_amount) || 0;
  const unscheduled = Math.max(0, finalised - paid - pending);
  const payTotal = Math.max(finalised, paid + pending);

  const byMode = (['flight', 'train', 'bus'] as const)
    .map((m) => ({ label: m[0].toUpperCase() + m.slice(1), value: (event.travel_trips || []).filter((t) => t.mode === m).reduce((s, t) => s + Number(t.amount || 0), 0), bar: 'bg-violet-500/20' }))
    .filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const hotels = (event.hotel_stays || []).map((h) => ({ label: h.name || 'Hotel', value: stayAmount(h), bar: 'bg-cyan-500/20' })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value);

  const roi = attribution && attribution.leads_count > 0 ? attribution : null;
  const planned = cats.filter((c) => c.planned > 0).map((c) => ({ label: c.label, spent: c.amount, budget: c.planned }));

  const kpis = !showMoney ? (budget > 0 ? [
    { label: 'Budget used', value: `${Math.round(used)}%`, hint: used > 100 ? `${Math.round(used - 100)}% over budget` : `${Math.round(100 - used)}% left`, tone: used > 100 ? 'text-rose-600' : 'text-emerald-600' },
  ] : []) : [
    budget > 0 ? { label: 'Budget', value: rupees(budget) } : { label: isEnded ? 'Final cost' : 'Cost so far', value: rupees(spent) },
    ...(budget > 0 ? [
      { label: 'Spent', value: rupees(spent), hint: `${Math.round(used)}% of budget` },
      { label: spent > budget ? 'Over budget by' : 'Remaining', value: rupees(Math.abs(budget - spent)), tone: spent > budget ? 'text-rose-600' : 'text-emerald-600' },
    ] : []),
    { label: 'Cost per person', value: people ? rupees(spent / people) : '—', hint: people ? `${people} ${people === 1 ? 'person' : 'people'} on this event` : 'Add employees to see this' },
  ];

  return (
    <div className="mb-6 space-y-4">
      {kpis.length > 0 && <KpiStrip items={kpis} />}

      {spent === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">Charts appear once amounts are entered.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {budget > 0 && (
            <Panel title="Budget used" note={used > 100 ? 'Over budget' : 'Of the total budget'}>
              <div className="flex items-center gap-5">
                <ProgressRing value={used} size={112} stroke={11} className={ringTone} aria-label="Budget used" />
                <p className="text-sm text-slate-600">
                  {showMoney
                    ? <><strong className="text-slate-900">{rupees(spent)}</strong> spent of <strong className="text-slate-900">{rupees(budget)}</strong></>
                    : <><strong className="text-slate-900">{Math.round(used)}%</strong> of the budget is used</>}
                </p>
              </div>
            </Panel>
          )}

          <Panel title="Where the money went" note="Spent, by cost item">
            <PieChart size={180} format={showMoney ? rupees : (n) => `${Math.round((n / (spent || 1)) * 100)}%`} data={cats.map((c, i) => ({ label: c.label, value: c.amount, color: SLICES[i % SLICES.length] })).filter((d) => d.value > 0)} />
          </Panel>

          {hasPlan && planned.length > 0 && (
            <Panel title="Budget vs spent" note="Blue is fine, amber is close, red went over">
              <BudgetBars items={planned} showMoney={showMoney} format={rupees} />
            </Panel>
          )}

          {showMoney && payTotal > 0 && (
            <Panel title="Space booking payments" note={`Finalised ${rupees(finalised)}`}>
              <div className="flex h-4 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`Paid ${rupees(paid)}, pending ${rupees(pending)}, not scheduled ${rupees(unscheduled)}`}>
                <div className="bg-emerald-500" style={{ width: `${(paid / payTotal) * 100}%` }} />
                <div className="bg-amber-500" style={{ width: `${(pending / payTotal) * 100}%` }} />
              </div>
              <ul className="mt-3 grid grid-cols-3 gap-2 text-xs">
                {([['Paid', paid, 'bg-emerald-500'], ['Pending', pending, 'bg-amber-500'], ['Not scheduled', unscheduled, 'bg-slate-300']] as const).map(([l, v, c]) => (
                  <li key={l}>
                    <span className="flex items-center gap-1.5 text-slate-500"><span className={`h-2.5 w-2.5 rounded-sm ${c}`} aria-hidden="true" />{l}</span>
                    <span className="font-semibold tabular-nums text-slate-900">{rupees(v)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          {showMoney && byMode.length > 0 && <Panel title="Travel by type" note="Flight, train and bus spend"><BarList items={byMode} format={rupees} /></Panel>}
          {showMoney && hotels.length > 0 && <Panel title="Hotels" note="Counted spend per hotel"><BarList items={hotels} format={rupees} /></Panel>}
        </div>
      )}

      {roi && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Panel title="Leads from this exhibition" note="How many are still alive, and how many were won">
            <FunnelChart stages={[
              { label: 'All leads', value: roi.leads_count },
              { label: 'Not lost', value: roi.leads_count - roi.lost_count },
              { label: 'Won', value: roi.won_count },
            ]} />
          </Panel>
          {showMoney && <Panel title="Return on spend" note={spent > 0 ? `Won value is ${(roi.won_value / spent).toFixed(1)}x what was spent` : 'Enter costs to see the return'}>
            <BarList format={rupees} items={[
              { label: 'Spent', value: spent, bar: 'bg-slate-400/25' },
              { label: 'Open pipeline', value: roi.pipeline_value, bar: 'bg-blue-600/15' },
              { label: 'Won', value: roi.won_value, bar: 'bg-emerald-500/20' },
            ]} />
          </Panel>}
        </div>
      )}
    </div>
  );
};
