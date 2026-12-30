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
