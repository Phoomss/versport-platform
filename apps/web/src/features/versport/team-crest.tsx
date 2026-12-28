'use client';

import { Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PublicImage, publicImageSource } from './public-supporting/components';
import { isFacultyLogoPath } from './team-entry-config';

const sizes = {
  sm: 'size-9 p-1',
  md: 'size-12 p-1.5',
  lg: 'size-14 p-1.5 sm:size-16',
};

export function TeamCrest({
  name,
  logoUrl,
  size = 'md',
  highlighted = false,
}: {
  name: string;
  logoUrl?: string;
  size?: keyof typeof sizes;
  highlighted?: boolean;
}) {
  const src = logoUrl && isFacultyLogoPath(logoUrl) ? logoUrl : publicImageSource(logoUrl);
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        'grid shrink-0 place-items-center overflow-hidden rounded-xl border',
        sizes[size],
        src ? 'bg-white text-slate-600' : 'bg-muted text-muted-foreground',
        highlighted
          ? 'border-accent-foreground/30 ring-2 ring-primary/40 shadow-xs'
          : 'border-border',
      )}
    >
      <PublicImage
        key={src}
        src={src}
        className="size-full min-h-0 min-w-0 object-contain"
        fallback={<Shield className="size-1/2" aria-hidden="true" />}
      />
    </span>
  );
}
