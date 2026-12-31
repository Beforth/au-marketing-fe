/** Spots an organization or contact that is already saved, however it is typed. */
const LEGAL = ['private', 'pvt', 'limited', 'ltd', 'llp'];

/** Words of a company name without "Pvt / Ltd / Limited / LLP / (P)", "&" and "and". */
function nameWords(name: string): string[] {
  const words = name.toLowerCase().replace(/\(p\)/g, ' ').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
  const kept = words.filter((w) => w !== 'and' && !LEGAL.includes(w));
  return kept.length ? kept : words;
}

/** What to search for: also drops a half-typed "Limi" or "Priv" at the end, so the list does not vanish while typing. */
export function orgSearchText(name: string): string {
  const words = nameWords(name);
  const last = words[words.length - 1] ?? '';
  if (words.length > 1 && last.length >= 3 && LEGAL.some((l) => l.startsWith(last))) words.pop();
  return words.join(' ');
}

/** "Ajanta Pharma Ltd." and "AJANTA PHARMA LIMITED" are the same organization. */
export function sameOrgName(a: string, b: string): boolean {
  const key = nameWords(a).join('');
  return key.length > 0 && key === nameWords(b).join('');
}

const lastDigits = (phone?: string | null) => (phone ?? '').replace(/\D/g, '').slice(-10);

/** Why a saved contact is the one being typed: same phone or same email. */
export function contactMatch(
  saved: { contact_phone?: string | null; contact_email?: string | null },
  typed: { contact_phone?: string | null; contact_email?: string | null },
): 'Same phone' | 'Same email' | undefined {
  const phone = lastDigits(typed.contact_phone);
  if (phone.length >= 7 && phone === lastDigits(saved.contact_phone)) return 'Same phone';
  const email = (typed.contact_email ?? '').trim().toLowerCase();
  if (email.includes('@') && email === (saved.contact_email ?? '').trim().toLowerCase()) return 'Same email';
  return undefined;
}

/** A person's name for display: "Mr. . tanishq  JASWANI" → "Mr. Tanishq Jaswani". Short capitals ("AK") and mixed case stay. */
export function properName(name: string): string {
  return name.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).map((w) => {
    const word = w.length > 3 && w === w.toUpperCase() ? w.toLowerCase() : w;
    return word === word.toLowerCase() ? word.replace(/\p{L}/u, (l) => l.toUpperCase()) : word;
  }).join(' ');
}
