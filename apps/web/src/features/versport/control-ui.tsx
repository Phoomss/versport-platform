'use client';

import Link from 'next/link';
import { Search, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './primitives';
import { cn } from '@/lib/utils';

export interface StatStripItem {
  key: string;
  label: string;
  value: ReactNode;
  caption?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'live' | 'warning' | 'danger' | 'finished';
  active?: boolean;
  href?: string;
  onClick?: () => void;
}

const iconToneClass: Record<NonNullable<StatStripItem['tone']>, string> = {
  default: 'text-muted-foreground',
  live: 'text-[#15803d]',
  warning: 'text-[#b45309]',
  danger: 'text-[#b91c1c]',
  finished: 'text-[#1d4ed8]',
};

/**
 * Unified 4-column (or N-column) divided KPI Stat Strip matching Versport Control Panel spec.
 */
export function StatStrip({
  items,
  label,
  className,
}: {
  items: readonly StatStripItem[];
  label: string;
  className?: string;
}) {
  const colsClass =
    items.length <= 2
      ? 'grid-cols-2'
      : items.length === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : items.length === 5
          ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
          : 'grid-cols-2 lg:grid-cols-4';

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'grid overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(17,23,16,0.03)]',
        colsClass,
        className,
      )}
    >
      {items.map((item, idx) => {
        const Icon = item.icon;
        const inner = (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.8rem] font-medium text-muted-foreground">{item.label}</span>
              {Icon && (
                <Icon
                  size={17}
                  aria-hidden="true"
                  className={cn('shrink-0', iconToneClass[item.tone ?? 'default'])}
                />
              )}
            </div>
            <strong className="mt-1.5 block text-[1.75rem] font-bold leading-tight tracking-tight text-foreground tabular-nums">
              {item.value}
            </strong>
            {item.caption && (
              <span className="mt-0.5 block text-xs text-muted-foreground">{item.caption}</span>
            )}
          </>
        );

        const cellClass = cn(
          'relative block w-full p-4 text-left transition-colors sm:px-5 sm:py-4 border-border',
          idx > 0 && 'border-t lg:border-t-0 lg:border-l',
          idx % 2 === 1 && 'border-l',
          idx >= 2 && 'border-t lg:border-t-0',
          item.active
            ? 'bg-accent/70 shadow-[inset_0_-2px_0_0_#65a30d]'
            : (item.onClick || item.href) && 'hover:bg-muted/40',
        );

        if (item.href) {
          return (
            <Link key={item.key} href={item.href} className={cellClass}>
              {inner}
            </Link>
          );
        }
        if (item.onClick) {
          return (
            <button
              key={item.key}
              type="button"
              aria-pressed={item.active}
              onClick={item.onClick}
              className={cn(cellClass, 'cursor-pointer')}
            >
              {inner}
            </button>
          );
        }
        return (
          <div key={item.key} className={cellClass}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

const dotToneClasses = {
  live: 'bg-[#dcfce7] text-[#166534] [&>i]:bg-[#22c55e]',
  neutral: 'bg-[#f1f5f9] text-[#475569] [&>i]:bg-[#64748b]',
  warning: 'bg-[#fef3c7] text-[#92400e] [&>i]:bg-[#f59e0b]',
  danger: 'bg-[#fee2e2] text-[#991b1b] [&>i]:bg-[#ef4444]',
  finished: 'bg-[#dbeafe] text-[#1d4ed8] [&>i]:bg-[#3b82f6]',
  submitted: 'bg-[#ede9fe] text-[#5b21b6] [&>i]:bg-[#8b5cf6]',
  verified: 'bg-[#cffafe] text-[#155e75] [&>i]:bg-[#06b6d4]',
  provisional: 'bg-[#fef9c3] text-[#854d0e] [&>i]:bg-[#eab308]',
} as const;

export function StatusDotBadge({
  status = 'neutral',
  children,
  className,
}: {
  status?: keyof typeof dotToneClasses;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold leading-5',
        dotToneClasses[status],
        className,
      )}
      data-status={status}
    >
      <i className="h-1.5 w-1.5 shrink-0 rounded-full" aria-hidden="true" />
      {children}
    </span>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
  className,
  maxLength,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  className?: string;
  maxLength?: number;
}) {
  return (
    <div className={cn('relative min-w-[200px] flex-1', className)}>
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      />
      <input
        type="search"
        maxLength={maxLength}
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex min-h-[44px] w-full rounded-xl border border-border bg-card py-2 pl-10 pr-3.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground/80 hover:border-foreground/30 focus-visible:border-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      />
    </div>
  );
}

export function TableCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(17,23,16,0.03)]',
        className,
      )}
    >
      {children}
    </section>
  );
}

export function TableToolbar({
  children,
  countText,
  className,
}: {
  children: ReactNode;
  countText?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 border-b border-border px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-5',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">{children}</div>
      {countText && (
        <span className="shrink-0 self-end text-xs font-medium text-muted-foreground sm:self-center">
          {countText}
        </span>
      )}
    </div>
  );
}

export function TableFooter({
  page,
  totalPages,
  totalItems,
  onPrev,
  onNext,
  unit = 'รายการ',
  ariaLabel = 'หน้ารายการ',
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  onPrev: () => void;
  onNext: () => void;
  unit?: string;
  ariaLabel?: string;
}) {
  const safeTotalPages = Math.max(1, totalPages);
  return (
    <nav
      aria-label={ariaLabel}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/15 px-4 py-3 sm:px-5"
    >
      <span role="status" className="text-xs font-medium text-muted-foreground">
        หน้า {page} / {safeTotalPages} · {totalItems} {unit}
      </span>
      <div className="flex items-center gap-2">
        <Button disabled={page <= 1} onClick={onPrev} className="min-h-[44px] px-3.5 text-xs">
          ก่อนหน้า
        </Button>
        <Button
          disabled={page >= safeTotalPages}
          onClick={onNext}
          className="min-h-[44px] px-3.5 text-xs"
        >
          ถัดไป
        </Button>
      </div>
    </nav>
  );
}

export function EmptyPanel({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/25 px-5 py-10 text-center"
    >
      {Icon && (
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Icon size={20} aria-hidden="true" />
        </span>
      )}
      <strong className="text-sm font-semibold text-foreground">{title}</strong>
      {description && <p className="max-w-md text-xs text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
