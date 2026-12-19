'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Action, Notice } from '../ui';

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
    <Link className="vs-card vs-supporting-record" href={href}>
      <div className="vs-supporting-identity">
        {icon}
        <div>
          <strong>{title}</strong>
          {children}
        </div>
      </div>
      <span className="vs-supporting-accent">ดูรายละเอียด</span>
    </Link>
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
    <>
      <Notice kind="error">{message}</Notice>
      <Action href={back}>{label}</Action>
    </>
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
  return value && (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value) ||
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
