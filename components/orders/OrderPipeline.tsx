/**
 * The order pipeline in "pipes": Terms approved → Drawing → Advance → Work order → Jobs.
 * Each pipe fills in only when that information is actually filled in on the order (nothing moves by hand).
 */
import React from 'react';
import { cn } from '../../lib/utils';
import type { Order } from '../../lib/marketing-api';

type PipeState = 'done' | 'working' | 'todo';
export interface Pipe { key: string; label: string; state: PipeState; note: string }

export const orderPipes = (o: Pick<Order, 'terms_status' | 'setup_drawing_approved' | 'setup_advance_received' | 'work_order_count' | 'job_count'>): Pipe[] => [
  { key: 'terms', label: 'Terms', state: o.terms_status === 'approved' ? 'done' : o.terms_status === 'pending' ? 'working' : 'todo',
    note: o.terms_status === 'approved' ? 'Approved' : o.terms_status === 'pending' ? 'Waiting for approval' : o.terms_status === 'sent_back' ? 'Sent back' : 'Not sent yet' },
  // Yes and No are both answers: the step is done once it has been answered
  { key: 'drawing', label: 'Drawing', state: o.setup_drawing_approved != null ? 'done' : 'todo', note: o.setup_drawing_approved ? 'Client approved' : o.setup_drawing_approved === false ? 'Not approved yet' : 'Not answered' },
  { key: 'advance', label: 'Advance', state: o.setup_advance_received != null ? 'done' : 'todo', note: o.setup_advance_received ? 'Received' : o.setup_advance_received === false ? 'Not received' : 'Not answered' },
  { key: 'work_order', label: 'Work order', state: (o.work_order_count ?? 0) > 0 ? 'done' : 'todo', note: (o.work_order_count ?? 0) > 0 ? `${o.work_order_count} created` : 'Not created' },
  { key: 'jobs', label: 'Jobs', state: (o.job_count ?? 0) > 0 ? 'done' : 'todo', note: (o.job_count ?? 0) > 0 ? `${o.job_count} added` : 'None yet' },
];

export const STAGE_LABEL: Record<string, string> = {
  terms: 'Terms approval', drawing: 'Drawing', advance: 'Advance', work_order: 'Work order', jobs: 'Jobs', complete: 'Complete',
};

const PIPE_COLOR: Record<PipeState, string> = { done: 'bg-emerald-500', working: 'bg-amber-400', todo: 'bg-slate-200' };

/** `compact` = small bars for the table (labels on hover); default = bars with labels for the drawer. */
export const OrderPipeline: React.FC<{ order: Order; compact?: boolean }> = ({ order, compact }) => {
  const pipes = orderPipes(order);
  return (
    <div className={cn('flex gap-1', compact ? 'w-52' : 'w-full gap-1.5')}>
      {pipes.map((p) => (
        <div key={p.key} className="min-w-0 flex-1" title={`${p.label}: ${p.note}`}>
          <div className={cn('rounded-full', compact ? 'h-2' : 'h-2.5', PIPE_COLOR[p.state])} />
          {!compact && (
            <div className="mt-1.5">
              <div className={cn('truncate text-xs font-semibold', p.state === 'todo' ? 'text-slate-500' : 'text-slate-900')}>{p.label}</div>
              <div className="truncate text-xs text-slate-500">{p.note}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
