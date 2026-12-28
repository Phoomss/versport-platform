'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AlertCircle, LayoutGrid, List, Network } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { BracketSlot } from '../contracts';
import type { CompetitionData, CompetitionMatch } from './view-data';
import { eventPath, type ScreenRoute } from '../routes';
import { matchStatusLabels, resultStatusLabels } from '../ui';
import { FilterSelect, Heading } from './controls';
import { StandingsTable } from './standings-table';

function BracketCard({
  slot,
  match,
  slug,
  onSelect,
}: {
  slot: BracketSlot;
  match: CompetitionMatch;
  slug: string;
  onSelect?: (id: string, button: HTMLButtonElement) => void;
}) {
  const awaiting = !match.homeId || !match.awayId;
  const official = match.resultStatus === 'official';
  const isLive = match.matchStatus === 'live';
  const status = slot.bye
    ? 'Bye · บาย'
    : awaiting
      ? 'รอคู่แข่งขัน'
      : match.scoreDisplay === null
        ? matchStatusLabels[match.matchStatus]
        : `${resultStatusLabels[match.resultStatus]}${official ? '' : ' · ไม่เป็นทางการ'}`;

  const homeScore = match.score?.type === 'points' ? match.score.home : match.scoreSummary?.[0];
  const awayScore = match.score?.type === 'points' ? match.score.away : match.scoreSummary?.[1];
  const homeWon = homeScore !== undefined && awayScore !== undefined && homeScore > awayScore;
  const awayWon = homeScore !== undefined && awayScore !== undefined && awayScore > homeScore;

  const content = (
    <div className="flex w-full flex-col gap-2 text-left">
      <div className="flex items-center justify-between gap-2 text-[0.72rem] text-muted-foreground">
        <span className="font-semibold">
          {match.matchNumber ? `คู่ที่ ${match.matchNumber}` : slot.matchId} · {slot.label}
        </span>
        <Badge
          variant={isLive || official ? 'live' : slot.bye || awaiting ? 'neutral' : 'provisional'}
          className="rounded-full px-2 py-0.5 text-[0.68rem] font-semibold leading-none"
        >
          {status}
        </Badge>
      </div>

      <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background/60">
        <div
          className={cn(
            'flex items-center justify-between gap-2 px-3 py-2 text-sm',
            homeWon ? 'bg-accent font-bold text-foreground' : 'font-medium text-foreground/85',
          )}
        >
          <span className="truncate">{slot.bye && !match.homeId ? 'บาย' : slot.home}</span>
          {homeScore !== undefined && (
            <span className="shrink-0 font-numeric font-extrabold tabular-nums">{homeScore}</span>
          )}
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-2 px-3 py-2 text-sm',
            awayWon ? 'bg-accent font-bold text-foreground' : 'font-medium text-foreground/85',
          )}
        >
          <span className="truncate">{slot.bye && !match.awayId ? 'บาย' : slot.away}</span>
          {awayScore !== undefined && (
            <span className="shrink-0 font-numeric font-extrabold tabular-nums">{awayScore}</span>
          )}
        </div>
      </div>

      {match.scoreDisplay !== null && homeScore === undefined && (
        <span className="text-center font-numeric text-sm font-bold tabular-nums text-foreground">
          {match.scoreDisplay}
        </span>
      )}

      {onSelect && slot.nextMatchId && (
        <small className="text-[0.7rem] text-muted-foreground">
          ผู้ชนะ → {slot.nextMatchId} / {slot.nextSlot === 'home' ? 'A' : 'B'}
        </small>
      )}
      {onSelect && slot.loserNextMatchId && (
        <small className="text-[0.7rem] text-muted-foreground">
          ผู้แพ้ → {slot.loserNextMatchId} / {slot.loserNextSlot === 'home' ? 'A' : 'B'}
        </small>
      )}
    </div>
  );

  if (onSelect) {
    return (
      <ShadcnButton
        variant="outline"
        className="h-auto w-full justify-start rounded-2xl border-border bg-card p-3.5 shadow-none hover:border-accent-foreground/40 hover:bg-accent/40"
        type="button"
        onClick={(event) => onSelect(match.id, event.currentTarget)}
      >
        {content}
      </ShadcnButton>
    );
  }

  return (
    <Card
      asChild
      className="border-border bg-card transition-all hover:border-accent-foreground/40 hover:shadow-md"
    >
      <Link
        href={eventPath(slug, `/matches/${slot.matchId}`)}
        className="block rounded-2xl p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
      </Link>
    </Card>
  );
}

export function groupBracketRounds<T extends CompetitionMatch>(
  data: { matches: T[]; bracket: BracketSlot[] },
  divisionId: string | undefined,
) {
  const matches = new Map(
    data.matches.filter((item) => item.divisionId === divisionId).map((item) => [item.id, item]),
  );
  const rounds = new Map<string, { slot: BracketSlot; match: T }[]>();
  for (const slot of data.bracket) {
    const match = matches.get(slot.matchId);
    if (!match) continue;
    const items = rounds.get(slot.label) ?? [];
    items.push({ slot, match });
    rounds.set(slot.label, items);
  }
  return rounds;
}

export function BracketBoard({
  rounds,
  slug,
  list = false,
  selectedRound = '',
  onSelect,
  published,
}: {
  rounds: ReturnType<typeof groupBracketRounds>;
  slug: string;
  list?: boolean;
  selectedRound?: string;
  onSelect?: (id: string, button: HTMLButtonElement) => void;
  published?: boolean;
}) {
  const matchNumbers = new Map(
    [...rounds.values()].flatMap((records) =>
      records.map(({ match }) => [match.id, match.matchNumber] as const),
    ),
  );

  const visibleRounds = [...rounds].filter(([round]) => !selectedRound || selectedRound === round);

  return (
    <div className="space-y-4" aria-label={list ? 'รายการตามรอบ' : 'สายการแข่งขันตามรอบ'}>
      <div
        className={cn(
          list ? 'grid grid-cols-1 gap-5' : 'flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory',
        )}
      >
        {visibleRounds.map(([round, records]) => (
          <section
            key={round}
            className={cn(
              'rounded-2xl border border-border bg-card p-4 shadow-xs',
              list ? 'w-full' : 'w-[280px] shrink-0 snap-start sm:w-[300px]',
            )}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-foreground">{round}</h2>
              <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-[0.7rem] font-semibold text-accent-foreground">
                {records.length} คู่
              </Badge>
            </div>
            <ol className={cn(list ? 'grid grid-cols-1 gap-3 md:grid-cols-2' : 'grid gap-3')}>
              {records.map(({ slot, match }) => (
                <li key={slot.matchId}>
                  <BracketCard slot={slot} match={match} slug={slug} onSelect={onSelect} />
                  {published && (slot.nextMatchId || slot.loserNextMatchId) && (
                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 px-1">
                      {slot.nextMatchId && (
                        <Link
                          href={eventPath(slug, `/matches/${slot.nextMatchId}`)}
                          className="inline-flex min-h-[44px] items-center text-xs font-semibold text-accent-foreground underline-offset-4 hover:underline"
                        >
                          ผู้ชนะ → แมตช์ {matchNumbers.get(slot.nextMatchId)}
                        </Link>
                      )}
                      {slot.loserNextMatchId && (
                        <Link
                          href={eventPath(slug, `/matches/${slot.loserNextMatchId}`)}
                          className="inline-flex min-h-[44px] items-center text-xs font-semibold text-accent-foreground underline-offset-4 hover:underline"
                        >
                          ผู้แพ้ → แมตช์ {matchNumbers.get(slot.loserNextMatchId)}
                        </Link>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {!onSelect && (
        <p className="text-xs text-muted-foreground">
          สายการแข่งขันตามข้อมูลที่เผยแพร่ · แตะที่คู่แข่งขันเพื่อดูรายละเอียด
        </p>
      )}
    </div>
  );
}

export function Bracket({ route, data }: { route: ScreenRoute; data: CompetitionData }) {
  const router = useRouter();
  const [list, setList] = useState(false);
  const [selectedRound, setSelectedRound] = useState('');
  const slug = data.event.slug;
  const division = data.divisions.find((item) => item.id === route.resourceId);
  const sport = data.sports.find((item) => item.id === division?.sportId);
  const rounds = groupBracketRounds(data, division?.id);
  const standings = division && data.standingsByDivision?.[division.id];
  const format =
    division?.format === 'group_knockout'
      ? 'Group Knockout'
      : division?.format === 'round_robin'
        ? 'Round Robin'
        : 'Knockout';

  return (
    <div className="space-y-5">
      <Heading title={route.title} backHref={eventPath(slug, '/results')} backLabel="กลับผลการแข่งขัน">
        {division && `${sport?.name ?? division.name} · ${format}`}
      </Heading>

      {!division ? (
        <Card className="flex flex-col items-center gap-3 border-border bg-card px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-fg)]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-foreground">ไม่พบรุ่นการแข่งขัน</p>
        </Card>
      ) : (
        <>
          <Card className="border-border bg-card p-3.5 sm:p-4">
            <div className="flex flex-wrap items-end gap-3">
              <label className="grid min-w-[200px] flex-1 gap-1.5 text-xs font-semibold text-muted-foreground">
                <span>รุ่นการแข่งขัน</span>
                <FilterSelect
                  aria-label="รุ่นการแข่งขัน"
                  options={data.divisions.map((item) => [
                    item.id,
                    `${item.name} · ${data.sports.find((s) => s.id === item.sportId)?.name ?? ''}`,
                  ])}
                  value={division.id}
                  onChange={(e) => {
                    setList(false);
                    setSelectedRound('');
                    router.push(eventPath(slug, `/bracket/${e.target.value}`));
                  }}
                />
              </label>

              {rounds.size > 1 && (
                <label className="grid min-w-[160px] flex-1 gap-1.5 text-xs font-semibold text-muted-foreground">
                  <span>รอบการแข่งขัน</span>
                  <FilterSelect
                    aria-label="รอบการแข่งขัน"
                    all="ทุกรอบ"
                    options={[...rounds.keys()].map((round) => [round, round])}
                    value={selectedRound}
                    onChange={(event) => setSelectedRound(event.target.value)}
                  />
                </label>
              )}

              {rounds.size > 0 && (
                <ShadcnButton
                  type="button"
                  variant="outline"
                  aria-pressed={list}
                  onClick={() => setList((prev) => !prev)}
                  className="rounded-xl border-border bg-popover px-4 text-sm font-semibold text-foreground shadow-none hover:bg-accent"
                >
                  {list ? (
                    <>
                      <LayoutGrid className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                      <span>ดูผังสาย</span>
                    </>
                  ) : (
                    <>
                      <List className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                      <span>ดูแบบรายการ</span>
                    </>
                  )}
                </ShadcnButton>
              )}
            </div>
          </Card>

          {standings ? (
            <section aria-labelledby="mock-standings" className="space-y-3">
              <h2 id="mock-standings" className="text-base font-bold text-foreground">
                ตารางคะแนน
              </h2>
              <StandingsTable teamLabel={data.event.teamLabel} caption="ทุกทีม" rows={standings} />
            </section>
          ) : rounds.size > 0 ? (
            <BracketBoard
              rounds={rounds}
              slug={slug}
              list={list}
              selectedRound={selectedRound}
              published={data.published}
            />
          ) : (
            <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-12 text-center shadow-none">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <Network className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-foreground">ยังไม่มีสายแข่งขันของรุ่นนี้</p>
              <p className="text-sm text-muted-foreground">
                ลองเลือกรุ่นการแข่งขันอื่น หรือติดตามอัปเดตเมื่อผู้จัดประกาศสายแข่ง
              </p>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
