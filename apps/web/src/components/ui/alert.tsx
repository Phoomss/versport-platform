import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const alertVariants = cva(
  'relative flex w-full items-start gap-2.5 rounded-xl border px-4 py-3 text-sm leading-relaxed [&>svg]:mt-0.5 [&>svg]:shrink-0',
  {
    variants: {
      variant: {
        neutral: 'border-border bg-muted/60 text-foreground',
        error:
          'border-[var(--danger-text)]/25 bg-[var(--danger-surface)] text-[var(--danger-text)]',
        warning:
          'border-[var(--warning-text)]/25 bg-[var(--warning-surface)] text-[var(--warning-text)]',
        success:
          'border-[var(--success-text)]/25 bg-[var(--success-surface)] text-[var(--success-text)]',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

const ShadcnAlert = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div ref={ref} className={cn(alertVariants({ variant }), className)} {...props} />
));
ShadcnAlert.displayName = 'ShadcnAlert';

export { ShadcnAlert, alertVariants };
