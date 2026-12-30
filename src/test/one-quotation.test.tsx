import React from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { marketingAPI } from '../../lib/marketing-api';
import { GenerateNumberButton, RollingNumber } from '../../components/ui/GenerateNumber';
import { LeadFormPage } from '../../pages/LeadFormPage';

vi.mock('lottie-react', () => ({ default: () => null })); // needs a canvas

// One lead, one quotation: nothing on the lead page may offer a second one, except on older leads.
const auth = {
  isAuthenticated: true, isLoading: false, token: 't', user: { id: 1, username: 'sam', is_superuser: true }, employee: { id: 1 }, roles: [], error: null,
  permissions: ['marketing.view_lead', 'marketing.create_lead', 'marketing.edit_lead', 'marketing.admin'],
};
const quote = (id: number, quotation_number: string, file_name: string | null = 'q.pdf') =>
  ({ id, quotation_number, file_name, is_quotation: true, media_exists: !!file_name, quote_value: 500000 });
const enquiry = (attachments: unknown[]) =>
  [{ id: 9, lead_id: 5, activity_type: 'system_quote', title: 'Inquiry 0', inquiry_number: 0, activity_date: '2026-12-30T10:00:00Z', created_at: '2026-12-30T10:00:00Z', created_by_employee_id: 1, attachments }];

const spies: Record<string, ReturnType<typeof vi.fn>> = {};
const mock = (name: string, value: unknown) => { spies[name] = vi.spyOn(marketingAPI as any, name).mockResolvedValue(value) as any; };

beforeEach(() => {
  // every other call answers with an empty list
  for (const name of Object.getOwnPropertyNames(Object.getPrototypeOf(marketingAPI))) {
    if (name !== 'constructor') vi.spyOn(marketingAPI as any, name).mockResolvedValue(Object.assign([], { items: [], total: 0 }));
  }
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const open = (path: string, lead?: object, activities: unknown[] = []) => {
  if (lead) {
    mock('getLead', { id: 5, domain_id: 1, status_id: 1, created_by_employee_id: 1, contact: { id: 1, first_name: 'Asha' }, ...lead });
    mock('getLeadActivities', activities);
  }
  mock('uploadLeadActivityAttachments', []);
  render(
    <Provider store={configureStore({ reducer: { auth: () => auth, organizationPlants: () => ({ byOrgId: {}, loading: {} }) } as any })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/leads/new" element={<LeadFormPage />} />
          <Route path="/leads/:id/edit" element={<LeadFormPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

test('a new lead takes one quotation, with no list to add more', async () => {
  open('/leads/new');
  expect(await screen.findByText('Quotation (optional)')).toBeTruthy();
  expect(screen.queryByText('Add to list')).toBeNull();
});

test('Generate turns into Generated once there is a number', () => {
  const onClick = vi.fn();
  const button = (done: boolean) => <GenerateNumberButton busy={false} done={done} disabled={false} onClick={onClick} />;
  const { rerender } = render(button(false));
  fireEvent.click(screen.getByText('Generate quote number'));
  rerender(button(true));
  fireEvent.click(screen.getByText('Generated'));
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('the rolling number ends on the real number', async () => {
  const { container } = render(<RollingNumber value="AP/QUOTE-N/001" />);
  expect(container.querySelector('.sr-only')!.textContent).toBe('AP/QUOTE-N/001'); // screen readers never hear the roll
  await waitFor(() => expect(container.querySelector('[aria-hidden]')!.textContent).toBe('AP/QUOTE-N/001'), { timeout: 2000 });
});

test('a lead with its quotation can only revise it, without asking which', async () => {
  open('/leads/5/edit', { one_quotation_only: true, quote_number: 'Q-1' }, enquiry([quote(1, 'Q-1')]));
  fireEvent.click(await screen.findByText('Revise quotation'));
  expect(screen.queryByText('Add another quotation')).toBeNull();
  expect(screen.queryByText('Which quotation?')).toBeNull();
  expect(screen.queryByText('This file is for:')).toBeNull();
  expect(screen.queryByText('Change')).toBeNull();
  expect(screen.getByText('Q-1(rev1)')).toBeTruthy();

  const upload = screen.getByText('Upload').closest('button')!;
  const box = upload.closest('.rounded-lg.border')!;
  const file = new File(['x'], 'new.pdf', { type: 'application/pdf' });
  fireEvent.change(box.querySelector('input[type=file]')!, { target: { files: [file] } });
  fireEvent.change(screen.getByPlaceholderText('Quote Value (₹) *'), { target: { value: '450000' } });
  fireEvent.click(upload);
  await waitFor(() => expect(spies.uploadLeadActivityAttachments).toHaveBeenCalled());
  const args = spies.uploadLeadActivityAttachments.mock.calls[0];
  expect(args.slice(0, 5)).toEqual([5, 9, [file], ['quotation'], ['Q-1']]);
  expect(args[7]).toBe(true);
  expect(args[8]).toEqual([450000]);
});

test('the number can be changed while it has no file', async () => {
  open('/leads/5/edit', { one_quotation_only: true, quote_number: 'Q-1' }, enquiry([quote(1, 'Q-1', null)]));
  expect(await screen.findByText('Attach quotation file')).toBeTruthy();
  expect(screen.getByText('Change')).toBeTruthy();
});

test('an older lead keeps everything it had', async () => {
  open('/leads/5/edit', { one_quotation_only: false, quote_number: 'Q-1' }, enquiry([quote(1, 'Q-1'), quote(2, 'Q-2')]));
  fireEvent.click(await screen.findByText('Add another quotation'));
  expect(screen.getByText('This file is for:')).toBeTruthy();
  expect(screen.getByText('Change')).toBeTruthy();
  expect(screen.queryByText('Revise quotation')).toBeNull();
});

test('the first quotation is saved in one step, with the number the server gave', async () => {
  open('/leads/5/edit', { one_quotation_only: true, quote_number: null });
  const save = (await screen.findByText('Save quotation')).closest('button')!;
  const box = save.closest('.rounded-xl')!;
  expect(box.textContent).not.toContain('Add to list');
  mock('updateLead', { id: 5, one_quotation_only: true, quote_number: 'Q-77' });
  mock('getLeadActivities', enquiry([]));
  const file = new File(['x'], 'q.pdf', { type: 'application/pdf' });
  fireEvent.change(box.querySelector('input[type=file]')!, { target: { files: [file] } });
  fireEvent.change(screen.getByLabelText('Or type manually'), { target: { value: 'Q-7' } });
  expect(save.disabled).toBe(true); // the value is required
  fireEvent.change(screen.getByLabelText('Quote Value (₹)'), { target: { value: '100' } });
  fireEvent.click(save);
  await waitFor(() => expect(spies.uploadLeadActivityAttachments).toHaveBeenCalled());
  expect(spies.updateLead).toHaveBeenCalledWith(5, { quote_number: 'Q-7' });
  expect(spies.uploadLeadActivityAttachments.mock.calls[0].slice(0, 5)).toEqual([5, 9, [file], ['quotation'], ['Q-77']]);
});
