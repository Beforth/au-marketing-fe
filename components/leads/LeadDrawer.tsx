import React, { useEffect, useState } from 'react';
import { DetailDrawer, DrawerField } from '../ui/DetailDrawer';
import {
  marketingAPI, Lead, LeadActivity, LeadPeople, leadDisplayName, leadDisplayCompany, leadDisplayEmail, leadDisplayPhone, leadPoFiles, LeadActivityAttachment,
} from '../../lib/marketing-api';

const rupees = (n?: number | string | null) => (n == null || n === '' ? '' : `₹${Number(n).toLocaleString('en-IN')}`);
const when = (d?: string | null, time = false) => (d ? new Date(d).toLocaleString('en-IN', {
  timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', ...(time && { hour: 'numeric', minute: '2-digit' }),
}) : '');

/** Read-only look at everything saved on a lead. Empty fields show a dash, so it is easy to see what is missing. */
export const LeadDrawer: React.FC<{ lead: Lead | null; activities: LeadActivity[]; statusLabel?: string; open: boolean; onClose: () => void; onEdit?: () => void; onOpenFile?: (activityId: number, att: LeadActivityAttachment) => void }> = ({ lead, activities, statusLabel, open, onClose, onEdit, onOpenFile }) => {
  const [people, setPeople] = useState<LeadPeople | null | 'failed'>(null);
  useEffect(() => {
    if (!open || !lead) return;
    let live = true;
    setPeople(null);
    marketingAPI.getLeadPeople(lead.id).then((p) => live && setPeople(p)).catch(() => live && setPeople('failed'));
    return () => { live = false; };
  }, [open, lead]);

  const person = (key: keyof LeadPeople, fallback?: string | null) =>
    people === null ? 'Loading…' : (people !== 'failed' && people[key]) || fallback || (people === 'failed' ? 'Could not load' : '');
  const contact = lead?.contact;
  const org = contact?.organization;
  const plant = lead?.plant || contact?.plant;
  const through = lead?.through_contact;
  const referredBy = !lead ? ''
    : through ? [through.contact_person_name || [through.first_name, through.last_name].filter(Boolean).join(' '), through.organization?.name].filter(Boolean).join(', ')
    : lead.referred_by_employee_id ? person('referred_by', `Employee #${lead.referred_by_employee_id}`)
    : lead.referred_by_customer?.company_name;
  const firstEnquiry = activities.filter((a) => a.inquiry_number).map((a) => a.activity_date).sort()[0];
  const quotations = activities.flatMap((a) => a.attachments ?? []).filter((q) => q.is_quotation)
    .map((q) => [q.quotation_number, rupees(q.quote_value), q.file_name || 'No file yet'].filter(Boolean).join(' · '));

  const isWon = !!lead?.status_option?.is_final && !lead.status_option.is_lost;
  const poFiles = isWon ? leadPoFiles(activities) : [];

  const fields: DrawerField[] = lead ? [
    ...(isWon ? [
      { section: 'Won', label: 'Won value', value: rupees(lead.closed_value) },
      { section: 'Won', label: 'Won on', value: when(lead.closed_at) },
      { section: 'Won', label: 'PO file', value: poFiles.length ? <span className="block space-y-1">{poFiles.map(({ att, activity }) => (
        att.media_exists === false || !onOpenFile
          ? <span key={att.id} className="block">{att.file_name}{att.media_exists === false && ' (file missing)'}</span>
          : <button key={att.id} type="button" className="block text-left font-medium text-blue-600 hover:underline" onClick={() => onOpenFile(activity.id, att)}>{att.file_name}</button>
      ))}</span> : 'No PO file' },
    ] : []),
    { section: 'Contact', label: 'Name', value: [contact?.title, leadDisplayName(lead)].filter(Boolean).join(' ') },
    { section: 'Contact', label: 'Designation', value: contact?.contact_job_title },
    { section: 'Contact', label: 'Phone', value: leadDisplayPhone(lead) },
    { section: 'Contact', label: 'Email', value: leadDisplayEmail(lead) },
    { section: 'Organization', label: 'Company', value: leadDisplayCompany(lead) },
    { section: 'Organization', label: 'Industry', value: org?.industry },
    { section: 'Organization', label: 'Size', value: org?.organization_size },
    { section: 'Organization', label: 'Website', value: org?.website },
    { section: 'Organization', label: 'Plant', value: plant?.plant_name },
    { section: 'Organization', label: 'Address', value: plant && [plant.address_line1, plant.address_line2, plant.city, plant.state, plant.postal_code, plant.country].filter(Boolean).join(', ') },
    { section: 'Enquiry', label: 'Through', value: lead.lead_through_option?.label },
    { section: 'Enquiry', label: 'Referred by', value: referredBy },
    { section: 'Enquiry', label: 'Exhibition', value: lead.exhibition_name },
    { section: 'Enquiry', label: 'First enquiry', value: when(firstEnquiry, true) },
    { section: 'Enquiry', label: 'Potential value', value: rupees(lead.potential_value) },
    { section: 'Enquiry', label: 'Expected closing date', value: when(lead.expected_closing_date) },
    { section: 'Quotation', label: 'Quote number', value: lead.quote_number },
    { section: 'Quotation', label: 'Quote value', value: rupees(lead.quote_value) },
    { section: 'Quotation', label: 'Quotation files', value: quotations.length ? <span className="block space-y-1">{quotations.map((q, i) => <span key={i} className="block">{q}</span>)}</span> : '' },
    { section: 'Domain & region', label: 'Domain', value: lead.domain?.name },
    { section: 'Domain & region', label: 'Region', value: lead.region?.name },
    { section: 'People', label: 'Lead belongs to', value: person('belongs_to', lead.created_by_username) },
    { section: 'People', label: 'Owner', value: lead.assigned_to_employee_id ? person('owner', `Employee #${lead.assigned_to_employee_id}`) : '' },
    { section: 'People', label: 'Added on behalf by', value: lead.on_behalf_of_by_employee_id ? person('added_by', lead.on_behalf_of_by_username) : '' },
    { section: 'Other', label: 'Lead number', value: lead.series },
    { section: 'Other', label: 'Next follow-up', value: when(lead.next_follow_up_at, true) },
    ...(isWon ? [] : [
      { section: 'Other', label: 'Closed value', value: rupees(lead.closed_value) },
      { section: 'Other', label: 'Closed on', value: when(lead.closed_at) },
    ]),
    { section: 'Other', label: 'Created', value: when(lead.created_at, true) },
    { section: 'Other', label: 'Last changed', value: when(lead.updated_at, true) },
    { section: 'Notes', label: 'Additional notes', value: lead.notes && <span className="block whitespace-pre-line">{lead.notes}</span> },
  ] : [];

  return (
    <DetailDrawer
      open={open && !!lead}
      onClose={onClose}
      title={lead ? leadDisplayName(lead) : ''}
      subtitle={lead ? leadDisplayCompany(lead) : ''}
      status={statusLabel ? { label: statusLabel, tone: 'blue' } : undefined}
      fields={fields}
      onEdit={onEdit}
    />
  );
};
