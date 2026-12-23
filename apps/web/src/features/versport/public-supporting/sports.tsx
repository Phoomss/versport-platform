'use client';

import Link from 'next/link';
import { BarChart3, BookOpen, CalendarDays, FileText, MapPin, Network, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { EventData, SetupRecords } from '../contracts';
import { Heading } from '../public-competition/controls';
import { eventPath } from '../routes';
import {
  MissingDetail,
  PublicImage,
  publicHttpsUrl,
  publicImageSource,
  SupportingRecord,
} from './components';

const formats: Record<SetupRecords['divisions']['format'], string> = {
  knockout: 'แพ้คัดออก',
  round_robin: 'พบกันหมด',
  group_knockout: 'แบ่งกลุ่มแล้วแพ้คัดออก',
  ranking: 'จัดอันดับ',
  esports: 'อีสปอร์ต',
};

export function Sports({ data, resourceId }: { data: EventData; resourceId?: string }) {
  const slug = data.event.slug;
  const base = eventPath(slug, '/sports');

  if (!resourceId) {
    const academic = data.sports.filter((sport) => sport.competitionTrack === 'academic');
    const groups = [
      { label: 'กีฬา', items: data.sports.filter((sport) => sport.competitionTrack !== 'academic') },
      { label: 'ทักษะวิชาการ', items: academic },
    ].filter(({ items }) => items.length > 0);
    return (
      <div className="space-y-5">
        <Heading
          title={academic.length ? 'กีฬาและทักษะวิชาการ' : 'ชนิดกีฬา'}
          badge={
            <Badge className="rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-accent-foreground">
              {data.sports.length} {academic.length ? 'รายการ' : 'ชนิดกีฬา'}
            </Badge>
          }
        >
          เลือกรายการเพื่อดูรุ่นการแข่งขัน ตาราง ผล และระเบียบการ
        </Heading>

        {data.sports.length > 0 ? (
          groups.map(({ label, items }) => (
            <section className="space-y-3" key={label}>
              {academic.length > 0 && <h2 className="text-lg font-bold">{label}</h2>}
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {items.map((sport) => {
                  const divisionCount = data.divisions.filter(
                    (division) => division.sportId === sport.id,
                  ).length;
                  return (
                    <SupportingRecord
                      key={sport.id}
                      href={`${base}/${encodeURIComponent(sport.slug)}`}
                      title={sport.name}
                      icon={
                        sport.competitionTrack === 'academic' ? (
                          <BookOpen className="h-5 w-5" strokeWidth={1.8} />
                        ) : (
                          <Trophy className="h-5 w-5" strokeWidth={1.8} />
                        )
                      }
                    >
                      <span>{divisionCount} รุ่นการแข่งขัน</span>
                    </SupportingRecord>
                  );
                })}
              </div>
            </section>
          ))
        ) : (
          <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-12 text-center shadow-none">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Trophy className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-foreground">ยังไม่มีชนิดกีฬาที่เผยแพร่</p>
          </Card>
        )}
      </div>
    );
  }

  const sport = data.sports.find((item) => item.slug === resourceId);
  if (!sport) {
    return (
      <div className="space-y-5">
        <Heading title="ชนิดกีฬา" backHref={base} backLabel="กลับรายการกีฬา" />
        <MissingDetail message="ไม่พบชนิดกีฬา" back={base} label="กลับรายการกีฬา" />
      </div>
    );
  }

  const academic = sport.competitionTrack === 'academic';
  const divisions = data.divisions.filter((item) => item.sportId === sport.id);
  const venue = data.venues.find((item) => item.id === sport.venueId);
  const bracketMatches = new Set(data.bracket.map((slot) => slot.matchId));
  const bracketDivisions = new Set(
    data.matches.filter((match) => bracketMatches.has(match.id)).map((match) => match.divisionId),
  );
  const [firstDivision] = divisions;
  const featuredBracket = divisions.find((division) => bracketDivisions.has(division.id));
  const query = new URLSearchParams({ sport: sport.id });
  if (divisions.length === 1 && firstDivision) query.set('division', firstDivision.id);
  const pdf =
    publicHttpsUrl(sport.ruleUrl) ??
    (/^http:\/\/(localhost|127\.0\.0\.1):9000\/versport-public\//i.test(sport.ruleUrl)
      ? sport.ruleUrl
      : /^data:application\/pdf;base64,[a-z0-9+/=]+$/i.test(sport.ruleUrl)
        ? sport.ruleUrl
        : undefined);

  return (
    <div className="space-y-5">
      <Heading title={sport.name} backHref={base} backLabel="กลับรายการแข่งขัน">
        {academic ? 'ทักษะวิชาการ' : 'กีฬา'} · รุ่นการแข่งขันและระเบียบการ
      </Heading>

      {/* Sport Overview Card */}
      <Card className="space-y-4 border-border bg-card p-5">
        <PublicImage
          key={sport.imageUrl}
          src={publicImageSource(sport.imageUrl)}
          className="max-h-72 w-full rounded-xl object-cover"
        />

        {venue && (
          <Link
            href={eventPath(slug, `/venues/${venue.id}`)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-background/70 px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            <MapPin className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            <span>
              {academic ? 'สถานที่แข่งขัน' : 'สนามหลัก'} · {venue.name}
            </span>
          </Link>
        )}

        {sport.description && (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {sport.description}
          </p>
        )}

        {/* Divisions */}
        <div className="space-y-3 pt-1">
          <h2 className="text-base font-extrabold text-foreground">
            รุ่นการแข่งขัน ({divisions.length})
          </h2>
          {divisions.length > 0 ? (
            <div className="grid grid-cols-1 gap-3" aria-label="รุ่นการแข่งขัน">
              {divisions.map((division) => (
                <div
                  key={division.id}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-background/70 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground sm:text-base">
                      {division.name}
                    </p>
                    <Badge className="mt-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                      {formats[division.format]}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <ShadcnButton
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                    >
                      <Link
                        href={eventPath(
                          slug,
                          `/schedule?${new URLSearchParams({ sport: sport.id, division: division.id })}`,
                        )}
                      >
                        <CalendarDays
                          className="h-3.5 w-3.5 text-accent-foreground"
                          aria-hidden="true"
                        />
                        <span>ตาราง</span>
                      </Link>
                    </ShadcnButton>
                    <ShadcnButton
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                    >
                      <Link
                        href={eventPath(
                          slug,
                          `/results?${new URLSearchParams({ sport: sport.id, division: division.id })}`,
                        )}
                      >
                        <BarChart3
                          className="h-3.5 w-3.5 text-accent-foreground"
                          aria-hidden="true"
                        />
                        <span>ผลแข่ง</span>
                      </Link>
                    </ShadcnButton>
                    {bracketDivisions.has(division.id) && (
                      <ShadcnButton
                        asChild
                        variant="outline"
                        size="sm"
                        className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                      >
                        <Link href={eventPath(slug, `/bracket/${encodeURIComponent(division.id)}`)}>
                          <Network
                            className="h-3.5 w-3.5 text-accent-foreground"
                            aria-hidden="true"
                          />
                          <span>สายแข่ง</span>
                        </Link>
                      </ShadcnButton>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">ยังไม่มีข้อมูลรุ่นการแข่งขัน</p>
          )}
        </div>
      </Card>

      {/* Rulebook PDF */}
      <Card className="flex flex-col gap-3 border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">ระเบียบการแข่งขัน</h2>
            <p className="text-xs text-muted-foreground">
              {pdf ? 'เอกสาร PDF สำหรับผู้เข้าแข่งขันและผู้ชม' : 'ยังไม่มีไฟล์ระเบียบการแข่งขัน PDF'}
            </p>
          </div>
        </div>
        {pdf && (
          <ShadcnButton
            asChild
            variant="outline"
            size="sm"
            className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground shadow-none hover:bg-accent"
          >
            <a
              href={pdf}
              target={pdf.startsWith('data:') ? undefined : '_blank'}
              rel={pdf.startsWith('data:') ? undefined : 'noopener noreferrer'}
              download={pdf.startsWith('data:') ? 'competition-rules.pdf' : undefined}
            >
              เปิดระเบียบการ PDF
            </a>
          </ShadcnButton>
        )}
      </Card>

      {/* Quick Actions */}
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
        {featuredBracket && (
          <ShadcnButton
            asChild
            variant="outline"
            className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
          >
            <Link href={eventPath(slug, `/bracket/${encodeURIComponent(featuredBracket.id)}`)}>
              <Network className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
              <span>สายการแข่งขัน</span>
            </Link>
          </ShadcnButton>
        )}
        <ShadcnButton
          asChild
          variant="outline"
          className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href={eventPath(slug, `/results?${query}`)}>
            <BarChart3 className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            <span>ดูผลการแข่งขัน</span>
          </Link>
        </ShadcnButton>
      </div>
    </div>
  );
}
