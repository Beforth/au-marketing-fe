// The one WebSocket of this tab for Who's Online (server side: au-marketing-api/app/routers/presence.py, /live).
// It reports what the person is doing and, while someone looks at the list, receives it. It opens with a
// one-minute ticket, so the login token never appears in an address.
import { API_CONFIG } from './api';
import { marketingAPI, PresenceUser } from './marketing-api';

export type PresenceMessage =
  | { type: 'status'; page: string; label?: string; idle_seconds: number }
  | { type: 'watch' }
  | { type: 'unwatch' };

interface Handlers {
  onOpen?: () => void;
  onDown?: () => void;
  onUsers?: (users: PresenceUser[]) => void;
  onDenied?: () => void;
}

const MAX_RETRY_MS = 30_000;
const STABLE_MS = 10_000; // a connection that lasted this long worked, so the next retry starts from 1s again
const users = new Set<Handlers>();
let socket: WebSocket | null = null;
let timer: number | undefined;
let attempts = 0;
let generation = 0; // goes up when everyone has left, so a connect still waiting for its ticket gives up

export const presenceSocketUrl = () => `${API_CONFIG.BASE_URL.replace(/^http/, 'ws')}/api/presence/live`;

export function sendPresence(message: PresenceMessage): void {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
}

function retry() {
  users.forEach((u) => u.onDown?.());
  const delay = Math.min(1000 * 2 ** attempts++, MAX_RETRY_MS) + Math.random() * 500; // spread out after a server restart
  timer = window.setTimeout(connect, delay);
}

async function connect() {
  const mine = generation;
  let ticket: string;
  try {
    ({ ticket } = await marketingAPI.getPresenceTicket());
  } catch {
    if (mine === generation) retry();
    return;
  }
  if (mine !== generation) return;
  const ws = new WebSocket(presenceSocketUrl(), ['ticket', ticket]);
  socket = ws;
  let openedAt = 0;
  ws.onopen = () => { openedAt = Date.now(); users.forEach((u) => u.onOpen?.()); };
  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (data.type === 'denied') users.forEach((u) => u.onDenied?.());
      else if (Array.isArray(data.users)) users.forEach((u) => u.onUsers?.(data.users));
    } catch {
      // ignore a malformed frame
    }
  };
  ws.onclose = () => {
    if (socket !== ws) return;
    socket = null;
    if (openedAt && Date.now() - openedAt > STABLE_MS) attempts = 0;
    retry();
  };
}

/** Join this tab's socket, opening it if needed. Returns a function that leaves; the last one out closes it. */
export function joinPresenceSocket(handlers: Handlers): () => void {
  users.add(handlers);
  if (users.size === 1) {
    attempts = 0;
    void connect();
  } else if (socket?.readyState === WebSocket.OPEN) {
    handlers.onOpen?.();
  }
  return () => {
    users.delete(handlers);
    if (users.size > 0) return;
    generation += 1;
    window.clearTimeout(timer);
    const ws = socket;
    socket = null;
    ws?.close();
  };
}
