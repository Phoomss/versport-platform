'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { BracketSlot } from '../contracts';
import type { CompetitionData, CompetitionMatch } from './view-data';
import { Button } from '../primitives';
import { ShadcnButton } from '@/components/ui/button';
import { eventPath, type ScreenRoute } from '../routes';
import { Action, Empty, matchStatusLabels, Notice, resultStatusLabels } from '../ui';
import { FilterSelect, Heading } from './controls';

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
  const status = slot.bye
    ? 'Bye · บาย'
    : awaiting
      ? 'TBD · รอคู่แข่งขัน'
      : match.scoreDisplay === null
        ? matchStatusLabels[match.matchStatus]
        : `${resultStatusLabels[match.resultStatus]}${official ? '' : ' · ไม่เป็นทางการ'}`;
  const content = (
    <>
      <small>
        {slot.matchId} · {slot.label}
      </small>
      <strong>
        {slot.bye && !match.homeId ? 'บาย' : slot.home}
        {match.score?.type === 'points' && ` ${match.score.home}`}
      </strong>
      <strong>
        {slot.bye && !match.awayId ? 'บาย' : slot.away}
        {match.score?.type === 'points' && ` ${match.score.away}`}
      </strong>
      {match.scoreDisplay !== null && match.score?.type !== 'points' && (
        <span className="vs-score">{match.scoreDisplay}</span>
      )}
      <span className="vs-bracket-status">{status}</span>
      {onSelect && slot.nextMatchId && (
        <small>
          ผู้ชนะ → {slot.nextMatchId} / {slot.nextSlot === 'home' ? 'A' : 'B'}
        </small>
      )}
      {onSelect && slot.loserNextMatchId && (
        <small>
          ผู้แพ้ → {slot.loserNextMatchId} / {slot.loserNextSlot === 'home' ? 'A' : 'B'}
        </small>
      )}
    </>
  );
  return onSelect ? (
    <ShadcnButton
      variant="outline"
      className="vs-bracket-node vs-bracket-edit-node !grid min-h-[44px] w-full justify-items-start text-start"
      type="button"
      onClick={(event) => onSelect(match.id, event.currentTarget)}
    >
      {content}
    </ShadcnButton>
  ) : (
    <Link className="vs-bracket-node" href={eventPath(slug, `/matches/${slot.matchId}`)}>
      {content}
    </Link>
  );
}

export function groupBracketRounds<T extends CompetitionMatch>(
  data: { matches: T[]; bracket: BracketSlot[] }, divisionId: string | undefined,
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
  const matchNumbers = new Map([...rounds.values()].flatMap((records) =>
    records.map(({ match }) => [match.id, match.matchNumber] as const),
  ));
  return (
    <div
      className={`vs-card vs-bracket-board ${rounds.size > 3 ? 'vs-bracket-board-extended' : ''} ${list ? 'vs-bracket-list' : ''}`}
      aria-label={list ? 'รายการตามรอบ' : 'สายการแข่งขันตามรอบ'}
    >
      <div className="vs-bracket-rounds">
        {[...rounds]
          .filter(([round]) => !selectedRound || selectedRound === round)
          .map(([round, records]) => (
            <section key={round}>
              <h2>{round}</h2>
              <ol>
                {records.map(({ slot, match }) => (
                  <li key={slot.matchId}>
                    <BracketCard slot={slot} match={match} slug={slug} onSelect={onSelect} />
                    {published && slot.nextMatchId && (
                      <Link href={eventPath(slug, `/matches/${slot.nextMatchId}`)}>
                        ผู้ชนะ → แมตช์ {matchNumbers.get(slot.nextMatchId)}
                      </Link>
                    )}
                    {published && slot.loserNextMatchId && (
                      <Link href={eventPath(slug, `/matches/${slot.loserNextMatchId}`)}>
                        ผู้แพ้ → แมตช์ {matchNumbers.get(slot.loserNextMatchId)}
                      </Link>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          ))}
      </div>
      {!onSelect && <p className="vs-muted">สายการแข่งขันตามข้อมูลที่เผยแพร่</p>}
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
  const format =
    division?.format === 'group_knockout'
      ? 'Group Knockout'
      : division?.format === 'round_robin'
        ? 'Round Robin'
        : 'Knockout';
  const extended = rounds.size > 3;
  const viewToggle = (
    <Button aria-pressed={list} onClick={() => setList(!list)}>
      {list ? 'ดูผังสายการแข่งขัน' : 'ดูแบบรายการตามรอบ'}
    </Button>
  );
  const roundFilter = rounds.size > 1 && (
    <label className="vs-competition-select vs-competition-single">
      <span>รอบ:</span>
      <FilterSelect
        aria-label="รอบการแข่งขัน"
        all="ทุกรอบ"
        options={[...rounds.keys()].map((round) => [round, round])}
        value={selectedRound}
        onChange={(event) => setSelectedRound(event.target.value)}
      />
    </label>
  );
  return (
    <section className="vs-competition">
      <Heading title={route.title}>
        {division && `${sport?.name ?? division.name} · ${format}`}
      </Heading>
      {!division ? (
        <Notice kind="error">ไม่พบรุ่นการแข่งขัน</Notice>
      ) : (
        <>
          <label className="vs-competition-select vs-competition-single">
            <span>รุ่น:</span>
            <FilterSelect
              aria-label="รุ่นการแข่งขัน"
              options={data.divisions.map((item) => [
                item.id,
                `${item.name} · ${data.sports.find((sport) => sport.id === item.sportId)?.name ?? ''}`,
              ])}
              value={division.id}
              onChange={(e) => {
                setList(false);
                setSelectedRound('');
                router.push(eventPath(slug, `/bracket/${e.target.value}`));
              }}
            />
          </label>
          {rounds.size ? (
            <>
              {extended && roundFilter}
              {extended && viewToggle}
              <BracketBoard rounds={rounds} slug={slug} list={list} selectedRound={selectedRound} published={data.published} />
              {!extended && viewToggle}
            </>
          ) : (
            <Empty>ยังไม่มีสายแข่งขันของรุ่นนี้</Empty>
          )}
        </>
      )}
      <Action href={eventPath(slug, '/results')}>กลับผลการแข่งขัน</Action>
      {!extended && roundFilter}
    </section>
  );
}
