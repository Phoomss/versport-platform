'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AlertCircle, LayoutGrid, List, Network } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { BracketSlot, EventData, Match } from '../contracts';
import { eventPath, type ScreenRoute } from '../routes';
import { matchStatusLabels, resultStatusLabels } from '../ui';
import { FilterSelect, Heading } from './controls';

function BracketCard({
  slot,
  match,
  slug,
  onSelect,
}: {
  slot: BracketSlot;
  match: Match;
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
  const homeWon =
    homeScore !== undefined && awayScore !== undefined && homeScore > awayScore;
  const awayWon =
    homeScore !== undefined && awayScore !== undefined && awayScore > homeScore;

  const content = (
    <div className="flex w-full flex-col gap-2 text-left">
      <div className="flex items-center justify-between gap-2 text-[0.72rem] text-[#525e55]">
        <span className="font-semibold">
          {match.matchNumber ? `คู่ที่ ${match.matchNumber}` : slot.matchId} · {slot.label}
        </span>
        <Badge
          className={cn(
            'rounded-full px-2 py-0.5 text-[0.68rem] font-semibold leading-none',
            isLive
              ? 'bg-[#e6f4de] text-[#225431]'
              : official
                ? 'bg-[#e0f0da] text-[#1f4f2d]'
                : slot.bye || awaiting
                  ? 'bg-[#eef1ee] text-[#525e55]'
                  : 'bg-[#fcefb8] text-[#734f00]',
          )}
        >
          {status}
        </Badge>
      </div>

      <div className="divide-y divide-[#edf1ec] overflow-hidden rounded-xl border border-[#e6ebe4] bg-[#fcfdfb]">
        <div
          className={cn(
            'flex items-center justify-between gap-2 px-3 py-2 text-sm',
            homeWon ? 'bg-[#eef6eb] font-bold text-[#111710]' : 'font-medium text-[#232d25]',
          )}
        >
          <span className="truncate">{slot.bye && !match.homeId ? 'บาย' : slot.home}</span>
          {homeScore !== undefined && (
            <span className="shrink-0 font-extrabold tabular-nums">{homeScore}</span>
          )}
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-2 px-3 py-2 text-sm',
            awayWon ? 'bg-[#eef6eb] font-bold text-[#111710]' : 'font-medium text-[#232d25]',
          )}
        >
          <span className="truncate">{slot.bye && !match.awayId ? 'บาย' : slot.away}</span>
          {awayScore !== undefined && (
            <span className="shrink-0 font-extrabold tabular-nums">{awayScore}</span>
          )}
        </div>
      </div>

      {match.scoreDisplay !== null && homeScore === undefined && (
        <span className="text-center text-sm font-bold tabular-nums text-[#111710]">
          {match.scoreDisplay}
        </span>
      )}

      {onSelect && slot.nextMatchId && (
        <small className="text-[0.7rem] text-[#525e55]">
          ผู้ชนะ → {slot.nextMatchId} / {slot.nextSlot === 'home' ? 'A' : 'B'}
        </small>
      )}
      {onSelect && slot.loserNextMatchId && (
        <small className="text-[0.7rem] text-[#525e55]">
          ผู้แพ้ → {slot.loserNextMatchId} / {slot.loserNextSlot === 'home' ? 'A' : 'B'}
        </small>
      )}
    </div>
  );

  if (onSelect) {
    return (
      <ShadcnButton
        variant="outline"
        className="h-auto w-full justify-start rounded-2xl border-[#e2e7e0] bg-white p-3.5 shadow-none hover:border-[#b7cab2] hover:bg-[#fafcf9]"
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
      className="border-[#e2e7e0] bg-white shadow-[0_1px_2px_rgba(17,23,16,0.03)] transition-all hover:border-[#b7cab2] hover:shadow-[0_6px_18px_rgba(17,23,16,0.06)]"
    >
      <Link
        href={eventPath(slug, `/matches/${slot.matchId}`)}
        className="block rounded-2xl p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f]"
      >
        {content}
      </Link>
    </Card>
  );
}

export function groupBracketRounds(data: EventData, divisionId: string | undefined) {
  const matches = new Map(
    data.matches.filter((item) => item.divisionId === divisionId).map((item) => [item.id, item]),
  );
  const rounds = new Map<string, { slot: BracketSlot; match: Match }[]>();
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
}: {
  rounds: ReturnType<typeof groupBracketRounds>;
  slug: string;
  list?: boolean;
  selectedRound?: string;
  onSelect?: (id: string, button: HTMLButtonElement) => void;
}) {
  const visibleRounds = [...rounds].filter(
    ([round]) => !selectedRound || selectedRound === round,
  );

  return (
    <div
      className="space-y-4"
      aria-label={list ? 'รายการตามรอบ' : 'สายการแข่งขันตามรอบ'}
    >
      <div
        className={cn(
          list
            ? 'grid grid-cols-1 gap-5'
            : 'flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory',
        )}
      >
        {visibleRounds.map(([round, records]) => (
          <section
            key={round}
            className={cn(
              'rounded-2xl border border-[#e3e8e1] bg-white p-4 shadow-[0_1px_3px_rgba(17,23,16,0.03)]',
              list ? 'w-full' : 'w-[280px] shrink-0 snap-start sm:w-[300px]',
            )}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#111710]">{round}</h2>
              <Badge className="rounded-full bg-[#eaf1e8] px-2.5 py-0.5 text-[0.7rem] font-semibold text-[#235431]">
                {records.length} คู่
              </Badge>
            </div>
            <ol className={cn(list ? 'grid grid-cols-1 gap-3 md:grid-cols-2' : 'grid gap-3')}>
              {records.map(({ slot, match }) => (
                <li key={slot.matchId}>
                  <BracketCard slot={slot} match={match} slug={slug} onSelect={onSelect} />
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {!onSelect && (
        <p className="text-xs text-[#647067]">
          สายการแข่งขันตามข้อมูลที่เผยแพร่ · แตะที่คู่แข่งขันเพื่อดูรายละเอียด
        </p>
      )}
    </div>
  );
}

export function Bracket({ route, data }: { route: ScreenRoute; data: EventData }) {
  const router = useRouter();
  const [list, setList] = useState(false);
  const [selectedRound, setSelectedRound] = useState('');
  const slug = data.event.slug;
  const division = data.divisions.find((item) => item.id === route.resourceId);
  const sport = data.sports.find((item) => item.id === division?.sportId);
  const rounds = groupBracketRounds(data, division?.id);
  const format =
    division?.format === 'group_knockout'
      ? 'Group Knockout'
      : division?.format === 'round_robin'
        ? 'Round Robin'
        : 'Knockout';

  return (
    <div className="space-y-5">
      <Heading
        title={route.title}
        backHref={eventPath(slug, '/results')}
        backLabel="กลับผลการแข่งขัน"
      >
        {division && `${sport?.name ?? division.name} · ${format}`}
      </Heading>

      {!division ? (
        <Card className="flex flex-col items-center gap-3 border-[#e2e7e0] bg-white px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fee2e2] text-[#991b1b]">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-[#111710]">ไม่พบรุ่นการแข่งขัน</p>
        </Card>
      ) : (
        <>
          <Card className="border-[#e3e8e1] bg-white p-3.5 shadow-[0_1px_3px_rgba(17,23,16,0.03)] sm:p-4">
            <div className="flex flex-wrap items-end gap-3">
              <label className="grid min-w-[200px] flex-1 gap-1.5 text-xs font-semibold text-[#364038]">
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
                <label className="grid min-w-[160px] flex-1 gap-1.5 text-xs font-semibold text-[#364038]">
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
                  className="rounded-xl border-[#d4dbd2] bg-white px-4 text-sm font-semibold text-[#111710] shadow-none hover:bg-[#f2f6f0]"
                >
                  {list ? (
                    <>
                      <LayoutGrid className="h-4 w-4 text-[#2c5238]" aria-hidden="true" />
                      <span>ดูผังสาย</span>
                    </>
                  ) : (
                    <>
                      <List className="h-4 w-4 text-[#2c5238]" aria-hidden="true" />
                      <span>ดูแบบรายการ</span>
                    </>
                  )}
                </ShadcnButton>
              )}
            </div>
          </Card>

          {rounds.size > 0 ? (
            <BracketBoard rounds={rounds} slug={slug} list={list} selectedRound={selectedRound} />
          ) : (
            <Card className="flex flex-col items-center gap-3 border-dashed border-[#cfd7cd] bg-white/80 px-6 py-12 text-center shadow-none">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf1e8] text-[#2c5238]">
                <Network className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-[#111710]">ยังไม่มีสายแข่งขันของรุ่นนี้</p>
              <p className="text-sm text-[#525e55]">
                ลองเลือกรุ่นการแข่งขันอื่น หรือติดตามอัปเดตเมื่อผู้จัดประกาศสายแข่ง
              </p>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
