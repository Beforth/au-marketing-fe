import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

let auth: any;
vi.mock('../../store/hooks', () => ({ useAppDispatch: () => vi.fn(), useAppSelector: (f: any) => f({ auth }) }));
vi.mock('../../App', () => ({ useApp: () => ({ showToast: vi.fn() }) }));
import { ClosedStrip, MaintenanceGate } from '../../components/MaintenanceGate';
import { MaintenanceSetting } from '../../components/settings/MaintenanceSetting';
import { marketingAPI } from '../../lib/marketing-api';
import { backWhen, indiaDay, timeLeft } from '../../lib/maintenance';

const closed = { closed: true, back_from: '2027-01-02', back_to: '2027-01-03T18:00' };
const open = (url: string) => render(<MemoryRouter initialEntries={[url]}><MaintenanceGate><p>the app</p></MaintenanceGate></MemoryRouter>);
const TITLE = "We're cleaning up our data";

describe('closed screen', () => {
  beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); auth = { user: null, isLoading: false }; });

  it('shows on every link, before login and for a signed-in person', async () => {
    vi.spyOn(marketingAPI, 'getMaintenance').mockResolvedValue(closed);
    for (const [url, user] of [['/leads', null], ['/login', null], ['/orders/5', { id: 2, is_staff: true }], ['/login?admin', { id: 2 }]] as const) {
      auth = { user, isLoading: false };
      const { unmount } = open(url);
      expect(await screen.findByText(TITLE)).toBeInTheDocument();
      expect(screen.queryByText('the app')).toBeNull();
      unmount();
      localStorage.clear();
    }
  });

  it('lets super admins in, and the admin login page', async () => {
    localStorage.setItem('maintenance', JSON.stringify(closed));
    vi.spyOn(marketingAPI, 'getMaintenance').mockResolvedValue(closed);
    const { unmount } = open('/login?admin');
    expect(screen.getByText('the app')).toBeInTheDocument();
    unmount();
    auth = { user: { id: 1, is_superuser: true }, isLoading: false };
    open('/leads');
    expect(screen.getByText('the app')).toBeInTheDocument();
  });

  it('closes when the server refuses a request, and opens by itself', async () => {
    const get = vi.spyOn(marketingAPI, 'getMaintenance').mockResolvedValue({ ...closed, closed: false });
    auth = { user: { id: 2 }, isLoading: false };
    open('/leads');
    expect(screen.getByText('the app')).toBeInTheDocument();
    get.mockResolvedValue(closed);
    window.dispatchEvent(new CustomEvent('marketing:closed'));
    await screen.findByText(TITLE);
    get.mockResolvedValue({ ...closed, closed: false });
    window.dispatchEvent(new CustomEvent('marketing:closed'));
    await waitFor(() => expect(screen.getByText('the app')).toBeInTheDocument());
  });

  it('days and hours follow India time', () => {
    expect(backWhen('2027-01-02', '2027-01-03T18:00')).toBe('2–3 January, by 6:00 pm');
    expect(backWhen('2027-01-31', '2027-02-02T09:30')).toBe('31 January – 2 February, by 9:30 am');
    expect(backWhen('2027-01-03', '2027-01-03T18:00')).toBe('3 January, by 6:00 pm');
    expect(timeLeft('2027-01-03T18:00', Date.parse('2026-12-31T16:30:01+05:30'))).toEqual({ days: 3, hours: 1, minutes: 29, seconds: 59 });
    expect(timeLeft('2027-01-03T18:00', Date.parse('2027-01-03T18:00:00+05:30'))).toBeNull();
    expect(indiaDay(2, Date.parse('2026-12-31T23:30:00+05:30'))).toBe('2027-01-02');
  });
});

describe('Settings > Maintenance', () => {
  beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); auth = { user: { id: 1, is_superuser: true }, isLoading: false }; });
  const show = () => render(<MemoryRouter><MaintenanceGate><ClosedStrip /><MaintenanceSetting /></MaintenanceGate></MemoryRouter>);

  it('closes only after confirming, then opens again', async () => {
    vi.spyOn(marketingAPI, 'getMaintenance').mockResolvedValue({ closed: false, back_from: null, back_to: null });
    const save = vi.spyOn(marketingAPI, 'saveMaintenance').mockImplementation(async (d) => d);
    show();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Close the app' }));
    await screen.findByText('The app is closed for everyone except super admins.');
    expect(save).toHaveBeenLastCalledWith({ closed: true, back_from: indiaDay(2), back_to: `${indiaDay(3)}T18:00` });
    fireEvent.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled());
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ closed: false })));
    await waitFor(() => expect(screen.queryByText('The app is closed for everyone except super admins.')).toBeNull());
  });
});
