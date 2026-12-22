'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  ImageDown,
  MapPin,
  Network,
  Trophy,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { EventData } from '../contracts';
import { eventPath, type ScreenRoute } from '../routes';
import { dateLabel, resultStatusLabels, timeLabel } from '../ui';
import { Heading, PublicMatchCard, PublicShareButton, withFilters } from './controls';

export function MatchDetail({
  route,
  data,
  real = false,
}: {
  route: ScreenRoute;
  data: EventData;
  real?: boolean;
}) {
  const params = useSearchParams();
  const match = data.matches.find((item) => item.id === route.resourceId);
  const path = (tail: string) => eventPath(data.event.slug, tail);
  const backToResults = params.get('from') === 'results';
  const backHref = withFilters(path(backToResults ? '/results' : '/schedule'), params);
  const backLabel = backToResults ? 'กลับผลการแข่งขัน' : 'กลับตารางการแข่งขัน';

  if (!match) {
    return (
      <div className="space-y-5">
        <Heading title={route.title} backHref={backHref} backLabel={backLabel} />
        <Card className="flex flex-col items-center gap-3 border-[#e2e7e0] bg-white px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fee2e2] text-[#991b1b]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-[#111710]">ไม่พบข้อมูลการแข่งขัน</p>
          <ShadcnButton
            asChild
            variant="outline"
            className="rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710]"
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
  const hasBracket = data.bracket.some((row) => row.matchId === match.id);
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

      {/* Set Breakdown (when sets-based sport like Volleyball/Badminton) */}
      {setsBreakdown && setsBreakdown.length > 0 && (
        <Card className="border-[#e3e8e1] bg-white p-4 shadow-[0_1px_3px_rgba(17,23,16,0.03)] sm:p-5">
          <h2 className="mb-3 text-sm font-bold text-[#111710]">คะแนนรายเซต</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[260px] text-sm">
              <thead>
                <tr className="border-b border-[#e8ede6] text-xs text-[#525e55]">
                  <th className="py-2 text-left font-semibold">ทีม</th>
                  {setsBreakdown.map((_, idx) => (
                    <th key={idx} className="px-2 py-2 text-center font-semibold">
                      เซต {idx + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eff3ee]">
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-[#111710]">{homeName}</td>
                  {setsBreakdown.map((set, idx) => (
                    <td
                      key={idx}
                      className="px-2 py-2.5 text-center font-bold tabular-nums text-[#111710]"
                    >
                      {set.home}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-3 font-semibold text-[#111710]">{awayName}</td>
                  {setsBreakdown.map((set, idx) => (
                    <td
                      key={idx}
                      className="px-2 py-2.5 text-center font-bold tabular-nums text-[#111710]"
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
      <Card className="border-[#e3e8e1] bg-white p-4 shadow-[0_1px_3px_rgba(17,23,16,0.03)] sm:p-5">
        <h2 className="mb-3.5 text-base font-extrabold text-[#111710]">ข้อมูลการแข่งขัน</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl bg-[#f8faf7] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eaf1e8] text-[#2c5238]">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#525e55]">วันและเวลาแข่งขัน</p>
              <p className="mt-0.5 text-sm font-bold text-[#111710]">
                {match.startsAt
                  ? `${dateLabel(match.startsAt, 'long')} · ${timeLabel(match.startsAt)} น.`
                  : 'ยังไม่ยืนยันวันและเวลาแข่งขัน'}
              </p>
            </div>
          </div>

          {venue ? (
            <Link
              href={path(`/venues/${venue.id}`)}
              className="group flex items-center justify-between gap-3 rounded-xl bg-[#f8faf7] p-3.5 transition-colors hover:bg-[#edf3eb]"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eaf1e8] text-[#2c5238]">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#525e55]">สนามแข่งขัน</p>
                  <p className="mt-0.5 truncate text-sm font-bold text-[#111710]">{venue.name}</p>
                </div>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-[#4a564d] transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <div className="flex items-start gap-3 rounded-xl bg-[#f8faf7] p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eaf1e8] text-[#2c5238]">
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#525e55]">สนามแข่งขัน</p>
                <p className="mt-0.5 text-sm font-bold text-[#111710]">รอยืนยันสนาม</p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-xl bg-[#f8faf7] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eaf1e8] text-[#2c5238]">
              <Trophy className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#525e55]">รุ่นและรอบการแข่งขัน</p>
              <p className="mt-0.5 text-sm font-bold text-[#111710]">
                {[division?.name, match.round].filter(Boolean).join(' · ') || '–'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-[#f8faf7] p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eaf1e8] text-[#2c5238]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#525e55]">สถานะการรับรองผล</p>
              <div className="mt-1">
                <Badge className="rounded-full bg-[#e0f0da] px-2.5 py-0.5 text-xs font-semibold text-[#1f4f2d]">
                  {resultStatusLabels[match.resultStatus]}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {match.updatedAt && (
          <p className="mt-3.5 flex items-center gap-1.5 text-xs text-[#647067]">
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
            className="rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710] shadow-none hover:bg-[#f2f6f0]"
          >
            <Link href={path(`/bracket/${match.divisionId}`)}>
              <Network className="h-4 w-4 text-[#2c5238]" aria-hidden="true" />
              <span>ดูสายการแข่งขัน</span>
            </Link>
          </ShadcnButton>
        )}
        {real && (match.scoreDisplay !== null || match.matchStatus === 'finished') && (
          <ShadcnButton
            asChild
            variant="outline"
            className="rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710] shadow-none hover:bg-[#f2f6f0]"
          >
            <a
              href={`/api/v1/public/e/${encodeURIComponent(data.event.slug)}/matches/${encodeURIComponent(match.id)}/social-card.png`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ImageDown className="h-4 w-4 text-[#2c5238]" aria-hidden="true" />
              <span>การ์ดผลแข่ง PNG</span>
            </a>
          </ShadcnButton>
        )}
      </div>
    </div>
  );
}
