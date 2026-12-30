import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ApiError } from '../../lib/api';
import { SocketTestPage } from '../../pages/SocketTestPage';

const getPresenceTicket = vi.fn();
vi.mock('../../lib/marketing-api', async (orig) => ({
  ...(await orig<typeof import('../../lib/marketing-api')>()),
  marketingAPI: { getPresenceTicket: () => getPresenceTicket() },
}));

class FakeSocket {
  static last: FakeSocket;
  sent: string[] = [];
  onopen?: () => void; onmessage?: (e: { data: string }) => void; onclose?: (e: { code: number }) => void;
  constructor(public url: string, public protocols: string[]) { FakeSocket.last = this; }
  send(text: string) { this.sent.push(text); }
  close() { this.onclose?.({ code: 1000 }); }
}

const open = (is_superuser: boolean) => render(
  <Provider store={configureStore({ reducer: { auth: () => ({ user: { id: 1, is_superuser }, permissions: [] }) as any } })}>
    <MemoryRouter initialEntries={['/socket-test']}>
      <Routes><Route path="/" element={<p>home</p>} /><Route path="/socket-test" element={<SocketTestPage />} /></Routes>
    </MemoryRouter>
  </Provider>
);
const press = (name: string) => act(async () => { fireEvent.click(screen.getByRole('button', { name })); });
const log = () => screen.getByRole('log').textContent;

describe('Socket Test page', () => {
  beforeEach(() => { getPresenceTicket.mockReset().mockResolvedValue({ ticket: 'abc' }); vi.stubGlobal('WebSocket', FakeSocket); });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it('connects, answers a ping, shows the list and disconnects', async () => {
    open(true);
    await press('Connect');
    expect(FakeSocket.last.protocols).toEqual(['ticket', 'abc']);
    act(() => FakeSocket.last.onopen!());
    await press('Send ping');
    await press('Get online list');
    expect(FakeSocket.last.sent).toEqual(['{"type":"ping"}', '{"type":"watch"}']);
    act(() => { FakeSocket.last.onmessage!({ data: '{"type":"pong"}' }); FakeSocket.last.onmessage!({ data: '{"users":[{"employee_name":"Asha"}]}' }); });
    expect(log()).toMatch(/Connected \(status 101\)[\s\S]*pong[\s\S]*1 online \(Asha\)/);
    await press('Disconnect');
    expect(screen.getByText('Closed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Connect' })).toBeEnabled();
  });

  it('tells an old API and a blocked WebSocket apart', async () => {
    open(true);
    getPresenceTicket.mockRejectedValueOnce(new ApiError(404, 'Not Found'));
    await press('Connect');
    expect(log()).toMatch(/old code/);
    await press('Connect');
    act(() => FakeSocket.last.onclose!({ code: 1006 }));
    expect(log()).toMatch(/code 1006.*nginx/);
  });

  it('is only for super admins', () => {
    open(false);
    expect(screen.getByText('home')).toBeInTheDocument();
  });
});
