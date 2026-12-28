'use client';

import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  FileText,
  MapPin,
  Medal,
  Radio,
  Trophy,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableToolbar,
} from '../control-ui';
import type { TeamWorkspaceData } from '../contracts';
import { divisionFormats, divisionScores } from '../division-config';
import { matchTeamIdentity, teamMatchLabel } from '../team-match';
import { dateLabel, timeLabel } from '../ui';
import { privateDownloadUrl } from './operation-ui';

type StandingRow = {
  entryId: string;
  divisionId: string;
  groupName: string | null;
  rank: number;
  points: number;
  needsManualTieBreak: boolean;
};

type SportsFilter = 'all' | 'registered' | 'upcoming' | 'placed';

const medalStyles = {
  gold: { label: 'ทอง', className: 'border-amber-200 bg-amber-50 text-amber-900' },
  silver: { label: 'เงิน', className: 'border-border bg-muted text-foreground' },
  bronze: { label: 'ทองแดง', className: 'border-orange-200 bg-orange-50 text-orange-900' },
} as const;

export function TeamSportsPanel({
  data,
  standings = [],
  hasOperations,
  onOpenRoster,
  onOpenSportMatches,
  onOpenMatch,
  onOpenPlacements,
}: {
  data: TeamWorkspaceData;
  standings?: StandingRow[];
  hasOperations: boolean;
  onOpenRoster: (entryId: string) => void;
  onOpenSportMatches: (sportId: string, filter?: 'all' | 'upcoming' | 'results') => void;
  onOpenMatch: (matchId: string) => void;
  onOpenPlacements: () => void;
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<SportsFilter>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | 'sport' | 'academic'>('all');

  const { sports, divisions, entries, matches, placements, venues } = data;
  const team = data.teams[0];
  const entryByDivision = new Map(entries.map((entry) => [entry.divisionId, entry]));
  const venueById = new Map(venues.map((venue) => [venue.id, venue.name]));

  const hasAcademic = sports.some((s) => s.competitionTrack === 'academic');
  const hasSportTrack = sports.some((s) => (s.competitionTrack ?? 'sport') === 'sport');

  const registeredDivisionCount = divisions.filter((d) => entryByDivision.has(d.id)).length;
  const upcomingMatchesCount = matches.filter((m) =>
    ['scheduled', 'live', 'postponed'].includes(m.matchStatus),
  ).length;
  const finishedMatchesCount = matches.filter((m) => m.matchStatus === 'finished').length;
  const placedDivisionCount = new Set(placements.map((p) => p.divisionId)).size;

  const query = search.trim().toLowerCase();

  const sportCards = sports
    .map((sport) => {
      const sportDivisions = divisions.filter((d) => d.sportId === sport.id);
      const sportVenue = sport.venueId ? venueById.get(sport.venueId) : undefined;
      const sportMatches = matches.filter((m) =>
        sportDivisions.some((d) => d.id === m.divisionId),
      );
      const sportUpcoming = sportMatches.filter((m) =>
        ['scheduled', 'live', 'postponed'].includes(m.matchStatus),
      );
      const sportLive = sportMatches.filter((m) => m.matchStatus === 'live');
      const sportPlacements = placements.filter((p) =>
        sportDivisions.some((d) => d.id === p.divisionId),
      );

      const visibleDivisions = sportDivisions.filter((division) => {
        const hasEntry = entryByDivision.has(division.id);
        const divUpcoming = sportUpcoming.filter((m) => m.divisionId === division.id);
        const divPlaced = sportPlacements.some((p) => p.divisionId === division.id);
        if (filter === 'registered' && !hasEntry) return false;
        if (filter === 'upcoming' && divUpcoming.length === 0) return false;
        if (filter === 'placed' && !divPlaced) return false;
        if (query) {
          const haystack = [sport.name, sportVenue, division.name]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      });

      return {
        sport,
        sportVenue,
        sportMatches,
        sportUpcoming,
        sportLive,
        visibleDivisions,
      };
    })
    .filter(({ sport, visibleDivisions, sportVenue }) => {
      if (trackFilter !== 'all' && (sport.competitionTrack ?? 'sport') !== trackFilter) {
        return false;
      }
      if (visibleDivisions.length > 0) return true;
      // Keep sports with 0 divisions only when filter is 'all' and search matches sport name/venue.
      if (filter !== 'all') return false;
      if (!query) return true;
      return [sport.name, sportVenue].filter(Boolean).join(' ').toLowerCase().includes(query);
    });

  function resetFilters() {
    setSearch('');
    setFilter('all');
    setTrackFilter('all');
  }

  return (
    <div className="grid min-w-0 gap-5">
      {/* 1. 4-Column Clickable KPI StatStrip */}
      <StatStrip
        label="สรุปกีฬาและรุ่นที่ทีมเข้าร่วม"
        items={[
          {
            key: 'sports',
            label: 'ชนิดกีฬาที่เข้าร่วม',
            value: sports.length,
            caption: 'คลิกเพื่อดูทุกกีฬา',
            icon: Trophy,
            tone: 'default',
            active: filter === 'all' && trackFilter === 'all',
            onClick: resetFilters,
          },
          {
            key: 'divisions',
            label: 'รุ่นที่มีรายการสมัคร',
            value: `${registeredDivisionCount} / ${divisions.length}`,
            caption: 'พร้อมจัดรายชื่อผู้ลงแข่ง',
            icon: Users,
            tone: registeredDivisionCount > 0 ? 'live' : 'default',
            active: filter === 'registered',
            onClick: () =>
              setFilter((current) => (current === 'registered' ? 'all' : 'registered')),
          },
          {
            key: 'upcoming',
            label: 'แมตช์ในตาราง / จบแล้ว',
            value: `${upcomingMatchesCount} / ${finishedMatchesCount}`,
            caption: upcomingMatchesCount > 0 ? 'คลิกกรองรุ่นที่มีแมตช์รอแข่ง' : 'ยังไม่มีแมตช์รอแข่ง',
            icon: CalendarDays,
            tone: upcomingMatchesCount > 0 ? 'finished' : 'default',
            active: filter === 'upcoming',
            onClick: () => setFilter((current) => (current === 'upcoming' ? 'all' : 'upcoming')),
          },
          {
            key: 'placed',
            label: 'รุ่นที่ได้อันดับ / เหรียญ',
            value: placedDivisionCount,
            caption: placedDivisionCount > 0 ? 'ดูสรุปอันดับและเหรียญรางวัล' : 'รอประกาศผลทางการ',
            icon: Medal,
            tone: placedDivisionCount > 0 ? 'warning' : 'default',
            active: filter === 'placed',
            onClick: () =>
              placedDivisionCount > 0
                ? setFilter((current) => (current === 'placed' ? 'all' : 'placed'))
                : onOpenPlacements(),
          },
        ]}
      />

      {/* 2. Search & Quick Filter Bar */}
      {sports.length > 0 && (
        <TableCard>
          <TableToolbar
            className="border-b border-border"
            countText={`แสดง ${sportCards.length} จาก ${sports.length} กีฬา`}
          >
            <SearchField
              label="ค้นหากีฬาหรือรุ่นการแข่งขัน"
              placeholder="ค้นหาชื่อกีฬา รุ่นการแข่งขัน หรือสนาม..."
              value={search}
              onChange={setSearch}
            />
            {(query || filter !== 'all' || trackFilter !== 'all') && (
              <ShadcnButton type="button" variant="outline" onClick={resetFilters}>
                ล้างตัวกรอง
              </ShadcnButton>
            )}
          </TableToolbar>
          <div
            role="group"
            aria-label="กรองกีฬาและรุ่น"
            className="flex flex-wrap items-center gap-1.5 bg-muted/20 px-4 py-2.5 sm:px-5"
          >
            {(
              [
                ['all', 'ทั้งหมด'],
                ['registered', 'มีรายการสมัคร'],
                ['upcoming', 'มีแมตช์รอแข่ง'],
                ['placed', 'ได้อันดับ / เหรียญ'],
              ] as const
            ).map(([key, label]) => (
              <ShadcnButton
                key={key}
                type="button"
                size="sm"
                variant={filter === key ? 'default' : 'ghost'}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className="h-auto min-h-11 px-3 text-xs"
              >
                {label}
              </ShadcnButton>
            ))}
            {hasAcademic && hasSportTrack && (
              <div className="ml-auto flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ['all', 'ทุกหมวด'],
                    ['sport', 'กีฬา'],
                    ['academic', 'ทักษะวิชาการ'],
                  ] as const
                ).map(([key, label]) => (
                  <ShadcnButton
                    key={key}
                    type="button"
                    size="sm"
                    variant={trackFilter === key ? 'outline' : 'ghost'}
                    aria-pressed={trackFilter === key}
                    onClick={() => setTrackFilter(key)}
                    className="h-auto min-h-11 px-3 text-xs"
                  >
                    {label}
                  </ShadcnButton>
                ))}
              </div>
            )}
          </div>
        </TableCard>
      )}

      {/* 3. Rich Sport & Division Cards */}
      {sportCards.length > 0 ? (
        <div className="grid min-w-0 gap-4">
          {sportCards.map(
            ({ sport, sportVenue, sportMatches, sportUpcoming, sportLive, visibleDivisions }) => {
              const ruleHref = sport.ruleUrl ? privateDownloadUrl(sport.ruleUrl) : undefined;
              const quotaLabel =
                sport.minAthletesPerTeam != null && sport.maxAthletesPerTeam != null
                  ? `ผู้เล่น ${sport.minAthletesPerTeam}–${sport.maxAthletesPerTeam} คน/ทีม`
                  : sport.maxAthletesPerTeam != null
                    ? `สูงสุด ${sport.maxAthletesPerTeam} คน/ทีม`
                    : sport.minAthletesPerTeam != null
                      ? `ขั้นต่ำ ${sport.minAthletesPerTeam} คน/ทีม`
                      : undefined;

              return (
                <Card
                  key={sport.id}
                  asChild
                  className="overflow-hidden border-border bg-card shadow-xs"
                >
                  <section aria-labelledby={`sport-card-${sport.id}`}>
                    <CardHeader className="flex flex-col gap-3 border-b border-border bg-background/50 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
                      <div className="flex min-w-0 items-start gap-3.5">
                        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-accent text-accent-foreground">
                          <Trophy size={20} aria-hidden="true" />
                        </span>
                        <div className="grid min-w-0 gap-1.5 [overflow-wrap:anywhere]">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2
                              id={`sport-card-${sport.id}`}
                              className="text-base font-bold text-foreground sm:text-lg"
                            >
                              {sport.name}
                            </h2>
                            {sport.competitionTrack === 'academic' && (
                              <Badge variant="submitted">ทักษะวิชาการ</Badge>
                            )}
                            {sport.sportCategory && (
                              <Badge variant="outline" className="font-normal">
                                {sport.sportCategory === 'individual' ? 'ประเภทบุคคล' : 'ประเภททีม'}
                              </Badge>
                            )}
                            {sportLive.length > 0 && (
                              <StatusDotBadge status="live">
                                <Radio size={11} aria-hidden="true" />
                                กำลังแข่งสด {sportLive.length}
                              </StatusDotBadge>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-muted-foreground">
                            <span>{visibleDivisions.length} รุ่นการแข่งขัน</span>
                            {sportVenue && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={13} aria-hidden="true" />
                                {sportVenue}
                              </span>
                            )}
                            {quotaLabel && (
                              <span className="inline-flex items-center gap-1">
                                <Users size={13} aria-hidden="true" />
                                {quotaLabel}
                              </span>
                            )}
                            {sport.contactInfo && <span>ผู้ประสานงาน: {sport.contactInfo}</span>}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        {ruleHref && (
                          <ShadcnButton asChild variant="outline" size="sm" className="text-xs">
                            <a href={ruleHref} target="_blank" rel="noreferrer">
                              <FileText size={14} aria-hidden="true" />
                              ระเบียบการแข่งขัน
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                          </ShadcnButton>
                        )}
                        {sportMatches.length > 0 && (
                          <ShadcnButton
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              onOpenSportMatches(
                                sport.id,
                                sportUpcoming.length > 0 ? 'upcoming' : 'all',
                              )
                            }
                            className="text-xs"
                          >
                            <CalendarDays size={14} aria-hidden="true" />
                            ดูแมตช์กีฬานี้ ({sportMatches.length})
                            <ArrowRight size={13} aria-hidden="true" />
                          </ShadcnButton>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="p-0">
                      {visibleDivisions.length > 0 ? (
                        <ul className="divide-y divide-border">
                          {visibleDivisions.map((division) => {
                            const entry = entryByDivision.get(division.id);
                            const divMatches = sportMatches.filter(
                              (m) => m.divisionId === division.id,
                            );
                            const divUpcoming = divMatches
                              .filter((m) =>
                                ['scheduled', 'live', 'postponed'].includes(m.matchStatus),
                              )
                              .sort((a, b) =>
                                (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'),
                              );
                            const divFinished = divMatches.filter(
                              (m) => m.matchStatus === 'finished',
                            );
                            const nextMatch =
                              divUpcoming.find((m) => m.matchStatus === 'live') ?? divUpcoming[0];
                            const standing = standings.find((s) => s.divisionId === division.id);
                            const placement = placements.find((p) => p.divisionId === division.id);
                            const medalInfo =
                              placement?.medalType && placement.medalType in medalStyles
                                ? medalStyles[placement.medalType as keyof typeof medalStyles]
                                : undefined;

                            const formatLabel = division.format
                              ? divisionFormats[division.format]
                              : undefined;
                            const scoreLabel = division.scoreType
                              ? divisionScores[division.scoreType]
                              : undefined;
                            const opponentId =
                              nextMatch && team
                                ? nextMatch.homeId === team.id
                                  ? nextMatch.awayId
                                  : nextMatch.homeId
                                : undefined;
                            const opponentName = opponentId
                              ? matchTeamIdentity(data, opponentId).name
                              : undefined;

                            return (
                              <li
                                key={division.id}
                                className="grid gap-3 px-4 py-4 transition-colors hover:bg-muted/25 sm:px-5"
                              >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                  <div className="grid min-w-0 gap-1.5 [overflow-wrap:anywhere]">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h3 className="text-sm font-bold text-foreground">
                                        {division.name}
                                      </h3>
                                      {entry && (
                                        <StatusDotBadge status="live">มีรายการสมัคร</StatusDotBadge>
                                      )}
                                      {placement && (
                                        <Badge variant="outline" className={medalInfo?.className}>
                                          อันดับ {placement.rank}
                                          {medalInfo && ` · เหรียญ${medalInfo.label}`}
                                        </Badge>
                                      )}
                                      {standing && (
                                        <StatusDotBadge
                                          status={
                                            standing.needsManualTieBreak ? 'warning' : 'finished'
                                          }
                                        >
                                          {standing.groupName
                                            ? `กลุ่ม ${standing.groupName} · `
                                            : ''}
                                          อันดับ {standing.rank} ({standing.points} คะแนน)
                                        </StatusDotBadge>
                                      )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                      {[
                                        formatLabel && `รูปแบบ: ${formatLabel}`,
                                        scoreLabel && `คะแนน: ${scoreLabel}`,
                                        divUpcoming.length > 0 && `รอแข่ง ${divUpcoming.length} แมตช์`,
                                        divFinished.length > 0 && `จบแล้ว ${divFinished.length} แมตช์`,
                                        divMatches.length === 0 && 'ยังไม่มีโปรแกรมแข่งขัน',
                                      ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                                    {hasOperations && entry && (
                                      <ShadcnButton
                                        type="button"
                                        variant="default"
                                        size="sm"
                                        onClick={() => onOpenRoster(entry.id)}
                                        className="text-xs"
                                      >
                                        <Users size={14} aria-hidden="true" />
                                        จัดรายชื่อรุ่นนี้
                                      </ShadcnButton>
                                    )}
                                    {divMatches.length > 0 && (
                                      <ShadcnButton
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          onOpenSportMatches(
                                            sport.id,
                                            divUpcoming.length > 0 ? 'upcoming' : 'results',
                                          )
                                        }
                                        className="text-xs"
                                      >
                                        <CalendarDays size={14} aria-hidden="true" />
                                        ตารางและผล ({divMatches.length})
                                      </ShadcnButton>
                                    )}
                                  </div>
                                </div>

                                {/* Inline Next / Live Match Strip */}
                                {nextMatch && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenMatch(nextMatch.id)}
                                    className="flex min-h-[44px] w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/70 px-3.5 py-2 text-left text-xs transition-colors hover:border-accent-foreground/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    <span className="flex min-w-0 flex-wrap items-center gap-2">
                                      <StatusDotBadge
                                        status={
                                          nextMatch.matchStatus === 'live' ? 'live' : 'finished'
                                        }
                                      >
                                        {nextMatch.matchStatus === 'live'
                                          ? 'กำลังแข่งสด'
                                          : 'แมตช์ถัดไป'}
                                      </StatusDotBadge>
                                      <strong className="text-foreground">
                                        {teamMatchLabel(nextMatch)}
                                        {opponentName && ` พบ ${opponentName}`}
                                      </strong>
                                      <span className="text-muted-foreground">
                                        {dateLabel(nextMatch.startsAt)}
                                        {nextMatch.startsAt && ` · ${timeLabel(nextMatch.startsAt)}`}
                                        {nextMatch.venueId && venueById.get(nextMatch.venueId)
                                          ? ` · ${venueById.get(nextMatch.venueId)}`
                                          : ''}
                                      </span>
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-accent-foreground">
                                      ดูรายละเอียด
                                      <ChevronRight size={14} aria-hidden="true" />
                                    </span>
                                  </button>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <p className="px-5 py-4 text-xs text-muted-foreground">
                          ยังไม่มีรุ่นการแข่งขันที่เชื่อมกับทีมในกีฬานี้
                        </p>
                      )}
                    </CardContent>
                  </section>
                </Card>
              );
            },
          )}
        </div>
      ) : (
        <Card className="p-4 sm:p-6">
          <EmptyPanel
            icon={Trophy}
            title={
              sports.length > 0
                ? 'ไม่พบกีฬาหรือรุ่นตามเงื่อนไขที่เลือก'
                : 'ยังไม่มีกีฬาของทีม'
            }
            description={
              sports.length > 0
                ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองเพื่อดูกีฬาทั้งหมดที่ทีมเข้าร่วม'
                : 'เมื่อผู้จัดงานเพิ่มทีมเข้าสู่รุ่นการแข่งขัน ข้อมูลกีฬาและรุ่นจะแสดงที่นี่'
            }
            action={
              sports.length > 0 ? (
                <ShadcnButton type="button" variant="outline" onClick={resetFilters}>
                  ล้างตัวกรองทั้งหมด
                </ShadcnButton>
              ) : undefined
            }
          />
        </Card>
      )}
    </div>
  );
}
