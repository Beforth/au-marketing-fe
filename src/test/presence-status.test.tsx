import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, renderHook, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '../../store';
import { presenceCounts, presenceStatus } from '../../lib/presence-utils';

vi.mock('../../lib/marketing-api', async (orig) => ({
  ...(await orig<typeof import('../../lib/marketing-api')>()),
  marketingAPI: { getPresenceTicket: async () => ({ ticket: 'abc' }) },
}));

class FakeSocket {
  static OPEN = 1;
  static last: FakeSocket | null = null;
  readyState = 0;
  sent: any[] = [];
  onopen: (() => void) | null = null; onmessage: ((e: { data: string }) => void) | null = null; onclose: (() => void) | null = null;
  constructor(public url: string) { FakeSocket.last = this; }
  send(text: string) { this.sent.push(JSON.parse(text)); }
  open() { this.readyState = 1; this.onopen?.(); }
  close() {}
}

describe('status wording and counts', () => {
  it('active, idle and away get their own dot and text', () => {
    expect(presenceStatus({ seconds_ago: 3, idle_seconds: 3, status: 'active' })).toMatchObject({ key: 'active', dot: 'bg-emerald-500', text: 'Active now' });
    expect(presenceStatus({ seconds_ago: 3, idle_seconds: 600, status: 'idle' })).toMatchObject({ key: 'idle', dot: 'bg-amber-400', text: 'Idle 10m' });
    expect(presenceStatus({ seconds_ago: 3, idle_seconds: 7200, status: 'away' })).toMatchObject({ key: 'away', dot: 'bg-slate-300', text: 'Away 2h' });
  });
  it('an older server that sends no status counts everyone as active', () => {
    expect(presenceStatus({ seconds_ago: 4 })).toMatchObject({ key: 'active', dot: 'bg-emerald-500' });
    expect(presenceCounts([{}, { status: 'idle' }, { status: 'away' }, { status: 'away' }])).toEqual({ active: 1, idle: 1, away: 2 });
  });
});

describe('Live Activity cards', () => {
  beforeEach(() => { vi.stubGlobal('WebSocket', FakeSocket); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('shows each person with their status and a summary of how many are active, idle and away', async () => {
    const { LiveActivityPage } = await import('../../pages/LiveActivityPage');
    render(<Provider store={store}><MemoryRouter><LiveActivityPage /></MemoryRouter></Provider>);
    await waitFor(() => expect(FakeSocket.last).not.toBeNull()); // the ticket comes first
    await act(async () => { FakeSocket.last!.open(); });
    const u = (id: number, name: string, status: string, idle: number) => ({ employee_id: id, employee_name: name, page: '/leads', label: null, last_seen_at: 0, seconds_ago: 2, idle_seconds: idle, status });
    await act(async () => { FakeSocket.last!.onmessage?.({ data: JSON.stringify({ users: [u(1, 'Asha Rao', 'active', 3), u(2, 'Ravi K', 'idle', 600), u(3, 'Meena S', 'away', 3600)] }) }); });
    expect(screen.getByText('1 active')).toBeInTheDocument();
    expect(screen.getByText('1 idle · 1 away')).toBeInTheDocument();
    expect(screen.getByText('Idle 10m')).toBeInTheDocument();
    expect(screen.getByText('Away 1h')).toBeInTheDocument();
  });
});

describe('heartbeat reports real activity', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal('WebSocket', FakeSocket); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

  it('sends how long ago the screen was used, and pings at once when the person comes back', async () => {
    const { usePresence } = await import('../../hooks/usePresence');
    renderHook(() => usePresence(), { wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter> });
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    const ws = FakeSocket.last!;
    await act(async () => { ws.open(); });
    expect(ws.sent.at(-1)).toEqual({ type: 'status', page: '/', idle_seconds: 0 }); // on connect: just used it

    await act(async () => { vi.advanceTimersByTime(25_000); });         // 25s of nothing: the timed report says so
    expect(ws.sent.at(-1).idle_seconds).toBe(25);

    await act(async () => { vi.advanceTimersByTime(300_000); });        // 5 more minutes untouched
    const calls = ws.sent.length;
    expect(ws.sent.at(-1).idle_seconds).toBeGreaterThanOrEqual(300);

    await act(async () => { window.dispatchEvent(new Event('mousemove')); }); // back at the desk
    expect(ws.sent.length).toBe(calls + 1);                              // reported straight away
    expect(ws.sent.at(-1).idle_seconds).toBe(0);                         // and now counts as active
  });
});
