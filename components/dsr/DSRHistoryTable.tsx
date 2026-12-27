import React from 'react';
import { Check, Pencil, PhoneCall, Trash2, X } from 'lucide-react';
import type { DSRTask, DSRType, ExpenseReport } from '../../lib/hrms-rbac';
import { EXPENSE_AMOUNT_FIELDS } from '../../lib/hrms-rbac';
import { DSRStatusBadge } from './DSRStatusBadge';
import { formatTimeRange, hoursToWords } from '../../lib/dsr-helpers';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../befui/table';

/**
 * History tables, laid out per docs/DSR_MODULE_INTEGRATION.md §9.4:
 * two-tier header for Indoor ("Calling Details", 6 cols) and Outdoor ("Contact Details", 4 cols),
 * flat header for Expense. Actions: Approve / Reject / Delete, plus Edit (our addition — HRMS has
 * none, guide note E; kept so a pending report can be corrected).
 */

export interface RowActions<T> {
  canApprove: (row: T) => boolean;
  canEdit: (row: T) => boolean;
  canDelete: (row: T) => boolean;
  onApprove: (row: T) => void;
  onReject: (row: T) => void;
  onEdit: (row: T) => void;
  onDelete: (row: T) => void;
}

const th = '';
const subTh = '';
const td = 'align-top';
const dash = <span className="text-slate-300">—</span>;
const show = (v: unknown) => (v == null || v === '' ? dash : String(v));

/** dd/mm/yyyy like HRMS. "YYYY-MM-DD" is read as a local date (no timezone shift). */
const formatDate = (d?: string | null) => {
  if (!d) return dash;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const dt = new Date(d);
  return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-GB');
};

/** Employee cell like HRMS: full name, then employee code (or "Staff") small underneath. */
const EmployeeCell: React.FC<{ name: string; code?: string | null }> = ({ name, code }) => (
  <>
    <span className="font-semibold text-slate-900 block">{name}</span>
    <span className="text-slate-400 text-[10px]">{code || 'Staff'}</span>
  </>
);

function ActionsCell<T>({ row, actions }: { row: T; actions: RowActions<T> }) {
  const approve = actions.canApprove(row);
  const edit = actions.canEdit(row);
  const del = actions.canDelete(row);
  if (!approve && !edit && !del) return dash;
  return (
    <div className="inline-flex items-center gap-1">
      {approve && (
        <>
          <button type="button" onClick={() => actions.onApprove(row)} title="Approve Report"
            className="p-1 rounded-sm text-green-600 hover:bg-green-50 transition-colors"><Check size={16} /></button>
          <button type="button" onClick={() => actions.onReject(row)} title="Reject Report"
            className="p-1 rounded-sm text-red-600 hover:bg-red-50 transition-colors"><X size={16} /></button>
        </>
      )}
      {edit && (
        <button type="button" onClick={() => actions.onEdit(row)} title="Edit Entry"
          className="p-1 rounded-sm text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"><Pencil size={14} /></button>
      )}
      {del && (
        <button type="button" onClick={() => actions.onDelete(row)} title="Delete Entry"
          className="p-1 rounded-sm text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={14} /></button>
      )}
    </div>
  );
}

/** Guide §9.4: "09:00 - 17:30" over "(8 hours 30 minutes)", or just "8 hours" without a time range. */
const HoursCell: React.FC<{ row: DSRTask }> = ({ row }) => {
  if (row.hours == null || row.hours === '') return dash;
  const range = formatTimeRange(row.start_time, row.end_time);
  const words = hoursToWords(row.hours);
  if (!range) return <span>{words}</span>;
  return (
    <>
      <span className="block text-xs font-semibold text-slate-900 whitespace-nowrap">{range}</span>
      <span className="text-[10px] text-slate-500 font-normal">({words})</span>
    </>
  );
};

const GroupHeader: React.FC<{ span: number; label: string }> = ({ span, label }) => (
  <TableHead colSpan={span} className="text-center bg-blue-50/80 text-blue-800 border-blue-200/80">
    <span className="inline-flex items-center gap-1.5"><PhoneCall size={14} className="text-blue-600" /> {label}</span>
  </TableHead>
);

const Empty: React.FC<{ cols: number }> = ({ cols }) => (
  <TableRow><TableCell colSpan={cols} className="text-center text-sm text-slate-400">No records found.</TableCell></TableRow>
);

export const DSRHistoryTable: React.FC<{
  kind: DSRType;
  rows: DSRTask[];
  employeeName: string;
  employeeCode?: string | null;
  actions: RowActions<DSRTask>;
}> = ({ kind, rows, employeeName, employeeCode, actions }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead rowSpan={2} className={th} style={{ width: '8%' }}>Date</TableHead>
        <TableHead rowSpan={2} className={th} style={{ width: '12%' }}>Employee</TableHead>
        <TableHead rowSpan={2} className={th} style={{ width: '16%' }}>{kind === 'indoor' ? 'Task Details' : 'Visit Details'}</TableHead>
        {kind === 'indoor' && <TableHead rowSpan={2} className={`${th} text-center`} style={{ width: '9%' }}>Hours</TableHead>}
        {kind === 'indoor' ? <GroupHeader span={6} label="Calling Details" /> : <GroupHeader span={4} label="Contact Details" />}
        <TableHead rowSpan={2} className={`${th} text-center`} style={{ width: '10%' }}>Approval Status</TableHead>
        <TableHead rowSpan={2} className="text-center" style={{ width: '8%' }}>Actions</TableHead>
      </TableRow>
      <TableRow>
        <TableHead className={subTh}>Contact Person</TableHead>
        <TableHead className={subTh}>Contact No</TableHead>
        {kind === 'indoor' ? (
          <>
            <TableHead className={subTh}>Mail Id</TableHead>
            <TableHead className={subTh}>Call for</TableHead>
            <TableHead className={subTh}>Remark / Details</TableHead>
          </>
        ) : (
          // The API has no "location/site" field; region is the closest one (see CHANGES.md).
          <TableHead className={subTh}>Location / Site</TableHead>
        )}
        <TableHead className={subTh}>Next Follow-up</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody className="divide-y divide-slate-200/70 bg-white">
      {rows.length === 0 && <Empty cols={kind === 'indoor' ? 12 : 9} />}
      {rows.map(r => (
        <TableRow key={r.id}>
          <TableCell className={`${td} whitespace-nowrap`}>{formatDate(r.date)}</TableCell>
          <TableCell className={td}><EmployeeCell name={employeeName} code={employeeCode} /></TableCell>
          {kind === 'indoor' ? (
            <TableCell className={`${td} text-slate-900`}>
              {(r.department || r.task_type) && (
                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                  {r.department && <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100">{r.department}</span>}
                  {r.task_type && <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">{r.task_type}</span>}
                </div>
              )}
              <span className="font-medium leading-snug">{r.title || dash}</span>
              {/* whitespace-pre-line: DSRs created from lead logs put the log type, notes and contact on separate lines */}
              {r.description && <p className="text-xs text-slate-600 mt-0.5 whitespace-pre-line">{r.description}</p>}
            </TableCell>
          ) : (
            <TableCell className={`${td} text-slate-900`}>
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                {r.visit_plan && <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">{r.visit_plan}</span>}
                {r.reason_for_visit && <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-100">{r.reason_for_visit}</span>}
                {r.appointment_status && <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] bg-slate-100 text-slate-700 border border-slate-200">{r.appointment_status}</span>}
              </div>
              <span className="font-medium leading-snug">{r.company_name || r.title || dash}</span>
              {r.meeting_output && <p className="text-xs text-slate-600 italic mt-0.5">{r.meeting_output}</p>}
            </TableCell>
          )}
          {kind === 'indoor' && <TableCell className={`${td} text-center`}><HoursCell row={r} /></TableCell>}
          <TableCell className={td}>{show(r.contact_person)}</TableCell>
          <TableCell className={`${td} whitespace-nowrap`}>{show(r.contact_number)}</TableCell>
          {kind === 'indoor' ? (
            <>
              <TableCell className={`${td} break-all`}>{show(r.mail_id)}</TableCell>
              <TableCell className={td}>{show(r.call_for)}</TableCell>
              <TableCell className={td}>{show(r.remarks)}</TableCell>
            </>
          ) : (
            <TableCell className={td}>{show(r.region)}</TableCell>
          )}
          <TableCell className={`${td} whitespace-nowrap`}>{formatDate(r.next_follow_up)}</TableCell>
          <TableCell className={`${td} text-center`}>
            <DSRStatusBadge status={r.status} currentLevel={r.current_level} rejectionReason={r.rejection_reason} />
          </TableCell>
          <TableCell className="text-center whitespace-nowrap align-top"><ActionsCell row={r} actions={actions} /></TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const AMOUNT_HEADERS: Record<typeof EXPENSE_AMOUNT_FIELDS[number], string> = {
  travelling_bus: 'Bus / Train',
  travelling_shared_auto: 'Shared Auto',
  lodging: 'Lodging',
  day_allowance: 'Day Allow.',
  phone: 'Phone',
  material_purchase: 'Material',
  cash_pay_to_other: 'Cash Paid',
};

const rupees = (v: unknown) => {
  const n = Number(v);
  return v == null || v === '' || Number.isNaN(n) ? dash : `₹${n.toLocaleString('en-IN')}`;
};

export const ExpenseHistoryTable: React.FC<{
  rows: ExpenseReport[];
  employeeName: string;
  employeeCode?: string | null;
  actions: RowActions<ExpenseReport>;
}> = ({ rows, employeeName, employeeCode, actions }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className={th}>Date</TableHead>
        <TableHead className={th}>Employee</TableHead>
        <TableHead className={th}>Tour Destination</TableHead>
        <TableHead className={th}>Description & Location</TableHead>
        <TableHead className={th}>Company</TableHead>
        {EXPENSE_AMOUNT_FIELDS.map(f => <TableHead key={f} className={`${th} text-right`}>{AMOUNT_HEADERS[f]}</TableHead>)}
        <TableHead className={`${th} text-right`}>Total</TableHead>
        <TableHead className={`${th} text-center`}>Approval Status</TableHead>
        <TableHead className="text-center">Actions</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody className="divide-y divide-slate-200/70 bg-white">
      {rows.length === 0 && <Empty cols={15} />}
      {rows.map(r => (
        <TableRow key={r.id}>
          <TableCell className={`${td} whitespace-nowrap`}>{formatDate(r.date)}</TableCell>
          <TableCell className={td}><EmployeeCell name={employeeName} code={employeeCode} /></TableCell>
          <TableCell className={td}>{show(r.tour_destination)}</TableCell>
          <TableCell className={td}>{show(r.description)}</TableCell>
          <TableCell className={td}>{show(r.company_name)}</TableCell>
          {EXPENSE_AMOUNT_FIELDS.map(f => <TableCell key={f} className={`${td} text-right whitespace-nowrap`}>{rupees(r[f])}</TableCell>)}
          <TableCell className={`${td} text-right font-semibold text-slate-900 whitespace-nowrap`}>{rupees(r.total)}</TableCell>
          <TableCell className={`${td} text-center`}>
            <DSRStatusBadge status={r.status} currentLevel={r.current_level} rejectionReason={r.rejection_reason} />
          </TableCell>
          <TableCell className="text-center whitespace-nowrap align-top"><ActionsCell row={r} actions={actions} /></TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
