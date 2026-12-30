import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Building2, CalendarDays, ClipboardList, FileText, Hash, LayoutDashboard, Package, Settings2, ShieldCheck, Sparkles, Users, Wrench, type LucideIcon } from 'lucide-react';
import { UpdateBriefDialog, type UpdateRelease } from './ui/update-brief';
import { Alert } from './befui/alert';
import { Button } from './befui/button';
import { Shimmer } from './dashboard/Skeleton';
import { marketingAPI, type ChangelogVersionResponse } from '../lib/marketing-api';

const PAGE = 6; // versions shown at first, and added each time the reader gets near the end

// The first word that matches a section title picks its icon
const SECTION_ICONS: [RegExp, LucideIcon][] = [
  [/work order|job/i, ClipboardList],
  [/approv|permission|access|login|\bsign/i, ShieldCheck],
  [/order/i, Package],
  [/event|exhibition|calendar|visit/i, CalendarDays],
  [/lead|contact|customer|team|employee|people|region/i, Users],
  [/organi[sz]ation|domain|plant/i, Building2],
  [/quot|report|dsr|excel|pdf|mis/i, FileText],
  [/number/i, Hash],
  [/dashboard|look|design|layout|page/i, LayoutDashboard],
  [/notif|remind/i, Bell],
  [/setting/i, Settings2],
  [/fix|bug|service/i, Wrench],
];
const iconFor = (title: string) => SECTION_ICONS.find(([word]) => word.test(title))?.[1] ?? Sparkles;

const versionLabel = (v: string) => `v${v.replace(/^v/i, '')}`;
/** "December 29, 2026" -> "29 December 2026", "… to …" -> "27 – 30 December 2026"; anything that is not a date stays as written */
const longDate = (text: string) => {
  const [from, to = from] = text.split(' to ').map((d) => new Date(d));
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return text;
  const words = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-GB', o);
  const full = words(to, { day: 'numeric', month: 'long', year: 'numeric' });
  if (from.getTime() === to.getTime()) return full;
  const sameYear = from.getFullYear() === to.getFullYear(), sameMonth = sameYear && from.getMonth() === to.getMonth();
  return `${words(from, { day: 'numeric', ...(!sameMonth && { month: 'long' }), ...(!sameYear && { year: 'numeric' }) })} – ${full}`;
};

/** **bold** and `code` from the changelog text */
const richText = (text: string) => text.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, i) => {
  if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
  if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={i} className="rounded-sm bg-secondary px-1.5 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
  return part;
});

/** One version as the server sends it, in the shape the box draws. A point's bold start becomes its title. */
export const toRelease = (v: ChangelogVersionResponse): UpdateRelease => ({
  version: versionLabel(v.version),
  date: longDate(v.release_date),
  title: v.title || undefined,
  sections: v.sections.map((s) => {
    const Icon = iconFor(s.title);
    return {
      icon: <Icon aria-hidden />,
      title: s.title,
      note: s.intro ? richText(s.intro) : undefined,
      items: s.items.map((item) => {
        const [, title = '', text = item] = /^\*\*(.+?)\*\*\s*([\s\S]*)$/.exec(item) ?? [];
        return { title, text: text && richText(text) };
      }),
    };
  }),
});

/** Release notes, newest first, in the same box as HRMS (HRMS DESIGN.md section 10). */
export const VersionsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [versions, setVersions] = useState<ChangelogVersionResponse[] | null>(null);
  const [error, setError] = useState('');
  const [shown, setShown] = useState(PAGE);

  const load = useCallback(async () => {
    setError('');
    setVersions(null);
    try {
      setVersions(await marketingAPI.getWhatsNew());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not load the release notes');
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setShown(PAGE);
    void load();
  }, [isOpen, load]);

  const releases = useMemo(() => (versions ?? []).slice(0, shown).map(toRelease), [versions, shown]);
  return (
    <UpdateBriefDialog
      open={isOpen}
      onOpenChange={(open) => { if (!open) onClose(); }}
      releases={releases}
      onMore={versions && versions.length > shown ? () => setShown((n) => n + PAGE) : undefined}
    >
      {error ? (
        <Alert variant="danger" title="Could not load the release notes">
          <p>{error}</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => void load()}>Try again</Button>
        </Alert>
      ) : versions === null ? (
        <div role="status" aria-label="Loading release notes"><Shimmer className="h-48 w-full" /></div>
      ) : versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No release notes yet.</p>
      ) : null}
    </UpdateBriefDialog>
  );
};
