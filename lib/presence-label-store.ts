/**
 * What this tab is showing, for Who's Online: the open record's name ("Acme Corp", set by a page such as
 * LeadFormPage) and the titles of open popups (set by Modal). usePresence() (mounted once in
 * DashboardLayout) reads both and reports them.
 */
type Listener = () => void;

let currentLabel: string | null = null;
let popups: { title: string }[] = [];
const listeners = new Set<Listener>();
const notify = () => listeners.forEach((listener) => listener());

export function setPresenceLabel(label: string | null): void {
  currentLabel = label;
  notify();
}

export function getPresenceLabel(): string | null {
  return currentLabel;
}

/** Announce an open popup. Returns a function that takes it away again. */
export function openPresencePopup(title: string): () => void {
  const popup = { title };
  popups = [...popups, popup];
  notify();
  return () => {
    popups = popups.filter((p) => p !== popup);
    notify();
  };
}

/** Title of the popup on top, if any. */
export function getPresencePopup(): string | null {
  return popups[popups.length - 1]?.title ?? null;
}

export function subscribePresenceLabel(listener: Listener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
