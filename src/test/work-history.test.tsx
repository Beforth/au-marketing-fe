import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

vi.mock('../../App', () => ({ useApp: () => ({ showToast: vi.fn() }) }));
import { WorkHistory } from '../../components/database/WorkHistory';
import { marketingAPI, type Contact } from '../../lib/marketing-api';

const aditya = { id: 1, organization: { id: 2, name: 'Beforth' } } as Contact;
const past = (id: number, name: string, lead_count: number, started_on: string | null, ended_on: string) =>
  ({ id, organization_id: id, organization: { id, name }, lead_count, started_on, ended_on, contact_email: 'a@old.example' });

describe('WorkHistory', () => {
  beforeEach(() => { vi.restoreAllMocks(); });

  it('shows the current company first, then the old ones with dates and leads', async () => {
    vi.spyOn(marketingAPI, 'getContactWorkHistory').mockResolvedValue([past(9, 'Aureole', 200, null, '2026-12-26')] as never);
    render(<WorkHistory contact={aditya} canEdit />);
    await screen.findByText('Aureole');
    const rows = screen.getAllByRole('listitem').map((r) => r.textContent);
    expect(rows[0]).toContain('BeforthSince 26 Dec 2026Now');
    expect(rows[1]).toContain('Until 26 Dec 2026');
    expect(rows[1]).toContain('200 leads');
    expect(screen.queryByLabelText('Remove Aureole')).toBeNull();
  });

  it('only a company without leads can be removed, after confirming', async () => {
    vi.spyOn(marketingAPI, 'getContactWorkHistory').mockResolvedValue([past(8, 'XYZ', 0, '2026-12-26', '2026-12-27')] as never);
    const del = vi.spyOn(marketingAPI, 'deleteContactWorkHistory').mockResolvedValue();
    render(<WorkHistory contact={aditya} canEdit />);
    fireEvent.click(await screen.findByLabelText('Remove XYZ'));
    expect(del).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.queryByText('XYZ')).toBeNull());
    expect(del).toHaveBeenCalledWith(1, 8);
  });
});
