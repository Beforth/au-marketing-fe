import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap [&_svg]:size-3',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-bf-secondary text-bf-secondary-foreground',
        outline: 'text-bf-muted-foreground',
        primary: 'border-transparent bg-bf-primary text-bf-primary-foreground',
        success: 'border-bf-success/20 bg-bf-success/10 text-bf-success',
        warning: 'border-bf-warning/25 bg-bf-warning/10 text-bf-warning',
        danger: 'border-bf-destructive/20 bg-bf-destructive/10 text-bf-destructive',
        info: 'border-bf-info/20 bg-bf-info/10 text-bf-info',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({ className, variant, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
