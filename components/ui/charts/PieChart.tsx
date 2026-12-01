/**
 * Pie chart, ported from befui (pie-chart): slices of one whole. Slices sweep in on scroll; hover a slice or its legend row to pull it out.
 * befui colours with theme classes that do not exist here (Tailwind runs off the CDN with no config), so colours are plain Tailwind text classes.
 */
import * as React from 'react';
import { cn } from '../../../lib/utils';
import { useChartIn } from '../../../hooks/useChartIn';

export interface PieSlice {
  label: string;
  value: number;
  /** Any text colour class, e.g. 'text-blue-600'. */
  color?: string;
}

const palette = ['text-blue-600', 'text-emerald-500', 'text-amber-500', 'text-violet-500', 'text-cyan-500', 'text-pink-500', 'text-slate-500'];

export function PieChart({ data, size = 200, format = (n) => n.toLocaleString('en-IN'), className }: { data: PieSlice[]; size?: number; format?: (n: number) => string; className?: string }) {
  const [ref, on] = useChartIn<HTMLDivElement>();
  const [hover, setHover] = React.useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const c = size / 2;
  const r = c * 0.5; // the stroke is as wide as the radius, so the circle fills in as a pie
  const len = 2 * Math.PI * r;
  let acc = 0;
  const slices = data.map((d, i) => {
    const start = acc;
    acc += d.value / total;
    return { ...d, i, start, frac: d.value / total, midAngle: ((start + acc) / 2) * Math.PI * 2 - Math.PI / 2 };
  });
  const h = hover === null ? null : slices[hover]!;

  return (
    <div ref={ref} className={cn('flex flex-wrap items-center gap-x-8 gap-y-4', className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible" role="img"
          aria-label={data.map((d) => `${d.label} ${Math.round((d.value / total) * 100)}%`).join(', ')} onMouseLeave={() => setHover(null)}>
          {slices.map((s) => {
            const out = hover === s.i ? 8 : 0;
            return (
              <g key={s.label} className={cn(s.color ?? palette[s.i % palette.length], 'cursor-pointer')} onMouseEnter={() => setHover(s.i)}
                style={{ transform: `translate(${Math.cos(s.midAngle) * out}px, ${Math.sin(s.midAngle) * out}px)`, transition: 'transform 200ms ease-out' }}>
                <circle cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeWidth={r * 2}
                  strokeDasharray={`${on ? Math.max(len * s.frac - 1.5, 0) : 0} ${len}`} strokeDashoffset={-len * s.start}
                  transform={`rotate(-90 ${c} ${c})`} style={{ transition: `stroke-dasharray 900ms cubic-bezier(0.22,1,0.36,1) ${s.i * 80}ms` }} />
                {s.frac > 0.07 && (
                  <text x={c + Math.cos(s.midAngle) * c * 0.62} y={c + Math.sin(s.midAngle) * c * 0.62} dy="0.35em" textAnchor="middle"
                    className="fill-white text-[12px] font-semibold" style={{ opacity: on ? 1 : 0, transition: 'opacity 400ms ease-out 700ms', pointerEvents: 'none' }}>
                    {Math.round(s.frac * 100)}%
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="grid min-w-36 flex-1 gap-2 text-[13px]">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-2" onMouseEnter={() => setHover(s.i)} onMouseLeave={() => setHover(null)}>
            <span className={cn('h-2.5 w-2.5 rounded-full bg-current', s.color ?? palette[s.i % palette.length])} />
            <span className="text-slate-500">{s.label}</span>
            <span className="ml-auto font-medium tabular-nums text-slate-900">{h?.i === s.i ? format(s.value) : `${Math.round(s.frac * 100)}%`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
