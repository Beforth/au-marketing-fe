import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MarkWonModal } from '../../components/leads/MarkWonModal';

const markLeadWon = vi.fn(), showToast = vi.fn(), onWon = vi.fn(), onClose = vi.fn();
vi.mock('../../App', () => ({ useApp: () => ({ showToast }) }));
vi.mock('../../lib/marketing-api', async (orig) => ({
  ...(await orig<typeof import('../../lib/marketing-api')>()),
  marketingAPI: { markLeadWon: (...a: any[]) => markLeadWon(...a) },
}));

const po = new File(['po'], 'a.pdf', { type: 'application/pdf' });
const submit = () => screen.getByRole('button', { name: 'Submit' }) as HTMLButtonElement;
const fill = () => {
  render(<MarkWonModal leadId={7} statusId={3} canBackdate={false} onClose={onClose} onWon={onWon} />);
  fireEvent.change(screen.getByPlaceholderText('e.g. 50,000'), { target: { value: '5000' } });
  expect(submit().disabled).toBe(true); // no PO yet
  fireEvent.change(screen.getByLabelText('PO file (required)'), { target: { files: [po] } });
  fireEvent.click(submit());
};

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe('MarkWonModal', () => {
  it('sends the value and the PO in one request', async () => {
    markLeadWon.mockResolvedValue({ id: 7 });
    fill();
    await waitFor(() => expect(onWon).toHaveBeenCalledWith({ id: 7 }));
    expect(markLeadWon.mock.calls[0].slice(0, 2)).toEqual([7, { statusId: 3, closedValue: 5000, closedAt: undefined, po }]);
  });

  it('stays open with the file when saving fails', async () => {
    markLeadWon.mockRejectedValue(new Error('Disk full'));
    fill();
    await waitFor(() => expect(showToast).toHaveBeenCalledWith('Disk full', 'error'));
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByText('a.pdf')).toBeTruthy();
    expect(submit().disabled).toBe(false);
  });
});
