import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { LeadDrawer } from '../../components/leads/LeadDrawer';
import { marketingAPI } from '../../lib/marketing-api';

const lead: any = { id: 5, domain_id: 1, created_by_employee_id: 1, assigned_to_employee_id: 9, quote_number: 'AP/QUOTE-N/001', contact: { first_name: 'Asha' } };
const value = (label: string) => screen.getByText(label).nextElementSibling!.textContent;

test('shows what was saved, a dash for what was not, and nothing to type in', async () => {
  vi.spyOn(marketingAPI, 'getLeadPeople').mockResolvedValue({ belongs_to: 'Komal K', added_by: null, owner: null, referred_by: null });
  render(<LeadDrawer lead={lead} activities={[]} open onClose={() => {}} />);
  expect(await screen.findByText('Komal K')).toBeTruthy();
  expect(value('Quote number')).toBe('AP/QUOTE-N/001');
  expect(value('Owner')).toBe('Employee #9'); // name not known
  expect(value('Region')).toBe('—');
  expect(document.querySelector('input, textarea, select')).toBeNull();
});

test('a won lead shows its won value and PO file, not other files from the log', async () => {
  vi.spyOn(marketingAPI, 'getLeadPeople').mockResolvedValue({ belongs_to: 'Komal K', added_by: null, owner: null, referred_by: null });
  const activities: any[] = [
    { id: 1, to_status_id: 2, attachments: [{ id: 11, file_name: 'drawing.pdf' }] },
    { id: 2, to_status_id: 7, attachments: [{ id: 12, file_name: 'po-55.pdf', title: 'PO File' }] },
  ];
  const onOpenFile = vi.fn();
  render(<LeadDrawer lead={{ ...lead, closed_value: 150000, status_option: { is_final: true, is_lost: false } }} activities={activities} open onClose={() => {}} onOpenFile={onOpenFile} />);
  expect(value('Won value')).toBe('₹1,50,000');
  expect(value('PO file')).toBe('po-55.pdf');
  screen.getByRole('button', { name: 'po-55.pdf' }).click();
  expect(onOpenFile).toHaveBeenCalledWith(2, activities[1].attachments[0]);
});
