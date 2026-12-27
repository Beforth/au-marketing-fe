import React, { useEffect, useState } from 'react';
import { Crown, Star, Trophy } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { resolveHrmsMediaUrl } from '../../lib/hrms-rbac';
import { marketingAPI, StarPerformerResponse } from '../../lib/marketing-api';

/** A username-style name ("shubham.badgujar") is shown in two tones; a normal name stays one colour. */
const TwoToneName: React.FC<{ name: string }> = ({ name }) => {
  const dot = name.indexOf('.');
  if (dot <= 0 || /\s/.test(name)) return <>{name}</>;
  return <><span className="text-white">{name.slice(0, dot)}</span><span className="text-white/60">{name.slice(dot)}</span></>;
};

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
          <Trophy size={56} strokeWidth={1.5} className="text-amber-300 origin-bottom transition-transform duration-300 group-hover:scale-110 motion-safe:group-hover:animate-trophy" />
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
