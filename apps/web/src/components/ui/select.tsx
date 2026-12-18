import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const ShadcnSelect = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => {
    return (
      <select
        className={cn(
          'flex min-h-[44px] w-full rounded-xl border border-input/70 bg-card px-3.5 py-2 text-[0.95rem] text-foreground shadow-xs transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:border-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        ref={ref}
        {...props}
      >
        {children}
      </select>
    );
  },
);
ShadcnSelect.displayName = 'ShadcnSelect';

export { ShadcnSelect };
