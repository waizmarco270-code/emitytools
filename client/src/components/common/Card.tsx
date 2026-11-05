import React from 'react';
import { cn } from '../../utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'glass' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      padding = 'md',
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'rounded-xl transition-all duration-200 relative overflow-hidden';

    const variants = {
      default: 'bg-surface border border-border shadow-sm',
      elevated: 'bg-surface-elevated border border-border-hover shadow-luxury',
      glass: 'glass-panel shadow-luxury',
      interactive:
        'bg-surface border border-border hover:border-border-hover hover:bg-surface-elevated hover:shadow-luxury-hover cursor-pointer active:scale-[0.99]',
    };

    const paddings = {
      none: '',
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    return (
      <div
        ref={ref}
        className={cn(baseStyles, variants[variant], paddings[padding], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

