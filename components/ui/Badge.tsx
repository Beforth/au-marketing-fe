
import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'outline';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className }) => {
  const styles = {
    default: 'bg-secondary text-secondary-foreground',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/15 text-warning',
    error: 'bg-destructive/10 text-destructive',
    outline: 'border border-border text-muted-foreground',
  };

  return (
    <span className={cn(
      'px-2 py-0.5 rounded-full text-[11px] font-medium inline-flex items-center',
      styles[variant],
      className
    )}>
      {children}
    </span>
  );
};
