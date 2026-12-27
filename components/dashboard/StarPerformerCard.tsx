import React, { useEffect, useState } from 'react';
import { Crown, Sparkles, Star } from 'lucide-react';
import { Avatar } from '../ui/Avatar';
import { resolveHrmsMediaUrl } from '../../lib/hrms-rbac';
import { marketingAPI, StarPerformerResponse } from '../../lib/marketing-api';

/** A username-style name ("shubham.badgujar") is shown in two tones; a normal name stays one colour. */
const TwoToneName: React.FC<{ name: string }> = ({ name }) => {
  const dot = name.indexOf('.');
  if (dot <= 0 || /\s/.test(name)) return <>{name}</>;
  return <><span className="text-slate-900">{name.slice(0, dot)}</span><span className="text-slate-400">{name.slice(dot)}</span></>;
};

/** "Star Performer of the Month" — its own tile beside the greeting. Shows no numbers, region or domain, only who it is. */
export const StarPerformerCard: React.FC<{ data: StarPerformerResponse }> = ({ data }) => {
  const p = data.performer;
  const monthName = new Date(data.year, data.month - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  return (
    <div className="relative h-full min-h-64 flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-sm">
      <div className="flex items-center justify-between px-4 pt-3.5">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-warning">
          <Star size={13} className="fill-amber-500 text-amber-500" /> Star performer
        </p>
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground">{monthName}</span>
      </div>

      {p ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-4 text-center">
          {/* halo rings, the same "aureole" as the banner */}
          <div className="relative grid place-items-center">
            <span aria-hidden className="absolute h-36 w-36 rounded-full border border-amber-200/60" />
            <span aria-hidden className="absolute h-28 w-28 rounded-full border border-amber-300/70 bg-amber-50/60" />
            <Crown size={20} className="absolute -top-4 z-10 fill-amber-400 text-amber-600" aria-hidden />
            <Avatar
              src={resolveHrmsMediaUrl(p.profile_picture)}
              name={p.employee_name}
              className="relative h-20 w-20 rounded-full bg-linear-to-br from-amber-400 to-orange-500 text-2xl text-white ring-4 ring-white"
            />
          </div>
          <p className="mt-5 max-w-full truncate text-lg font-bold leading-tight" title={p.employee_name}><TwoToneName name={p.employee_name} /></p>
          <p className="inline-flex -rotate-2 items-center gap-1.5 rounded-md border-2 border-amber-500/70 px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-warning">
            <Sparkles size={12} />
            Top closer of the month
          </p>
        </div>
      ) : (
        <p className="flex flex-1 items-center justify-center px-6 text-center font-hand text-2xl text-muted-foreground">No star yet this month. The first win takes the spot.</p>
      )}
    </div>
  );
};

/** Fetches the star performer and renders its tile; renders nothing if the request fails. */
export const StarPerformerTile: React.FC = () => {
  const [data, setData] = useState<StarPerformerResponse | null>(null);
  useEffect(() => {
    let cancelled = false;
    marketingAPI.getStarPerformer().then((r) => { if (!cancelled) setData(r); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);
  return data ? <StarPerformerCard data={data} /> : null;
};
