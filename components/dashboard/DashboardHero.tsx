import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { selectEmployee, selectUser } from '../../store/slices/authSlice';
import { cn } from '../../lib/utils';
import { RefreshCw, Eye, Trophy } from 'lucide-react';
import { useDashboardChrome, formatLastUpdated } from './DashboardChrome';
import { marketingAPI, DashboardStatusCount, RoleDashboardSummary } from '../../lib/marketing-api';

export interface HeroAction {
  label: string;
  href: string;
  icon?: React.ReactNode;
  primary?: boolean;
}

interface DashboardHeroProps {
  /** e.g. "My Dashboard", "Region Dashboard". Shown in the eyebrow line with today's date. */
  dashboardName: string;
  /** One line under the greeting. */
  subtitle: string;
  actions: HeroAction[];
  /** The dashboard numbers, for the live pipeline. */
  data?: RoleDashboardSummary;
}

const timeOfDay = (h: number) => (h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening');

// One stage of the live pipeline: as wide as the leads sitting in it, in the stage's own colour.
const Stage: React.FC<{ stage: DashboardStatusCount; color: string; first: boolean; last: boolean }> = ({ stage, color, first, last }) => {
  const won = stage.is_final && !stage.is_lost;
  const tip = 14; // arrow depth, px
  return (
    <li className="min-w-0 basis-16 @max-2xl:basis-[30%]" style={{ flexGrow: Math.max(stage.count, 1) }}>
      <Link
        to="/leads"
        title={`${stage.status}: ${stage.count} lead${stage.count === 1 ? '' : 's'}`}
        className="group block h-full py-2.5 transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-ring"
        style={{
          background: `color-mix(in srgb, ${color} 16%, white)`,
          paddingLeft: first ? 14 : tip + 8,
          paddingRight: tip + 4,
          clipPath: `polygon(0 0, ${last ? '100% 0, 100% 100%' : `calc(100% - ${tip}px) 0, 100% 50%, calc(100% - ${tip}px) 100%`}, 0 100%${first ? '' : `, ${tip}px 50%`})`,
        }}
      >
        <span className="flex items-center gap-1 text-2xl font-extrabold leading-none tabular-nums text-foreground">
          {won && <Trophy size={16} style={{ color }} />}
          {stage.count}
        </span>
        <span className="mt-1 block truncate text-[11px] font-semibold text-muted-foreground">{stage.status}</span>
        <span aria-hidden className="mt-1.5 block h-1 w-8 rounded-full transition-[width] group-hover:w-full" style={{ background: color }} />
      </Link>
    </li>
  );
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Gradient banner at the top of every role dashboard: eyebrow (dashboard · date), typed-out
 * "Good Morning/Afternoon/Evening, {first name}!", one-line subtitle, and the real quick actions.
 */
export const DashboardHero: React.FC<DashboardHeroProps> = ({ dashboardName, subtitle, actions, data }) => {
  const chrome = useDashboardChrome();
  const user = useAppSelector(selectUser);
  const employee = useAppSelector(selectEmployee);
  const firstName = (employee?.first_name || user?.first_name || user?.username || '').trim().split(/\s+/)[0];
  const greeting = useMemo(
    () => `Good ${timeOfDay(new Date().getHours())}${firstName ? `, ${firstName}` : ''}!`,
    [firstName]
  );
  const [typed, setTyped] = useState(() => (prefersReducedMotion() ? greeting : ''));

  useEffect(() => {
    if (prefersReducedMotion()) { setTyped(greeting); return; }
    setTyped('');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(greeting.slice(0, i));
      if (i >= greeting.length) clearInterval(id);
    }, 80);
    return () => clearInterval(id);
  }, [greeting]);

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  // Stage order as on the Leads kanban (group order, then status order). The dashboard numbers arrive unordered.
  const [order, setOrder] = useState<Record<number, number>>({});
  useEffect(() => {
    let cancelled = false;
    Promise.resolve()
      .then(() => Promise.all([marketingAPI.getLeadStatuses({ is_active: true }), marketingAPI.getLeadStatusGroups({ is_active: true })]))
      .then(([statuses, groups]) => {
        const g = new Map(groups.map((x) => [x.id, x.display_order]));
        if (!cancelled) setOrder(Object.fromEntries(statuses.map((x) => [x.id, (g.get(x.group_id ?? -1) ?? 999) * 1000 + x.display_order])));
      })
      .catch(() => {}); // without it the stages still show, just not sorted
    return () => { cancelled = true; };
  }, []);
  // Open stages in order, then won. Lost leads are not in the pipeline.
  const rank = (x: DashboardStatusCount) => (x.is_final ? 1e9 : 0) + (order[x.status_id ?? -1] ?? 1e8);
  const stages = (data?.by_status ?? []).filter((x) => !x.is_lost && x.count > 0).sort((a, b) => rank(a) - rank(b));
  const chip = 'inline-flex items-center gap-1.5 rounded-full border border-border bg-card text-[11px] font-semibold text-muted-foreground';

  return (
    <div className="@container relative h-full min-h-64 flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-border bg-card px-5 py-4 text-foreground shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {dashboardName} · {today}
        </p>
        {chrome && (
          <div className="flex items-center gap-2">
            {chrome.preview && (
              <label className={cn(chip, 'pl-2.5 pr-1 py-0.5')}>
                <Eye size={12} /> Preview
                <select
                  value={chrome.preview.value}
                  onChange={(e) => chrome.preview!.onChange(e.target.value)}
                  className="bg-transparent text-[11px] font-semibold focus:outline-hidden cursor-pointer"
                  aria-label="Preview dashboard as"
                >
                  {chrome.preview.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </label>
            )}
            <button type="button" onClick={chrome.onRefresh} disabled={chrome.refreshing} title="Refresh" className={cn(chip, 'px-2.5 py-1 hover:bg-secondary disabled:opacity-60')}>
              <RefreshCw size={12} className={chrome.refreshing ? 'animate-spin' : ''} />
              {chrome.refreshing ? 'Refreshing…' : chrome.lastUpdated ? `Updated ${formatLastUpdated(chrome.lastUpdated)}` : 'Refresh'}
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight min-h-[2.25rem]" aria-label={greeting}>
            <span aria-hidden>{typed}</span>
            <span aria-hidden className="dash-caret ml-0.5 inline-block w-[2px] h-[0.85em] translate-y-[0.1em] bg-primary" />
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          {chrome?.preview?.notice && (
            <p className="mt-2 inline-block rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-[11px] text-warning">
              {chrome.preview.notice}
            </p>
          )}
        </div>
        {actions.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {actions.map((a, i) => (
              <Link
                key={a.href + a.label}
                to={a.href}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md px-3 h-8 text-xs font-semibold transition-colors',
                  (a.primary ?? i === 0) ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'border border-input bg-card hover:bg-secondary'
                )}
              >
                {a.icon}
                {a.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {stages.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Live pipeline</p>
          <ul className="flex flex-wrap @2xl:flex-nowrap gap-1 overflow-hidden rounded-xl">
            {stages.map((x, i) => (
              // no colour set on the status: shade from blue (start) to green (won)
              <Stage key={x.status_id ?? x.status} stage={x} color={x.color || `hsl(${220 - (i / Math.max(stages.length - 1, 1)) * 70} 75% 48%)`} first={i === 0} last={i === stages.length - 1} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
