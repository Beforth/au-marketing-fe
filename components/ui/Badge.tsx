import React from 'react';
import { Badge as BefBadge } from '../befui/badge';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'outline';
  className?: string;
}

/** The app's badge props on befui's badge. */
export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className }) => (
  <BefBadge variant={variant === 'error' ? 'danger' : variant} className={className}>{children}</BefBadge>
);
