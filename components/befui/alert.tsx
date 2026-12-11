import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { AlertCircleIcon, CheckCircleIcon, InfoIcon, AlertIcon } from './icons';
import { cn } from '../../lib/utils';

const alertVariants = cva('relative flex gap-3 rounded-bf-lg border p-3.5 text-[13px]', {
  variants: {
    variant: {
      info: 'border-bf-info/20 bg-bf-info/5 [&>svg]:text-bf-info',
      success: 'border-bf-success/20 bg-bf-success/5 [&>svg]:text-bf-success',
      warning: 'border-bf-warning/25 bg-bf-warning/5 [&>svg]:text-bf-warning',
      danger: 'border-bf-destructive/20 bg-bf-destructive/5 [&>svg]:text-bf-destructive',
    },
  },
  defaultVariants: { variant: 'info' },
});

const icons = { info: InfoIcon, success: CheckCircleIcon, warning: AlertIcon, danger: AlertCircleIcon };

export function Alert({
  variant = 'info',
  title,
  className,
  children,
}: VariantProps<typeof alertVariants> & { title?: string; className?: string; children?: React.ReactNode }) {
  const Icon = icons[variant ?? 'info'];
  return (
    <div role="alert" className={cn(alertVariants({ variant }), className)}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="grid gap-0.5">
        {title && <p className="font-medium leading-5">{title}</p>}
        {children && <div className="text-bf-muted-foreground">{children}</div>}
      </div>
    </div>
  );
}
