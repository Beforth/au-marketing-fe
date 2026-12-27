import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks';
import { selectEmployee, selectUser } from '../../store/slices/authSlice';
import { cn } from '../../lib/utils';
import { RefreshCw, Eye } from 'lucide-react';
import { useDashboardChrome, formatLastUpdated } from './DashboardChrome';
import { formatINRShort } from '../../lib/region-report';
import type { RoleDashboardSummary } from '../../lib/marketing-api';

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
  /** The dashboard numbers, for the calendar and the sticky notes. */
  data?: RoleDashboardSummary;
}

const timeOfDay = (h: number) => (h < 12 ? 'Morning' : h < 17 ? 'Afternoon' : 'Evening');

// A sticky note on the desk: one live number, click to open its list. It straightens when pointed at.
const Note: React.FC<{ to: string; label: string; value: React.ReactNode; color: string; tilt: string }> = ({ to, label, value, color, tilt }) => (
  <Link to={to} className={cn('relative block rounded-sm px-3 pt-3 pb-2 shadow-[0_6px_14px_-6px_rgba(58,46,26,0.45)] transition-transform hover:rotate-0 hover:-translate-y-0.5', color, tilt)}>
    <span aria-hidden className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#c0392b] shadow-[0_2px_3px_rgba(0,0,0,0.35)]" />
    <span className="block text-[10px] font-bold uppercase tracking-wide text-[#3a2e1a]/70">{label}</span>
    <span className="block text-2xl font-extrabold leading-tight tabular-nums">{value}</span>
  </Link>
);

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

  // Tear-off calendar: how far through the month we are, against how much of the target is won.
  const now = new Date();
  const monthDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = monthDays - now.getDate();
  const month = now.toLocaleString('en-GB', { month: 'short' });
  const wonPct = data && data.monthly_target > 0 ? Math.round((data.achieved_this_month / data.monthly_target) * 100) : null;
  const meter = (label: string, pct: number, fill: string) => (
    <div className="mt-1.5 text-left" title={`${label}: ${pct}%`}>
      <div className="text-[9px] font-semibold uppercase text-[#3a2e1a]/60">{label}</div>
      <div className="h-1 overflow-hidden rounded-full bg-[#3a2e1a]/10"><div className={cn('h-full rounded-full', fill)} style={{ width: `${Math.min(pct, 100)}%` }} /></div>
    </div>
  );
  const chip = 'inline-flex items-center gap-1.5 rounded-full border border-[#3a2e1a]/20 bg-white/50 text-[11px] font-semibold text-[#3a2e1a]';

  return (
    <div className="@container relative h-full min-h-64 flex flex-col justify-center overflow-hidden rounded-2xl bg-linear-to-br from-[#ecd9b8] to-[#e2c9a0] px-5 py-4 text-[#3a2e1a] shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#3a2e1a]/65">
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
            <button type="button" onClick={chrome.onRefresh} disabled={chrome.refreshing} title="Refresh" className={cn(chip, 'px-2.5 py-1 hover:bg-white/80 disabled:opacity-60')}>
              <RefreshCw size={12} className={chrome.refreshing ? 'animate-spin' : ''} />
              {chrome.refreshing ? 'Refreshing…' : chrome.lastUpdated ? `Updated ${formatLastUpdated(chrome.lastUpdated)}` : 'Refresh'}
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 grid gap-4 @xl:grid-cols-[6.5rem_1fr] @4xl:grid-cols-[6.5rem_1fr_18rem] @4xl:items-center">
        {data && (
          <div className="hidden @xl:block -rotate-2 overflow-hidden rounded-lg bg-white text-center shadow-[0_8px_18px_-8px_rgba(58,46,26,0.5)]">
            <div className="bg-[#c0392b] py-1 text-xs font-bold uppercase tracking-widest text-white">{month}</div>
            <div className="text-5xl font-extrabold leading-tight tabular-nums">{now.getDate()}</div>
            <div className="text-[11px] font-semibold text-[#3a2e1a]/70">{daysLeft === 0 ? 'last day' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} to close`}</div>
            <div className="border-t border-dashed border-[#3a2e1a]/20 px-2 pb-2">
              {meter('Month', Math.round((now.getDate() / monthDays) * 100), 'bg-[#3a2e1a]/50')}
              {wonPct != null && meter('Won', wonPct, 'bg-success')}
            </div>
          </div>
        )}

        <div className="min-w-0">
          <h1 className="font-hand text-4xl sm:text-[2.6rem] font-bold leading-none min-h-[2.75rem]" aria-label={greeting}>
            <span aria-hidden>{typed}</span>
            <span aria-hidden className="dash-caret ml-0.5 inline-block w-[2px] h-[0.8em] bg-[#3a2e1a]/70" />
          </h1>
          <p className="mt-2 text-sm font-medium text-[#3a2e1a]/80">{subtitle}</p>
          {chrome?.preview?.notice && (
            <p className="mt-2 inline-block rounded-full border border-amber-700/30 bg-amber-100 px-2.5 py-1 text-[11px] text-amber-900">
              {chrome.preview.notice}
            </p>
          )}
          {actions.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {actions.map((a, i) => (
                <Link
                  key={a.href + a.label}
                  to={a.href}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md px-3 h-8 text-xs font-semibold transition-colors',
                    (a.primary ?? i === 0)
                      ? 'bg-[#3a2e1a] text-[#fdf6e6] hover:bg-[#2a2113]'
                      : 'border border-[#3a2e1a]/25 bg-white/50 hover:bg-white/80'
                  )}
                >
                  {a.icon}
                  {a.label}
                </Link>
              ))}
            </div>
          )}
        </div>

        {data && (
          <div className="grid grid-cols-2 gap-3 pt-1 @xl:col-span-2 @xl:grid-cols-4 @4xl:col-span-1 @4xl:grid-cols-2">
            <Note to="/leads" label="Follow up" value={data.follow_ups_total ?? data.follow_ups_due?.length ?? 0} color="bg-[#ffb8d4]" tilt="-rotate-2" />
            <Note to="/leads" label="Hot leads" value={data.hot_leads_count ?? 0} color="bg-[#ffe36e]" tilt="rotate-2" />
            <Note to="/orders" label={`Won in ${month}`} value={<>{data.won_count_month ?? 0}<span className="ml-1 text-[11px] font-bold">{formatINRShort(data.achieved_this_month ?? 0)}</span></>} color="bg-[#b9efb2]" tilt="rotate-1" />
            <Note to="/leads" label="Open leads" value={data.open_leads ?? 0} color="bg-[#a9d8ff]" tilt="-rotate-1" />
          </div>
        )}
      </div>
    </div>
  );
};
