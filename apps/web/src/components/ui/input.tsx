import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const ShadcnInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex min-h-[44px] w-full rounded-xl border border-input/70 bg-card px-3.5 py-2 text-[0.95rem] text-foreground shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground/80 hover:border-foreground/40 focus-visible:outline-none focus-visible:border-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
ShadcnInput.displayName = 'ShadcnInput';

export { ShadcnInput };
