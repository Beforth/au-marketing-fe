import React, { useCallback, useEffect, useState } from 'react';
import { Bell, Building2, CalendarDays, ClipboardList, Eye, FileText, Hash, LayoutDashboard, Package, Settings2, ShieldCheck, Sparkles, Users, Wrench, type LucideIcon } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Alert } from './befui/alert';
import { Badge } from './befui/badge';
import { Button } from './befui/button';
import { Shimmer } from './dashboard/Skeleton';
import { marketingAPI, type ChangelogVersionResponse } from '../lib/marketing-api';
import { cn } from '../lib/utils';

const PAGE = 6; // versions listed at first, and added by each "Show older"

// The first word that matches a section title picks its icon
const SECTION_ICONS: [RegExp, LucideIcon][] = [
  [/work order|job/i, ClipboardList],
  [/approv|permission|access|login|sign/i, ShieldCheck],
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
/** "December 29, 2026" -> 29/12/2026; anything that is not a date stays as written */
const shortDate = (d: string) => {
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? d : t.toLocaleDateString('en-GB');
};

/** **bold** and `code` from the changelog text */
const richText = (text: string) => text.split(/(\*\*.*?\*\*|`.*?`)/g).map((part, i) => {
  if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-semibold text-foreground">{part.slice(2, -2)}</strong>;
  if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) return <code key={i} className="rounded-sm bg-secondary px-1.5 py-0.5 font-mono text-[0.9em]">{part.slice(1, -1)}</code>;
  return part;
});

/** Release notes: versions on the left, the picked one on the right. */
export const VersionsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [versions, setVersions] = useState<ChangelogVersionResponse[] | null>(null);
  const [error, setError] = useState('');
  const [picked, setPicked] = useState(0);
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
    setPicked(0);
    setShown(PAGE);
    void load();
  }, [isOpen, load]);

  const v = versions?.[picked];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="What's new"
      description="Pick a version to see what changed."
      contentClassName="flex h-[88vh] max-w-5xl flex-col !overflow-hidden"
      bodyClassName="flex min-h-0 flex-1 flex-col sm:flex-row"
    >
      {versions && versions.length > 0 && (
        <nav aria-label="Versions" className="flex shrink-0 gap-1 overflow-auto bg-slate-50/50 p-3 sm:w-48 sm:flex-col">
          {versions.slice(0, shown).map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-current={i === picked ? 'true' : undefined}
              onClick={() => setPicked(i)}
              className={cn('shrink-0 rounded-lg px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-bf-primary', i === picked ? 'bg-bf-primary-soft' : 'hover:bg-secondary')}
            >
              <span className={cn('flex items-center gap-2 text-sm font-semibold tabular-nums', i === picked ? 'text-bf-primary' : 'text-foreground')}>
                {versionLabel(x.version)}
                {i === 0 && <Badge variant="success">Latest</Badge>}
              </span>
              <span className="block text-xs tabular-nums text-muted-foreground">{shortDate(x.release_date)}</span>
            </button>
          ))}
          {versions.length > shown && (
            <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setShown((n) => n + PAGE)}><Eye /> Show older</Button>
          )}
        </nav>
      )}

      {/* key: a newly picked version starts at the top */}
      <div key={v?.id ?? 'none'} className="min-h-0 flex-1 overflow-y-auto px-6 py-5 text-[15px] leading-relaxed text-muted-foreground sm:px-8">
        {error ? (
          <Alert variant="danger" title="Could not load the release notes">
            <p>{error}</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => void load()}>Try again</Button>
          </Alert>
        ) : versions === null ? (
          <div role="status" aria-label="Loading release notes" className="grid gap-4">
            <Shimmer className="h-7 w-2/3" />
            {[0, 1, 2, 3, 4].map((i) => <Shimmer key={i} className="h-5 w-full" />)}
          </div>
        ) : !v ? (
          <p>No release notes yet.</p>
        ) : (
          <>
            <h4 className="text-xl font-semibold leading-snug tracking-tight text-foreground">{v.title || `Version ${v.version.replace(/^v/i, '')}`}</h4>
            {v.sections.map((s, i) => {
              const Icon = iconFor(s.title);
              return (
                <section key={i} className="mt-7">
                  <h5 className="mb-2 flex items-center gap-2.5 text-base font-semibold text-foreground"><Icon size={20} className="shrink-0 text-bf-primary" /> {s.title}</h5>
                  {s.intro && <p className="mb-4 mt-3 rounded-lg border border-bf-primary/25 bg-bf-primary/5 px-4 py-3">{richText(s.intro)}</p>}
                  <ul className="list-disc space-y-1.5 pl-[1.9rem] marker:text-slate-300">
                    {s.items.map((item, j) => <li key={j}>{richText(item)}</li>)}
                  </ul>
                </section>
              );
            })}
          </>
        )}
      </div>
    </Modal>
  );
};
