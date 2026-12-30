import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { describePopup, describeSave, SAVED_EVENT, SavedDetail } from '../lib/activity';
import { getPresenceLabel, getPresencePopup, subscribePresenceLabel } from '../lib/presence-label-store';
import { joinPresenceSocket, sendPresence } from '../lib/presence-socket';

const HEARTBEAT_INTERVAL_MS = 25000;
const SAVED_SHOWN_MS = 60000;        // how long "Created lead Acme Corp" stays before the page name returns
const MINOR_SAVE_GAP_MS = 5000;      // a follow-up save this soon after a bigger one does not replace it
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'wheel', 'scroll', 'touchstart'] as const;
const ACTIVITY_THROTTLE_MS = 2000;   // how often we bother noting activity
const BACK_FROM_IDLE_MS = 180000;    // after this long untouched, the next touch pings straight away

/** Whole seconds since the person last used the screen. */
export const idleSecondsSince = (lastActiveMs: number, nowMs = Date.now()) => Math.max(0, Math.round((nowMs - lastActiveMs) / 1000));

/**
 * Reports what this person is doing over the tab's WebSocket: what they just saved, else the popup
 * they have open, else the page (with the record's name if the page announced one). Sends when that
 * changes and every 25s as "still here". Mount once in DashboardLayout — nothing is persisted
 * server-side (in-memory only).
 */
export const usePresence = () => {
  const location = useLocation();
  const pageRef = useRef<string>('');
  const lastActiveRef = useRef<number>(Date.now());

  const savedRef = useRef<{ text: string; at: number } | null>(null);

  const sendHeartbeat = () => {
    const popup = getPresencePopup();
    const activity = savedRef.current?.text ?? (popup && describePopup(popup));
    sendPresence({
      type: 'status',
      page: activity || pageRef.current,
      label: activity ? undefined : getPresenceLabel() || undefined,
      idle_seconds: idleSecondsSince(lastActiveRef.current),
    });
  };

  useEffect(() => joinPresenceSocket({ onOpen: sendHeartbeat }), []);

  useEffect(() => {
    let timer: number | undefined;
    const onSaved = (e: Event) => {
      const done = describeSave((e as CustomEvent<SavedDetail>).detail);
      if (!done) return;
      const now = Date.now();
      if (done.minor && savedRef.current && now - savedRef.current.at < MINOR_SAVE_GAP_MS) return;
      savedRef.current = { text: done.text, at: now };
      sendHeartbeat();
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { savedRef.current = null; sendHeartbeat(); }, SAVED_SHOWN_MS);
    };
    window.addEventListener(SAVED_EVENT, onSaved);
    return () => { window.removeEventListener(SAVED_EVENT, onSaved); window.clearTimeout(timer); };
  }, []);

  useEffect(() => {
    pageRef.current = location.pathname; // never the query string: it can carry search text
    lastActiveRef.current = Date.now(); // moving to another screen is activity
    sendHeartbeat();
  }, [location]);

  useEffect(() => {
    // Report at once when the page names its record or a popup opens or closes.
    let popup = getPresencePopup();
    return subscribePresenceLabel(() => {
      const now = getPresencePopup();
      if (now && now !== popup) savedRef.current = null; // starting something new replaces the last save
      popup = now;
      sendHeartbeat();
    });
  }, []);

  useEffect(() => {
    // Note when the person really uses the screen, so the server can tell active from "tab left open".
    // Coming back after a long break pings at once so their dot turns green straight away.
    const onActivity = () => {
      const now = Date.now();
      const gap = now - lastActiveRef.current;
      if (gap < ACTIVITY_THROTTLE_MS) return;
      lastActiveRef.current = now;
      if (gap > BACK_FROM_IDLE_MS) sendHeartbeat();
    };
    const onVisible = () => { if (!document.hidden) onActivity(); };
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity));
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, []);
};
