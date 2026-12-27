import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Building2, Contact as ContactIcon, Package, Users, Briefcase, LucideIcon } from 'lucide-react';
import { CommandGroup, CommandItem, CommandList } from '../befui/command';
import { marketingAPI, GlobalSearchHit, GlobalSearchResponse } from '../../lib/marketing-api';

interface PageItem {
  id: string;
  title: string;
  href: string;
  icon: LucideIcon;
}

interface GlobalSearchResultsProps {
  query: string;
  /** Matching app pages (the old page-name search, still shown first). */
  pages: PageItem[];
  onPick: (href: string) => void;
}

const GROUPS: { key: keyof Omit<GlobalSearchResponse, 'query'>; label: string; icon: LucideIcon }[] = [
  { key: 'leads', label: 'Leads', icon: Users },
  { key: 'orders', label: 'Orders', icon: Package },
  { key: 'contacts', label: 'Contacts', icon: ContactIcon },
  { key: 'customers', label: 'Customers', icon: Briefcase },
  { key: 'organizations', label: 'Companies', icon: Building2 },
];

/**
 * Dropdown body for the navbar "Quick search… ⌘K": matching pages, then real records grouped by type
 * (GET /api/search — only records the user can already see on the list pages). Debounced 300 ms.
 */
export const GlobalSearchResults: React.FC<GlobalSearchResultsProps> = ({ query, pages, onPick }) => {
  const [data, setData] = useState<GlobalSearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const reqId = useRef(0);
  const q = query.trim();

  useEffect(() => {
    if (q.length < 2) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const id = ++reqId.current;
    const t = setTimeout(() => {
      marketingAPI.globalSearch(q)
        .then(res => { if (id === reqId.current) setData(res); })
        .catch(() => { if (id === reqId.current) setData(null); })
        .finally(() => { if (id === reqId.current) setLoading(false); });
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const groups = GROUPS.map(g => ({ ...g, hits: (data?.[g.key] ?? []) as GlobalSearchHit[] })).filter(g => g.hits.length);
  const nothing = !loading && pages.length === 0 && groups.length === 0;

  const row = (key: string, Icon: LucideIcon, title: string, href: string, subtitle?: string | null) => (
    <CommandItem key={key} value={key} onSelect={() => onPick(href)}>
      <Icon />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        {subtitle && <span className="block truncate text-xs text-bf-muted-foreground">{subtitle}</span>}
      </span>
      <ArrowRight />
    </CommandItem>
  );

  return (
    <CommandList className="max-h-[55vh]">
      {pages.length > 0 && <CommandGroup heading="Pages">{pages.map((p) => row(p.id, p.icon, p.title, p.href))}</CommandGroup>}
      {groups.map((g) => (
        <CommandGroup key={g.key} heading={g.label}>{g.hits.map((h) => row(`${g.key}-${h.id}`, g.icon, h.title, h.href, h.subtitle))}</CommandGroup>
      ))}
      {loading && <p className="py-4 text-center text-xs text-bf-muted-foreground">Searching…</p>}
      {!loading && q.length < 2 && pages.length === 0 && <p className="py-8 text-center text-[13px] text-bf-muted-foreground">Type at least 2 characters</p>}
      {nothing && q.length >= 2 && <p className="py-8 text-center text-[13px] text-bf-muted-foreground">No matches found</p>}
    </CommandList>
  );
};
