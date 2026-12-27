/**
 * Service module — reports by company, equipment, person and department (SRS RPT-04).
 * Route: /service/reports
 */
import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Input, DatePicker } from '../components/befui/adapters';
import { Spinner } from '../components/befui/spinner';
import { Button } from '../components/ui/Button';
import { Segmented } from '../components/befui/segmented';
import { PageLayout } from '../components/layout/PageLayout';
import { useApp } from '../App';
import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';
import { Download, PieChart } from 'lucide-react';
import { marketingAPI, ServiceReportSummary } from '../lib/marketing-api';
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '../components/befui/table';

type GroupBy = ServiceReportSummary['group_by'];

const GROUPS: { value: GroupBy; label: string; hint: string; first: string }[] = [
  { value: 'company', label: 'By company', hint: 'Contracts, visits, work orders and complaints for each customer.', first: 'Company' },
  { value: 'equipment', label: 'By equipment', hint: 'Parts and material listed on work orders, grouped by name — which are used most, and where.', first: 'Equipment / part' },
  { value: 'person', label: 'By person', hint: 'Visits by engineer, and complaints by the person they are assigned to (with planned vs actual hours).', first: 'Person' },
  { value: 'department', label: 'By department', hint: 'Work orders sent to, and complaints assigned to, each department.', first: 'Department' },
];

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

export const ServiceReportsPage: React.FC = () => {
  const { showToast } = useApp();
  const canView = useAppSelector(selectHasPermission('service.view'));

  const [groupBy, setGroupBy] = useState<GroupBy>('company');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [data, setData] = useState<ServiceReportSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!canView) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    marketingAPI
      .getServiceReportSummary({ group_by: groupBy, date_from: dateFrom || undefined, date_to: dateTo || undefined })
      .then(setData)
      .catch((e) => {
        showToast(e?.message || 'Failed to load the report', 'error');
        setData(null);
      })
      .finally(() => setIsLoading(false));
  }, [canView, groupBy, dateFrom, dateTo, showToast]);

  const current = GROUPS.find((g) => g.value === groupBy)!;

  const exportCsv = () => {
    if (!data) return;
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [
      [current.first, ...data.columns.map((c) => c.label)].map(esc).join(','),
      ...data.rows.map((r) => [r.label, ...data.columns.map((c) => fmt(r.values[c.key] ?? 0))].map(esc).join(',')),
      ['Total', ...data.columns.map((c) => fmt(data.totals[c.key] ?? 0))].map(esc).join(','),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `service-report-${groupBy}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const breadcrumbs = [{ label: 'Service', href: '/service/contracts' }, { label: 'Reports' }];

  if (!canView) {
    return (
      <PageLayout title="Service Reports" breadcrumbs={breadcrumbs}>
        <Card><p className="text-slate-600">You do not have permission to view this.</p></Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Service Reports" description={current.hint} breadcrumbs={breadcrumbs}>
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <Segmented<GroupBy>
          options={GROUPS.map((g) => ({ value: g.value, label: g.label }))}
          value={groupBy}
          onValueChange={setGroupBy}
        />
        <div className="w-40"><DatePicker label="From" className="[&_button[id]]:h-9" value={dateFrom} onChange={(v) => setDateFrom(v || '')} /></div>
        <div className="w-40"><DatePicker label="To" className="[&_button[id]]:h-9" value={dateTo} onChange={(v) => setDateTo(v || '')} /></div>
        {(dateFrom || dateTo) && (
          <Button variant="ghost" size="sm" onClick={() => { setDateFrom(''); setDateTo(''); }}>Clear dates</Button>
        )}
        <div className="flex-1" />
        <Button variant="outline" size="sm" leftIcon={<Download size={14} />} onClick={exportCsv} disabled={!data || data.rows.length === 0}>
          Export CSV
        </Button>
      </div>

      <Card noPadding contentClassName="py-0" className="overflow-hidden">
        {isLoading ? (
          <div className="py-24 text-center"><Spinner className="size-8 text-blue-600" /></div>
        ) : !data || data.rows.length === 0 ? (
          <div className="m-4 rounded-lg border border-dashed border-slate-200 py-16 text-center">
            <span className="mx-auto mb-3 grid size-10 place-items-center rounded-full bg-slate-100 text-slate-500"><PieChart className="size-5" /></span>
            <p className="text-slate-900 font-semibold">Nothing to show</p>
            <p className="text-slate-500 text-sm mt-2">No service activity matches this view{dateFrom || dateTo ? ' for these dates' : ''}.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left">{current.first}</TableHead>
                  {data.columns.map((c) => (
                    <TableHead key={c.key} className="text-right whitespace-nowrap">{c.label}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-50">
                {data.rows.map((r) => (
                  <TableRow key={r.label}>
                    <TableCell className="font-medium text-slate-800">{r.label}</TableCell>
                    {data.columns.map((c) => (
                      <TableCell key={c.key} className="text-right text-slate-600 tabular-nums">{fmt(r.values[c.key] ?? 0)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell>Total</TableCell>
                  {data.columns.map((c) => (
                    <TableCell key={c.key} className="text-right tabular-nums">{fmt(data.totals[c.key] ?? 0)}</TableCell>
                  ))}
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        )}
      </Card>
    </PageLayout>
  );
};
