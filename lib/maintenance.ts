/** When the app is expected back. Always India time, wherever the browser is: `from` is YYYY-MM-DD, `to` is YYYY-MM-DDTHH:mm. */
const show = (d: string, opts: Intl.DateTimeFormatOptions) => new Date(`${d}:00+05:30`).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...opts });

/** "2–3 January, by 6:00 pm", "31 January – 2 February, by 6:00 pm", "3 January, by 6:00 pm" */
export function backWhen(from: string, to: string): string {
  const full = (d: string) => show(d, { day: 'numeric', month: 'long' });
  const first = `${from}T12:00`;
  const days = from === to.slice(0, 10) ? full(to)
    : from.slice(0, 7) === to.slice(0, 7) ? `${show(first, { day: 'numeric' })}–${full(to)}` : `${full(first)} – ${full(to)}`;
  return `${days}, by ${show(to, { hour: 'numeric', minute: '2-digit' }).toLowerCase()}`;
}

/** Days, hours, minutes and seconds until then; null once it has passed. */
export function timeLeft(to: string, now = Date.now()) {
  const s = Math.floor((new Date(`${to}:00+05:30`).getTime() - now) / 1000);
  return s <= 0 ? null : { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
}

/** Today in India plus some days, as YYYY-MM-DD */
export const indiaDay = (plus = 0, now = Date.now()) => new Date(now + 5.5 * 3_600_000 + plus * 86_400_000).toISOString().slice(0, 10);
