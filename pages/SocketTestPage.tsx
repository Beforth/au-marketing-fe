import React, { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/befui/badge';
import { ApiError } from '../lib/api';
import { marketingAPI } from '../lib/marketing-api';
import { presenceSocketUrl } from '../lib/presence-socket';
import { useAppSelector } from '../store/hooks';
import { selectUser } from '../store/slices/authSlice';

type State = 'closed' | 'connecting' | 'open';
const STATES = {
  closed: { text: 'Closed', variant: 'default' },
  connecting: { text: 'Connecting', variant: 'warning' },
  open: { text: 'Connected', variant: 'success' },
} as const;

/** What went wrong at the ticket step, in words that say what to do. */
const ticketProblem = (e: unknown) => {
  if (e instanceof ApiError && e.status === 404) return 'Status 404: the API is running old code. Restart or deploy it.';
  return e instanceof Error ? e.message : String(e);
};

/** Connect to the Who's Online WebSocket by hand and watch each step, to tell an old API, a proxy and a permission problem apart. */
export const SocketTestPage: React.FC = () => {
  const user = useAppSelector(selectUser);
  const [state, setState] = useState<State>('closed');
  const [log, setLog] = useState<string[]>([]);
  const socket = useRef<WebSocket | null>(null);
  const run = useRef(0); // a newer Connect, Disconnect or leaving the page makes an older attempt give up
  const pingAt = useRef(0);
  const add = (line: string) => setLog((l) => [...l.slice(-199), `${new Date().toLocaleTimeString('en-GB')}  ${line}`]);
  useEffect(() => () => { run.current += 1; socket.current?.close(); }, []);

  const connect = async () => {
    const mine = ++run.current;
    setState('connecting');
    add('Step 1: asking the API for a ticket');
    let ticket: string;
    try {
      ({ ticket } = await marketingAPI.getPresenceTicket());
    } catch (e) {
      if (mine === run.current) { add(`Failed. ${ticketProblem(e)}`); setState('closed'); }
      return;
    }
    if (mine !== run.current) return;
    add('Ticket received');
    add(`Step 2: connecting to ${presenceSocketUrl()}`);
    const ws = new WebSocket(presenceSocketUrl(), ['ticket', ticket]);
    socket.current = ws;
    let opened = false;
    ws.onopen = () => { opened = true; setState('open'); add('Connected (status 101)'); };
    ws.onmessage = (event) => {
      const text = String(event.data);
      let data: any = null;
      try { data = JSON.parse(text); } catch { /* shown as it came */ }
      if (data?.type === 'pong') add(`Received: pong (${Math.round(performance.now() - pingAt.current)} ms)`);
      else if (data?.type === 'denied') add('Received: no permission to see who is online (presence.view_users)');
      else if (Array.isArray(data?.users)) add(`Received the list: ${data.users.length} online${data.users.length ? ` (${data.users.map((u: any) => u.employee_name).join(', ')})` : ''}`);
      else add(`Received: ${text.slice(0, 500)}`);
    };
    ws.onclose = (event) => {
      if (socket.current === ws) { socket.current = null; setState('closed'); }
      if (event.code === 4401) add('Closed, code 4401: the API did not accept the ticket');
      else if (!opened) add(`Failed, code ${event.code}: the ticket worked but the WebSocket did not. Usually the server's nginx is blocking it.`);
      else add(`Closed, code ${event.code}`);
    };
  };

  const send = (type: 'ping' | 'watch') => {
    if (type === 'ping') pingAt.current = performance.now();
    socket.current?.send(JSON.stringify({ type }));
    add(type === 'ping' ? 'Sent: ping' : 'Sent: watch the list');
  };

  if (!user) return null;
  if (!user.is_superuser) return <Navigate to="/" replace />;

  return (
    <PageLayout
      title="Socket Test"
      description="Check that the live connection reaches the server."
      breadcrumbs={[{ label: 'Live Activity', href: '/live-activity' }, { label: 'Socket Test' }]}
    >
      <Card>
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => void connect()} disabled={state !== 'closed'}>Connect</Button>
            <Button variant="outline" onClick={() => send('ping')} disabled={state !== 'open'}>Send ping</Button>
            <Button variant="outline" onClick={() => send('watch')} disabled={state !== 'open'}>Get online list</Button>
            <Button variant="outline" onClick={() => socket.current?.close()} disabled={state !== 'open'}>Disconnect</Button>
            <Button variant="ghost" onClick={() => setLog([])} disabled={!log.length}>Clear log</Button>
            <Badge variant={STATES[state].variant} className="ml-auto">{STATES[state].text}</Badge>
          </div>
          <pre role="log" aria-label="Connection log" className="h-80 overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-secondary p-3 font-mono text-xs text-foreground">
            {log.join('\n') || 'Press Connect, then Send ping. You should see pong.'}
          </pre>
        </div>
      </Card>
    </PageLayout>
  );
};
