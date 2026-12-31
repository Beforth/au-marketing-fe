import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Avatar } from '../befui/avatar';
import { Button } from '../befui/button';
import { Badge } from '../ui/Badge';
import { ConfirmModal } from '../ui/ConfirmModal';
import { useApp } from '../../App';
import { marketingAPI, type Contact, type ContactWorkHistoryItem } from '../../lib/marketing-api';

const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const Row: React.FC<{ company: string; when: string; details?: (string | null | undefined)[]; children?: React.ReactNode }> = ({ company, when, details = [], children }) => (
  <li className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
    <Avatar name={company} shape="square" />
    <div className="min-w-0 flex-1">
      <p className="text-sm font-semibold break-words text-bf-foreground">{company}</p>
      <p className="mt-0.5 text-xs font-normal text-bf-muted-foreground">{when}</p>
      {details.some(Boolean) && <p className="mt-0.5 text-xs font-normal break-words text-bf-muted-foreground">{details.filter(Boolean).join(' · ')}</p>}
    </div>
    {children}
  </li>
);

/** Where the contact works now and where they worked before, with the leads of each old company. */
export const WorkHistory: React.FC<{ contact: Contact; canEdit: boolean }> = ({ contact, canEdit }) => {
  const { showToast } = useApp();
  /** `null` while loading */
  const [past, setPast] = useState<ContactWorkHistoryItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [removing, setRemoving] = useState<ContactWorkHistoryItem | null>(null);

  useEffect(() => {
    let stale = false;
    setPast(null);
    setFailed(false);
    marketingAPI.getContactWorkHistory(contact.id)
      .then((items) => { if (!stale) setPast(items); })
      .catch(() => { if (!stale) setFailed(true); });
    return () => { stale = true; };
  }, [contact.id]);

  const remove = async () => {
    if (!removing) return;
    try {
      await marketingAPI.deleteContactWorkHistory(contact.id, removing.id);
      setPast((items) => items?.filter((h) => h.id !== removing.id) ?? null);
      showToast('Removed from work history', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not remove it', 'error');
    }
    setRemoving(null);
  };

  if (failed) return <p className="text-sm font-normal text-bf-muted-foreground">Could not load the work history.</p>;
  if (!past) return <p className="text-sm font-normal text-bf-muted-foreground">Loading…</p>;
  if (!contact.organization && !past.length) return <p className="text-sm font-normal text-bf-muted-foreground">No company yet.</p>;

  return (
    <>
      <ul className="divide-y divide-bf-border">
        {contact.organization && (
          <Row company={contact.organization.name} when={past[0] ? `Since ${day(past[0].ended_on)}` : 'Works here now'}>
            <Badge variant="success">Now</Badge>
          </Row>
        )}
        {past.map((h) => (
          <Row
            key={h.id}
            company={h.organization?.name ?? '—'}
            when={h.started_on ? `${day(h.started_on)} to ${day(h.ended_on)}` : `Until ${day(h.ended_on)}`}
            details={[h.contact_job_title, h.contact_phone, h.contact_email]}
          >
            <Badge>{h.lead_count === 1 ? '1 lead' : `${h.lead_count} leads`}</Badge>
            {canEdit && h.lead_count === 0 && (
              <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${h.organization?.name ?? 'company'}`} onClick={() => setRemoving(h)}>
                <Trash2 />
              </Button>
            )}
          </Row>
        ))}
      </ul>
      <ConfirmModal
        isOpen={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={remove}
        title="Remove from work history"
        message={`Remove ${removing?.organization?.name ?? 'this company'}? No lead uses it.`}
        confirmLabel="Remove"
        variant="danger"
      />
    </>
  );
};
