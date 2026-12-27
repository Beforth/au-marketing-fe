import React from 'react';
import { Link } from 'react-router-dom';
import { Layers } from 'lucide-react';
import type { DashboardStatusCount, DashboardLeadSource } from '../../lib/marketing-api';
import { CardShell, EmptyState } from './ListCard';
import { CATEGORICAL } from './chartTokens';

/** One ranked line: a tinted bar as long as the value, the name over it, count and share at the end. */
const Row: React.FC<{ label: string; count: number; total: number; max: number; color: string; delay: number }> = ({ label, count, total, max, color, delay }) => (
  <Link to="/leads" title={`${label}: ${count} lead${count === 1 ? '' : 's'}`} className="group relative flex items-center gap-3 overflow-hidden rounded-lg px-3 py-1.5 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
    <span aria-hidden className="absolute inset-y-0 left-0 origin-left rounded-lg motion-safe:animate-grow-x" style={{ width: `${(count / max) * 100}%`, background: `color-mix(in srgb, ${color} 14%, transparent)`, animationDelay: `${delay}ms` }} />
    <span aria-hidden className="relative h-2 w-2 shrink-0 rounded-full transition-transform group-hover:scale-150" style={{ background: color }} />
    <span className="relative min-w-0 flex-1 truncate text-[13px] font-medium text-foreground">{label}</span>
    <span className="relative text-[13px] font-bold tabular-nums text-foreground">{count}</span>
    <span className="relative w-9 text-right text-[11px] tabular-nums text-muted-foreground">{total > 0 ? Math.round((count / total) * 100) : 0}%</span>
  </Link>
);

const Heading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{children}</p>
);

/** Leads by stage (left) and lead sources (right) in one full-width card; stacks on small screens. */
export const LeadBreakdownCard: React.FC<{
  stages: DashboardStatusCount[] | null | undefined;
  sources: DashboardLeadSource[] | null | undefined;
  title?: string;
}> = ({ stages, sources, title = 'Lead Breakdown' }) => {
  const rows = (stages || []).filter((d) => d.count > 0).sort((a, b) => Number(a.is_final || a.is_lost) - Number(b.is_final || b.is_lost) || b.count - a.count);
  const total = rows.reduce((n, d) => n + d.count, 0);
  const sum = (f: (d: DashboardStatusCount) => boolean) => rows.filter(f).reduce((n, d) => n + d.count, 0);
  const split = [
    { label: 'Open', n: sum((d) => !d.is_final && !d.is_lost), color: '#2563eb' },
    { label: 'Won', n: sum((d) => d.is_final && !d.is_lost), color: '#047857' },
    { label: 'Lost', n: sum((d) => d.is_lost), color: '#e11d48' },
  ];
  const sourceRows = (sources || []).filter((d) => d.count > 0).sort((a, b) => b.count - a.count).slice(0, 8);
  const sourceTotal = sourceRows.reduce((n, d) => n + d.count, 0);

  return (
    <CardShell title={title} subtitle={`${total} lead${total === 1 ? '' : 's'} in your scope · by stage and by source`} bodyClassName="flex flex-col overflow-hidden">
      {total > 0 && (
        <div className="shrink-0 border-b border-border px-4 py-3">
          <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-secondary">
            {split.filter((x) => x.n > 0).map((x) => (
              <span key={x.label} title={`${x.label}: ${x.n}`} className="origin-left motion-safe:animate-grow-x" style={{ flexGrow: x.n, background: x.color }} />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            {split.map((x) => (
              <p key={x.label} className="flex items-baseline gap-1.5 text-xs text-muted-foreground">
                <span className="h-2 w-2 self-center rounded-full" style={{ background: x.color }} />
                {x.label}
                <b className="text-base tabular-nums text-foreground">{x.n}</b>
                <span className="text-[11px] tabular-nums">{Math.round((x.n / total) * 100)}%</span>
              </p>
            ))}
          </div>
        </div>
      )}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto divide-border lg:grid-cols-2 lg:divide-x lg:overflow-hidden">
        <section className="min-h-0 space-y-0.5 p-2 pt-3 lg:overflow-y-auto" aria-label="Leads by stage">
          <Heading>By stage</Heading>
          {rows.length === 0 ? (
            <EmptyState icon={<Layers size={20} />} message="No leads yet" link={{ label: '+ Add a lead', to: '/leads/new' }} />
          ) : rows.map((d, i) => (
            <Row key={d.status_id ?? d.status} label={d.status} count={d.count} total={total} max={Math.max(...rows.map((r) => r.count))}
              color={d.color || (d.is_lost ? '#e11d48' : d.is_final ? '#047857' : '#2563eb')} delay={i * 50} />
          ))}
        </section>
        <section className="min-h-0 space-y-0.5 p-2 pt-3 lg:overflow-y-auto" aria-label="Lead sources">
          <Heading>By source</Heading>
          {sourceRows.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No source data yet</p>
          ) : sourceRows.map((d, i) => (
            <Row key={d.source} label={d.source} count={d.count} total={sourceTotal} max={sourceRows[0].count} color={CATEGORICAL[i % CATEGORICAL.length]} delay={i * 50} />
          ))}
        </section>
      </div>
    </CardShell>
  );
};
