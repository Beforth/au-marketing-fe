import React, { useEffect, useState } from 'react';
import { Crown, Star } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { resolveHrmsMediaUrl } from '../../lib/hrms-rbac';
import { marketingAPI, StarPerformerResponse } from '../../lib/marketing-api';

/** A username-style name ("shubham.badgujar") is shown in two tones; a normal name stays one colour. */
const TwoToneName: React.FC<{ name: string }> = ({ name }) => {
  const dot = name.indexOf('.');
  if (dot <= 0 || /\s/.test(name)) return <>{name}</>;
  return <><span className="text-white">{name.slice(0, dot)}</span><span className="text-white/60">{name.slice(dot)}</span></>;
};

// Where the sparkles sit around the cup: [left, top, size px, delay ms].
const SPARKS: [string, string, number, number][] = [['-6%', '10%', 10, 0], ['92%', '-2%', 14, 500], ['100%', '55%', 8, 1100]];

/** A solid gold cup: floats gently, hops when the card is pointed at, a glint runs across it and stars twinkle. */
const GoldTrophy: React.FC = () => (
  <span className="relative block h-16 w-16 motion-safe:animate-float group-hover:motion-safe:animate-trophy">
    <span className="absolute inset-0 rounded-full bg-amber-300/30 blur-xl" />
    <svg viewBox="0 0 64 64" className="relative h-full w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.35)]">
      <defs>
        <linearGradient id="cup-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.45" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <clipPath id="cup-shape"><path d="M18 8h28v14c0 10-6 18-14 18S18 32 18 22z" /></clipPath>
      </defs>
      <path d="M18 13H9c0 10 5 15 12 16M46 13h9c0 10-5 15-12 16" fill="none" stroke="url(#cup-gold)" strokeWidth="4" strokeLinecap="round" />
      <path d="M18 8h28v14c0 10-6 18-14 18S18 32 18 22z" fill="url(#cup-gold)" />
      <path d="M28 39h8l2 9H26z" fill="url(#cup-gold)" />
      <rect x="20" y="48" width="24" height="5" rx="1.5" fill="url(#cup-gold)" />
      <rect x="16" y="53" width="32" height="6" rx="2" fill="#7c4a12" />
      <path d="M32 14l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="#fff8dc" />
      <g clipPath="url(#cup-shape)"><rect className="motion-safe:animate-glint" x="-20" y="0" width="9" height="50" fill="#fff" opacity="0.65" transform="skewX(-20)" /></g>
    </svg>
    {SPARKS.map(([left, top, size, delay]) => (
      <svg key={delay} viewBox="0 0 10 10" className="absolute fill-amber-200 motion-safe:animate-twinkle" style={{ left, top, width: size, height: size, animationDelay: `${delay}ms` }}>
        <path d="M5 0l1.2 3.8L10 5 6.2 6.2 5 10 3.8 6.2 0 5l3.8-1.2z" />
      </svg>
    ))}
  </span>
);

const SHELL = 'group relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0f1c38] via-[#172b55] to-[#1f3f7a] text-white shadow-sm transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-xl';

/** "Star Performer of the Month": a slim strip under the greeting. Shows no numbers, region or domain, only who it is. */
export const StarPerformerCard: React.FC<{ data: StarPerformerResponse }> = ({ data }) => {
  const p = data.performer;
  const monthName = new Date(data.year, data.month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  return (
    <div className={`${SHELL} flex min-h-28 items-center gap-5 px-6 py-4`}>
      {/* a shine that sweeps across when the card is pointed at */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 -left-1/3 z-10 w-1/4 -skew-x-12 bg-linear-to-r from-transparent via-white/25 to-transparent transition-[left] duration-0 group-hover:left-[120%] group-hover:duration-1000 motion-reduce:hidden" />
      {/* a soft spotlight behind the winner */}
      <span aria-hidden className="pointer-events-none absolute -left-10 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.28),transparent_65%)]" />

      {p && (
        <div className="relative shrink-0">
          <Crown size={22} aria-hidden className="absolute -top-3 -left-1 z-10 -rotate-[28deg] fill-amber-300 text-amber-500 motion-safe:group-hover:animate-crown" />
          <Avatar
            src={resolveHrmsMediaUrl(p.profile_picture)}
            name={p.employee_name}
            className="h-20 w-20 rounded-full bg-linear-to-br from-amber-400 to-orange-500 text-2xl text-white ring-2 ring-amber-300 ring-offset-4 ring-offset-[#132343] transition-transform duration-300 group-hover:scale-110"
          />
        </div>
      )}

      <div className="relative min-w-0 flex-1">
        <p className="inline-flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
          <Star size={12} className="fill-amber-300" /> Star performer
          <span className="font-semibold text-white/60">· {monthName}</span>
        </p>
        {p ? (
          <>
            <p className="truncate text-3xl font-extrabold leading-tight tracking-tight" title={p.employee_name}><TwoToneName name={p.employee_name} /></p>
            <p className="font-hand text-xl leading-tight text-amber-200">Closed the most business this month</p>
          </>
        ) : (
          <p className="font-hand text-2xl text-white/80">No star yet this month. The first win takes the spot.</p>
        )}
      </div>

      {p && (
        <div aria-hidden className="relative mr-2 hidden shrink-0 items-center gap-3 sm:flex">
          <span className="text-right leading-none">
            <span className="block text-4xl font-extrabold text-amber-300">#1</span>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">this month</span>
          </span>
          <GoldTrophy />
        </div>
      )}
    </div>
  );
};

// The last winner is kept in the browser so the card shows at once; the server answer then replaces it.
const CACHE_KEY = 'star-performer';
const cached = (): StarPerformerResponse | null => {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null') as StarPerformerResponse | null;
    const now = new Date();
    return c && c.year === now.getFullYear() && c.month === now.getMonth() + 1 ? c : null;
  } catch {
    return null;
  }
};

/** Fetches the star performer and renders its tile; renders nothing if the request fails and nothing is saved. */
export const StarPerformerTile: React.FC = () => {
  const [data, setData] = useState<StarPerformerResponse | null>(cached);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    marketingAPI.getStarPerformer()
      .then((r) => {
        localStorage.setItem(CACHE_KEY, JSON.stringify(r));
        if (!cancelled) setData(r);
      })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, []);
  if (data) return <StarPerformerCard data={data} />;
  return failed ? null : <div aria-label="Loading star performer" className={`${SHELL} h-28 animate-pulse opacity-60`} />;
};
