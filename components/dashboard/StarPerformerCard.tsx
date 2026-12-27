import React, { useEffect, useState } from 'react';
import { BellRing, Crown, Star } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { resolveHrmsMediaUrl } from '../../lib/hrms-rbac';
import { marketingAPI, StarPerformerResponse } from '../../lib/marketing-api';

/** A username-style name ("shubham.badgujar") is shown in two tones; a normal name stays one colour. */
const TwoToneName: React.FC<{ name: string }> = ({ name }) => {
  const dot = name.indexOf('.');
  if (dot <= 0 || /\s/.test(name)) return <>{name}</>;
  return <><span className="text-white">{name.slice(0, dot)}</span><span className="text-white/60">{name.slice(dot)}</span></>;
};

// Confetti that bursts out of the bell: [x px, y px, colour].
const CONFETTI: [number, number, string][] = [[-90, -34, '#fbbf24'], [-70, 30, '#34d399'], [-48, -48, '#f472b6'], [-120, 6, '#60a5fa'], [-30, 44, '#fbbf24'], [20, -46, '#34d399'], [34, 34, '#f472b6'], [-104, -14, '#f472b6'], [-58, 46, '#60a5fa'], [6, 48, '#fbbf24']];

const SHELL = 'relative overflow-hidden rounded-2xl bg-linear-to-r from-[#0f1c38] via-[#172b55] to-[#1f3f7a] text-white shadow-sm';

/** "Star Performer of the Month" as the deal bell: a slim strip under the greeting. Shows no numbers, region or domain, only who it is. */
export const StarPerformerCard: React.FC<{ data: StarPerformerResponse }> = ({ data }) => {
  const p = data.performer;
  const monthName = new Date(data.year, data.month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const [rings, setRings] = useState(0); // a new key restarts the swing and the burst

  return (
    <div className={`${SHELL} flex min-h-28 items-center gap-5 px-6 py-4`}>
      {/* a soft spotlight behind the winner */}
      <span aria-hidden className="pointer-events-none absolute -left-10 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.28),transparent_65%)]" />

      {p && (
        <div className="relative shrink-0">
          <Crown size={22} aria-hidden className="absolute -top-3 -left-1 z-10 -rotate-[28deg] fill-amber-300 text-amber-500" />
          <Avatar
            src={resolveHrmsMediaUrl(p.profile_picture)}
            name={p.employee_name}
            className="h-20 w-20 rounded-full bg-linear-to-br from-amber-400 to-orange-500 text-2xl text-white ring-2 ring-amber-300 ring-offset-4 ring-offset-[#132343]"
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
            <p className="font-hand text-xl leading-tight text-amber-200">rang the bell loudest this month</p>
          </>
        ) : (
          <p className="font-hand text-2xl text-white/80">No star yet this month. The first win takes the spot.</p>
        )}
      </div>

      {p && (
        <button type="button" onClick={() => setRings((n) => n + 1)} title="Ring the bell" aria-label="Ring the bell" className="group relative mr-2 grid h-20 w-20 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-amber-300">
          {/* sound rings */}
          <span aria-hidden className="absolute inset-0 rounded-full border border-amber-300/20" />
          <span aria-hidden className="absolute inset-2.5 rounded-full border border-amber-300/35" />
          <span className="grid h-12 w-12 place-items-center rounded-full bg-linear-to-br from-amber-300 to-amber-500 text-[#172b55] shadow-lg shadow-amber-500/40 transition-transform group-hover:scale-110 group-active:scale-95">
            <BellRing key={rings} size={24} className="origin-top motion-safe:animate-bell-ring" />
          </span>
          {CONFETTI.map(([x, y, color], i) => (
            <span
              key={`${rings}-${i}`}
              aria-hidden
              className="pointer-events-none absolute h-2.5 w-1 rounded-sm opacity-0 motion-safe:animate-confetti"
              style={{ background: color, '--x': `${x}px`, '--y': `${y}px`, '--r': `${i * 77}deg` } as React.CSSProperties}
            />
          ))}
        </button>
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
