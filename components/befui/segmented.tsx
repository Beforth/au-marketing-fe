'use client';

import * as React from 'react';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { Check, X } from 'lucide-react';
import { useStretch } from './motion-hooks';
import { cn } from '../../lib/utils';

export interface SegmentedOption<T extends string> {
  value: T;
  label: React.ReactNode;
  /** Solid colour for the picked option, for answers that mean good or bad. */
  tone?: keyof typeof TONE;
}

const TONE = { success: '!bg-emerald-600', danger: '!bg-rose-600' };
const ON = { success: 'data-[state=on]:!bg-emerald-600', danger: 'data-[state=on]:!bg-rose-600' };

export const YES_NO: SegmentedOption<'yes' | 'no'>[] = [
  { value: 'yes', label: <><Check strokeWidth={3} />Yes</>, tone: 'success' },
  { value: 'no', label: <><X strokeWidth={3} />No</>, tone: 'danger' },
];

export function Segmented<T extends string>({
  value,
  onValueChange,
  options,
  className,
}: {
  value: T;
  onValueChange: (value: T) => void;
  options: SegmentedOption<T>[];
  className?: string;
}) {
  const root = React.useRef<HTMLDivElement>(null);
  const { edge, style } = useStretch(root, (el) => el.querySelector<HTMLElement>(':scope > [data-state="on"]'));
  const tone = options.find((o) => o.value === value)?.tone;
  return (
    <ToggleGroup.Root
      ref={root}
      type="single"
      value={value}
      onValueChange={(v) => v && onValueChange(v as T)}
      className={cn('relative inline-flex h-9 gap-0.5 rounded-bf-lg border border-slate-200 bg-bf-secondary p-0.5', className)}
    >
      {edge && <span aria-hidden className={cn('pointer-events-none absolute rounded-bf-md bg-bf-background shadow-bf-sm motion-reduce:!transition-none', tone && TONE[tone])} style={{ ...style, top: edge.top, height: edge.height }} />}
      {options.map((o) => (
        <ToggleGroup.Item
          key={o.value}
          value={o.value}
          className={cn(edge && 'data-[state=on]:!bg-transparent data-[state=on]:!shadow-none', "relative inline-flex h-full items-center justify-center gap-1.5 rounded-bf-md px-4 cursor-pointer active:scale-95 text-[13px] font-medium text-bf-muted-foreground outline-none transition-[color,background-color,border-color,box-shadow,transform,opacity] hover:text-bf-foreground focus-visible:ring-2 focus-visible:ring-bf-ring/40 data-[state=on]:bg-bf-background data-[state=on]:text-bf-foreground data-[state=on]:shadow-bf-sm [&_svg]:size-3.5", o.tone && `data-[state=on]:!text-white ${edge ? '' : ON[o.tone]}`)}
        >
          {o.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
