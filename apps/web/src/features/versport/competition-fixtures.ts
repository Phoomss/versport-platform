import type { BracketSlot, Match, SetupRecords, SportEvent } from './contracts';

// A synthetic public event exercising the B6 five-round, 31-match reference.
export const bracketEvent: SportEvent = {
  slug: 'bracket-32-demo',
  title: 'University Knockout Cup',
  shortTitle: 'KNOCKOUT CUP',
  institution: 'มหาวิทยาลัยตัวอย่าง',
  teamLabel: 'ทีม',
  status: 'active',
  visibility: 'public',
  theme: { preset: 'Athletic', mode: 'light' },
};

export const bracketSport: SetupRecords['sports'] = {
  id: 'cup-football',
  name: 'ฟุตบอล',
  slug: 'cup-football',
  description: 'ฟุตบอลประเภททีม',
  venueId: 'cup-arena',
  active: true,
  quota: 32,
  ruleUrl: '',
};
export const bracketDivision: SetupRecords['divisions'] = {
  id: 'cup-open',
  sportId: bracketSport.id,
  name: 'รุ่นทั่วไป',
  format: 'knockout',
  scoreType: 'points',
  thirdPlace: 'shared',
};
export const bracketVenue: SetupRecords['venues'] = {
  id: 'cup-arena',
  name: 'สนามถ้วยมหาวิทยาลัย',
  notes: '',
  mapUrl: '',
};
export const bracketTeams: SetupRecords['teams'][] = Array.from({ length: 32 }, (_, index) => {
  const seed = String(index + 1).padStart(2, '0');
  return {
    id: `cup-team-${seed}`,
    name: `ทีมมหาวิทยาลัย ${seed}`,
    abbreviation: `T${seed}`,
    color: '#58636B',
    description: '',
  };
});

const rounds = [
  { label: 'รอบ 32 ทีม', first: 1, count: 16 },
  { label: 'รอบ 16 ทีม', first: 17, count: 8 },
  { label: 'รอบ 8 ทีม', first: 25, count: 4 },
  { label: 'รอบรองชนะเลิศ', first: 29, count: 2 },
  { label: 'รอบชิงชนะเลิศ', first: 31, count: 1 },
] as const;

const matchId = (id: number) => `K${String(id).padStart(2, '0')}`;
export const bracketMatches: { match: Match; slot: BracketSlot }[] = rounds.flatMap(
  (round, roundIndex) =>
    Array.from({ length: round.count }, (_, index) => {
      const id = matchId(round.first + index);
      const previous = rounds[roundIndex - 1];
      const next = rounds[roundIndex + 1];
      const home = previous ? undefined : bracketTeams[index * 2];
      const away = previous ? undefined : bracketTeams[index * 2 + 1];
      return {
        match: {
          id,
          divisionId: bracketDivision.id,
          homeId: home?.id ?? '',
          awayId: away?.id ?? '',
          venueId: bracketVenue.id,
          round: round.label,
          roundNumber: roundIndex + 1,
          matchNumber: round.first + index,
          startsAt: null,
          duration: 60,
          matchStatus: 'scheduled',
          resultStatus: 'pending',
          score: null,
          scoreDisplay: null,
          locked: false,
          version: 1,
        },
        slot: {
          matchId: id,
          label: round.label,
          home: home?.name ?? `รอผู้ชนะ ${matchId(previous!.first + index * 2)}`,
          away: away?.name ?? `รอผู้ชนะ ${matchId(previous!.first + index * 2 + 1)}`,
          nextMatchId: next ? matchId(next.first + Math.floor(index / 2)) : '',
          nextSlot: next ? (index % 2 === 0 ? 'home' : 'away') : undefined,
        },
      };
    }),
);
