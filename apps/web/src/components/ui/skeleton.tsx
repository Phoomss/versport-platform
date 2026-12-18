import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

function ShadcnSkeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-xl bg-muted/90', className)}
      {...props}
    />
  );
}

export { ShadcnSkeleton };
