import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Input } from '../befui/input';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  containerClassName?: string;
  rightElement?: React.ReactNode;
  inputSize?: 'sm' | 'md';
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(({
  onClear,
  containerClassName,
  className,
  value,
  rightElement,
  inputSize = 'md',
  ...props
}, ref) => {
  const slot = value ? (
    <button
      type="button"
      aria-label="Clear"
      onClick={(e) => { e.preventDefault(); onClear?.(); }}
      className="grid size-6 place-items-center rounded-bf-sm text-bf-muted-foreground hover:bg-bf-secondary hover:text-bf-foreground"
    >
      <X size={14} />
    </button>
  ) : rightElement ? <span className="pointer-events-none flex items-center gap-1 opacity-60">{rightElement}</span> : undefined;

  return (
    <div className={cn('w-full', containerClassName)}>
      <Input
        ref={ref}
        type="text"
        value={value}
        leftIcon={<Search />}
        rightSlot={slot}
        className={cn('h-9', inputSize === 'sm' && 'text-xs', className)}
        {...props}
      />
    </div>
  );
});
