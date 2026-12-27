import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { selectEmployee, selectUser } from '../../store/slices/authSlice';
import { cn } from '../../lib/utils';
import { Trophy } from 'lucide-react';
import { formatINRShort } from '../../lib/region-report';
import { marketingAPI, DashboardStatusCount, RoleDashboardSummary } from '../../lib/marketing-api';

export interface HeroAction {
  label: string;
  href: string;
  icon?: React.ReactNode;
  primary?: boolean;
}

interface DashboardHeroProps {
  actions: HeroAction[];
  /** The dashboard numbers, for the live pipeline. */
  data?: RoleDashboardSummary;
}

const timeOfDay = (h: number) => (h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening');

// One stage of the live pipeline: as wide as the leads sitting in it, in the stage's own colour.
const Stage: React.FC<{ stage: DashboardStatusCount; color: string; first: boolean; last: boolean; boost: number }> = ({ stage, color, first, last, boost }) => {
  const won = stage.is_final && !stage.is_lost;
  const tip = 14; // arrow depth, px
  // The pointed-at stage takes more of the row, so the others shrink to make room.
  return (
    <li
      className="min-w-0 basis-16 @max-2xl:basis-[30%] [flex-grow:var(--grow)] hover:[flex-grow:var(--grown)] focus-within:[flex-grow:var(--grown)] hover:-my-1.5 focus-within:-my-1.5 transition-[flex-grow,margin] duration-300 ease-out motion-reduce:transition-none"
      style={{ '--grow': Math.max(stage.count, 1), '--grown': Math.max(stage.count, 1) + boost } as React.CSSProperties}
    >
      <Link
        to="/leads"
        title={`${stage.status}: ${stage.count} lead${stage.count === 1 ? '' : 's'}`}
        className={cn('group flex h-full flex-col justify-center py-3.5 transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-ring', first && 'rounded-l-xl', last && 'rounded-r-xl')}
        style={{
          background: `color-mix(in srgb, ${color} 16%, white)`,
          paddingLeft: first ? 14 : tip + 8,
          paddingRight: tip + 4,
          clipPath: `polygon(0 0, ${last ? '100% 0, 100% 100%' : `calc(100% - ${tip}px) 0, 100% 50%, calc(100% - ${tip}px) 100%`}, 0 100%${first ? '' : `, ${tip}px 50%`})`,
        }}
      >
        <span className="flex items-center gap-1 text-3xl font-extrabold leading-none tabular-nums text-foreground origin-left transition-transform duration-300 group-hover:scale-115 motion-reduce:transition-none">
          {won && <Trophy size={16} style={{ color }} />}
          {stage.count}
        </span>
        <span className="mt-1 block truncate text-[11px] font-semibold text-muted-foreground">{stage.status}</span>
        <span aria-hidden className="mt-1.5 block h-1 w-8 rounded-full transition-[width] group-hover:w-full" style={{ background: color }} />
      </Link>
    </li>
  );
};

// Our own lines (no borrowed quotes); they take turns under the greeting.
const QUOTES = [
  'Every quote you follow up is an order you did not leave behind.',
  'Call the one you keep putting off. That is often the one.',
  'Small follow-ups, big order book.',
  'A clear next date turns a maybe into a plan.',
  'Listen for the problem first. The product sells itself after that.',
  'Today’s visit is next month’s purchase order.',
  'The pipeline you fill now is the month you enjoy later.',
];
const Quote: React.FC = () => {
  const [i, setI] = useState(() => new Date().getDate() % QUOTES.length);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const id = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 8000);
    return () => clearInterval(id);
  }, [paused]);
  return (
    <button
      type="button"
      onClick={() => setI((n) => (n + 1) % QUOTES.length)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      title="Next line"
      className="mt-1 block text-left"
    >
      <span key={i} className="block font-hand text-2xl leading-tight text-primary animate-bf-pop">“{QUOTES[i]}”</span>
    </button>
  );
};

/** What the month needs from you, in one sentence, from the dashboard's own numbers. */
function coach(data: RoleDashboardSummary | undefined): string {
  if (!data) return '';
  const now = new Date();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1; // today counts
  const calls = data.follow_ups_total ?? data.follow_ups_due?.length ?? 0;
  const follow = calls > 0 ? ` ${calls} follow-up${calls === 1 ? ' is' : 's are'} waiting.` : '';
  const gap = (data.monthly_target ?? 0) - (data.achieved_this_month ?? 0);
  if (!data.monthly_target) return `No target set for this month yet.${follow}`;
  if (gap <= 0) return `Target crossed. Everything from here is extra.${follow}`;
  return `${formatINRShort(gap)} to go, ${days} day${days === 1 ? '' : 's'} left: about ${formatINRShort(gap / days)} a day.${follow}`;
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Gradient banner at the top of every role dashboard: eyebrow (dashboard · date), typed-out
 * "Good Morning/Afternoon/Evening, {first name}!", one-line subtitle, and the real quick actions.
 */
export const DashboardHero: React.FC<DashboardHeroProps> = ({ actions, data }) => {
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
  return (
    <div className="@container relative h-full min-h-80 flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-border bg-card px-6 py-6 sm:px-8 sm:py-8 text-foreground shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight min-h-[3rem]" aria-label={greeting}>
            <span aria-hidden>{typed}</span>
            <span aria-hidden className="dash-caret ml-0.5 inline-block w-[2px] h-[0.85em] translate-y-[0.1em] bg-primary" />
          </h1>
          <p className="mt-2 text-base font-medium text-foreground/80">{coach(data)}</p>
          <Quote />
        </div>
        {actions.length > 0 && (
          // One action bar: the main action filled, the rest quiet beside it.
          <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-background p-1.5">
            {actions.map((a, i) => (
              <Link
                key={a.href + a.label}
                to={a.href}
                className={cn(
                  'group inline-flex h-11 items-center gap-2.5 rounded-xl pl-2 pr-4 text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-ring',
                  (a.primary ?? i === 0) ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 hover:bg-primary/90' : 'hover:bg-card hover:shadow-sm'
                )}
              >
                <span className={cn('grid h-7 w-7 place-items-center rounded-lg transition-transform group-hover:scale-110', (a.primary ?? i === 0) ? 'bg-white/20' : 'bg-primary/10 text-primary')}>
                  {a.icon}
                </span>
                {a.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {stages.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Live pipeline</p>
          <ul className="flex flex-wrap @2xl:flex-nowrap gap-1 py-1.5">
            {stages.map((x, i) => (
              // no colour set on the status: shade from blue (start) to green (won)
              <Stage key={x.status_id ?? x.status} stage={x} color={x.color || `hsl(${220 - (i / Math.max(stages.length - 1, 1)) * 70} 75% 48%)`} first={i === 0} last={i === stages.length - 1} boost={stages.reduce((sum, y) => sum + y.count, 0) * 0.4} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
