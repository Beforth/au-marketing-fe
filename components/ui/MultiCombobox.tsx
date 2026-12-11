/**
 * MultiCombobox: a searchable dropdown where several options can be ticked. Same look as Combobox;
 * the list stays open while you tick, with a "Select all" row on top. The chosen names are also shown as chips
 * under the box, each with an ✕ to remove it.
 */
import * as React from 'react';
import { Check, ChevronsUpDown, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

export interface MultiComboboxOption {
  value: string;
  label: string;
}

interface MultiComboboxProps {
  options: MultiComboboxOption[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  /** Hide the removable chips under the box (for filter bars; the box itself still shows the names or a count). */
  hideChips?: boolean;
  'aria-label'?: string;
}

const trigger =
  'flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-[13px] font-medium text-slate-800 outline-hidden transition-colors ' +
  'hover:border-slate-300 focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/20 ' +
  'data-[state=open]:border-blue-500 data-[state=open]:ring-2 data-[state=open]:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50';

export const MultiCombobox: React.FC<MultiComboboxProps> = ({ options, values, onChange, placeholder = 'Select one or more', disabled, className, hideChips, 'aria-label': ariaLabel }) => {
  const [open, setOpen] = React.useState(false);
  const picked = options.filter((o) => values.includes(o.value));
  const all = options.length > 0 && picked.length === options.length;
  const toggle = (v: string) => onChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v]);
  const summary = picked.length === 0 ? placeholder : picked.length <= 2 ? picked.map((o) => o.label).join(', ') : `${picked.length} selected`;

  return (
    <div className="space-y-2">
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" role="combobox" aria-expanded={open} aria-label={ariaLabel} disabled={disabled} className={cn(trigger, className)}>
          <span className={cn('truncate', picked.length === 0 && 'text-slate-400')}>{summary}</span>
          <ChevronsUpDown size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" data-marketing-combobox-dropdown="" className="z-[99999] w-[var(--radix-popover-trigger-width)] min-w-[14rem] overflow-hidden p-0">
        <Command>
          <p className="border-b border-slate-100 px-3 py-2 text-xs text-slate-500">You can select more than one</p>
          {options.length > 7 && <CommandInput placeholder="Search…" className="h-9" />}
          <CommandList className="max-h-60">
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup>
              {options.length > 1 && (
                <CommandItem value="select all everyone" onSelect={() => onChange(all ? [] : options.map((o) => o.value))} className="gap-2 text-[13px] font-semibold">
                  <span className="flex-1">{all ? 'Clear all' : 'Select all'}</span>
                </CommandItem>
              )}
              {options.map((o) => (
                <CommandItem key={o.value} value={`${o.label} ${o.value}`} onSelect={() => toggle(o.value)} className="gap-2 text-[13px]">
                  <span className="flex-1 truncate">{o.label}</span>
                  <Check size={14} className={cn('shrink-0 text-blue-600', values.includes(o.value) ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
    {picked.length > 0 && !hideChips && (
      <div className="flex flex-wrap gap-1.5">
        {picked.map((o) => (
          <span key={o.value} className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
            {o.label}
            {!disabled && (
              <button type="button" onClick={() => toggle(o.value)} className="text-blue-400 hover:text-blue-700" aria-label={`Remove ${o.label}`}><X size={12} /></button>
            )}
          </span>
        ))}
      </div>
    )}
    </div>
  );
};
