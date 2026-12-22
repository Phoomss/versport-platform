'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CalendarDays, Medal, Search, Shield, Users, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import type { EventData, SetupRecords } from '../contracts';
import { Heading, PublicMatchCard } from '../public-competition/controls';
import { eventPath } from '../routes';
import { MissingDetail, PublicImage, publicImageSource, SupportingRecord } from './components';

export function TeamLogo({
  team,
  size,
  detail,
}: {
  team: SetupRecords['teams'];
  size?: 'sm' | 'lg';
  detail?: boolean;
}) {
  const effectiveSize = size ?? (detail ? 'lg' : 'sm');
  const dim = effectiveSize === 'lg' ? 'h-10 w-10' : 'h-6 w-6';
  return (
    <PublicImage
      key={team.logoUrl}
      src={publicImageSource(team.logoUrl)}
      className={`${dim} object-contain`}
      fallback={
        <Shield
          className={dim}
          style={{
            color: /^#[\da-f]{6}$/i.test(team.color) ? team.color : '#2c5238',
          }}
          strokeWidth={1.85}
          aria-hidden="true"
        />
      }
    />
  );
}

export function Teams({ data, resourceId }: { data: EventData; resourceId?: string }) {
  const [search, setSearch] = useState('');
  const { slug, teamLabel } = data.event;
  const base = eventPath(slug, '/teams');
  const title = teamLabel === 'ทีม' ? 'ทีม' : `ทีม / ${teamLabel}`;

  const teamMatches = (id: string) =>
    data.matches.filter((match) => match.homeId === id || match.awayId === id);

  function sportsFor(id: string) {
    const divisions = new Set([
      ...data.entries.filter((entry) => entry.teamId === id).map((entry) => entry.divisionId),
      ...teamMatches(id).map((match) => match.divisionId),
    ]);
    const sports = new Set(
      data.divisions
        .filter((division) => divisions.has(division.id))
        .map((division) => division.sportId),
    );
    return data.sports.filter((sport) => sports.has(sport.id));
  }

  if (!resourceId) {
    const query = search.trim().toLowerCase();
    const filteredTeams = data.teams.filter(
      (team) =>
        !query ||
        team.name.toLowerCase().includes(query) ||
        team.abbreviation.toLowerCase().includes(query),
    );

    return (
      <div className="space-y-5">
        <Heading
          title={title}
          badge={
            <Badge className="rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-accent-foreground">
              {filteredTeams.length} {teamLabel}
            </Badge>
          }
        >
          รายชื่อ{teamLabel}ที่เข้าร่วมการแข่งขันในงานนี้
        </Heading>

        {data.teams.length > 0 && (
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <ShadcnInput
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`ค้นหาชื่อ${teamLabel} หรือตัวย่อ`}
              aria-label={`ค้นหา${teamLabel}`}
              className="h-12 rounded-2xl border-border bg-card pl-11 pr-11 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent-foreground focus-visible:ring-primary/40"
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-1.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {filteredTeams.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {filteredTeams.map((team) => {
              const sportCount = sportsFor(team.id).length;
              return (
                <SupportingRecord
                  key={team.id}
                  href={`${base}/${encodeURIComponent(team.id)}`}
                  title={team.name}
                  icon={<TeamLogo team={team} />}
                >
                  <span>
                    {[team.abbreviation, `${sportCount} ชนิดกีฬา`].filter(Boolean).join(' · ')}
                  </span>
                </SupportingRecord>
              );
            })}
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-12 text-center shadow-none">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-foreground">
              {search ? `ไม่พบ${teamLabel}ตามคำค้นหา` : `ยังไม่มีข้อมูล${teamLabel}ที่เผยแพร่`}
            </p>
            {search && (
              <ShadcnButton
                type="button"
                variant="outline"
                onClick={() => setSearch('')}
                className="rounded-full border-border bg-popover px-5 text-sm font-semibold text-foreground"
              >
                ล้างคำค้นหา
              </ShadcnButton>
            )}
          </Card>
        )}
      </div>
    );
  }

  const team = data.teams.find((item) => item.id === resourceId);
  if (!team) {
    return (
      <div className="space-y-5">
        <Heading title={title} backHref={base} backLabel="กลับรายการทีม" />
        <MissingDetail message="ไม่พบทีม" back={base} label="กลับรายการทีม" />
      </div>
    );
  }

  const matches = teamMatches(team.id);
  const scheduled = matches
    .filter((match) => match.matchStatus === 'scheduled' && match.startsAt)
    .sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''));
  const next = matches.find((match) => match.matchStatus === 'live') ?? scheduled[0] ?? matches[0];
  const sports = sportsFor(team.id);
  const query = new URLSearchParams({ team: team.id });

  return (
    <div className="space-y-5">
      <Heading title={team.name} backHref={base} backLabel="กลับรายการทีม">
        {[team.abbreviation, `ข้อมูล${teamLabel}สาธารณะ`].filter(Boolean).join(' · ')}
      </Heading>

      <Card className="space-y-4 border-border bg-card p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-accent">
            <TeamLogo team={team} size="lg" />
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="truncate text-lg font-extrabold text-foreground">
              {team.name}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {team.abbreviation && (
                <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                  {team.abbreviation}
                </Badge>
              )}
              {/^#[\da-f]{6}$/i.test(team.color) && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                  <span
                    className="h-3 w-3 rounded-full border border-black/15"
                    style={{ backgroundColor: team.color }}
                    aria-hidden="true"
                  />
                  สีประจำ{teamLabel} {team.color}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground">ชนิดกีฬาที่เข้าร่วม</p>
          {sports.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {sports.map((sport) => (
                <Link
                  key={sport.id}
                  href={eventPath(slug, `/sports/${encodeURIComponent(sport.slug)}`)}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-border bg-background/70 px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
                >
                  {sport.name}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">ยังไม่มีรายการกีฬาที่เข้าร่วม</p>
          )}
        </div>

        {team.description && <p className="text-sm text-muted-foreground">{team.description}</p>}
      </Card>

      {next ? (
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-5 w-[4px] rounded-full bg-primary" />
            <h2 className="text-base font-extrabold text-foreground">
              {next.matchStatus === 'live'
                ? 'กำลังแข่งขัน'
                : next.matchStatus === 'scheduled'
                  ? 'การแข่งขันถัดไป'
                  : 'การแข่งขันล่าสุดของทีม'}
            </h2>
          </div>
          <PublicMatchCard
            match={next}
            data={data}
            href={eventPath(slug, `/matches/${encodeURIComponent(next.id)}?${query}`)}
            showDate
          />
        </section>
      ) : (
        <Card className="border-dashed border-border bg-card/80 p-6 text-center text-sm text-muted-foreground shadow-none">
          ยังไม่มีการแข่งขันของ{teamLabel}นี้
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <ShadcnButton
          asChild
          variant="default"
          className="rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-95"
        >
          <Link href={eventPath(slug, `/schedule?${query}`)}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>เปิดตารางการแข่งขัน</span>
          </Link>
        </ShadcnButton>
        <ShadcnButton
          asChild
          variant="outline"
          className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href={eventPath(slug, `/medals?${query}`)}>
            <Medal className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            <span>ดูตารางเหรียญรางวัล</span>
          </Link>
        </ShadcnButton>
      </div>
    </div>
  );
}
