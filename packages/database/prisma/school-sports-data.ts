// Public fixture inputs shared with the offline Mock projection. Keep credentials out.
export const schoolId = (group: number, item = 0) =>
  `5c400000-2569-4000-8000-${String(group * 10_000 + item).padStart(12, '0')}`;

export const school = {
  id: schoolId(1),
  slug: 'school-sports-2569',
  name: 'กีฬาสีสัมพันธ์ 2569',
  institutionName: 'โรงเรียนสาธิตสายรุ้ง',
  description: 'การแข่งขันกีฬาสีของโรงเรียนสมมติ เชื่อมความสัมพันธ์ของนักเรียนทั้งสี่สี',
  teamLabel: 'คณะสี',
  startDate: '2026-12-25',
  endDate: '2026-12-27',
  theme: {
    schema_version: 1,
    primary_color: '#155E75',
    secondary_color: '#164E63',
    accent_color: '#F59E0B',
    background_color: '#F0FDFA',
    surface_color: '#FFFFFF',
    font_family: 'Noto Sans Thai',
  },
};

export const schoolTeams = [
  { key: 'red', name: 'สีแดง', shortName: 'RED', colorHex: '#DC2626' },
  { key: 'blue', name: 'สีน้ำเงิน', shortName: 'BLU', colorHex: '#2563EB' },
  { key: 'green', name: 'สีเขียว', shortName: 'GRN', colorHex: '#15803D' },
  { key: 'yellow', name: 'สีเหลือง', shortName: 'YLW', colorHex: '#CA8A04' },
].map((team, i) => ({ ...team, id: schoolId(2, i) }));

export const schoolVenues = [
  { name: 'สนามฟุตบอลโรงเรียน', notes: 'สนามหญ้าข้างอาคารเรียน' },
  { name: 'สนามฟุตซอล', notes: 'ลานกีฬาหลังอาคารเรียน' },
  { name: 'โรงยิมสายรุ้ง', notes: 'สนามวอลเลย์บอลในร่ม' },
  { name: 'ลู่กรีฑา', notes: 'จุดรายงานตัวอยู่หน้าอัฒจันทร์' },
].map((venue, i) => ({ ...venue, id: schoolId(3, i) }));

export const schoolSports = [
  { slug: 'football', name: 'ฟุตบอล', category: 'team', roster: 11, duration: 50 },
  { slug: 'futsal', name: 'ฟุตซอล', category: 'team', roster: 5, duration: 35 },
  { slug: 'volleyball', name: 'วอลเลย์บอล', category: 'team', roster: 6, duration: 45 },
  { slug: 'athletics', name: 'กรีฑา', category: 'individual', roster: 1, duration: 15 },
].map((sport, i) => ({ ...sport, id: schoolId(4, i), venueId: schoolVenues[i]!.id }));

export const schoolDivisions = (
  [
    { sport: 0, name: 'ทีมผสม', format: 'round_robin', scoreType: 'points', rosterStart: 0 },
    { sport: 1, name: 'มัธยมต้น', format: 'round_robin', scoreType: 'points', rosterStart: 0 },
    { sport: 1, name: 'มัธยมปลาย', format: 'round_robin', scoreType: 'points', rosterStart: 8 },
    { sport: 2, name: 'มัธยมต้น', format: 'knockout', scoreType: 'sets', rosterStart: 0 },
    { sport: 2, name: 'มัธยมปลาย', format: 'knockout', scoreType: 'sets', rosterStart: 8 },
    { sport: 3, name: 'วิ่ง 100 เมตร มัธยมต้น', format: 'ranking', scoreType: 'time', rosterStart: 6 },
    {
      sport: 3,
      name: 'วิ่ง 100 เมตร มัธยมปลาย',
      format: 'ranking',
      scoreType: 'time',
      rosterStart: 14,
    },
  ] as const
).map((division, i) => ({
  ...division,
  id: schoolId(5, i),
  scoringConfig:
    division.scoreType === 'sets'
      ? { schema_version: 1, best_of: 3, points_per_set: 25, win_by_margin: 2 }
      : division.scoreType === 'time'
        ? { schema_version: 1, time_direction: 'lowest_wins' }
        : null,
}));

const givenNames = [
  'เมฆา',
  'สายไหม',
  'พายุ',
  'รุ้ง',
  'ธารา',
  'ฟ้าใส',
  'อรุณ',
  'ตะวัน',
  'ต้นกล้า',
  'สายลม',
  'พริม',
  'ใบบัว',
  'จันทร์',
  'ใบบุญ',
  'ข้าวหอม',
  'ภูผา',
];
const familyNames = ['ดาราจำลอง', 'เมฆสมมติ', 'ธารานิทาน', 'แสงสมมติ'];

export const schoolAthletes = schoolTeams.flatMap((team, i) =>
  givenNames.map((name, j) => ({
    id: schoolId(6, i * 16 + j),
    teamId: team.id,
    studentCode: `DEMO-${team.shortName}-${String(j + 1).padStart(2, '0')}`,
    fullName: `${name} ${familyNames[i]}`,
  })),
);

export const schoolEntries = schoolDivisions.flatMap((division, i) =>
  schoolTeams.map((team, j) => {
    const first = j * 16 + division.rosterStart;
    return {
      id: schoolId(7, i * 4 + j),
      divisionId: division.id,
      teamId: team.id,
      seedNumber: j + 1,
      athleteIds: schoolAthletes
        .slice(first, first + schoolSports[division.sport]!.roster)
        .map(({ id }) => id),
      individual: division.format === 'ranking',
    };
  }),
);

type Fixture = {
  division: number;
  number: number;
  round: number;
  teams: readonly number[];
  result: 'official' | 'live_provisional' | 'pending';
  scores?: readonly number[];
  sets?: readonly (readonly [number, number])[];
  final?: number;
  bronze?: number;
  stage?: string;
};

const pairs = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [0, 3],
  [1, 2],
] as const;
const league: Fixture[] = [0, 1, 2].flatMap((division) =>
  pairs.map((teams, i) => {
    const result =
      division === 0 || (division === 1 && i === 0)
        ? 'official'
        : division === 1 && i === 1
          ? 'live_provisional'
          : 'pending';
    return {
      division,
      number: i + 1,
      round: Math.floor(i / 2) + 1,
      teams,
      result,
      scores: result === 'pending' ? undefined : [(i % 3) + 2, i % 2],
    };
  }),
);
const volleyball: Fixture[] = [3, 4].flatMap(
  (division) =>
    [
      {
        division,
        number: 1,
        round: 1,
        teams: [1, 0],
        result: 'official',
        scores: [2, 0],
        sets: [
          [25, 17],
          [25, 20],
        ],
        final: 3,
        bronze: 4,
        stage: 'รอบรองชนะเลิศ',
      },
      {
        division,
        number: 2,
        round: 1,
        teams: [2, 3],
        result: 'official',
        scores: [2, 1],
        sets: [
          [25, 23],
          [20, 25],
          [15, 12],
        ],
        final: 3,
        bronze: 4,
        stage: 'รอบรองชนะเลิศ',
      },
      {
        division,
        number: 3,
        round: 2,
        teams: [1, 2],
        stage: 'รอบชิงชนะเลิศ',
        ...(division === 3
          ? {
              result: 'official',
              scores: [2, 0],
              sets: [
                [25, 21],
                [25, 23],
              ],
            }
          : { result: 'pending' }),
      },
      {
        division,
        number: 4,
        round: 2,
        teams: [0, 3],
        stage: 'รอบชิงอันดับสาม',
        ...(division === 3
          ? {
              result: 'official',
              scores: [0, 2],
              sets: [
                [21, 25],
                [17, 25],
              ],
            }
          : { result: 'pending' }),
      },
    ] satisfies Fixture[],
);

const athletics: Fixture[] = [
  {
    division: 5,
    number: 1,
    round: 1,
    teams: [0, 1, 2, 3],
    result: 'official',
    scores: [13.21, 13.33, 12.91, 13.16],
    stage: 'รอบชิงชนะเลิศ',
  },
  {
    division: 6,
    number: 1,
    round: 1,
    teams: [0, 1, 2, 3],
    result: 'pending',
    stage: 'รอบชิงชนะเลิศ',
  },
];

const matchId = (division: number, number: number) => schoolId(8, division * 10 + number);
const timetable = [
  ...league.filter(({ division }) => division === 0),
  ...volleyball.slice(0, 4),
  athletics[0]!,
  ...league.filter(({ division }) => division === 1),
  ...volleyball.slice(4),
  athletics[1]!,
  ...league.filter(({ division }) => division === 2),
];

export const schoolMatches = timetable.map((fixture, i) => {
  const division = schoolDivisions[fixture.division]!;
  const { venueId, duration } = schoolSports[division.sport]!;
  const startAt = new Date(
    Date.parse('2026-12-25T08:00:00+07:00') +
      Math.floor(i / 10) * 86_400_000 +
      (i % 10) * 3_600_000,
  ).toISOString();
  const ranks =
    fixture.result === 'official'
      ? fixture.scores!.map(
          (score) =>
            1 +
            fixture.scores!.filter((other) =>
              division.scoreType === 'time' ? other < score : other > score,
            ).length,
        )
      : [];
  return {
    ...fixture,
    id: matchId(fixture.division, fixture.number),
    divisionId: division.id,
    venueId,
    duration,
    startAt,
    endAt: new Date(Date.parse(startAt) + duration * 60_000).toISOString(),
    status:
      fixture.result === 'official'
        ? ('finished' as const)
        : fixture.result === 'live_provisional'
          ? ('live' as const)
          : ('scheduled' as const),
    nextMatchId: fixture.final ? matchId(fixture.division, fixture.final) : null,
    loserNextMatchId: fixture.bronze ? matchId(fixture.division, fixture.bronze) : null,
    participants: fixture.teams.map((team, slot) => ({
      entryId: schoolEntries[fixture.division * 4 + team]!.id,
      teamId: schoolTeams[team]!.id,
      slot: slot + 1,
      score: fixture.scores?.[slot],
      rank: ranks[slot],
      periods: fixture.sets?.map((set, j) => ({ label: String(j + 1), value: set[slot]! })),
    })),
  };
});

const footballWins = schoolTeams
  .map((_, team) => ({
    team,
    wins: schoolMatches.filter(
      (match) =>
        match.division === 0 &&
        match.participants.some((p) => p.teamId === schoolTeams[team]!.id && p.rank === 1),
    ).length,
  }))
  .sort((a, b) => b.wins - a.wins);
const volleyballPlaces = [3, 4].flatMap((number) =>
  schoolMatches
    .find((match) => match.division === 3 && match.number === number)!
    .participants.map((p) => ({ entryId: p.entryId, rank: p.rank! + (number === 4 ? 2 : 0) })),
);
const placeInputs = [
  ...footballWins.map(({ team }, i) => ({ entryId: schoolEntries[team]!.id, rank: i + 1 })),
  ...volleyballPlaces,
  ...schoolMatches
    .find((match) => match.division === 5)!
    .participants.map(({ entryId, rank }) => ({ entryId, rank: rank! })),
];

export const schoolPlacements = placeInputs.map(({ entryId, rank }, i) => ({
  id: schoolId(9, i),
  divisionId: schoolEntries.find(({ id }) => id === entryId)!.divisionId,
  entryId,
  rank,
  medalType: (['gold', 'silver', 'bronze'] as const)[rank - 1] ?? ('none' as const),
  points: [5, 3, 1][rank - 1] ?? 0,
}));

export const schoolAnnouncements = [
  {
    slug: 'opening-day',
    title: 'กำหนดการเปิดงานกีฬาสีสัมพันธ์',
    content: '<p>พบกันที่สนามฟุตบอลโรงเรียนในเช้าวันที่ 25 ธันวาคม ตรวจสอบตารางและสนามก่อนออกเดินทาง</p>',
    isPinned: true,
  },
  {
    slug: 'check-in',
    title: 'รายงานตัวก่อนลงสนาม',
    content: '<p>ผู้เข้าแข่งขันรายงานตัวที่สนามของตนเองล่วงหน้า 30 นาที พร้อมแจ้งชื่อคณะสีแก่เจ้าหน้าที่</p>',
    isPinned: false,
  },
].map((article, i) => ({
  ...article,
  id: schoolId(10, i),
  category: 'ประกาศ',
  publishedAt: '2026-12-23T02:00:00.000Z',
}));

export const schoolMemberships = [
  { account: 'eventadmin', mock: 'event-admin', role: 'event_admin', teamId: null },
  { account: 'scorekeeper', mock: 'school-scorekeeper', role: 'scorekeeper', teamId: null },
  {
    account: 'teammanager',
    mock: 'team-manager',
    role: 'team_manager',
    teamId: schoolTeams[0]!.id,
  },
  {
    account: 'schoolmanager',
    mock: 'school-manager',
    role: 'team_manager',
    teamId: schoolTeams[1]!.id,
  },
  {
    account: 'schoolmanager',
    mock: 'school-manager',
    role: 'team_manager',
    teamId: schoolTeams[2]!.id,
  },
] as const;

export const schoolAssets = {
  banner: {
    path: 'images/auth-stadium.webp',
    key: `events/${school.id}/branding/hero_banner/stadium.webp`,
  },
  teams: schoolTeams.map(({ key }) => ({
    path: `school-sports/${key}.png`,
    key: `events/${school.id}/teams/logos/${key}.png`,
  })),
};
