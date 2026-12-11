'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { LoaderIcon } from './icons';
import { cn } from '../../lib/utils';

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-bf-md text-sm font-medium transition-[background,box-shadow,transform,scale,color] duration-(--bf-dur-fast) active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-bf-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bf-background active:scale-(--bf-press) disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-bf-primary text-bf-primary-foreground shadow-bf-sm hover:bg-bf-primary/90',
        secondary: 'bg-bf-secondary text-bf-secondary-foreground hover:bg-bf-secondary/70',
        outline: 'border bg-bf-background hover:bg-bf-muted hover:text-bf-foreground',
        ghost: 'text-bf-muted-foreground hover:bg-bf-secondary hover:text-bf-foreground',
        destructive: 'bg-bf-destructive text-white shadow-bf-sm hover:bg-bf-destructive/90',
        link: 'h-auto p-0 text-bf-primary hover:underline underline-offset-4',
        soft: 'bg-bf-primary-soft text-bf-primary hover:bg-bf-primary/20',
        dark: 'bg-bf-foreground text-bf-background hover:bg-bf-foreground/85',
        glow: 'bg-bf-primary text-bf-primary-foreground shadow-[0_0_0_0_var(--color-bf-primary)] hover:shadow-[0_0_24px_2px_color-mix(in_srgb,var(--color-bf-primary)_60%,transparent)] hover:-translate-y-px',
        shine: 'relative overflow-hidden bg-bf-foreground text-bf-background before:absolute before:inset-0 before:-translate-x-full before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent before:transition-transform before:duration-(--bf-dur-slow) hover:before:translate-x-full',
        brutal: 'border-2 border-bf-foreground bg-bf-warning text-black shadow-[3px_3px_0_0_var(--color-bf-foreground)] hover:translate-x-px hover:translate-y-px hover:shadow-[2px_2px_0_0_var(--color-bf-foreground)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
        raised: 'border-b-4 border-bf-primary/60 bg-bf-primary text-bf-primary-foreground hover:brightness-110 active:translate-y-0.5 active:border-b-2',
        outlineGlow: 'border border-bf-primary/40 bg-transparent text-bf-primary hover:border-bf-primary hover:bg-bf-primary/10 hover:shadow-[0_0_16px_color-mix(in_srgb,var(--color-bf-primary)_35%,transparent)]',
      },
      shape: { default: '', pill: 'rounded-full' },
      size: {
        xs: 'h-7 px-2.5 text-xs',
        sm: 'h-(--bf-control-h-sm) px-3 text-[13px]',
        md: 'h-(--bf-control-h) px-4',
        lg: 'h-(--bf-control-h-lg) px-6 text-[15px]',
        icon: 'size-(--bf-control-h)',
        'icon-sm': 'size-(--bf-control-h-sm)',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md', shape: 'default' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, shape, asChild, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, shape }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && <LoaderIcon className="animate-spin" />}
            {children}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = 'Button';
