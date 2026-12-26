'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Check, ChevronLeft, Copy, Download, Share2, Shield } from 'lucide-react';
import QRCode from 'qrcode';
import { useState, type ChangeEvent, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  ShadcnDialog,
  ShadcnDialogContent,
  ShadcnDialogDescription,
  ShadcnDialogHeader,
  ShadcnDialogTitle,
} from '@/components/ui/dialog';
import { ShadcnInput } from '@/components/ui/input';
import { ShadcnSelect } from '@/components/ui/select';
import { cn } from '@/lib/utils';
<<<<<<< HEAD
import type { CompetitionData, CompetitionMatch } from './view-data';
=======
import { RankedResults } from '../ranked-results';
import type { EventData, Match } from '../contracts';
>>>>>>> origin/develop
import { dateLabel, matchStatusLabels, timeLabel } from '../ui';

export const filterKeys = ['date', 'sport', 'team', 'venue', 'status', 'division'] as const;
type FilterKey = (typeof filterKeys)[number];
export type Option = readonly [string, string];

export function useFilters() {
  const params = useSearchParams();
  function setFilters(changes: Partial<Record<FilterKey, string>>) {
    const { pathname, search } = window.location;
    const next = new URLSearchParams(search);
    for (const key of filterKeys) {
      if (!(key in changes)) continue;
      const value = changes[key];
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const href = next.size ? `${pathname}?${next}` : pathname;
    if (href !== pathname + search) window.history.pushState(null, '', href);
  }
  function clear() {
    setFilters({ date: '', sport: '', team: '', venue: '', status: '', division: '' });
  }
  return { params, setFilters, clear };
}

export function withFilters(path: string, params: Pick<URLSearchParams, 'get'>) {
  const carry = new URLSearchParams();
  for (const key of filterKeys) {
    const value = params.get(key);
    if (value) carry.set(key, value);
  }
  return carry.size ? `${path}?${carry}` : path;
}

export function Heading({
  title,
  backHref,
  backLabel,
  badge,
  children,
}: {
  title: string;
  backHref?: string;
  backLabel?: string;
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="space-y-2">
      {backHref && backLabel && (
        <Link
          href={backHref}
          className="-ml-1.5 inline-flex min-h-[44px] items-center gap-1 rounded-xl px-1.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
      )}
      <div className="flex flex-wrap items-center gap-2.5">
        <span aria-hidden="true" className="h-6 w-[4px] shrink-0 rounded-full bg-primary sm:h-7" />
        <h1 className="text-xl font-extrabold leading-tight tracking-tight text-foreground sm:text-2xl">
          {title}
        </h1>
        {badge}
      </div>
      {children && <p className="text-sm text-muted-foreground">{children}</p>}
    </header>
  );
}

export function FilterSelect({
  options,
  all,
  className,
  ...props
}: {
  options: readonly Option[];
  all?: string;
  name?: string;
  id?: string;
  'aria-label'?: string;
  value?: string;
  defaultValue?: string;
  className?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
}) {
  return (
    <ShadcnSelect
      className={cn(
        'min-h-[44px] min-w-0 rounded-xl border-border bg-popover text-base font-medium text-foreground hover:border-foreground/30 focus-visible:border-accent-foreground focus-visible:ring-primary/40 sm:text-sm',
        className,
      )}
      {...props}
    >
      {all && <option value="">{all}</option>}
      {options.map(([key, name]) => (
        <option key={key} value={key}>
          {name}
        </option>
      ))}
    </ShadcnSelect>
  );
}

export function PublicTeamCrest({
  name,
  logoUrl,
  href,
  size = 'md',
}: {
  name: string;
  logoUrl?: string;
  href?: string;
  size?: 'md' | 'lg';
}) {
  const inner = (
    <>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt=""
          className={cn(
            'rounded-lg object-contain',
            size === 'lg' ? 'h-12 w-12 sm:h-14 sm:w-14' : 'h-9 w-9 sm:h-10 sm:w-10',
          )}
        />
      ) : (
        <Shield
          className={cn(
            'text-foreground',
            size === 'lg' ? 'h-12 w-12 sm:h-14 sm:w-14' : 'h-9 w-9 sm:h-10 sm:w-10',
          )}
          strokeWidth={1.7}
          aria-hidden="true"
        />
      )}
      <span
        className={cn(
          'max-w-full font-bold leading-snug text-foreground [overflow-wrap:anywhere]',
          size === 'lg' ? 'text-sm sm:text-base' : 'text-xs sm:text-sm',
        )}
      >
        {name}
      </span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="flex min-w-0 flex-col items-center gap-2 rounded-2xl p-2 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {inner}
      </Link>
    );
  }

  return <div className="flex min-w-0 flex-col items-center gap-2">{inner}</div>;
}

export function PublicMatchCard({
  match,
  data,
  href,
  scoreOnly = false,
  showDate = false,
  large = false,
  linkTeams = false,
}: {
  match: CompetitionMatch;
  data: CompetitionData;
  href?: string;
  scoreOnly?: boolean;
  showDate?: boolean;
  large?: boolean;
  linkTeams?: boolean;
}) {
  const division = data.divisions.find((row) => row.id === match.divisionId);
  const sport = data.sports.find((row) => row.id === division?.sportId);
  const homeTeam = data.teams.find((row) => row.id === match.homeId);
  const awayTeam = data.teams.find((row) => row.id === match.awayId);
  const homeName = homeTeam?.name ?? data.opponentNames?.[match.homeId] ?? 'รอคู่แข่งขัน';
  const awayName = awayTeam?.name ?? data.opponentNames?.[match.awayId] ?? 'รอคู่แข่งขัน';
  const venueName = data.venues.find((row) => row.id === match.venueId)?.name ?? 'รอยืนยันสนาม';

  const isLive = match.matchStatus === 'live';
  const isFinished = match.matchStatus === 'finished';
  const isPostponed = match.matchStatus === 'postponed';
  const isCancelled = match.matchStatus === 'cancelled';
  const isOfficial = match.resultStatus === 'official';
  const showResultBadge =
    match.scoreDisplay !== null ||
    match.matchStatus === 'finished' ||
    match.resultStatus !== 'pending';

  const scoreValue =
    match.scoreDisplay ??
    (!scoreOnly && match.matchStatus === 'scheduled' ? timeLabel(match.startsAt) : '–');

  const inner = (
    <>
      <div className="flex min-w-0 flex-wrap items-start justify-between gap-2 [overflow-wrap:anywhere]">
        <div className="min-w-0">
          <span className="text-xs font-medium text-muted-foreground sm:text-sm">
            {[sport?.name, match.round].filter(Boolean).join(' · ') || 'การแข่งขัน'}
          </span>
          {showDate && match.startsAt && (
            <span className="block text-xs text-muted-foreground">
              {dateLabel(match.startsAt, 'medium')}
            </span>
          )}
        </div>

        <Badge
          variant={
            isLive
              ? 'live'
              : isFinished
                ? 'finished'
                : isPostponed
                  ? 'warning'
                  : isCancelled
                    ? 'danger'
                    : 'neutral'
          }
          className="rounded-full px-3 py-1 text-xs font-semibold leading-none"
        >
          {isLive && (
            <span
              aria-hidden="true"
              className="mr-1 inline-block h-2 w-2 rounded-full bg-current motion-safe:animate-pulse"
            />
          )}
          {matchStatusLabels[match.matchStatus]}
        </Badge>
      </div>

<<<<<<< HEAD
      <div
        className={cn(
          'grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 text-center sm:gap-5',
          large ? 'py-4 sm:py-6' : 'py-2 sm:py-3',
        )}
      >
        <PublicTeamCrest
          name={homeName}
          logoUrl={homeTeam?.logoUrl ?? undefined}
          href={
            linkTeams && !href && homeTeam
              ? `/e/${encodeURIComponent(data.event.slug)}/teams/${encodeURIComponent(homeTeam.id)}`
              : undefined
          }
          size={large ? 'lg' : 'md'}
        />

        <div className="flex flex-col items-center gap-1 px-1">
          <strong
            className={cn(
              'font-sans font-extrabold leading-none tracking-tight tabular-nums text-foreground',
              large ? 'text-[2.25rem] sm:text-[2.75rem]' : 'text-[1.8rem] sm:text-[2.15rem]',
            )}
          >
            {scoreValue}
          </strong>
          <span className="text-xs font-medium text-muted-foreground sm:text-sm">{venueName}</span>
          {match.startsAt && match.scoreDisplay !== null && !large && (
            <span className="text-[0.7rem] text-muted-foreground/80">
              {timeLabel(match.startsAt)} น.
            </span>
=======
      {match.rankedEntries ? (
        <div className="grid min-w-0 gap-2 py-2 [overflow-wrap:anywhere]">
          {large ? (
            <RankedResults entries={match.rankedEntries} time={division?.scoreType === 'time'} />
          ) : (
            <strong>รอบจัดอันดับ · {match.rankedEntries.length} รายการสมัคร</strong>
>>>>>>> origin/develop
          )}
          <p className="text-xs text-muted-foreground">
            {venueName}
            {match.startsAt ? ` · ${timeLabel(match.startsAt)} น.` : ''}
          </p>
        </div>
      ) : (
        <div
          className={cn(
            'grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-2 gap-y-2 text-center sm:gap-x-4',
            large ? 'py-4 sm:py-6' : 'py-2 sm:py-3',
          )}
        >
          <PublicTeamCrest
            name={homeName}
            logoUrl={homeTeam?.logoUrl}
            href={
              linkTeams && !href && homeTeam
                ? `/e/${encodeURIComponent(data.event.slug)}/teams/${encodeURIComponent(homeTeam.id)}`
                : undefined
            }
            size={large ? 'lg' : 'md'}
          />

<<<<<<< HEAD
        <PublicTeamCrest
          name={awayName}
          logoUrl={awayTeam?.logoUrl ?? undefined}
          href={
            linkTeams && !href && awayTeam
              ? `/e/${encodeURIComponent(data.event.slug)}/teams/${encodeURIComponent(awayTeam.id)}`
              : undefined
          }
          size={large ? 'lg' : 'md'}
        />
      </div>
=======
          <div className="min-w-0">
            <strong
              className={cn(
                'block font-sans font-extrabold leading-tight tracking-tight tabular-nums text-foreground [overflow-wrap:anywhere]',
                large ? 'text-3xl sm:text-[2.75rem]' : 'text-2xl sm:text-[1.85rem]',
              )}
            >
              {scoreValue}
            </strong>
          </div>

          <PublicTeamCrest
            name={awayName}
            logoUrl={awayTeam?.logoUrl}
            href={
              linkTeams && !href && awayTeam
                ? `/e/${encodeURIComponent(data.event.slug)}/teams/${encodeURIComponent(awayTeam.id)}`
                : undefined
            }
            size={large ? 'lg' : 'md'}
          />
          <p className="col-span-full min-w-0 text-xs font-medium text-muted-foreground [overflow-wrap:anywhere] sm:text-sm">
            {venueName}
            {match.startsAt &&
              match.scoreDisplay !== null &&
              !large &&
              ` · ${timeLabel(match.startsAt)} น.`}
          </p>
        </div>
      )}
>>>>>>> origin/develop

      {showResultBadge && (
        <div className="flex justify-center">
          <Badge
            variant={isOfficial ? 'live' : 'provisional'}
            className="rounded-full px-4 py-1 text-xs font-semibold"
          >
            {isOfficial ? 'ผลทางการ' : 'ผลไม่เป็นทางการ'}
          </Badge>
        </div>
      )}
    </>
  );

  if (href) {
    return (
      <Card
        asChild
        className="group border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:shadow-md"
      >
        <Link
          href={href}
          className="flex min-w-0 flex-col gap-3 rounded-2xl p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-5"
        >
          <span className="sr-only">เปิดแมตช์ {match.id}</span>
          {inner}
        </Link>
      </Card>
    );
  }

  return <Card className="flex flex-col gap-3 border-border bg-card p-5 sm:p-6">{inner}</Card>;
}

export function PublicShareButton({
  path,
  label = 'แชร์ลิงก์ / QR',
  title = 'แชร์ลิงก์',
  primary = false,
  className,
}: {
  path: string;
  label?: string;
  title?: string;
  primary?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const handleOpen = () => {
    const shareUrl = new URL(path, window.location.origin).href;
    setUrl(shareUrl);
    setQr('');
    setQrFailed(false);
    setCopied(false);
    setCopyError(false);
    setOpen(true);
    void QRCode.toDataURL(shareUrl, { margin: 2, width: 240 }).then(
      (dataUrl) => setQr(dataUrl),
      () => setQrFailed(true),
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  };

  return (
    <>
      <ShadcnButton
        type="button"
        variant={primary ? 'default' : 'outline'}
        onClick={handleOpen}
        className={cn(
          'rounded-xl text-sm font-semibold shadow-none',
          primary
            ? 'bg-primary text-primary-foreground hover:brightness-95'
            : 'border-border bg-card text-foreground hover:bg-accent',
          className,
        )}
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        <span>{label}</span>
      </ShadcnButton>

      <ShadcnDialog open={open} onOpenChange={setOpen}>
        <ShadcnDialogContent className="border-border bg-popover text-foreground">
          <ShadcnDialogHeader>
            <ShadcnDialogTitle className="text-foreground">{title}</ShadcnDialogTitle>
            <ShadcnDialogDescription className="text-muted-foreground">
              สแกน QR Code หรือคัดลอกลิงก์ด้านล่างเพื่อแบ่งปัน
            </ShadcnDialogDescription>
          </ShadcnDialogHeader>

          <div className="grid gap-4">
            {qr ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-background p-4">
                <img
                  src={qr}
                  width={200}
                  height={200}
                  alt="QR สำหรับเปิดลิงก์นี้"
                  className="rounded-xl bg-white p-2 shadow-xs"
                />
                <ShadcnButton
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground hover:bg-accent"
                >
                  <a download="versport-qr.png" href={qr}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>ดาวน์โหลด QR</span>
                  </a>
                </ShadcnButton>
              </div>
            ) : qrFailed ? (
              <p className="rounded-xl bg-[var(--color-status-warning-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-status-warning-fg)]">
                สร้าง QR ไม่สำเร็จ ใช้ลิงก์ด้านล่างเพื่อแชร์ได้
              </p>
            ) : null}

            <div className="grid gap-1.5">
              <label className="text-xs font-semibold text-muted-foreground">ลิงก์สำหรับแชร์</label>
              <ShadcnInput
                readOnly
                value={url}
                onFocus={(event) => event.currentTarget.select()}
                className="rounded-xl border-border bg-background text-sm text-foreground"
              />
            </div>

            <ShadcnButton
              type="button"
              variant="default"
              onClick={() => void handleCopy()}
              className="rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-95"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>คัดลอกลิงก์แล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>คัดลอกลิงก์</span>
                </>
              )}
            </ShadcnButton>
            {copyError && (
              <p className="text-xs font-medium text-[var(--color-status-danger-fg)]" role="alert">
                คัดลอกอัตโนมัติไม่ได้ กรุณาคัดลอกจากช่องลิงก์
              </p>
            )}
          </div>
        </ShadcnDialogContent>
      </ShadcnDialog>
    </>
  );
}
