import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5 transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        secondary: 'bg-muted text-muted-foreground',
        outline: 'border border-border bg-card text-foreground',
        neutral: 'bg-[var(--color-status-neutral-bg)] text-[var(--color-status-neutral-fg)]',
        live: 'bg-[var(--color-status-live-bg)] text-[var(--color-status-live-fg)]',
        finished: 'bg-[var(--color-status-finished-bg)] text-[var(--color-status-finished-fg)]',
        warning: 'bg-[var(--color-status-warning-bg)] text-[var(--color-status-warning-fg)]',
        danger: 'bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]',
        provisional:
          'bg-[var(--color-status-provisional-bg)] text-[var(--color-status-provisional-fg)]',
        submitted:
          'bg-[var(--color-status-submitted-bg)] text-[var(--color-status-submitted-fg)]',
        verified: 'bg-[var(--color-status-verified-bg)] text-[var(--color-status-verified-fg)]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
