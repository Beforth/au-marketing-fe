import type { RegionGroup } from './marketing-api';

/** One short money style everywhere on the dashboard: ₹1.20 Cr / ₹4.5 L / ₹22.1 K / ₹850. */
export function formatINRShort(value: number | null | undefined): string {
  const v = value ?? 0;
  if (v >= 1_00_00_000) return `₹${(v / 1_00_00_000).toFixed(2)} Cr`;
  if (v >= 1_00_000) return `₹${(v / 1_00_000).toFixed(1)} L`;
  if (v >= 1_000) return `₹${(v / 1_000).toFixed(1).replace(/\.0$/, '')} K`;
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

/** "₹4.5 L is PV" — the part of a total that is only potential value; '' when there is none. */
export const pvPart = (pv: number | null | undefined) => (pv ? `${formatINRShort(pv)} is PV` : '');
export const PV_NOTE = 'PV = potential value: the estimate typed on the lead, used only when it has no quote price.';

const csvCell = (v: unknown) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** One row per lead (with its region), for the page's "Download CSV". Values are plain numbers. */
export function regionReportToCsv(regions: RegionGroup[]): string {
  const header = ['Domain', 'Region', 'Lead', 'Lead No.', 'Company', 'Status', 'Owner', 'Quotations sent', 'Quotation value', 'Won', 'Won value', 'Won date'];
  const lines = [header.map(csvCell).join(',')];
  for (const g of regions) {
    for (const l of g.leads) {
      lines.push([
        g.domain_name || '', g.region_name, l.name, l.series || '', l.company || '', l.status_label || '', l.owner_name || '',
        l.quotation_count, l.quotation_value, l.won ? 'Yes' : 'No', l.won_value, l.won_at ? l.won_at.slice(0, 10) : '',
      ].map(csvCell).join(','));
    }
  }
  return lines.join('\n');
}
