'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  ImageDown,
  MapPin,
  Network,
  Trophy,
} from 'lucide-react';
import { ShadcnAlert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { CompetitionData } from './view-data';
import { eventPath, type ScreenRoute } from '../routes';
import { dateLabel, resultStatusLabels, timeLabel } from '../ui';
import { Heading, PublicMatchCard, PublicShareButton, withFilters } from './controls';

export function MatchDetail({
  route,
  data,
  real = false,
}: {
  route: ScreenRoute;
  data: CompetitionData;
  real?: boolean;
}) {
  const params = useSearchParams();
  const [cardPreviewFailed, setCardPreviewFailed] = useState(false);
  const match = data.matches.find((item) => item.id === route.resourceId);
  const path = (tail: string) => eventPath(data.event.slug, tail);
  const backToResults = params.get('from') === 'results';
  const backHref = withFilters(path(backToResults ? '/results' : '/schedule'), params);
  const backLabel = backToResults ? 'กลับผลการแข่งขัน' : 'กลับตารางการแข่งขัน';

  if (!match) {
    return (
      <div className="space-y-5">
        <Heading title={route.title} backHref={backHref} backLabel={backLabel} />
        <Card className="flex flex-col items-center gap-3 border-border bg-card px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-foreground">ไม่พบข้อมูลการแข่งขัน</p>
          <ShadcnButton
            asChild
            variant="outline"
            className="rounded-xl border-border bg-popover text-sm font-semibold text-foreground"
          >
            <Link href={backHref}>{backLabel}</Link>
          </ShadcnButton>
        </Card>
      </div>
    );
  }

  const division = data.divisions.find((item) => item.id === match.divisionId);
  const sport = data.sports.find((item) => item.id === division?.sportId);
  const venue = data.venues.find((item) => item.id === match.venueId);
  const hasBracket =
    data.bracket.some((row) => row.matchId === match.id) ||
    (data.published &&
      division &&
      ['knockout', 'round_robin', 'group_knockout'].includes(division.format));
  const homeName =
    data.teams.find((t) => t.id === match.homeId)?.name ??
    data.opponentNames?.[match.homeId] ??
    'รอคู่แข่งขัน';
  const awayName =
    data.teams.find((t) => t.id === match.awayId)?.name ??
    data.opponentNames?.[match.awayId] ??
    'รอคู่แข่งขัน';

  const setsBreakdown = match.score?.type === 'sets' ? match.score.sets : null;

  return (
    <div className="space-y-5">
      <Heading title={route.title} backHref={backHref} backLabel={backLabel}>
        {[sport?.name, division?.name, match.round].filter(Boolean).join(' · ')}
      </Heading>

      {/* Main Scoreboard */}
      <PublicMatchCard match={match} data={data} scoreOnly large linkTeams />

      {match.unsupportedParticipants && (
        <ShadcnAlert variant="warning" role="status">
          ยังไม่รองรับการแสดงผู้เข้าร่วมในรูปแบบนี้
        </ShadcnAlert>
      )}

      {/* Set Breakdown */}
      {setsBreakdown && setsBreakdown.length > 0 && (
        <Card className="border-border bg-card p-4 sm:p-5">
          <h2 className="mb-3 text-sm font-bold text-foreground">คะแนนรายเซต</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[260px] text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2 text-left font-semibold">ทีม</th>
                  {setsBreakdown.map((_, idx) => (
                    <th key={idx} className="px-2 py-2 text-center font-semibold">
                      เซต {idx + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-foreground">{homeName}</td>
                  {setsBreakdown.map((set, idx) => (
                    <td
                      key={idx}
                      className="px-2 py-2.5 text-center font-numeric font-bold tabular-nums text-foreground"
                    >
                      {set.home}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-foreground">{awayName}</td>
                  {setsBreakdown.map((set, idx) => (
                    <td
                      key={idx}
                      className="px-2 py-2.5 text-center font-numeric font-bold tabular-nums text-foreground"
                    >
                      {set.away}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Match Information Grid */}
      <Card className="border-border bg-card p-4 sm:p-5">
        <h2 className="mb-3.5 text-base font-extrabold text-foreground">ข้อมูลการแข่งขัน</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl bg-background/70 p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">วันและเวลาแข่งขัน</p>
              <p className="mt-0.5 text-sm font-bold text-foreground">
                {match.startsAt
                  ? `${dateLabel(match.startsAt, 'long')} · ${timeLabel(match.startsAt)} น.`
                  : 'ยังไม่ยืนยันวันและเวลาแข่งขัน'}
              </p>
            </div>
          </div>

          {venue ? (
            <Link
              href={path(`/venues/${venue.id}`)}
              className="group flex min-h-[44px] items-center justify-between gap-3 rounded-xl bg-background/70 p-3.5 transition-colors hover:bg-accent"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">สนามแข่งขัน</p>
                  <p className="mt-0.5 truncate text-sm font-bold text-foreground">{venue.name}</p>
                </div>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <div className="flex items-start gap-3 rounded-xl bg-background/70 p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">สนามแข่งขัน</p>
                <p className="mt-0.5 text-sm font-bold text-foreground">รอยืนยันสนาม</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-xl bg-background/70 p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Trophy className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">รุ่นและรอบการแข่งขัน</p>
              <p className="mt-0.5 text-sm font-bold text-foreground">
                {[division?.name, match.round].filter(Boolean).join(' · ') || '–'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-background/70 p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">สถานะการรับรองผล</p>
              <div className="mt-1">
                <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                  {resultStatusLabels[match.resultStatus]}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {match.updatedAt && (
          <p className="mt-3.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>อัปเดตล่าสุด {timeLabel(match.updatedAt)} น.</span>
          </p>
        )}
      </Card>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <PublicShareButton
          path={path(`/matches/${match.id}`)}
          label="แชร์การแข่งขัน / QR"
          title="แชร์รายละเอียดการแข่งขัน"
          primary
        />
        {hasBracket && (
          <ShadcnButton
            asChild
            variant="outline"
            className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
          >
            <Link href={path(`/bracket/${match.divisionId}`)}>
              <Network className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
              <span>ดูสายการแข่งขัน</span>
            </Link>
          </ShadcnButton>
        )}
        {real &&
          !match.rankedEntries &&
          (match.scoreDisplay !== null ||
            match.matchStatus === 'finished' ||
            match.matchStatus === 'live') && (
            <ShadcnButton
              asChild
              variant="outline"
              className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <a
                href={`/api/v1/public/e/${encodeURIComponent(data.event.slug)}/matches/${encodeURIComponent(match.id)}/social-card.png`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ImageDown className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                <span>การ์ดผลแข่ง PNG</span>
              </a>
            </ShadcnButton>
          )}
      </div>

      {real &&
        !match.rankedEntries &&
        (match.scoreDisplay !== null ||
          match.matchStatus === 'finished' ||
          match.matchStatus === 'live') &&
        !cardPreviewFailed &&
        (() => {
          const socialCardUrl = `/api/v1/public/e/${encodeURIComponent(data.event.slug)}/matches/${encodeURIComponent(match.id)}/social-card.png`;
          return (
            <Card className="border-border bg-card p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={socialCardUrl}
                  alt="ตัวอย่างการ์ดแชร์ผลแข่งขัน"
                  loading="lazy"
                  onError={() => setCardPreviewFailed(true)}
                  className="aspect-square w-full max-w-[320px] shrink-0 rounded-xl border border-border object-cover shadow-sm"
                />
                <div className="space-y-3">
                  <div>
                    <h2 className="text-base font-extrabold text-foreground">
                      การ์ดแชร์ผลแข่งขัน (Social Card)
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      ภาพผลแข่งขันขนาด 1080×1080 พร้อมโลโก้งานและโลโก้ทีม สำหรับแชร์ลงโซเชียลมีเดีย
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <ShadcnButton asChild className="rounded-xl text-sm font-semibold">
                      <a href={socialCardUrl} download={`match-${match.id}-card.png`}>
                        <ImageDown className="h-4 w-4" aria-hidden="true" />
                        <span>ดาวน์โหลดการ์ด PNG</span>
                      </a>
                    </ShadcnButton>
                    <ShadcnButton
                      asChild
                      variant="outline"
                      className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
                    >
                      <a href={socialCardUrl} target="_blank" rel="noopener noreferrer">
                        <ExternalLink
                          className="h-4 w-4 text-accent-foreground"
                          aria-hidden="true"
                        />
                        <span>เปิดภาพขนาดเต็ม</span>
                      </a>
                    </ShadcnButton>
                  </div>
                </div>
              </div>
            </Card>
          );
        })()}
    </div>
  );
}
