import { Select } from '../befui/adapters';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactApexChart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import { ArrowRight, MapPin, RotateCw } from 'lucide-react';
import { CardSize } from './ListCard';
import { ChartSkeleton } from './Skeleton';
import { CATEGORICAL } from './chartTokens';
import { cn } from '../../lib/utils';
import { marketingAPI, LeadsByRegionResponse } from '../../lib/marketing-api';
import { PERIOD_OPTIONS, PeriodKey, periodLabel, periodRange } from '../../lib/period-ranges';
import { formatINRShort, PV_NOTE, pvPart } from '../../lib/region-report';

// Leads = brand blue, Quotes sent = orange, Won = aqua (validated palette slots 1–3); Lost = rose.
// Taller than the standard card sizes: summary tiles + chart + per-region strip need the room.
const HEIGHT: Record<CardSize, string> = { big: 'h-[32.5rem]', medium: 'h-[28rem]', small: 'h-80' };

const SERIES_COLORS = [CATEGORICAL[0], CATEGORICAL[1], CATEGORICAL[2], '#f43f5e'];

const escapeHtml = (v: string) => v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

/**
 * Dashboard "Leads by Region": grouped bars of COUNTS per region — leads, quotations sent (each
 * counted once, in the period first sent) and won leads (by Won date). The ₹ quote value and ₹ won
 * value aren't bars (different scale) — they're in the tooltip, a per-region strip under the chart
 * and the totals line. Same API as Reports → Leads by Region (/api/leads-by-region/); clicking a
 * region's bars, name or value chip opens that page filtered to the region.
 */
export const LeadsByRegionCard: React.FC<{ size?: CardSize }> = ({ size = 'medium' }) => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<PeriodKey>('quarter');
  const [data, setData] = useState<LeadsByRegionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null); // region index under the cursor — lights up its ₹ chip

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    marketingAPI
      .getLeadsByRegion({ ...periodRange(period), include_leads: false })
      .then((res) => { if (!cancelled) setData(res); })
      .catch((e) => { if (!cancelled) setError(e instanceof Error ? e.message : 'Could not load'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [period, reloadKey]);

  const open = (regionId?: number | null) => {
    const qp = new URLSearchParams({ period });
    if (regionId != null) qp.set('region_id', String(regionId));
    navigate(`/reports/leads-by-region?${qp.toString()}`);
  };

  const regions = data?.regions ?? [];
  const series = [
    { name: 'Leads', data: regions.map((r) => r.lead_count) },
    { name: 'Quotes sent', data: regions.map((r) => r.quotation_count) },
    { name: 'Won', data: regions.map((r) => r.won_count) },
    { name: 'Lost', data: regions.map((r) => r.lost_count ?? 0) },
  ];
  const options: ApexOptions = {
    chart: {
      type: 'bar',
      toolbar: { show: false },
      fontFamily: 'inherit',
      events: {
        // Clicking any bar of a region opens that region's leads.
        dataPointSelection: (_e, _ctx, cfg) => cfg && open(regions[cfg.dataPointIndex]?.region_id),
        xAxisLabelClick: (_e, _ctx, cfg) => cfg && open(regions[cfg.labelIndex]?.region_id),
        mouseMove: (_e, _ctx, cfg) => { if (cfg && cfg.dataPointIndex >= 0) setHovered(cfg.dataPointIndex); },
        mouseLeave: () => setHovered(null),
      },
    },
    colors: SERIES_COLORS,
    plotOptions: { bar: { columnWidth: regions.length <= 2 ? '28%' : regions.length <= 4 ? '42%' : regions.length <= 6 ? '55%' : '70%', borderRadius: 4, borderRadiusApplication: 'end' } },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ['transparent'] },
    grid: { borderColor: '#e2e8f0', strokeDashArray: 0, xaxis: { lines: { show: false } } },
    xaxis: {
      categories: regions.map((r) => r.region_name),
      axisBorder: { color: '#e2e8f0' },
      axisTicks: { show: false },
      labels: { style: { fontSize: '12px', colors: '#64748b' }, trim: true },
    },
    // Headroom above the tallest bar: the pinned tooltip sits in this empty space instead of on top of the bars.
    yaxis: { max: Math.max(4, Math.ceil(Math.max(1, ...series.flatMap((s) => s.data)) * 1.5)), labels: { style: { fontSize: '11px', colors: '#64748b' }, formatter: (v: number) => String(Math.round(v)) }, forceNiceScale: true },
    legend: { position: 'top', horizontalAlign: 'right', fontSize: '12px', labels: { colors: '#475569' }, markers: { size: 6 } },
    // Compact tooltip pinned top-left (in the headroom above the bars) so it never covers a bar.
    tooltip: {
      shared: true,
      intersect: false,
      fixed: { enabled: true, position: 'topLeft', offsetX: 8, offsetY: 4 },
      custom: ({ dataPointIndex }: { dataPointIndex: number }) => {
        const r = regions[dataPointIndex];
        if (!r) return '';
        const row = (color: string, label: string, text: string) =>
          `<div style="display:flex;align-items:center;gap:6px;white-space:nowrap"><i style="width:8px;height:8px;border-radius:50%;background:${color};display:inline-block"></i><span style="color:#64748b">${label}</span><b style="margin-left:auto;padding-left:10px;color:#0f172a">${text}</b></div>`;
        return `<div style="padding:6px 10px;font-size:11px;line-height:1.5;min-width:150px">`
          + `<div style="font-weight:600;color:#334155;margin-bottom:2px">${escapeHtml(r.region_name)}${r.domain_name ? ` · ${escapeHtml(r.domain_name)}` : ''}</div>`
          + row(SERIES_COLORS[0], 'Leads', r.lead_value === undefined ? String(r.lead_count) : `${r.lead_count} · ${formatINRShort(r.lead_value)}${r.lead_value_pv ? ` (${pvPart(r.lead_value_pv)})` : ''}`)
          + row(SERIES_COLORS[1], 'Quotes', `${r.quotation_count} · ${formatINRShort(r.quotation_value)}`)
          + row(SERIES_COLORS[2], 'Won', `${r.won_count} · ${formatINRShort(r.won_value)}`)
          + row(SERIES_COLORS[3], 'Lost', `${r.lost_count ?? 0} · ${formatINRShort(r.lost_value ?? 0)}${r.lost_value_pv ? ` (${pvPart(r.lost_value_pv)})` : ''}`)
          + `</div>`;
      },
    },
    states: { active: { filter: { type: 'none' } } },
  };

  return (
    <div className={cn('flex flex-col rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden transition-all duration-200 hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5', HEIGHT[size])}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 shrink-0">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-slate-900 truncate">Leads by Region</h3>
          <p className="text-[11px] text-slate-400 truncate">
            {periodLabel(period)} · bars: counts · ₹ quotes at latest price, counted when first sent · won by Won date · lost by the date marked lost
          </p>
        </div>
        <div className="w-44 shrink-0">
          <Select
            aria-label="Period"
            triggerClassName="h-8 text-xs"
            searchable={false}
            clearable={false}
            value={period}
            onChange={(v) => setPeriod(v as PeriodKey)}
            options={PERIOD_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
        </div>
      </div>
      <div className="flex-1 min-h-0 flex flex-col">
        {loading ? (
          <ChartSkeleton />
        ) : error ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-sm text-rose-500">
            <span>{error}</span>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
              <RotateCw size={12} /> Try again
            </button>
          </div>
        ) : regions.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2">
            <div className="h-12 w-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400"><MapPin size={20} /></div>
            <p className="text-sm text-slate-500">No leads in this period</p>
            <button type="button" onClick={() => open()} className="mt-1 inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition-colors">
              Open Leads by Region report <ArrowRight size={12} />
            </button>
          </div>
        ) : (
          <>
            {/* Totals for the selected period (follows the Period filter above) */}
            <div className="shrink-0 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 px-3 pt-3" data-testid="leads-by-region-totals">
              {[
                { label: 'Total leads', main: String(data!.totals.lead_count), sub: 'in this period', color: 'text-slate-900' },
                { label: 'Lead value', main: formatINRShort(data!.totals.lead_value ?? 0), sub: pvPart(data!.totals.lead_value_pv) || 'won or quote price', color: 'text-blue-700' },
                { label: 'Quoted', main: formatINRShort(data!.totals.quotation_value), sub: `${data!.totals.quotation_count} quotation${data!.totals.quotation_count === 1 ? '' : 's'} sent`, color: 'text-orange-600' },
                { label: 'Won', main: formatINRShort(data!.totals.won_value), sub: `${data!.totals.won_count} won`, color: 'text-emerald-700' },
                { label: 'Lost', main: formatINRShort(data!.totals.lost_value ?? 0), sub: [`${data!.totals.lost_count ?? 0} lost`, pvPart(data!.totals.lost_value_pv)].filter(Boolean).join(' · '), color: 'text-rose-600' },
              ].map((t) => (
                <div key={t.label} className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">{t.label}</p>
                  <p className={cn('text-lg font-bold tabular-nums leading-tight truncate', t.color)}>{t.main}</p>
                  <p className="text-[11px] text-slate-400 truncate">{t.sub}</p>
                </div>
              ))}
            </div>
            <div className="flex-1 min-h-0 px-3 pt-2 cursor-pointer" data-testid="leads-by-region-chart">
              <ReactApexChart options={options} series={series} type="bar" height="100%" />
            </div>
            {/* ₹ values per region (not drawn as bars — different scale from the counts) */}
            <div className="shrink-0 flex gap-2 overflow-x-auto px-3 pb-2">
              {regions.map((r, i) => (
                <button
                  key={r.region_id ?? 'none'}
                  type="button"
                  onClick={() => open(r.region_id)}
                  className={cn(
                    'shrink-0 min-w-[12.5rem] flex-1 rounded-lg border px-2.5 py-1.5 text-left hover:border-blue-200 hover:bg-blue-50/40 transition-colors',
                    hovered === i ? 'border-blue-300 bg-blue-50 ring-1 ring-blue-200' : 'border-slate-100 bg-slate-50/60'
                  )}
                  title={`Open ${r.region_name}'s leads`}
                >
                  <p className="text-[11px] font-semibold text-slate-700 truncate">{r.region_name}</p>
                  <p className="text-[11px] tabular-nums text-slate-500">
                    {r.lead_value !== undefined && <>Leads <b className="text-blue-700">{formatINRShort(r.lead_value)}</b> · </>}Quote <b className="text-orange-600">{formatINRShort(r.quotation_value)}</b> · Won <b className="text-emerald-700">{formatINRShort(r.won_value)}</b>{r.lost_count !== undefined && <> · Lost <b className="text-rose-600">{r.lost_count}</b></>}
                  </p>
                </button>
              ))}
            </div>
            <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-2 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-600">
              <span className="min-w-0 truncate text-[11px] text-slate-500" title={PV_NOTE}>{PV_NOTE}</span>
              <button
                type="button"
                onClick={() => open()}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-600 hover:text-blue-700"
              >
                See all leads by region <ArrowRight size={12} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
