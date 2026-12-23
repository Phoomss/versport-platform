'use client';

import Link from 'next/link';
import { AlertCircle, ChevronRight } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export function SupportingRecord({
  href,
  title,
  children,
  icon,
}: {
  href: string;
  title: string;
  children?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <Card
      asChild
      className="group border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:bg-accent/40 hover:shadow-md"
    >
      <Link
        href={href}
        className="flex min-h-[76px] items-center justify-between gap-3.5 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          {icon && (
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent text-accent-foreground"
              aria-hidden="true"
            >
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <strong className="block truncate text-sm font-bold text-foreground sm:text-base">
              {title}
            </strong>
            {children && (
              <div className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{children}</div>
            )}
          </div>
        </div>
        <ChevronRight
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
          aria-hidden="true"
        />
      </Link>
    </Card>
  );
}

export function MissingDetail({
  message,
  back,
  label,
}: {
  message: string;
  back: string;
  label: string;
}) {
  return (
    <Card className="flex flex-col items-center gap-3 border-border bg-card px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-base font-bold text-foreground">{message}</p>
      <ShadcnButton
        asChild
        variant="outline"
        className="mt-1 rounded-xl border-border bg-popover text-sm font-semibold text-foreground shadow-none hover:bg-accent"
      >
        <Link href={back}>{label}</Link>
      </ShadcnButton>
    </Card>
  );
}

export function publicHttpsUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function publicImageSource(value?: string) {
  return value &&
    (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value) ||
      /^http:\/\/(localhost|127\.0\.0\.1):9000\/versport-public\//i.test(value))
    ? value
    : publicHttpsUrl(value);
}

export function PublicImage({
  src,
  alt = '',
  className,
  fallback,
}: {
  src?: string;
  alt?: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return fallback ?? null;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}

export function publishedAsset(value: string | null, eventId: string, category: string) {
  if (!value) return;
  const https = publicHttpsUrl(value);
  if (https) return https;
  if (process.env.NODE_ENV !== 'production') {
    for (const host of ['localhost', '127.0.0.1']) {
      const prefix = `http://${host}:9000/versport-public/events/${eventId}/${category}/`;
      if (
        value.startsWith(prefix) &&
        /^[a-z0-9-]+\.(?:webp|png|jpe?g|pdf)$/i.test(value.slice(prefix.length)) &&
        value === value.trim()
      ) {
        return value;
      }
    }
  }
  return undefined;
}
