import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const ShadcnTextarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[88px] w-full rounded-xl border border-input/70 bg-card px-3.5 py-2.5 text-[0.95rem] text-foreground shadow-xs transition-colors placeholder:text-muted-foreground/80 hover:border-foreground/40 focus-visible:outline-none focus-visible:border-accent-foreground focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
ShadcnTextarea.displayName = 'ShadcnTextarea';

export { ShadcnTextarea };
