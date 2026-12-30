import { useEffect, useState } from 'react';
import { PresenceUser } from '../lib/marketing-api';
import { joinPresenceSocket, sendPresence } from '../lib/presence-socket';

let watching = 0; // the side panel can be open on top of the Live Activity page

/**
 * Live "who is online" list, shared by the Who's Online side panel and the Live Activity page.
 * The server pushes the list over this tab's WebSocket whenever it changes; nothing polls.
 * While the connection is down it keeps the last list, sets `reconnecting` and retries by itself.
 * Pass `enabled=false` to stop receiving the list (the side panel while closed).
 */
export function usePresenceFeed(enabled: boolean) {
  const [users, setUsers] = useState<PresenceUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  useEffect(() => {
    if (!enabled) return;
    setLoading(true);
    setReconnecting(false);
    setError(null);
    watching += 1;
    const leave = joinPresenceSocket({
      onOpen: () => sendPresence({ type: 'watch' }),
      onDown: () => setReconnecting(true),
      onUsers: (list) => {
        setUsers(list);
        setUpdatedAt(new Date());
        setLoading(false);
        setReconnecting(false);
        setError(null);
      },
      onDenied: () => {
        setLoading(false);
        setReconnecting(false);
        setError('You do not have permission to see who is online.');
      },
    });
    return () => {
      watching -= 1;
      if (watching === 0) sendPresence({ type: 'unwatch' });
      leave();
    };
  }, [enabled]);

  return { users, loading, reconnecting, error, updatedAt };
}
