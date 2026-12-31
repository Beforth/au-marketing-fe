import React from 'react';
import { AlertTriangle, Plus, type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

/** Already saved records listed in the page under a form box, with a "create new" row. Turns yellow when `warn` is on. */
export const MatchPanel: React.FC<{
  icon: LucideIcon;
  title: string;
  /** The very record being typed is already saved */
  warn?: boolean;
  /** `SuggestionRow`s */
  children?: React.ReactNode;
  onNearEnd?: () => void;
  createLabel?: string;
  /** Leave out to hide the "create new" row */
  onCreate?: () => void;
  className?: string;
}> = ({ icon, title, warn = false, children, onNearEnd, createLabel, onCreate, className }) => {
  const Icon = warn ? AlertTriangle : icon;
  return (
    <div
      className={cn(
        'relative rounded-bf-lg border-2 border-[color-mix(in_srgb,var(--run)_30%,#fff)] bg-white shadow-[0_0_0_4px_color-mix(in_srgb,var(--run)_10%,transparent)]',
        warn ? '[--run:var(--color-amber-500)]' : '[--run:var(--primary)]',
        className,
      )}
    >
      <div className="overflow-hidden rounded-[10px]">
        <div role="status" className={cn('flex items-center gap-2 px-3 py-2.5 text-sm font-semibold', warn ? 'bg-amber-100 text-amber-900' : 'bg-bf-primary-soft text-bf-foreground')}>
          <Icon size={18} className={cn('shrink-0', warn ? 'text-amber-700' : 'text-bf-primary')} />
          {title}
        </div>
        {React.Children.count(children) > 0 && (
          <div
            className="max-h-72 overflow-y-auto p-1"
            onScroll={onNearEnd ? (e) => {
              const el = e.currentTarget;
              if (el.scrollHeight - el.scrollTop - el.clientHeight < 24) onNearEnd();
            } : undefined}
          >
            {children}
          </div>
        )}
        {onCreate && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-bf-border bg-slate-50 px-3 py-3">
            <span className="text-sm font-semibold text-bf-foreground">Not in the list?</span>
            <Button type="button" size="sm" variant={warn ? 'outline' : 'default'} leftIcon={<Plus size={14} />} onClick={onCreate} className="max-w-full">
              <span className="truncate">{createLabel}</span>
            </Button>
          </div>
        )}
      </div>
      <span aria-hidden className="border-lights" />
    </div>
  );
};
