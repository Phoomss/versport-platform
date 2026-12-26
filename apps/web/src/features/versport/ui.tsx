'use client';

import Link from 'next/link';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useState, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { CalendarDays, ChevronRight, Ellipsis, House, Trophy } from 'lucide-react';
import QRCode from 'qrcode';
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

export function Brand({ logoAppearance }: { logoAppearance?: 'light' | 'dark' | 'auto' } = {}) {
  return (
    <Link href="/" className="vs-brand">
      {logoAppearance ? (
        <BrandLogo appearance={logoAppearance} size="sm" alt="versport" />
      ) : (
        <>
          <span className="vs-art vs-art-brand" aria-hidden="true" />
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
    <Link className="vs-record" href={href}>
      <span>
        <strong>{title}</strong>
        {description && <small>{description}</small>}
      </span>
      <ChevronRight size={20} aria-hidden="true" />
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
    { key: 'home', label: 'หน้าแรก', path: '', icon: 'home', PreviewIcon: House },
    {
      key: 'schedule',
      label: 'ตาราง',
      path: '/schedule',
      icon: 'calendar',
      PreviewIcon: CalendarDays,
    },
    { key: 'results', label: 'ผลแข่ง', path: '/results', icon: 'trophy', PreviewIcon: Trophy },
    { key: 'more', label: 'เพิ่มเติม', path: '/more', icon: 'menu', PreviewIcon: Ellipsis },
  ];
  return (
    <nav
      className={
        preview
          ? 'grid static w-full grid-cols-4 rounded-none border-t border-border bg-card px-[0.3rem] pb-[0.4rem] pt-[0.15rem]'
          : 'vs-public-nav fixed bottom-[max(var(--spacing-20),env(safe-area-inset-bottom))] left-1/2 z-10 grid w-[min(calc(100%-var(--home-gutter,var(--spacing-16))*2),560px)] -translate-x-1/2 grid-cols-4 gap-1 rounded-[var(--radius-40)] border border-[var(--color-glass-border)] bg-[var(--versport-nav-solid)] p-1.5 text-muted-foreground shadow-lg supports-[backdrop-filter:blur(12px)]:bg-[var(--versport-nav-glass)] supports-[backdrop-filter:blur(12px)]:backdrop-blur-md [@media(forced-colors:active)]:bg-[Canvas] [@media(forced-colors:active)]:backdrop-blur-none [@media(prefers-reduced-transparency:reduce)]:bg-[var(--versport-nav-solid)] [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none'
      }
      aria-label="เมนูงานกีฬา"
    >
      {links.map(({ key, label, path, icon, PreviewIcon }) =>
        preview ? (
          <span
            className="vs-theme-nav-item grid min-h-[42px] content-center justify-items-center gap-[0.15rem] text-[0.67rem] text-muted-foreground aria-[current=page]:text-foreground aria-[current=page]:shadow-[inset_0_2px_currentColor]"
            key={key}
            aria-current={key === selected ? 'page' : undefined}
          >
            <PreviewIcon size={18} aria-hidden="true" />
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
              <span className={`vs-art vs-art-${icon}`} aria-hidden="true" />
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
    <section className={compact ? 'vs-hero min-h-0 rounded-none' : 'vs-hero'}>
      <span className="vs-art vs-art-speed-lines" aria-hidden="true" />
      {event.theme.assets?.banner &&
        (published ? (
          <img
            className="vs-hero-image vs-published-banner"
            src={event.theme.assets.banner.src}
            alt=""
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className={compact ? 'vs-hero-image opacity-[0.85]' : 'vs-hero-image'}
            style={{ backgroundImage: `url("${event.theme.assets.banner.src}")` }}
          />
        ))}
      <div
        className={
          compact
            ? 'vs-hero-content min-h-[150px] content-center gap-[0.45rem] bg-gradient-to-r from-black/80 to-black/25 p-[0.8rem]'
            : 'vs-hero-content'
        }
      >
        {profile ? (
          <>
            {event.institution && <p className="vs-hero-event">{event.institution}</p>}
            <ProfileHeading className="vs-hero-profile-title">
              {event.title || 'ชื่องานกีฬา'}
            </ProfileHeading>
          </>
        ) : (
          <>
            <p className={compact ? 'hidden' : 'vs-hero-event'} lang={published ? undefined : 'en'}>
              {event.title}
            </p>
            <div
              className={
                compact
                  ? 'font-[inherit] text-[clamp(1.12rem,2.15vw,1.55rem)] font-extrabold not-italic leading-[1.2]'
                  : 'vs-hero-title'
              }
              lang="en"
            >
              <div>GAME ON.</div>
              <span>PLAY TOGETHER.</span>
            </div>
            <p>ทุกการแข่งขัน อยู่ใกล้กว่าที่เคย</p>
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
<<<<<<< HEAD
    Partial<Pick<Match, 'locked' | 'isBye'>>;
=======
    Partial<Pick<Match, 'locked' | 'rankedEntries'>>;
>>>>>>> origin/develop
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
    data.teams.find((row) => row.id === id)?.name ?? data.opponentNames?.[id] ??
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
            <Badge
              variant={
                match.matchStatus === 'live'
                  ? 'live'
                  : match.matchStatus === 'cancelled'
                    ? 'danger'
                    : match.matchStatus === 'postponed'
                      ? 'warning'
                      : match.matchStatus === 'finished'
                        ? 'finished'
                        : 'neutral'
              }
            >
              {matchStatusLabels[match.matchStatus]}
            </Badge>
            <StatusChip>{resultStatusLabels[match.resultStatus]}</StatusChip>
            {match.locked && <StatusChip>ล็อกผล</StatusChip>}
          </div>
          <p className="flex flex-wrap items-center justify-between gap-2">
            <span>คะแนนล่าสุด</span>
            <strong
              className={`min-w-0 font-bold tabular-nums [overflow-wrap:anywhere] ${match.rankedEntries ? 'text-base' : 'text-2xl'}`}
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
    <article className={`vs-match vs-card${featured ? ' vs-match-featured' : ''}`}>
      <div className="vs-match-head">
        <span>
          {sport?.name} · {match.round}
        </span>
        <span className={featured ? 'vs-match-status' : `vs-badge vs-match-${match.matchStatus}`}>
          {matchStatusLabels[match.matchStatus]}
        </span>
      </div>
      <div className="vs-match-body">
        <span>
          <span className="vs-art vs-art-shield" aria-hidden="true" />
          {team(match.homeId)}
        </span>
        <span>
          <strong className="vs-score">
            {match.scoreDisplay ??
              (!scoreOnly && match.matchStatus === 'scheduled' ? timeLabel(match.startsAt) : '–')}
          </strong>
          <small>{venue}</small>
        </span>
        <span>
          <span className="vs-art vs-art-shield" aria-hidden="true" />
          {team(match.awayId)}
        </span>
      </div>
      {(match.scoreDisplay !== null ||
        match.matchStatus === 'finished' ||
        match.resultStatus !== 'pending') && (
        <StatusChip status={match.resultStatus === 'official' ? 'verified' : 'provisional'}>
          {published ? resultStatusLabels[match.resultStatus] :
            match.resultStatus === 'official' ? 'ผลทางการ' : 'ผลไม่เป็นทางการ'}
        </StatusChip>
      )}
      {href && (
        <Link
          className={featured ? 'vs-match-overlay' : 'vs-match-link'}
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
              <img className="vs-qr" src={qr} width={240} height={240} alt="QR สำหรับเปิดลิงก์นี้" />
              <a className="vs-button" download="versport-qr.png" href={qr}>
                ดาวน์โหลด QR
              </a>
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
