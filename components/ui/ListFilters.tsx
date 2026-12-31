import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../befui/popover';
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '../befui/command';
import { Button } from './Button';
import { Select } from './Select';
import type { ListSort } from '../../lib/marketing-api';
import { Tooltip } from '../../UI/Tooltip';

/** On/off filter pill for a list page's filter bar: filled blue when on. */
export const filterChip = (on: boolean) =>
  `inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-xs font-semibold border transition-all hover:-translate-y-0.5 active:translate-y-0 ${
    on ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-700'
  }`;

/** Sort box for the Database lists. */
export const SortSelect: React.FC<{ value: ListSort; onChange: (sort: ListSort) => void }> = ({ value, onChange }) => (
  <Select
    aria-label="Sort"
    containerClassName="w-40 shrink-0"
    searchable={false}
    clearable={false}
    value={value}
    onChange={(v) => onChange((v || 'az') as ListSort)}
    options={[
      { value: 'az', label: 'A–Z' },
      { value: 'za', label: 'Z–A' },
      { value: 'newest', label: 'Latest first' },
      { value: 'oldest', label: 'Oldest first' },
    ]}
  />
);

const initials = (name: string) => name.trim().split(/\s+/).map((w) => w[0]).filter((_, i, all) => i === 0 || i === all.length - 1).join('').toUpperCase();

/** The "+" after the avatars: a searchable tick list of employees. */
export const EmployeeFilter: React.FC<{
  employees: { id: number; name: string }[];
  selected: number[];
  onChange: (ids: number[]) => void;
}> = ({ employees, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip content="Filter by employee">
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Filter by employee"
            className="w-9 h-9 rounded-full border border-dashed border-slate-300 text-slate-400 hover:border-blue-400 hover:text-blue-600 data-[state=open]:border-blue-600 data-[state=open]:text-blue-600 flex items-center justify-center transition-all bg-white hover:shadow-xs"
          >
            <Plus size={14} strokeWidth={2.5} className={`transition-transform ${open ? 'rotate-45' : ''}`} />
          </button>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent align="start" className="w-72 p-0">
        <Command>
          <CommandInput placeholder="Filter by assigned employee" />
          <CommandList className="max-h-72">
            <CommandEmpty>No matches found</CommandEmpty>
            {employees.map((emp) => {
              const checked = selected.includes(emp.id);
              return (
                <CommandItem key={emp.id} value={`${emp.name} ${emp.id}`} onSelect={() => onChange(checked ? selected.filter((id) => id !== emp.id) : [...selected, emp.id])}>
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${checked ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {initials(emp.name)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{emp.name}</span>
                  <Check size={15} className={checked ? 'text-blue-600' : 'opacity-0'} />
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
        <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2">
          <span className="text-xs tabular-nums text-slate-500">{selected.length} selected</span>
          <Button variant="outline" size="sm" disabled={selected.length === 0} onClick={() => onChange([])}>Clear</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
