import { randomUUID } from 'node:crypto';
import type { MatchOutcome, Prisma, ResultStatus, ScoreType } from '@prisma/client';

export const demoTeams = [
  { name: 'ทีมสีแดง', shortName: 'RED', colorHex: '#DC2626' },
  { name: 'ทีมสีน้ำเงิน', shortName: 'BLU', colorHex: '#2563EB' },
  { name: 'ทีมสีเขียว', shortName: 'GRN', colorHex: '#15803D' },
  { name: 'ทีมสีทอง', shortName: 'GLD', colorHex: '#B45309' },
] as const;

const venues = [
  { name: 'อาคารกีฬาอเนกประสงค์', locationNote: 'สนามแข่งขันวอลเลย์บอลและลู่สาธิต' },
  { name: 'อาคารกิจกรรมนักศึกษา', locationNote: 'ห้องแข่งขันอีสปอร์ตและตอบปัญหาวิชาการ' },
];

const divisions = {
  league: { name: 'ลีกสาธิต', format: 'round_robin', scoreType: 'points' },
  volleyball: {
    name: 'ทีมผสม',
    format: 'knockout',
    scoreType: 'sets',
    scoringConfig: { schema_version: 1, best_of: 3, points_per_set: 25, win_by_margin: 2 },
  },
  athletics: {
    name: 'วิ่ง 100 เมตร',
    format: 'ranking',
    scoreType: 'time',
    scoringConfig: { schema_version: 1, time_direction: 'lowest_wins' },
  },
  esports: {
    name: 'ทีมทั่วไป',
    format: 'esports',
    scoreType: 'esports',
    scoringConfig: { schema_version: 1, best_of: 3 },
  },
  academic: { name: 'ตอบปัญหาความรู้ทั่วไป', format: 'ranking', scoreType: 'points' },
  academicOpen: { name: 'ตอบปัญหาวิทยาศาสตร์', format: 'ranking', scoreType: 'points' },
} satisfies Record<string, Omit<Prisma.DivisionUncheckedCreateInput, 'eventId' | 'sportId'>>;

const sports = [
  {
    slug: 'volleyball',
    name: 'วอลเลย์บอล',
    venue: 0,
    duration: 60,
    rosterSize: 6,
    divisionKeys: ['volleyball'],
  },
  {
    slug: 'athletics',
    name: 'กรีฑา',
    venue: 0,
    duration: 20,
    rosterSize: 1,
    divisionKeys: ['athletics'],
  },
  {
    slug: 'esports',
    name: 'อีสปอร์ต',
    venue: 1,
    duration: 60,
    rosterSize: 5,
    divisionKeys: ['esports'],
  },
  {
    slug: 'academic-quiz',
    name: 'ตอบปัญหาวิชาการ',
    venue: 1,
    duration: 60,
    rosterSize: 1,
    divisionKeys: ['academic', 'academicOpen'],
  },
] as const;

type DemoDivision = keyof typeof divisions | 'football';
type DemoMatch = {
  id: number;
  division: DemoDivision;
  number: number;
  round: number;
  start: string;
  teams: readonly number[];
  result?: Exclude<ResultStatus, 'pending' | 'disputed'>;
  scores?: readonly number[];
  sets?: readonly (readonly [number, number])[];
  map?: string;
};

const matches: DemoMatch[] = [
  {
    id: 1,
    division: 'league',
    number: 1,
    round: 1,
    start: '24T08:00',
    teams: [0, 1],
    result: 'official',
    scores: [2, 1],
  },
  {
    id: 2,
    division: 'league',
    number: 2,
    round: 1,
    start: '24T10:00',
    teams: [2, 3],
    result: 'verified',
    scores: [1, 1],
  },
  {
    id: 3,
    division: 'league',
    number: 3,
    round: 2,
    start: '24T12:00',
    teams: [0, 2],
    result: 'submitted',
    scores: [0, 0],
  },
  {
    id: 4,
    division: 'league',
    number: 4,
    round: 2,
    start: '24T14:00',
    teams: [1, 3],
    result: 'live_provisional',
    scores: [1, 0],
  },
  { id: 5, division: 'league', number: 5, round: 3, start: '25T09:00', teams: [0, 3] },
  { id: 6, division: 'league', number: 6, round: 3, start: '25T11:00', teams: [1, 2] },
  { id: 7, division: 'football', number: 1, round: 1, start: '26T14:00', teams: [0, 1] },
  {
    id: 8,
    division: 'volleyball',
    number: 1,
    round: 1,
    start: '24T16:00',
    teams: [0, 1],
    result: 'submitted',
    scores: [2, 1],
    sets: [
      [25, 19],
      [22, 25],
      [25, 21],
    ],
  },
  { id: 9, division: 'volleyball', number: 2, round: 1, start: '25T14:00', teams: [2, 3] },
  {
    id: 10,
    division: 'athletics',
    number: 1,
    round: 1,
    start: '24T17:30',
    teams: [0, 1, 2, 3],
    result: 'official',
    scores: [12.45, 12.79, 12.79, 13.18],
  },
  {
    id: 11,
    division: 'esports',
    number: 1,
    round: 1,
    start: '24T18:00',
    teams: [0, 2],
    result: 'official',
    scores: [2, 1],
    map: 'สนามประลองสาธิต',
  },
  {
    id: 12,
    division: 'academic',
    number: 1,
    round: 1,
    start: '24T07:00',
    teams: [0, 1, 2, 3],
    result: 'official',
    scores: [93.5, 88.75, 84.25, 79],
  },
  { id: 13, division: 'academicOpen', number: 1, round: 1, start: '25T16:00', teams: [0, 1, 2, 3] },
];

type DivisionSetup = {
  id: string;
  venueId: string;
  duration: number;
  scoreType: ScoreType;
  rosterSize: number;
  ranking?: boolean;
};
type Entrant = { entryId: string; athleteIds: string[] };

const fixtureDate = (dayAndTime: string) => new Date(`2026-12-${dayAndTime}:00+07:00`);
const news = [
  {
    slug: 'demo-welcome',
    title: 'ยินดีต้อนรับสู่งานกีฬาสาธิต Versport',
    category: 'ประกาศ',
    content:
      '<p>พบกับฟุตบอล วอลเลย์บอล กรีฑา อีสปอร์ต และการแข่งขันตอบปัญหาวิชาการ วันที่ 24–26 ธันวาคม 2569</p><p>ดูสนามและเวลาของแต่ละรายการจากหน้าตารางการแข่งขัน</p>',
    pinned: true,
  },
  {
    slug: 'demo-field-registration',
    title: 'ขั้นตอนรายงานตัวก่อนแข่งขัน',
    category: 'ข้อมูลการแข่งขัน',
    content:
      '<p>ผู้จัดการทีมตรวจรายชื่อผู้แข่งขันในระบบก่อนพาทีมไปรายงานตัวที่สนามล่วงหน้า 30 นาที</p><p>ผลระหว่างแข่งขันจะแสดงในหน้ารายงานสด และผลทางการจะแสดงหลังผู้ดูแลประกาศ</p>',
    pinned: false,
  },
];

export async function seedDemoCompetition(
  tx: Prisma.TransactionClient,
  {
    eventId,
    authorId,
    scorekeeperId,
    scorekeeperMembershipId,
    football,
    footballDivisionId,
    teamIds,
  }: {
    eventId: string;
    authorId: string;
    scorekeeperId: string;
    scorekeeperMembershipId: string;
    football: { id: string; venueId: string };
    footballDivisionId: string;
    teamIds: readonly string[];
  },
) {
  const venueIds = [];
  for (const venue of venues) {
    const existing = await tx.venue.findFirst({ where: { eventId, name: venue.name } });
    const record =
      existing ??
      (await tx.venue.create({
        data: { eventId, ...venue, qrCodeToken: randomUUID() },
      }));
    venueIds.push(record.id);
  }

  const league = await tx.division.upsert({
    where: { sportId_name: { sportId: football.id, name: divisions.league.name } },
    update: {},
    create: { eventId, sportId: football.id, ...divisions.league },
  });
  const footballSetup = {
    venueId: football.venueId,
    duration: 90,
    scoreType: 'points',
    rosterSize: 11,
  } as const;
  const setups = new Map<DemoDivision, DivisionSetup>([
    ['football', { id: footballDivisionId, ...footballSetup }],
    ['league', { id: league.id, ...footballSetup }],
  ]);

  for (const sport of sports) {
    const venueId = venueIds[sport.venue]!;
    const academic = sport.slug === 'academic-quiz';
    const individual = sport.rosterSize === 1;
    const existing = await tx.sport.findFirst({
      where: { eventId, slug: sport.slug, deletedAt: null },
    });
    const record =
      existing ??
      (await tx.sport.create({
        data: {
          eventId,
          slug: sport.slug,
          name: sport.name,
          defaultVenueId: venueId,
          sportCategory: individual ? 'individual' : 'team',
          competitionTrack: academic ? 'academic' : 'sport',
          defaultMatchDurationMin: sport.duration,
          ...(!individual && { minAthletesPerTeam: sport.rosterSize, maxAthletesPerTeam: 11 }),
        },
      }));

    await tx.scorekeeperAssignment.upsert({
      where: {
        membershipId_sportId: { membershipId: scorekeeperMembershipId, sportId: record.id },
      },
      update: {},
      create: { eventId, membershipId: scorekeeperMembershipId, sportId: record.id },
    });

    for (const key of sport.divisionKeys) {
      const fixture = divisions[key];
      const division = await tx.division.upsert({
        where: { sportId_name: { sportId: record.id, name: fixture.name } },
        update: {},
        create: { eventId, sportId: record.id, ...fixture },
      });
      setups.set(key, {
        id: division.id,
        venueId,
        duration: sport.duration,
        scoreType: fixture.scoreType,
        rosterSize: sport.rosterSize,
        ranking: fixture.format === 'ranking',
      });
    }
  }

  const athletes = teamIds.flatMap((teamId, teamIndex) =>
    Array.from({ length: 11 }, (_, index) => {
      const team = demoTeams[teamIndex]!;
      const number = String(index + 1).padStart(2, '0');
      return {
        eventId,
        teamId,
        studentCode: `DEMO-${team.shortName}-${number}`,
        fullName: `ผู้แข่งขันตัวอย่าง${team.name.replace('ทีม', '')} ${number}`,
        eIdQrToken: `pending:${randomUUID()}`,
        isVerified: true,
        consentAt: fixtureDate('22T08:00'),
      };
    }),
  );
  await tx.athlete.createMany({ data: athletes, skipDuplicates: true });
  const registered = await tx.athlete.findMany({
    where: { eventId, OR: athletes.map(({ teamId, studentCode }) => ({ teamId, studentCode })) },
    select: { teamId: true, id: true, studentCode: true, eIdQrToken: true },
    orderBy: { studentCode: 'asc' },
  });
  // Older demo seeds used UUIDs as placeholders. Preserve any real cards and concurrent issuance.
  const legacyPlaceholder =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  for (const { id, eIdQrToken } of registered) {
    if (!legacyPlaceholder.test(eIdQrToken)) continue;
    await tx.athlete.updateMany({
      where: { id, eventId, eIdQrToken },
      data: { eIdQrToken: `pending:${eIdQrToken}` },
    });
  }
  const entriesByDivision = new Map<DemoDivision, Entrant[]>();

  for (const [key, division] of setups) {
    const entries: Entrant[] = [];
    for (const [index, teamId] of teamIds.entries()) {
      const roster = registered.filter((athlete) => athlete.teamId === teamId);
      const athleteIds = division.ranking
        ? [roster[division.scoreType === 'time' ? 0 : key === 'academic' ? 1 : 2]!.id]
        : roster.slice(0, division.rosterSize).map(({ id }) => id);
      const identity = {
        eventId,
        divisionId: division.id,
        teamId,
        athleteId: division.ranking ? athleteIds[0]! : null,
      };
      const existing = await tx.entry.findFirst({ where: identity, orderBy: { createdAt: 'asc' } });
      const entry =
        existing ?? (await tx.entry.create({ data: { ...identity, seedNumber: index + 1 } }));

      if ((!existing || division.ranking) && entry.status === 'active') {
        await tx.entryAthlete.createMany({
          data: athleteIds.map((athleteId) => ({
            eventId,
            entryId: entry.id,
            athleteId,
            ...(division.ranking && { roleInEntry: 'individual' }),
          })),
          skipDuplicates: true,
        });
      }
      entries.push({ entryId: entry.id, athleteIds });
    }
    entriesByDivision.set(key, entries);
  }

  for (const fixture of matches) {
    const division = setups.get(fixture.division)!;
    const entrants = entriesByDivision.get(fixture.division)!;
    // Stable demo IDs let staff edit/reschedule these matches without the next seed duplicating them.
    const id = `019b4ae0-0000-7000-8000-${String(fixture.id).padStart(12, '0')}`;
    const exists = await tx.match.findFirst({
      where: { eventId, OR: [{ id }, { divisionId: division.id, matchNumber: fixture.number }] },
      select: { id: true },
    });
    if (exists) continue;

    const startAt = fixtureDate(fixture.start);
    const endAt = new Date(startAt.getTime() + division.duration * 60_000);
    const live = fixture.result === 'live_provisional';
    const verified = fixture.result === 'verified' || fixture.result === 'official';
    const ranks =
      fixture.scores && !live
        ? fixture.scores.map(
            (value) =>
              1 +
              fixture.scores!.filter((other) =>
                division.scoreType === 'time' ? other < value : other > value,
              ).length,
          )
        : [];
    const draw = !division.ranking && ranks.length === 2 && ranks[0] === ranks[1];
    const participants = fixture.teams.map((team, index) => {
      const score = fixture.scores?.[index];
      const rankPosition = ranks[index];
      const outcome: MatchOutcome | undefined =
        rankPosition === undefined
          ? undefined
          : draw
            ? 'draw'
            : rankPosition === 1
              ? 'win'
              : 'loss';
      return {
        eventId,
        matchId: id,
        entryId: entrants[team]!.entryId,
        slot: index + 1,
        scoreNumeric: score,
        scoreDisplay: score?.toString(),
        rankPosition,
        outcome,
        scoreDetail:
          score === undefined
            ? undefined
            : {
                schema_version: 1,
                score_type: division.scoreType,
                ...(fixture.sets && {
                  periods: fixture.sets.map((set, period) => ({
                    label: String(period + 1),
                    value: set[index]!,
                  })),
                }),
                ...(fixture.map && { metadata: { map: fixture.map } }),
              },
      };
    });

    await tx.match.create({
      data: {
        id,
        eventId,
        divisionId: division.id,
        venueId: division.venueId,
        matchNumber: fixture.number,
        roundNumber: fixture.round,
        stage: fixture.division === 'football' || fixture.division === 'esports' ? 'final' : null,
        startAt,
        scheduledEndAt: endAt,
        durationMinutes: division.duration,
        obsOverlayToken: randomUUID(),
        status: live ? 'live' : fixture.result ? 'finished' : 'scheduled',
        resultStatus: fixture.result ?? 'pending',
        reportedBy: fixture.result ? scorekeeperId : null,
        verifiedBy: verified ? authorId : null,
        verifiedAt: verified ? endAt : null,
        officializedAt: fixture.result === 'official' ? endAt : null,
      },
    });
    await tx.matchEntry.createMany({ data: participants });

    if (live) {
      await tx.matchRoster.createMany({
        data: fixture.teams.flatMap((team) => {
          const entry = entrants[team]!;
          return entry.athleteIds.map((athleteId) => ({
            eventId,
            matchId: id,
            entryId: entry.entryId,
            athleteId,
            checkedInBy: scorekeeperId,
            checkedInAt: new Date(startAt.getTime() - 15 * 60_000),
          }));
        }),
      });
    }

    if (fixture.result === 'official' && division.ranking) {
      const medals = ['gold', 'silver', 'bronze'] as const;
      await tx.placement.createMany({
        data: participants.map(({ entryId, rankPosition }) => ({
          eventId,
          divisionId: division.id,
          entryId,
          rank: rankPosition!,
          medalType: medals[rankPosition! - 1] ?? 'none',
          points: [5, 3, 1][rankPosition! - 1] ?? 0,
        })),
        skipDuplicates: true,
      });
    }
  }

  for (const { pinned, ...item } of news) {
    const exists = await tx.news.findFirst({
      where: { eventId, slug: item.slug },
      select: { id: true },
    });
    if (!exists) {
      await tx.news.create({
        data: {
          eventId,
          authorId,
          ...item,
          isPinned: pinned,
          status: 'published',
          publishedAt: fixtureDate('22T08:00'),
        },
      });
    }
  }
}
