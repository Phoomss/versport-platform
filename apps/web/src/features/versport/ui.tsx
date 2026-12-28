'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { CalendarDays, ChevronRight, Ellipsis, House, Shield, Trophy } from 'lucide-react';
import QRCode from 'qrcode';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { BrandLogo } from './brand-logo';
import type { EventData, Match, MatchStatus, ResultStatus, SportEvent } from './contracts';
import { eventPath } from './routes';
import {
  Alert as Notice,
  Button,
  Dialog as Modal,
  FormField as Field,
  Input,
  StatusChip,
  buttonClass,
} from './primitives';

export { Notice, Modal, Field };
export { EmptyState as Empty } from './primitives';

export const dateLabel = (date: string | null, dateStyle: 'medium' | 'long' = 'medium') =>
  date
    ? new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
        dateStyle,
        timeZone: 'Asia/Bangkok',
      }).format(new Date(date))
    : 'รอยืนยันวัน';
export const timeLabel = (date: string | null) =>
  date
    ? new Intl.DateTimeFormat('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Bangkok',
      }).format(new Date(date))
    : 'รอยืนยันเวลา';
export const matchStatusLabels: Record<MatchStatus, string> = {
  scheduled: 'รอแข่งขัน',
  live: 'กำลังแข่งขัน',
  finished: 'จบการแข่งขัน',
  postponed: 'เลื่อนการแข่งขัน',
  cancelled: 'ยกเลิก',
};
export const resultStatusLabels: Record<ResultStatus, string> = {
  pending: 'รอผล',
  live_provisional: 'คะแนนระหว่างแข่งขัน',
  submitted: 'ส่งผลแล้ว',
  verified: 'ตรวจรับรองแล้ว',
  official: 'ผลทางการ',
  disputed: 'อยู่ระหว่างพิจารณา',
};

const matchStatusBadgeVariant: Record<
  MatchStatus,
  'neutral' | 'live' | 'finished' | 'warning' | 'danger'
> = {
  scheduled: 'neutral',
  live: 'live',
  finished: 'finished',
  postponed: 'warning',
  cancelled: 'danger',
};

export function Brand({ logoAppearance }: { logoAppearance?: 'light' | 'dark' | 'auto' } = {}) {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap font-numeric text-[1.625rem] font-bold italic leading-none text-foreground"
    >
      {logoAppearance ? (
        <BrandLogo appearance={logoAppearance} size="sm" alt="versport" />
      ) : (
        <>
          <span
            className="inline-block h-[27px] w-[30px] flex-none bg-accent-foreground [mask:url('/versport/brand.svg')_center/auto_no-repeat] [@media(forced-colors:active)]:bg-[CanvasText] [@media(forced-colors:active)]:[forced-color-adjust:none]"
            aria-hidden="true"
          />
          versport
        </>
      )}
    </Link>
  );
}

export function EventIdentity({ title, theme }: Pick<SportEvent, 'title' | 'theme'>) {
  return (
    <>
      {theme.assets?.logo && (
        <img
          className="size-10 shrink-0 object-contain"
          src={theme.assets.logo.src}
          alt=""
          width={40}
          height={40}
          referrerPolicy="no-referrer"
        />
      )}
      <span className="min-w-0 [overflow-wrap:anywhere]">{title || 'ชื่องานกีฬา'}</span>
    </>
  );
}

export function Action({
  href,
  children,
  primary = false,
  className,
}: {
  href: string;
  children: ReactNode;
  primary?: boolean;
  className?: string;
}) {
  return (
    <Link className={buttonClass(primary, className)} href={href}>
      {children}
    </Link>
  );
}

export function ErrorNotice({ error }: { error: unknown }) {
  return (
    <Notice kind="error">
      {error instanceof Error ? error.message : 'เกิดข้อผิดพลาด กรุณาลองอีกครั้ง'}
    </Notice>
  );
}

export function RecordLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description?: ReactNode;
}) {
  return (
    <Link
      className="flex min-h-[54px] min-w-[min(280px,100%)] items-center justify-between gap-4 rounded-2xl bg-card px-4 py-3 text-foreground transition-colors hover:bg-accent [overflow-wrap:anywhere]"
      href={href}
    >
      <span className="min-w-0">
        <strong className="block">{title}</strong>
        {description && (
          <small className="mt-0.5 block text-xs text-muted-foreground">{description}</small>
        )}
      </span>
      <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-accent-foreground" />
    </Link>
  );
}

export function PublicNav({
  slug,
  selected,
  preview = false,
}: {
  slug: string;
  selected: string;
  preview?: boolean;
}) {
  const links = [
    { key: 'home', label: 'หน้าแรก', path: '', Icon: House },
    { key: 'schedule', label: 'ตาราง', path: '/schedule', Icon: CalendarDays },
    { key: 'results', label: 'ผลแข่ง', path: '/results', Icon: Trophy },
    { key: 'more', label: 'เพิ่มเติม', path: '/more', Icon: Ellipsis },
  ];
  return (
    <nav
      className={
        preview
          ? 'static grid w-full grid-cols-4 rounded-none border-t border-border bg-card px-[0.3rem] pb-[0.4rem] pt-[0.15rem]'
          : 'fixed bottom-[max(var(--spacing-20),env(safe-area-inset-bottom))] left-1/2 z-10 grid w-[min(calc(100%-2rem),560px)] -translate-x-1/2 grid-cols-4 gap-1 rounded-[var(--radius-40)] border border-[var(--color-glass-border)] bg-[var(--versport-nav-solid)] p-1.5 text-muted-foreground shadow-lg supports-[backdrop-filter:blur(12px)]:bg-[var(--versport-nav-glass)] supports-[backdrop-filter:blur(12px)]:backdrop-blur-md [@media(forced-colors:active)]:bg-[Canvas] [@media(forced-colors:active)]:backdrop-blur-none [@media(prefers-reduced-transparency:reduce)]:bg-[var(--versport-nav-solid)] [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none'
      }
      aria-label="เมนูงานกีฬา"
    >
      {links.map(({ key, label, path, Icon }) =>
        preview ? (
          <span
            className="grid min-h-[42px] content-center justify-items-center gap-[0.15rem] text-[0.67rem] text-muted-foreground aria-[current=page]:text-foreground aria-[current=page]:shadow-[inset_0_2px_currentColor]"
            key={key}
            aria-current={key === selected ? 'page' : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            {label}
          </span>
        ) : (
          <ShadcnButton
            asChild
            variant="ghost"
            key={key}
            className="grid min-h-[59px] min-w-0 content-center justify-items-center gap-[3px] rounded-[var(--radius-40)] border border-transparent px-1 py-1 text-xs font-semibold aria-[current=page]:border-[var(--color-glass-border)] aria-[current=page]:bg-[var(--color-glass-active)] aria-[current=page]:text-accent-foreground"
          >
            <Link
              key={key}
              href={eventPath(slug, path)}
              aria-current={key === selected ? 'page' : undefined}
            >
              <Icon size={21} aria-hidden="true" />
              {label}
            </Link>
          </ShadcnButton>
        ),
      )}
    </nav>
  );
}

export function Hero({
  event,
  profile,
  profileHeading,
  compact = false,
  published = false,
  children,
}: {
  event: Pick<SportEvent, 'title' | 'theme'> & Partial<Pick<SportEvent, 'institution'>>;
  profile?: 'public' | 'preview';
  profileHeading?: 'h1' | 'h2' | 'h3';
  compact?: boolean;
  published?: boolean;
  children?: ReactNode;
}) {
  const ProfileHeading = profileHeading ?? (profile === 'public' ? 'h1' : 'h3');
  return (
    <section
      className={cn(
        'relative isolate grid overflow-hidden bg-[var(--versport-hero)] text-white',
        compact ? 'min-h-0 rounded-none' : 'min-h-[196px] rounded-2xl',
      )}
    >
      <span
        className="pointer-events-none absolute right-0 top-0 -z-10 h-[118px] w-[110px] bg-[var(--color-hero-accent)] [mask:url('/versport/speed-lines.svg')_center/auto_no-repeat]"
        aria-hidden="true"
      />
      {event.theme.assets?.banner &&
        (published ? (
          <img
            className="absolute inset-0 -z-20 size-full object-cover opacity-[0.22]"
            src={event.theme.assets.banner.src}
            alt=""
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className={cn(
              'absolute inset-0 -z-20 bg-cover bg-center',
              compact ? 'opacity-[0.85]' : 'opacity-[0.22]',
            )}
            style={{ backgroundImage: `url("${event.theme.assets.banner.src}")` }}
          />
        ))}
      <div
        className={cn(
          'grid',
          compact
            ? 'min-h-[150px] content-center gap-2 bg-gradient-to-r from-black/80 to-black/25 p-3.5'
            : 'content-start gap-1.5 px-4 pb-3 pt-3.5 md:px-6 md:py-5',
        )}
      >
        {profile ? (
          <>
            {event.institution && (
              <p className="font-numeric text-[0.6875rem] font-semibold uppercase leading-[1.125rem] text-[var(--color-hero-muted)]">
                {event.institution}
              </p>
            )}
            <ProfileHeading
              className={cn(
                'font-sans font-extrabold leading-[1.2] [overflow-wrap:anywhere]',
                compact ? 'text-2xl' : 'text-[clamp(1.55rem,5vw,3rem)]',
              )}
            >
              {event.title || 'ชื่องานกีฬา'}
            </ProfileHeading>
          </>
        ) : (
          <>
            <p
              className={
                compact
                  ? 'hidden'
                  : 'font-numeric text-[0.6875rem] font-semibold uppercase leading-[1.125rem] text-[var(--color-hero-muted)]'
              }
              lang={published ? undefined : 'en'}
            >
              {event.title}
            </p>
            <div
              className={
                compact
                  ? 'font-sans text-[clamp(1.12rem,2.15vw,1.55rem)] font-extrabold not-italic leading-[1.2]'
                  : 'font-display text-[2.375rem] font-extrabold italic leading-[2.75rem]'
              }
              lang="en"
            >
              <div>GAME ON.</div>
              <span
                className={cn(
                  'block text-[var(--versport-hero-accent)]',
                  !compact && 'text-[1.8125rem] leading-[2.1875rem]',
                )}
              >
                PLAY TOGETHER.
              </span>
            </div>
            <p className="text-xs leading-tight text-white/90">ทุกการแข่งขัน อยู่ใกล้กว่าที่เคย</p>
          </>
        )}
        {children}
      </div>
    </section>
  );
}

export function MatchCard({
  match,
  data,
  href,
  featured = false,
  scoreOnly = false,
  scorekeeper = false,
  published = false,
  readOnly = false,
}: {
  match: Pick<
    Match,
    | 'id'
    | 'divisionId'
    | 'homeId'
    | 'awayId'
    | 'venueId'
    | 'round'
    | 'startsAt'
    | 'matchStatus'
    | 'resultStatus'
    | 'scoreDisplay'
    | 'matchNumber'
  > &
    Partial<Pick<Match, 'locked' | 'isBye' | 'rankedEntries'>>;
  data: {
    teams: Pick<EventData['teams'][number], 'id' | 'name'>[];
    divisions: (Pick<EventData['divisions'][number], 'id' | 'sportId'> &
      Partial<Pick<EventData['divisions'][number], 'name'>>)[];
    sports: Pick<EventData['sports'][number], 'id' | 'name'>[];
    venues: Pick<EventData['venues'][number], 'id' | 'name'>[];
    opponentNames?: EventData['opponentNames'];
  };
  href?: string;
  featured?: boolean;
  scoreOnly?: boolean;
  scorekeeper?: boolean;
  published?: boolean;
  readOnly?: boolean;
}) {
  const division = data.divisions.find((row) => row.id === match.divisionId);
  const sport = data.sports.find((row) => row.id === division?.sportId);
  const team = (id: string) =>
    data.teams.find((row) => row.id === id)?.name ??
    data.opponentNames?.[id] ??
    (published && !id && match.isBye ? 'บาย' : 'รอคู่แข่งขัน');
  const venue = data.venues.find((row) => row.id === match.venueId)?.name ?? 'รอยืนยันสนาม';

  if (scorekeeper) {
    const readonly =
      readOnly ||
      match.locked ||
      ['submitted', 'verified', 'official', 'disputed'].includes(match.resultStatus) ||
      ['postponed', 'cancelled'].includes(match.matchStatus);
    const actionLabel = readonly
      ? 'ดูผลและสถานะ'
      : match.matchStatus === 'live'
        ? 'บันทึกคะแนนต่อ'
        : 'เปิดบันทึกคะแนน';
    return (
      <Card asChild>
        <article className="grid min-w-0 gap-3 p-4 [overflow-wrap:anywhere] sm:p-5">
          <h2 className="text-lg font-semibold">
            {sport?.name} · {division?.name ?? match.round}
          </h2>
          <p>
            {match.rankedEntries
              ? `รอบจัดอันดับ · ${match.rankedEntries.length} รายการ`
              : `${team(match.homeId)} — ${team(match.awayId)}`}
          </p>
          {match.round && division?.name !== match.round && (
            <p className="text-sm text-muted-foreground">{match.round}</p>
          )}
          <p className="text-sm text-muted-foreground">
            {dateLabel(match.startsAt, 'long')} · {timeLabel(match.startsAt)} · {venue}
            {match.matchNumber !== undefined && ` · แมตช์ที่ ${match.matchNumber}`}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={matchStatusBadgeVariant[match.matchStatus]}>
              {matchStatusLabels[match.matchStatus]}
            </Badge>
            <StatusChip>{resultStatusLabels[match.resultStatus]}</StatusChip>
            {match.locked && <StatusChip>ล็อกผล</StatusChip>}
          </div>
          <p className="flex flex-wrap items-center justify-between gap-2">
            <span>คะแนนล่าสุด</span>
            <strong
              className={`min-w-0 font-numeric font-bold tabular-nums [overflow-wrap:anywhere] ${match.rankedEntries ? 'text-base' : 'text-2xl'}`}
            >
              {match.scoreDisplay ?? '–'}
            </strong>
          </p>
          {href && (
            <Link
              className={buttonClass(!readonly)}
              href={href}
              aria-label={`เปิดแมตช์ ${match.id} · ${actionLabel}`}
            >
              {actionLabel}
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          )}
        </article>
      </Card>
    );
  }

  return (
    <Card
      asChild
      className={cn(
        'border-border bg-card shadow-xs',
        featured && 'relative min-h-[146px] content-center px-4 py-3',
      )}
    >
      <article
        className={cn('grid min-w-0 [overflow-wrap:anywhere]', featured ? 'gap-2' : 'gap-2.5 p-4')}
      >
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-muted-foreground">
          <span>
            {sport?.name} · {match.round}
          </span>
          {featured ? (
            <span className="text-[var(--color-status-neutral-fg)]">
              {matchStatusLabels[match.matchStatus]}
            </span>
          ) : (
            <Badge variant={matchStatusBadgeVariant[match.matchStatus]}>
              {matchStatusLabels[match.matchStatus]}
            </Badge>
          )}
        </div>
        <div
          className={cn(
            'grid items-center text-center',
            featured
              ? 'grid-cols-3 gap-2'
              : 'grid-cols-[minmax(0,1fr)_minmax(64px,auto)_minmax(0,1fr)] gap-1.5',
          )}
        >
          <span className="grid justify-items-center gap-1.5 text-xs font-semibold [overflow-wrap:anywhere]">
            <Shield size={20} aria-hidden="true" className="text-muted-foreground" />
            {team(match.homeId)}
          </span>
          <span className="grid justify-items-center gap-1">
            <strong
              className={cn(
                'font-numeric font-bold tabular-nums [overflow-wrap:anywhere]',
                featured ? 'text-2xl leading-8' : 'text-[clamp(1.2rem,5vw,1.7rem)] leading-tight',
              )}
            >
              {match.scoreDisplay ??
                (!scoreOnly && match.matchStatus === 'scheduled' ? timeLabel(match.startsAt) : '–')}
            </strong>
            <small className="text-xs font-normal text-muted-foreground">{venue}</small>
          </span>
          <span className="grid justify-items-center gap-1.5 text-xs font-semibold [overflow-wrap:anywhere]">
            <Shield size={20} aria-hidden="true" className="text-muted-foreground" />
            {team(match.awayId)}
          </span>
        </div>
        {(match.scoreDisplay !== null ||
          match.matchStatus === 'finished' ||
          match.resultStatus !== 'pending') && (
          <StatusChip status={match.resultStatus === 'official' ? 'verified' : 'provisional'}>
            {published
              ? resultStatusLabels[match.resultStatus]
              : match.resultStatus === 'official'
                ? 'ผลทางการ'
                : 'ผลไม่เป็นทางการ'}
          </StatusChip>
        )}
        {href && (
          <Link
            className={
              featured
                ? 'absolute inset-0 rounded-[inherit]'
                : 'inline-flex min-h-11 items-center justify-between text-sm font-semibold text-accent-foreground hover:underline'
            }
            href={href}
            aria-label={`ดูรายละเอียด · เปิดแมตช์ ${match.id} ${team(match.homeId)} พบ ${team(match.awayId)}`}
          >
            {!featured && (
              <>
                ดูรายละเอียด <ChevronRight size={16} aria-hidden="true" />
              </>
            )}
          </Link>
        )}
      </article>
    </Card>
  );
}

export function Share({
  path,
  label = 'แชร์ลิงก์ / QR',
  primary,
}: {
  path: string;
  label?: string;
  primary?: boolean;
}) {
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const copy = useMutation({ mutationFn: () => navigator.clipboard.writeText(url) });
  return (
    <>
      <Button
        primary={primary}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          const link = new URL(path, window.location.origin).href;
          setUrl(link);
          setQr('');
          setQrFailed(false);
          copy.reset();
          void QRCode.toDataURL(link, { margin: 2, width: 240 }).then(setQr, () =>
            setQrFailed(true),
          );
        }}
      >
        {label}
      </Button>
      {url && (
        <Modal title="แชร์ลิงก์" onClose={() => setUrl('')}>
          <Field label="ลิงก์สำหรับแชร์">
            <Input readOnly value={url} onFocus={(event) => event.currentTarget.select()} />
          </Field>
          {qr && (
            <>
              <img
                className="mx-auto rounded-xl bg-white p-2"
                src={qr}
                width={240}
                height={240}
                alt="QR สำหรับเปิดลิงก์นี้"
              />
              <ShadcnButton asChild variant="outline">
                <a download="versport-qr.png" href={qr}>
                  ดาวน์โหลด QR
                </a>
              </ShadcnButton>
            </>
          )}
          {qrFailed && <Notice kind="warning">สร้าง QR ไม่สำเร็จ ใช้ลิงก์ด้านบนเพื่อแชร์ได้</Notice>}
          <Button primary onClick={() => copy.mutate()}>
            คัดลอกลิงก์
          </Button>
          {copy.isSuccess && <Notice kind="success">คัดลอกลิงก์แล้ว</Notice>}
          {copy.isError && <Notice kind="error">คัดลอกอัตโนมัติไม่ได้ กรุณาคัดลอกจากช่องลิงก์</Notice>}
        </Modal>
      )}
    </>
  );
}
