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
const Stage: React.FC<{ stage: DashboardStatusCount; color: string; first: boolean; last: boolean; total: number; rank: number }> = ({ stage, color, first, last, total, rank }) => {
  const won = stage.is_final && !stage.is_lost;
  const tip = 14; // arrow depth, px
  const boost = total * 0.4;
  const share = Math.round((stage.count / total) * 100);
  // The pointed-at stage takes more of the row, so the others shrink to make room.
  return (
    <li
      className="min-w-0 basis-28 @max-2xl:basis-[30%] [flex-grow:var(--grow)] hover:[flex-grow:var(--grown)] focus-within:[flex-grow:var(--grown)] transition-[flex-grow] duration-300 ease-out motion-reduce:transition-none"
      style={{ '--grow': Math.max(stage.count, 1), '--grown': Math.max(stage.count, 1) + boost } as React.CSSProperties}
    >
      <Link
        to="/leads"
        title={`${stage.status}: ${stage.count} lead${stage.count === 1 ? '' : 's'}`}
        className={cn('group relative flex h-full flex-col justify-center py-3 transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-ring', first && 'rounded-l-xl', last && 'rounded-r-xl')}
        style={{
          background: `color-mix(in srgb, ${color} 16%, white)`,
          paddingLeft: first ? 14 : tip + 8,
          paddingRight: tip + 4,
          clipPath: `polygon(0 0, ${last ? '100% 0, 100% 100%' : `calc(100% - ${tip}px) 0, 100% 50%, calc(100% - ${tip}px) 100%`}, 0 100%${first ? '' : `, ${tip}px 50%`})`,
        }}
      >
        <span className="flex items-center gap-1 text-xl font-extrabold leading-none tabular-nums text-foreground origin-left transition-transform duration-300 group-hover:scale-115 motion-reduce:transition-none">
          {won && <Trophy size={13} style={{ color }} />}
          {stage.count}
        </span>
        <span className="mt-0.5 block truncate text-[10px] font-semibold text-muted-foreground">{stage.status}</span>
        <span aria-hidden className="mt-1 block h-0.5 w-5 rounded-full transition-[width] group-hover:w-12" style={{ background: color }} />
        {/* more about the stage, fading in beside the number (never adds height) */}
        <span
          className="pointer-events-none absolute inset-y-0 flex flex-col justify-center whitespace-nowrap text-right text-[11px] leading-snug text-muted-foreground opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:delay-150 group-focus-visible:opacity-100 motion-reduce:transition-none"
          style={{ right: tip + 8 }}
        >
          <span><b className="text-foreground">{share}%</b> of all leads{won ? ' won' : ''}</span>
          {!won && <span>{rank === 1 ? 'Most crowded open stage' : `No. ${rank} by size`}</span>}
          <span className="font-semibold" style={{ color: `color-mix(in srgb, ${color} 70%, black)` }}>Open Leads →</span>
        </span>
      </Link>
    </li>
  );
};

// Our own lines (no borrowed quotes). Some only show when they fit the moment.
const QUOTES = [
  'Every quote you follow up is an order you did not leave behind.',
  'Call the one you keep putting off. That is often the one.',
  'Small follow-ups, big order book.',
  'A clear next date turns a maybe into a plan.',
  'Listen for the problem first. The product sells itself after that.',
  'Today’s visit is next month’s purchase order.',
  'The pipeline you fill now is the month you enjoy later.',
  'One more call. Then one more.',
  'A quiet lead is not a lost lead. Ring it.',
  'Send the quote today, not “by tomorrow”.',
  'People buy from the one who remembered.',
  'Ask one more question before you offer one more discount.',
  'The best follow-up gives them something new.',
  'Write it down now; your memory is busy selling.',
  'A “no” with a reason is worth ten silent maybes.',
  'Visit the old customer. New orders hide there.',
  'Speed is a feature. Reply first.',
  'Know the next step before you leave the room.',
  'Sell the outcome, then show the chamber.',
  'Trust is built between the orders.',
  'Keep the promise, especially the small one.',
  'A full pipeline makes a calm mind.',
  'Price is a question. Value is your answer.',
  'Clean data today, easy forecast tomorrow.',
  'Meet the person who uses it, not only the one who buys it.',
  'Good notes close deals your future self forgot about.',
  'Start with the hardest call. The rest feel light.',
  'Referrals begin with a delivery done well.',
  'Be the easiest supplier to say yes to.',
  'Hot leads cool down. Go now.',
  'Patience with people, urgency with tasks.',
  'You miss every order you never quoted.',
  'Consistency beats the month-end sprint.',
  'Thank them even when they choose someone else.',
  'One good site visit beats twenty forwarded emails.',
  'Show up. Half of selling is that.',
  'Fix the doubt, and the date follows.',
  'Make today’s list short and finish it.',
  'Every big account started as a small enquiry.',
  'Your next customer is already in the list. Open it.',
];
const MORNING = ['Morning calls find people before their day runs away.', 'Fresh day, fresh pipeline. Pick your first three calls.', 'Plan for ten minutes, sell for the rest.'];
const EVENING = ['Before you log off: give every hot lead a next date.', 'End the day with the DSR; start tomorrow with a clear head.', 'One last follow-up beats one more meeting.'];
const BEHIND = ['A gap is only a list of calls not made yet.', 'Start with the biggest open quote today.', 'Behind is a position, not a result.'];
const CROSSED = ['Target crossed. Now set your own.', 'Great month. Fill the next one while you are winning.', 'You did it. Thank the people who helped.'];
const MONTH_END = ['Last days of the month: ask for the order.', 'Chase the signatures, not just the promises.', 'Close what is ready before you open what is new.'];

/** The lines that fit right now, shuffled, so each visit starts somewhere new. */
function quoteDeck(data?: RoleDashboardSummary): string[] {
  const now = new Date();
  const hour = now.getHours();
  const daysLeft = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate();
  const target = data?.monthly_target ?? 0;
  const moment = [
    ...(hour < 12 ? MORNING : hour >= 17 ? EVENING : []),
    ...(target > 0 ? ((data?.achieved_this_month ?? 0) >= target ? CROSSED : BEHIND) : []),
    ...(daysLeft <= 6 ? MONTH_END : []),
  ];
  const deck = [...QUOTES, ...moment];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  // lead with a line about this moment when there is one
  const first = moment[Math.floor(Math.random() * moment.length)];
  return first ? [first, ...deck.filter((q) => q !== first)] : deck;
}

/** `text`, typed out one letter at a time (all at once when the viewer prefers less motion). */
function useTyped(text: string, ms: number): string {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? text : ''));
  useEffect(() => {
    if (prefersReducedMotion()) { setShown(text); return; }
    setShown('');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, ms);
    return () => clearInterval(id);
  }, [text, ms]);
  return shown;
}

const Quote: React.FC<{ data?: RoleDashboardSummary }> = ({ data }) => {
  const [deck] = useState(() => quoteDeck(data));
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const line = `“${deck[i]}”`;
  const typed = useTyped(line, 35);
  const done = typed === line;
  // move on a few seconds after the line has finished typing
  useEffect(() => {
    if (!done || paused || prefersReducedMotion()) return;
    const id = setTimeout(() => setI((n) => (n + 1) % deck.length), 5000);
    return () => clearTimeout(id);
  }, [done, paused, i, deck.length]);
  return (
    <button
      type="button"
      onClick={() => setI((n) => (n + 1) % deck.length)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      title="Next line"
      className="mt-3 block max-w-xl border-l-4 border-primary/40 pl-4 text-left min-h-16"
    >
      {/* every line sits hidden in the same spot, so the tallest one sets the height and the card never resizes */}
      <span className="grid font-hand text-3xl leading-tight text-primary">
        {deck.map((q) => <span key={q} className="invisible [grid-area:1/1]">{`“${q}”`}</span>)}
        <span aria-hidden className="[grid-area:1/1]">
          {typed}
          {!done && <span className="dash-caret ml-0.5 inline-block h-[0.8em] w-[2px] translate-y-[0.1em] bg-primary" />}
        </span>
      </span>
    </button>
  );
};

/** The month in numbers: what is left, how long, and what each day must bring. */
const MonthGoal: React.FC<{ data?: RoleDashboardSummary }> = ({ data }) => {
  if (!data) return null;
  const now = new Date();
  const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate() - now.getDate() + 1; // today counts
  const calls = data.follow_ups_total ?? data.follow_ups_due?.length ?? 0;
  const gap = (data.monthly_target ?? 0) - (data.achieved_this_month ?? 0);
  const stats = [
    { label: 'To go', value: formatINRShort(gap), tone: 'text-warning' },
    { label: days === 1 ? 'Day left' : 'Days left', value: String(days), tone: 'text-foreground' },
    { label: 'Per day', value: formatINRShort(gap / days), tone: 'text-primary' },
  ];
  return (
    <div className="flex flex-col items-start gap-1 @5xl:items-end">
      {!data.monthly_target ? (
        <p className="text-sm font-medium text-muted-foreground">No target set for this month yet.</p>
      ) : gap <= 0 ? (
        <p className="text-sm font-semibold text-success">Target crossed. Everything from here is extra.</p>
      ) : (
        <dl className="flex divide-x divide-border rounded-2xl border border-border bg-background">
          {stats.map((x) => (
            <div key={x.label} className="px-4 py-2 text-center">
              <dd className={cn('text-2xl font-extrabold leading-tight tabular-nums', x.tone)}>{x.value}</dd>
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{x.label}</dt>
            </div>
          ))}
        </dl>
      )}
      {calls > 0 && <p className="text-xs font-semibold text-muted-foreground">{calls} follow-up{calls === 1 ? ' is' : 's are'} waiting.</p>}
    </div>
  );
};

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
  const typed = useTyped(greeting, 80);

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
    <div className="@container relative h-full flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-border bg-card px-6 py-5 text-foreground shadow-sm">
      {/* wide card: greeting left, numbers and actions right; the quote wraps to the room left. Narrow card: stacked. */}
      <div className="flex flex-col gap-4 @5xl:flex-row @5xl:items-end @5xl:justify-between @5xl:gap-6">
        <div className="min-w-0">
          <h1 className="font-hand text-5xl sm:text-6xl font-bold grid" aria-label={greeting}>
            <span aria-hidden className="invisible pr-6 [grid-area:1/1]">{greeting}</span>
            <span aria-hidden className="[grid-area:1/1]">
              {typed}
              {/* the handwriting leans past its own edge, so the cursor stands clear of it */}
              <span className="dash-caret ml-[0.28em] -mr-6 inline-block w-[2px] h-[0.85em] translate-y-[0.1em] bg-primary" />
            </span>
          </h1>
          <Quote data={data} />
        </div>
        <div className="flex flex-col items-start gap-3 @5xl:shrink-0 @5xl:items-end">
          <MonthGoal data={data} />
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
      </div>

      {stages.length > 0 && (
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Live pipeline</p>
          <ul className="flex flex-wrap @2xl:flex-nowrap gap-1">
            {stages.map((x, i) => (
              // no colour set on the status: shade from blue (start) to green (won)
              <Stage key={x.status_id ?? x.status} stage={x} color={x.color || `hsl(${220 - (i / Math.max(stages.length - 1, 1)) * 70} 75% 48%)`} first={i === 0} last={i === stages.length - 1} total={stages.reduce((sum, y) => sum + y.count, 0)} rank={1 + stages.filter((y) => !y.is_final && y.count > x.count).length} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
