import React from 'react';
import { User, X, LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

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

const TITLE_WORDS = /^(mr|mrs|ms|miss|dr|prof|shri|smt)\.?$/i;
const initialsOf = (name: string) =>
  name.split(/\s+/).filter((w) => w && !TITLE_WORDS.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';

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
        "absolute left-0 right-0 top-full z-[50] mt-1.5 flex flex-col overflow-hidden rounded-bf-lg border border-bf-border bg-white shadow-bf-md animate-in fade-in slide-in-from-top-1 duration-150",
        containerClassName
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-bf-border bg-bf-primary-soft/60 py-2 pl-3 pr-2">
        <Icon size={14} className="text-bf-primary" />
        <span className="flex-1 text-[13px] font-medium text-bf-foreground">{title}</span>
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
        className="max-h-56 overflow-auto bg-white p-1"
        onScroll={onLoadMore ? (e) => {
          const el = e.currentTarget;
          if (el.scrollHeight - el.scrollTop - el.clientHeight < 24) onLoadMore();
        } : undefined}
      >
        {items.map((item) => {
          const { id, title: itemTitle, subtitle, rightText } = renderItem(item);
          return (
            <button
              key={id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelect(item);
              }}
              className={cn(
                "group flex w-full items-center gap-3 rounded-bf-md px-2.5 py-2 text-left transition-colors hover:bg-bf-primary-soft/60",
                className
              )}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-bf-primary-soft text-xs font-semibold text-bf-primary">
                {initialsOf(itemTitle)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-[13px] font-medium leading-tight text-bf-foreground">{itemTitle}</span>
                {(subtitle || rightText) && (
                  <span className="truncate text-xs leading-normal text-bf-muted-foreground">
                    {[subtitle, rightText].filter(Boolean).join(' · ')}
                  </span>
                )}
              </div>
            </button>
          );
        })}
        {loadingMore && <div className="px-3 py-2 text-xs text-bf-muted-foreground">Loading more…</div>}
      </div>
      <p className="border-t border-bf-border bg-slate-50/60 px-3 py-1.5 text-xs text-bf-muted-foreground">None of these? Keep typing, or click outside to close.</p>
    </div>
  );
}
