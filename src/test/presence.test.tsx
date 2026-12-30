import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '../../store';
import { readFileSync } from 'fs';
import { presencePageLabel, presenceDetailLabel } from '../../lib/presence-utils';
import { announceSave } from '../../lib/activity';
import { openPresencePopup } from '../../lib/presence-label-store';

// ---- page names -------------------------------------------------------------------------------------------------
describe('presence page names', () => {
  it('every screen registered in App.tsx has a readable name (never the raw address)', () => {
    const app = readFileSync('App.tsx', 'utf8');
    const paths = [...app.matchAll(/<Route path="([^"*]+)"/g)].map((m) => m[1]).filter((p) => !p.startsWith('/')); // skip /login, /login-redirect and the layout root "/"
    expect(paths.length).toBeGreaterThan(40);
    const unnamed = paths.map((p) => `/${p.replace(/:[A-Za-z]+/g, '1')}`).filter((url) => presencePageLabel(url) === 'On the app');
    expect(unnamed).toEqual([]);
  });

  it('names a few real examples, keeps the record label, and hides the query string', () => {
    expect(presencePageLabel('/service/work-orders')).toBe('Service · Work Orders');
    expect(presencePageLabel('/contacts/12/edit')).toBe('Editing Contact');
    expect(presencePageLabel('/leads?status_id=5&q=Acme')).toBe('Leads');
    expect(presencePageLabel('/something-new?q=secret')).toBe('On the app');
    expect(presenceDetailLabel('/leads/9/edit', 'Acme Corp')).toBe('Editing Lead — Acme Corp');
    expect(presencePageLabel('/')).toBe('Dashboard');
    expect(presenceDetailLabel('Created lead Acme Corp')).toBe('Created lead Acme Corp');
  });
});

// ---- live feed --------------------------------------------------------------------------------------------------
const getPresenceTicket = vi.fn();
vi.mock('../../lib/marketing-api', async (orig) => ({
  ...(await orig<typeof import('../../lib/marketing-api')>()),
  marketingAPI: { getPresenceTicket: () => getPresenceTicket() },
}));

class FakeSocket {
  static OPEN = 1;
  static all: FakeSocket[] = [];
  static get last() { return FakeSocket.all[FakeSocket.all.length - 1]; }
  readyState = 0;
  sent: any[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  constructor(public url: string, public protocols: string[]) { FakeSocket.all.push(this); }
  send(text: string) { this.sent.push(JSON.parse(text)); }
  close() { this.readyState = 3; }
  open() { this.readyState = 1; this.onopen?.(); }
  push(data: unknown) { this.onmessage?.({ data: JSON.stringify(data) }); }
  drop() { this.readyState = 3; this.onclose?.(); }
}
const asha = { employee_id: 7, employee_name: 'Asha Rao', page: '/leads/9/edit', label: 'Acme', last_seen_at: 0, seconds_ago: 2 };
const flush = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });

describe('presence over the WebSocket', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    getPresenceTicket.mockReset();
    getPresenceTicket.mockResolvedValue({ ticket: 'abc' });
    FakeSocket.all = [];
    vi.stubGlobal('WebSocket', FakeSocket);
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

  const openPage = async () => {
    const { LiveActivityPage } = await import('../../pages/LiveActivityPage');
    render(<Provider store={store}><MemoryRouter><LiveActivityPage /></MemoryRouter></Provider>);
    await flush();
  };

  it('opens with a ticket (no token in the address) and shows the people pushed to it', async () => {
    await openPage();
    expect(FakeSocket.last.url).toMatch(/\/api\/presence\/live$/);
    expect(FakeSocket.last.protocols).toEqual(['ticket', 'abc']);
    await act(async () => { FakeSocket.last.open(); FakeSocket.last.push({ users: [asha] }); });
    expect(FakeSocket.last.sent).toEqual([{ type: 'watch' }]);
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getByText('Editing Lead — Acme')).toBeInTheDocument();
  });

  it('keeps the list and reconnects with a new ticket when the connection drops', async () => {
    await openPage();
    await act(async () => { FakeSocket.last.open(); FakeSocket.last.push({ users: [asha] }); FakeSocket.last.drop(); });
    expect(screen.getByText('Reconnecting…')).toBeInTheDocument();
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();
    await act(async () => { await vi.advanceTimersByTimeAsync(1600); });
    expect(FakeSocket.all).toHaveLength(2);
    expect(getPresenceTicket).toHaveBeenCalledTimes(2);
    await act(async () => { FakeSocket.last.open(); FakeSocket.last.push({ users: [asha] }); });
    expect(screen.queryByText('Reconnecting…')).toBeNull();
  });

  it('says so when the person may not see the list', async () => {
    await openPage();
    await act(async () => { FakeSocket.last.open(); FakeSocket.last.push({ type: 'denied' }); });
    expect(screen.getByText(/do not have permission/)).toBeInTheDocument();
  });

  it('reports the page, an open popup and a save, then the page again', async () => {
    const { usePresence } = await import('../../hooks/usePresence');
    const Tab = () => { usePresence(); return null; };
    const view = render(<MemoryRouter initialEntries={['/contacts?q=secret']}><Tab /></MemoryRouter>);
    await flush();
    const ws = FakeSocket.last;
    await act(async () => { ws.open(); });
    const page = () => ws.sent[ws.sent.length - 1].page;
    expect(page()).toBe('/contacts');
    let close = () => {};
    act(() => { close = openPresencePopup('Add Contact'); });
    expect(page()).toBe('Creating a contact');
    act(() => { announceSave('POST', '/api/contacts/', { first_name: 'Ravi', last_name: 'Shah' }); close(); });
    expect(page()).toBe('Created contact Ravi Shah');
    act(() => announceSave('POST', '/api/leads/9/activities/')); // follow-up save: does not replace it
    expect(page()).toBe('Created contact Ravi Shah');
    await act(async () => { await vi.advanceTimersByTimeAsync(61_000); });
    expect(page()).toBe('/contacts');
    view.unmount(); // signing out closes the socket for good
    expect(ws.readyState).toBe(3);
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(FakeSocket.all).toHaveLength(1);
  });
});
