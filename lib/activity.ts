// Words for Who's Online: what a popup or a save means, e.g. "Creating a contact", "Created lead Acme Corp".
// Only addresses listed here are announced; anything else (previews, notifications, settings) stays silent.

/** Fired after every successful save; hooks/usePresence.ts turns it into words. */
export const SAVED_EVENT = 'marketing:saved';
export interface SavedDetail { method: string; path: string; result?: unknown }

export function announceSave(method: string, path: string, result?: unknown): void {
  window.dispatchEvent(new CustomEvent<SavedDetail>(SAVED_EVENT, { detail: { method, path, result } }));
}

/** What people save, by address without "/api/" and ids. */
const NOUNS: Record<string, string> = {
  leads: 'lead', contacts: 'contact', customers: 'customer', organizations: 'organization', events: 'event',
  orders: 'order', plants: 'plant', 'organizations/plants': 'plant', domains: 'domain', regions: 'region',
  campaigns: 'campaign', series: 'numbering series', tasks: 'task', tickets: 'support ticket',
  'visiting-card-contacts': 'visiting card', 'price-book': 'price', 'report-templates': 'report template',
  'work-order-formats': 'work order format', 'reports/od-plans': 'OD plan', 'reports/od-plans/unplanned': 'unplanned visit',
  'reports/expected-orders': 'expected order', 'orders/setup': 'order setup', 'orders/terms': 'order terms',
  'orders/work-orders': 'work order', 'orders/work-orders/jobs': 'job', 'orders/work-orders/delivery': 'work order',
  'orders/work-orders/options': 'work order',
  'service/contracts': 'service contract', 'service/plans': 'visit plan', 'service/visits': 'service visit',
  'service/visits/report': 'visit report', 'service/complaints': 'complaint', 'service/work-orders': 'service work order',
  dsr: 'DSR', expense: 'expense report',
};

/** Follow-up saves that belong to a bigger one ("Mark as Won" saves the lead, then logs an activity). */
const MINOR: Record<string, string> = {
  'leads/activities': 'Logged an activity on a lead', 'orders/activities': 'Logged an activity on an order',
  'leads/follow-up': 'Set a lead follow-up',
};

const SPECIAL: Record<string, string> = {
  'contacts/convert-to-customer': 'Converted a contact to a customer',
  'visiting-card-contacts/convert-to-contact': 'Converted a visiting card to a contact',
  'service/plans/generate-visits': 'Generated service visits',
};

/** Last part of an address that says what was done. */
const ACTIONS: Record<string, string> = {
  won: 'Won', create: 'Created', update: 'Updated', delete: 'Deleted', approve: 'Approved', reject: 'Rejected', submit: 'Submitted',
  'send-back': 'Sent back', send: 'Sent for approval', complete: 'Completed', close: 'Closed', reopen: 'Reopened',
  assign: 'Assigned', reschedule: 'Rescheduled', revoke: 'Revoked', end: 'Ended', issue: 'Issued', revise: 'Revised',
};

const METHODS: Record<string, string> = { POST: 'Created', PUT: 'Updated', PATCH: 'Updated', DELETE: 'Deleted' };

const withArticle = (noun: string) =>
  /(series|setup|terms)$/.test(noun) ? noun : `${/^[aeio]/i.test(noun) ? 'an' : 'a'} ${noun}`;

type Row = Record<string, any>;
const personName = (r: Row) => r.contact_person_name || [r.first_name, r.last_name].filter(Boolean).join(' ');

/** Only these records show their name. Everything else is "Updated an order", with no detail. */
const NAMES: Record<string, (r: Row) => string | undefined> = {
  leads: (r) => r.contact?.organization?.name || r.customer?.company_name || (r.contact && personName(r.contact)),
  contacts: personName,
  customers: (r) => r.company_name,
  organizations: (r) => r.name,
  events: (r) => r.name,
};

/** What a successful save did, or null when it is not worth showing. `minor` must not hide a save made just before it. */
export function describeSave({ method, path, result }: SavedDetail): { text: string; minor: boolean } | null {
  const parts = path.split('?')[0].replace(/^\/(api\/)?/, '').split('/').filter((p) => p && !/^\d+$/.test(p));
  const key = parts.join('/');
  if (MINOR[key]) return { text: MINOR[key], minor: true };
  if (SPECIAL[key]) return { text: SPECIAL[key], minor: false };

  let resource = key;
  let verb = METHODS[method];
  const last = parts[parts.length - 1];
  if (!NOUNS[key] && ACTIONS[last]) {
    verb = ACTIONS[last];
    resource = parts.slice(0, -1).join('/').replace(/\/approval$/, '');
  }
  const noun = NOUNS[resource];
  if (!noun || !verb) return null;
  const name = result && typeof result === 'object' ? NAMES[resource]?.(result as Row)?.trim() : '';
  if (name) return { text: `${verb} ${noun} ${name}`, minor: false };
  if (verb === 'Sent for approval') return { text: `Sent ${withArticle(noun)} for approval`, minor: false };
  if (verb === 'Sent back') return { text: `Sent ${withArticle(noun)} back`, minor: false };
  return { text: `${verb} ${withArticle(noun)}`, minor: false };
}

/** "Add Contact" -> "Creating a contact", "Edit order" -> "Editing an order"; null for any other popup. */
export function describePopup(title: string): string | null {
  const [, word, rest] = /^(Add|New|Create|Edit) (.+)$/.exec(title.trim()) ?? [];
  if (!word) return null;
  // Drop what follows "to", "from", ":" or a dash: it can be the name of a person or region.
  const thing = rest.split(/ (?:to|from|for|—|-) |:/)[0].replace(/\b[A-Z][a-z]+\b/g, (w) => w.toLowerCase());
  return `${word === 'Edit' ? 'Editing' : 'Creating'} ${withArticle(thing)}`;
}
