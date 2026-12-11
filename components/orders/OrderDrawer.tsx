import React from 'react';
import { ExternalLink } from 'lucide-react';
import { DetailDrawer, type DrawerField } from '../ui/DetailDrawer';
import { OrderPipeline, STAGE_LABEL } from './OrderPipeline';
import { leadDisplayName, type Order } from '../../lib/marketing-api';

const PAY_LABEL: Record<string, string> = { advance: 'Advance', before_dispatch: 'Before dispatch', after_dispatch: 'After dispatch', after_installation: 'After installation' };
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Quick view of an order from the Orders table: where it is in the pipeline and what has been filled in. */
export const OrderDrawer: React.FC<{ order: Order | null; onClose: () => void; onOpen: (id: number) => void }> = ({ order, onClose, onOpen }) => {
  const lead = order?.lead;
  const t = order;
  const fields: DrawerField[] = order ? [
    { label: 'Order', section: 'Overview', value: order.series || `#${order.id}` },
    { label: 'From lead', section: 'Overview', value: lead ? `${lead.series ? `${lead.series} – ` : ''}${leadDisplayName(lead)}` : '' },
    { label: 'Value', section: 'Overview', value: order.order_value != null ? rupees(Number(order.order_value)) : '' },
    { label: 'Assigned to', section: 'Overview', value: order.assigned_to_username || '' },
    { label: 'Created', section: 'Overview', value: order.created_at ? new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' }) : '' },
    ...(t?.terms_status ? [
      { label: 'Discount', section: 'Order terms', value: t.terms_discount_percent != null ? `${t.terms_discount_percent}%` : '' },
      { label: 'Delivery', section: 'Order terms', value: t.terms_delivery_value ? `${t.terms_delivery_value} weeks` : '' },
      { label: 'Transportation', section: 'Order terms', value: t.terms_transport === 'aureole' ? 'Aureole scope' : t.terms_transport === 'client' ? 'Client scope' : '' },
      { label: 'Payment', section: 'Order terms', value: t.terms_payment_split ? Object.entries(t.terms_payment_split).filter(([, v]) => v > 0).map(([k, v]) => `${PAY_LABEL[k] ?? k} ${v}%`).join(' · ') : '' },
    ] : []),
  ] : [];
  return (
    <DetailDrawer
      open={!!order}
      onClose={onClose}
      title={order ? order.series || `Order #${order.id}` : ''}
      subtitle={order ? (order.stage === 'complete' ? 'All steps done' : `Next: ${STAGE_LABEL[order.stage ?? 'terms']}`) : ''}
      status={order ? { label: order.status_option?.label ?? 'Pending', tone: order.stage === 'complete' ? 'green' : 'blue' } : undefined}
      fields={fields}
      width="36rem"
      footer={order && (
        <button onClick={() => onOpen(order.id)} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"><ExternalLink size={15} /> Open full page</button>
      )}
    >
      {order && (
        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Pipeline</h3>
          <OrderPipeline order={order} />
        </section>
      )}
    </DetailDrawer>
  );
};
