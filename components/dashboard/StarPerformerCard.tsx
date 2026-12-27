import React, { useEffect, useState } from 'react';
import { BellRing, Star } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { resolveHrmsMediaUrl } from '../../lib/hrms-rbac';
import { marketingAPI, StarPerformerResponse } from '../../lib/marketing-api';

/** A username-style name ("shubham.badgujar") is shown in two tones; a normal name stays one colour. */
const TwoToneName: React.FC<{ name: string }> = ({ name }) => {
  const dot = name.indexOf('.');
  if (dot <= 0 || /\s/.test(name)) return <>{name}</>;
  return <><span className="text-white">{name.slice(0, dot)}</span><span className="text-white/60">{name.slice(dot)}</span></>;
};

// Confetti around the bell: [left%, top%, colour]. Fixed spots, so it never jumps between renders.
const CONFETTI: [number, number, string][] = [[6, 18, '#fbbf24'], [14, 70, '#34d399'], [24, 30, '#f472b6'], [38, 78, '#60a5fa'], [58, 16, '#f472b6'], [70, 72, '#fbbf24'], [82, 28, '#34d399'], [93, 62, '#60a5fa']];

const SHELL = 'relative overflow-hidden rounded-2xl bg-linear-to-br from-[#14213d] to-[#1d3a6e] text-white shadow-sm';

/** "Star Performer of the Month" as the deal bell: a strip at the foot of the dashboard. Shows no numbers, region or domain, only who it is. */
export const StarPerformerCard: React.FC<{ data: StarPerformerResponse }> = ({ data }) => {
  const p = data.performer;
  const monthName = new Date(data.year, data.month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const [rings, setRings] = useState(0); // a new key restarts the swing

  return (
    <div className={`${SHELL} px-6 py-5`}>
      {CONFETTI.map(([x, y, color], i) => (
        <span key={i} aria-hidden className="absolute h-2.5 w-1 rounded-sm opacity-70" style={{ left: `${x}%`, top: `${y}%`, background: color, rotate: `${i * 47}deg` }} />
      ))}
      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
          <Star size={13} className="fill-amber-300" /> Star performer
        </p>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/80">{monthName}</span>
      </div>

      {p ? (
        <div className="relative mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-center sm:text-left">
          <button type="button" onClick={() => setRings((n) => n + 1)} title="Ring the bell" aria-label="Ring the bell" className="rounded-full p-2 hover:bg-white/10">
            <BellRing key={rings} size={52} className="origin-top fill-amber-400 text-amber-300 motion-safe:animate-bell-ring" />
          </button>
          <Avatar
            src={resolveHrmsMediaUrl(p.profile_picture)}
            name={p.employee_name}
            className="h-20 w-20 rounded-full bg-linear-to-br from-amber-400 to-orange-500 text-2xl text-white ring-4 ring-amber-300/60"
          />
          <div className="min-w-0">
            <p className="max-w-full truncate text-2xl font-bold leading-tight" title={p.employee_name}><TwoToneName name={p.employee_name} /></p>
            <p className="font-hand text-2xl leading-tight text-amber-200">rang the bell loudest this month</p>
          </div>
        </div>
      ) : (
        <p className="relative mt-3 text-center font-hand text-2xl text-white/80">No star yet this month. The first win takes the spot.</p>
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
  return failed ? null : <div aria-label="Loading star performer" className={`${SHELL} h-36 animate-pulse opacity-60`} />;
};
