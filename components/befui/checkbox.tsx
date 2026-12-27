import * as React from 'react';
import { CheckIcon } from './icons';
import { cn } from '../../lib/utils';

/** befui checkbox look, on a plain button (the Radix checkbox package is not installed here). */
export const Checkbox: React.FC<{ id?: string; checked: boolean; onCheckedChange: (checked: boolean) => void; disabled?: boolean; className?: string; 'aria-label'?: string }> = ({ id, checked, onCheckedChange, disabled, className, 'aria-label': ariaLabel }) => (
  <button
    id={id}
    aria-label={ariaLabel}
    type="button"
    role="checkbox"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onCheckedChange(!checked)}
    className={cn(
      'grid size-4 shrink-0 cursor-pointer place-items-center rounded-[5px] border border-bf-input bg-bf-background outline-none transition-colors hover:border-bf-muted-foreground/60 focus-visible:ring-3 focus-visible:ring-bf-ring/25 disabled:cursor-not-allowed disabled:opacity-50',
      checked && 'border-bf-primary bg-bf-primary text-bf-primary-foreground hover:border-bf-primary',
      className
    )}
  >
    {checked && <CheckIcon className="size-3" strokeWidth={3} />}
  </button>
);
