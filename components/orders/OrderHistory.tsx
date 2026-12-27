/** Read-only history of an order (status changes, notes, files) as a simple timeline. */
import React from 'react';
import { ArrowRight, Download, History, MessageSquare, Repeat } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge as BefBadge } from '../befui/badge';
import { Button as BefButton } from '../befui/button';
import type { OrderActivity } from '../../lib/marketing-api';

const TYPE_LABEL: Record<string, string> = { note: 'Note', call: 'Call', email: 'Email', meeting: 'Meeting', order_status_change: 'Status change' };
const initials = (n: string) => (n.trim().split(/\s+/).map((p) => p[0]).slice(0, 2).join('') || '?').toUpperCase();

export const OrderHistory: React.FC<{ activities: OrderActivity[]; onDownload: (activityId: number, attId: number, fileName: string) => void }> = ({ activities, onDownload }) => (
  <Card className="mb-6">
    <div className="mb-4 flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-full bg-bf-primary-soft text-bf-primary"><History size={20} /></span>
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-semibold text-slate-900">History</h3>
        <p className="text-sm text-slate-500">Everything that happened on this order.</p>
      </div>
      {activities.length > 0 && <BefBadge>{activities.length}</BefBadge>}
    </div>

    {activities.length === 0 ? (
      <p className="text-[15px] text-slate-600">No history yet.</p>
    ) : (
      <ol className="relative ml-5 border-l border-bf-border">
        {activities.map((a) => {
          const who = a.created_by_name || a.created_by_username || '—';
          const isStatus = !!(a.from_status_name || a.to_status_name);
          const text = a.description && !(isStatus && /^This order was moved/i.test(a.description)) ? a.description : '';
          return (
            <li key={a.id} className="relative pb-3 pl-7 last:pb-0">
              <span className="absolute -left-[15px] top-2.5 grid size-7 place-items-center rounded-full border border-bf-border bg-bf-background text-bf-primary">
                {isStatus ? <Repeat size={14} /> : <MessageSquare size={14} />}
              </span>
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 transition-colors hover:border-blue-200 hover:bg-blue-50/30">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">{isStatus ? 'Status changed' : a.title}</span>
                <BefBadge variant={isStatus ? 'primary' : 'default'}>{TYPE_LABEL[a.activity_type] ?? a.activity_type}</BefBadge>
                {a.inquiry_number != null && <span className="text-xs text-slate-500">#{a.inquiry_number}</span>}
              </div>
              {isStatus && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <BefBadge>{a.from_status_name || '—'}</BefBadge>
                  <ArrowRight size={14} className="text-slate-400" />
                  <BefBadge variant="success">{a.to_status_name || '—'}</BefBadge>
                </div>
              )}
              {text && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{text}</p>}
              {(a.attachments ?? []).length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {a.attachments!.map((att) => (
                    <BefButton key={att.id} variant="outline" size="xs" onClick={() => onDownload(a.id, att.id, att.file_name)}><Download /> {att.title || att.file_name}</BefButton>
                  ))}
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="grid size-5 place-items-center rounded-full bg-bf-primary-soft text-[10px] font-semibold text-bf-primary">{initials(who)}</span>
                <span className="font-medium text-slate-700">{who}</span>
                <span>·</span>
                <span>{new Date(a.activity_date).toLocaleString()}</span>
              </div>
              </div>
            </li>
          );
        })}
      </ol>
    )}
  </Card>
);
