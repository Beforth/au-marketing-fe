import React from 'react';
import { User, X, LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Avatar } from '../befui/avatar';
import { Badge } from './Badge';
import { Marked } from './Marked';

interface SearchSuggestionProps<T> {
  items: T[];
  onSelect: (item: T) => void;
  title: string;
  renderItem: (item: T) => {
    id: string | number;
    title: string;
    subtitle?: string;
    rightText?: string;
  };
  icon?: LucideIcon;
  containerClassName?: string;
  className?: string;
  /** Called when the list is scrolled near its end; give it to load the next page */
  onLoadMore?: () => void;
  loadingMore?: boolean;
}

/** One saved record in a suggestion list: initials, name, details and an optional "already saved" mark. */
export const SuggestionRow: React.FC<{
  title: string;
  subtitle?: string;
  rightText?: string;
  match?: string;
  /** Typed words to mark in the text */
  words?: string[];
  /** A company: square initials */
  company?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'title'>> = ({ title, subtitle, rightText, match, words = [], company = false, className, ...props }) => (
  <button
    type="button"
    className={cn(
      "group flex w-full items-center gap-3 rounded-bf-md px-2.5 py-2 text-left transition-colors [&_mark]:bg-amber-200/80 [&_mark]:px-0 hover:bg-bf-primary-soft/60",
      match && "bg-amber-50 hover:bg-amber-100",
      className
    )}
    {...props}
  >
    <Avatar name={title} shape={company ? 'square' : 'circle'} />
    <div className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-sm font-semibold leading-tight text-bf-foreground"><Marked text={title} words={words} /></span>
      {(subtitle || rightText) && (
        <span className="truncate text-xs leading-normal text-bf-muted-foreground">
          <Marked text={[subtitle, rightText].filter(Boolean).join(' · ')} words={words} />
        </span>
      )}
    </div>
    {match && <Badge variant="warning">{match}</Badge>}
  </button>
);

export function SearchSuggestion<T>({
  items,
  onSelect,
  title,
  renderItem,
  icon: Icon = User,
  containerClassName,
  className,
  onLoadMore,
  loadingMore
}: SearchSuggestionProps<T>) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [dismissed, setDismissed] = React.useState(false);
  // New search results bring the box back; closing only lasts until the list changes.
  const itemsKey = items.map((it) => renderItem(it).id).join('|');
  React.useEffect(() => { setDismissed(false); }, [itemsKey]);
  React.useEffect(() => {
    if (dismissed || items.length === 0) return;
    const onDown = (e: MouseEvent) => {
      const box = ref.current;
      // a click inside the field this box belongs to (its parent) keeps it open; anywhere else closes it
      if (box && !box.parentElement?.contains(e.target as Node)) setDismissed(true);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDismissed(true); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [dismissed, items.length]);

  if (items.length === 0 || dismissed) return null;

  return (
    <div
      ref={ref}
      className={cn(
        "absolute left-0 right-0 top-full z-[50] mt-1.5 flex flex-col overflow-hidden rounded-bf-lg border-2 border-bf-primary bg-white shadow-2xl",
        containerClassName
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-bf-border bg-bf-primary-soft py-2.5 pl-3 pr-2">
        <Icon size={18} className="shrink-0 text-bf-primary" />
        <span className="flex-1 text-sm font-semibold text-bf-foreground">{title}</span>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); setDismissed(true); }}
          aria-label="Close suggestions"
          className="grid size-6 place-items-center rounded-bf-sm text-bf-muted-foreground transition-colors hover:bg-white hover:text-bf-foreground"
        >
          <X size={14} />
        </button>
      </div>

      {/* Suggestions List */}
      <div
        className="max-h-72 overflow-auto bg-white p-1"
        onScroll={onLoadMore ? (e) => {
          const el = e.currentTarget;
          if (el.scrollHeight - el.scrollTop - el.clientHeight < 24) onLoadMore();
        } : undefined}
      >
        {items.map((item) => {
          const { id, ...row } = renderItem(item);
          return <SuggestionRow key={id} {...row} className={className} onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onSelect(item); }} />;
        })}
        {loadingMore && <div className="px-3 py-2 text-xs text-bf-muted-foreground">Loading more…</div>}
      </div>
      <p className="border-t border-bf-border bg-slate-50/60 px-3 py-1.5 text-xs text-bf-muted-foreground">None of these? Keep typing, or click outside to close.</p>
    </div>
  );
}
