import {
  AdapterError,
  type BracketSlot,
  type CreateBracketMatch,
  type CreateScheduleMatch,
  type EventData,
  type ManagementData,
  type Match,
  type ScoreValue,
  type Session,
  type SetupKind,
  type SetupRecordInput,
  type SetupRecords,
  type SportEvent,
  type UpdateBracketMatch,
  type UpdateScheduleMatch,
  type VersportAdapter,
} from './contracts';
import { createMockAuth } from './auth/mock';
import { schoolSportsFixture } from './fixtures/school-sports.generated';
import { invalidThemeDates, newsCommandSchema, type NewsStatus } from './event-admin/contracts';
import { opaqueHex } from './theme';
import { defaultTieBreakers, validateDivision } from './division-config';
import { activeEntryLimit, validateEntry, validateTeam } from './team-entry-config';
import { validateVenue } from './venue-config';
import { createMemberMock } from './event-admin/member-mock';
import { createResultMock } from './event-admin/result-mock';
import { resultProtected } from './event-admin/result-model';
import { tallyPlacements } from './event-admin/placement-mock';
import {
  medalForRank,
  placementEntryId,
  placementReadiness,
  validatePlacementInputs,
} from './event-admin/placement-model';
import {
  bracketEdges,
  bracketEntryLimit,
  bracketFixture,
  bracketLocked,
  bracketProjection,
  parseBracketCommand,
  validateBracketGraph,
} from './event-admin/bracket-model';
import {
  eligibleScheduleEntries,
  parseScheduleCommand,
  scheduleCollisions,
  ScheduleConflict,
  scheduleLocked,
  scheduleNumbers,
} from './event-admin/schedule-model';
import { findPlatformFixture } from './super-admin/mock';

import {
  bracketDivision,
  bracketEvent,
  bracketMatches,
  bracketSport,
  bracketTeams,
  bracketVenue,
} from './competition-fixtures';

const eventDate = '2026-12-07T07:00:00.000Z';
const demoEvents: SportEvent[] = [
  {
    slug: 'npru-games',
    title: 'NPRU Sport Games',
    shortTitle: 'NPRU GAMES',
    institution: 'มหาวิทยาลัยราชภัฏนครปฐม',
    startsAt: eventDate,
    endsAt: '2026-12-10T10:00:00.000Z',
    teamLabel: 'คณะ',
    status: 'active',
    visibility: 'public',
    theme: { preset: 'Athletic', mode: 'dark' },
  },
  {
    slug: 'university-cup',
    title: 'University Cup',
    institution: 'มหาวิทยาลัยตัวอย่าง',
    teamLabel: 'ทีม',
    status: 'active',
    visibility: 'public',
    theme: { preset: 'Sport Tech', mode: 'light' },
  },
  {
    slug: 'npru-games-2568',
    title: 'NPRU Games 2568',
    institution: 'มหาวิทยาลัยราชภัฏนครปฐม',
    teamLabel: 'คณะ',
    status: 'archived',
    visibility: 'public',
    theme: { preset: 'Athletic', mode: 'dark' },
  },
  {
    slug: 'draft-demo',
    title: 'งานฉบับร่าง (จำลอง)',
    institution: 'มหาวิทยาลัยตัวอย่าง',
    teamLabel: 'ทีม',
    status: 'draft',
    visibility: 'public',
    theme: { preset: 'Future', mode: 'light' },
  },
  {
    slug: 'suspended-demo',
    title: 'งานที่ระงับ (จำลอง)',
    institution: 'มหาวิทยาลัยตัวอย่าง',
    teamLabel: 'ทีม',
    status: 'suspended',
    visibility: 'public',
    theme: { preset: 'Future', mode: 'light' },
  },
  {
    slug: 'private-demo',
    title: 'งานภายใน (จำลอง)',
    institution: 'มหาวิทยาลัยตัวอย่าง',
    teamLabel: 'ทีม',
    status: 'active',
    visibility: 'private',
    theme: { preset: 'Future', mode: 'light' },
  },
  bracketEvent,
  schoolSportsFixture.event,
];

const seeds: { [K in SetupKind]: SetupRecords[K][] } = {
  sports: [
    {
      id: 'football',
      slug: 'football',
      name: 'ฟุตบอลชาย',
      description: 'การแข่งขันฟุตบอลระหว่างคณะ',
      venueId: 'venue-01',
      active: true,
      quota: 16,
      ruleUrl: '',
    },
    {
      id: 'volleyball',
      slug: 'volleyball',
      name: 'วอลเลย์บอลชาย',
      description: 'การแข่งขันวอลเลย์บอลระหว่างคณะ',
      venueId: 'venue-02',
      active: true,
      quota: 16,
      ruleUrl: '',
    },
    {
      id: 'basketball',
      slug: 'basketball',
      name: 'บาสเกตบอล',
      description: 'การแข่งขันบาสเกตบอลระหว่างคณะ',
      venueId: 'venue-03',
      active: true,
      quota: 12,
      ruleUrl: '',
    },
    {
      id: 'running',
      slug: 'running',
      name: 'วิ่งผลัด',
      description: 'การแข่งขันวิ่งผลัด',
      venueId: 'venue-01',
      active: true,
      quota: 8,
      ruleUrl: '',
    },
    {
      id: 'esports',
      slug: 'esports',
      name: 'อีสปอร์ต',
      description: 'การแข่งขันอีสปอร์ต',
      venueId: 'venue-03',
      active: true,
      quota: 8,
      ruleUrl: '',
    },
  ],
  divisions: [
    {
      id: 'football-open',
      name: 'รุ่นทั่วไป',
      sportId: 'football',
      format: 'knockout',
      scoreType: 'points',
      thirdPlace: 'shared',
    },
    {
      id: 'volleyball-open',
      name: 'รุ่นทั่วไป',
      sportId: 'volleyball',
      format: 'knockout',
      scoreType: 'sets',
      thirdPlace: 'single',
      scoringConfig: {
        schema_version: 1,
        win_points: 3,
        draw_points: 1,
        loss_points: 0,
        allow_draw: false,
        best_of: 3,
      },
    },
    {
      id: 'basketball-open',
      name: 'รุ่นทั่วไป',
      sportId: 'basketball',
      format: 'knockout',
      scoreType: 'points',
      thirdPlace: 'shared',
    },
    {
      id: 'running-open',
      name: 'รุ่นทั่วไป',
      sportId: 'running',
      format: 'knockout',
      scoreType: 'time',
      thirdPlace: 'single',
    },
    {
      id: 'esports-open',
      name: 'รุ่นทั่วไป',
      sportId: 'esports',
      format: 'group_knockout',
      scoreType: 'esports',
      thirdPlace: 'shared',
    },
  ],
  teams: [
    {
      id: 'sci',
      name: 'วิทยาศาสตร์',
      abbreviation: 'SCI',
      description: 'คณะวิทยาศาสตร์และเทคโนโลยี',
      color: '#366CF0',
      logoUrl: '/logoBranchFaculty/Science%20and%20Technology.jpg',
    },
    {
      id: 'edu',
      name: 'ครุศาสตร์',
      abbreviation: 'EDU',
      description: 'คณะครุศาสตร์',
      color: '#D83D48',
      logoUrl: '/logoBranchFaculty/education.png',
    },
    {
      id: 'hum',
      name: 'มนุษยศาสตร์',
      abbreviation: 'HUM',
      description: 'คณะมนุษยศาสตร์และสังคมศาสตร์',
      color: '#9770DF',
      logoUrl: '/logoBranchFaculty/Humanities.jpg',
    },
    {
      id: 'mgt',
      name: 'วิทยาการจัดการ',
      abbreviation: 'MGT',
      description: 'คณะวิทยาการจัดการ',
      color: '#007752',
      logoUrl: '/logoBranchFaculty/Management%20Science.jpg',
    },
  ],
  venues: [
    {
      id: 'venue-01',
      name: 'สนาม 01',
      notes: 'สนามกีฬากลาง',
      latitude: 13.833,
      longitude: 100.034,
      mapUrl: '',
    },
    { id: 'venue-02', name: 'สนาม 02', notes: 'อาคารกีฬาในร่ม', mapUrl: '' },
    { id: 'venue-03', name: 'สนาม 03', notes: 'อาคารกิจกรรม', mapUrl: '' },
  ],
  news: [
    {
      id: 'daily-schedule',
      slug: 'daily-schedule',
      name: 'กำหนดการแข่งขันประจำวัน',
      category: 'ประกาศ',
      summary: 'ตรวจสอบเวลาและสนามก่อนเข้าชมการแข่งขัน',
      body: 'ตรวจสอบเวลาและสนามล่าสุดในหน้าตารางการแข่งขัน กรุณามาถึงสนามก่อนเริ่มการแข่งขัน',
      status: 'published',
      pinned: true,
      publishedAt: eventDate,
    },
    {
      id: 'welcome',
      slug: 'welcome',
      name: 'เตรียมความพร้อมก่อนการแข่งขัน',
      category: 'ประชาสัมพันธ์',
      summary: 'ร่วมเชียร์ทีมของคุณ',
      body: 'ขอเชิญร่วมชมการแข่งขันและให้กำลังใจนักกีฬา',
      status: 'published',
      pinned: false,
      publishedAt: '2026-12-06T07:00:00.000Z',
    },
    {
      id: 'visitor-guidelines',
      slug: 'visitor-guidelines',
      name: 'แนวทางการเข้าชมการแข่งขัน',
      category: 'ประกาศ',
      summary: 'ตรวจสอบสนามก่อนเดินทาง',
      body: 'โปรดติดตามประกาศที่สนามและปฏิบัติตามคำแนะนำของเจ้าหน้าที่',
      status: 'published',
      pinned: false,
      publishedAt: '2026-12-05T07:00:00.000Z',
    },
    {
      id: 'future-news',
      slug: 'future-news',
      name: 'ข่าวตั้งเวลา (จำลอง)',
      category: 'ประกาศ',
      summary: '',
      body: 'ตัวอย่างข่าวที่ยังไม่เผยแพร่',
      status: 'scheduled',
      pinned: true,
      publishedAt: '2099-12-31T07:00:00.000Z',
    },
    {
      id: 'internal',
      slug: 'internal',
      name: 'ร่างประกาศภายใน',
      category: 'ประกาศ',
      summary: '',
      body: 'ตัวอย่างร่างข่าว',
      status: 'draft',
      pinned: false,
      publishedAt: '',
    },
  ],
  entries: [
    {
      id: 'football-sci',
      name: 'วิทยาศาสตร์',
      teamId: 'sci',
      divisionId: 'football-open',
      seedNumber: 1,
    },
    {
      id: 'football-edu',
      name: 'ครุศาสตร์',
      teamId: 'edu',
      divisionId: 'football-open',
      seedNumber: 2,
    },
    {
      id: 'football-hum',
      name: 'มนุษยศาสตร์',
      teamId: 'hum',
      divisionId: 'football-open',
      status: 'withdrawn',
    },
    {
      id: 'football-mgt',
      name: 'วิทยาการจัดการ',
      teamId: 'mgt',
      divisionId: 'football-open',
      status: 'withdrawn',
    },
    { id: 'running-sci', name: 'วิทยาศาสตร์', teamId: 'sci', divisionId: 'running-open' },
    { id: 'running-hum', name: 'มนุษยศาสตร์', teamId: 'hum', divisionId: 'running-open' },
  ],
  members: [
    {
      id: 'scorekeeper',
      userId: 'limited',
      username: 'limited',
      name: 'ผู้บันทึกคะแนนตัวอย่าง',
      email: 'limited@example.test',
      role: 'scorekeeper',
      active: true,
      sportIds: ['football', 'volleyball', 'running', 'esports'],
    },
    {
      id: 'team-manager',
      userId: 'team-manager',
      username: 'team-manager',
      name: 'ผู้จัดการทีมตัวอย่าง',
      email: 'team-manager@example.test',
      role: 'team_manager',
      active: true,
      sportIds: [],
      teamId: 'sci',
    },
    {
      id: 'event-admin',
      userId: 'event-admin',
      username: 'event-admin',
      name: 'ผู้ดูแลงานตัวอย่าง',
      email: 'event-admin@example.test',
      role: 'event_admin',
      active: true,
      sportIds: [],
    },
  ],
  placements: [
    { id: 'placement-1', name: 'วิทยาศาสตร์', divisionId: 'football-open', teamId: 'sci', rank: 1 },
    { id: 'placement-2', name: 'ครุศาสตร์', divisionId: 'football-open', teamId: 'edu', rank: 2 },
    { id: 'placement-3', name: 'มนุษยศาสตร์', divisionId: 'football-open', teamId: 'hum', rank: 3 },
    {
      id: 'placement-4',
      name: 'วิทยาการจัดการ',
      divisionId: 'football-open',
      teamId: 'mgt',
      rank: 3,
    },
  ],
};

const score = (home: number, away: number): ScoreValue => ({ type: 'points', home, away });
const commonMatch = {
  divisionId: 'football-open',
  venueId: 'venue-01',
  round: 'รอบรองชนะเลิศ',
  duration: 60,
  version: 4,
  locked: false,
  resultStatus: 'pending',
  score: null,
  scoreDisplay: null,
} as const;
const matches: Match[] = [
  {
    ...commonMatch,
    id: 'M01',
    homeId: 'sci',
    awayId: 'edu',
    startsAt: eventDate,
    matchStatus: 'finished',
    resultStatus: 'verified',
    score: score(2, 1),
    scoreDisplay: '2 : 1',
    updatedAt: '2026-12-07T08:30:00.000Z',
  },
  {
    ...commonMatch,
    id: 'M02',
    homeId: 'hum',
    awayId: 'mgt',
    startsAt: '2026-12-07T08:00:00Z',
    venueId: 'venue-02',
    matchStatus: 'scheduled',
  },
  {
    ...commonMatch,
    id: 'M03',
    homeId: '',
    awayId: '',
    startsAt: '2026-12-07T10:00:00Z',
    round: 'รอบชิงชนะเลิศ',
    matchStatus: 'scheduled',
  },
  {
    ...commonMatch,
    id: 'M04',
    divisionId: 'volleyball-open',
    venueId: 'venue-02',
    homeId: 'sci',
    awayId: 'edu',
    startsAt: eventDate,
    matchStatus: 'live',
    resultStatus: 'live_provisional',
    score: {
      type: 'sets',
      sets: [
        { home: 25, away: 20 },
        { home: 21, away: 25 },
        { home: 15, away: 10 },
      ],
    },
    scoreDisplay: '2 : 1',
  },
  {
    ...commonMatch,
    id: 'M05',
    divisionId: 'running-open',
    homeId: 'sci',
    awayId: 'hum',
    startsAt: '2026-12-07T09:00:00Z',
    matchStatus: 'finished',
    resultStatus: 'submitted',
    reportedBy: 'ผู้บันทึกคะแนนตัวอย่าง',
    score: { type: 'time', homeSeconds: 54.6, awaySeconds: 56.1 },
    scoreDisplay: '54.6 : 56.1',
  },
  {
    ...commonMatch,
    id: 'M06',
    divisionId: 'esports-open',
    venueId: 'venue-03',
    homeId: 'mgt',
    awayId: 'edu',
    startsAt: '2026-12-07T09:30:00Z',
    matchStatus: 'finished',
    score: { type: 'esports', home: 0, away: 0, map: 'Map 1' },
    scoreDisplay: '0 : 0',
  },
  {
    ...commonMatch,
    id: 'M07',
    homeId: 'sci',
    awayId: 'mgt',
    startsAt: '2026-12-08T07:00:00Z',
    matchStatus: 'finished',
    resultStatus: 'official',
    locked: true,
    score: score(1, 0),
    scoreDisplay: '1 : 0',
    verifiedBy: 'ผู้ดูแลงานตัวอย่าง',
  },
  {
    ...commonMatch,
    id: 'M08',
    divisionId: 'basketball-open',
    venueId: 'venue-03',
    homeId: 'sci',
    awayId: 'mgt',
    startsAt: null,
    matchStatus: 'postponed',
  },
  {
    ...commonMatch,
    id: 'M09',
    divisionId: 'basketball-open',
    venueId: 'venue-03',
    homeId: 'sci',
    awayId: 'edu',
    startsAt: '2026-12-07T07:30:00Z',
    matchStatus: 'finished',
    resultStatus: 'official',
    locked: true,
    score: score(56, 42),
    scoreDisplay: '56 : 42',
  },
  {
    ...commonMatch,
    id: 'B01',
    divisionId: 'basketball-open',
    venueId: 'venue-03',
    homeId: 'sci',
    awayId: '',
    startsAt: null,
    matchStatus: 'scheduled',
  },
  {
    ...commonMatch,
    id: 'M10',
    divisionId: 'basketball-open',
    venueId: 'venue-03',
    homeId: 'sci',
    awayId: 'edu',
    startsAt: '2026-12-06T08:00:00Z',
    matchStatus: 'cancelled',
  },
];

const bracket: BracketSlot[] = [
  {
    matchId: 'M01',
    label: 'รอบรองชนะเลิศ',
    home: 'วิทยาศาสตร์',
    away: 'ครุศาสตร์',
    nextMatchId: 'M03',
    nextSlot: 'home',
  },
  {
    matchId: 'M02',
    label: 'รอบรองชนะเลิศ',
    home: 'มนุษยศาสตร์',
    away: 'วิทยาการจัดการ',
    nextMatchId: 'M03',
    nextSlot: 'away',
  },
  { matchId: 'M03', label: 'รอบชิงชนะเลิศ', home: 'รอผู้ชนะ M01', away: 'รอผู้ชนะ M02', nextMatchId: '' },
  {
    matchId: 'B01',
    label: 'รอบรองชนะเลิศ',
    home: 'วิทยาศาสตร์',
    away: '',
    nextMatchId: '',
    bye: true,
  },
];

interface FixtureEvent {
  event: SportEvent;
  records: typeof seeds;
  matches: Match[];
  deletedNews?: Map<string, string>;
  deletedSports?: Set<string>;
  athleteTeamIds?: readonly string[];
  rosterEntryIds?: readonly string[];
  standings?: EventData['standingsByDivision'];
}

function makeFixture(event: SportEvent): FixtureEvent {
  if (event.slug === schoolSportsFixture.event.slug) return structuredClone(schoolSportsFixture);
  if (event.slug === bracketEvent.slug) {
    return {
      event,
      records: structuredClone({
        sports: [bracketSport],
        divisions: [bracketDivision],
        venues: [bracketVenue],
        teams: bracketTeams,
        news: [],
        entries: [],
        members: [],
        placements: [],
      }),
      matches: structuredClone(
        bracketMatches.map(({ match, slot }) => bracketFixture(match, slot)),
      ),
    };
  }
  return {
    event,
    records: structuredClone(
      event.slug === 'npru-games'
        ? seeds
        : {
            news: [],
            sports: [],
            divisions: [],
            teams: [],
            entries: [],
            venues: [],
            members: [],
            placements: [],
          },
    ),
    matches:
      event.slug === 'npru-games'
        ? structuredClone(
            matches.map((match) => {
              const slot = bracket.find(({ matchId }) => matchId === match.id);
              return slot ? bracketFixture(match, slot) : match;
            }),
          )
        : [],
    ...(event.slug === 'npru-games'
      ? { athleteTeamIds: ['edu'], rosterEntryIds: ['football-sci'] }
      : {}),
  };
}

const fixtures = new Map(
  demoEvents.map((event) => [event.slug, makeFixture(structuredClone(event))]),
);
const allowed = [
  { slug: 'npru-games', audience: 'manage', label: 'ดูแลงานกีฬา' },
  { slug: 'npru-games', audience: 'scorekeeper', label: 'บันทึกคะแนน' },
  { slug: 'npru-games', audience: 'team-manager', label: 'จัดการทีม' },
  { slug: 'university-cup', audience: 'manage', label: 'ดูแลงาน University Cup' },
  { slug: 'npru-games-2568', audience: 'manage', label: 'ดูแลงาน NPRU Games 2568' },
  { slug: '', audience: 'super-admin', label: 'ดูแลระบบ' },
] satisfies Session['workspaces'];
export const mockAuth = createMockAuth(allowed, (username, baseline) => {
  const managed = username === 'limited' || username === 'team-manager';
  const workspaces = (
    managed
      ? baseline.filter(({ audience }) => audience === 'manage' || audience === 'super-admin')
      : baseline.filter(({ audience }) => audience !== 'scorekeeper')
  ).filter(({ audience }) => audience !== 'team-manager');
  for (const [slug, source] of fixtures) {
    for (const member of source.records.members) {
      if (member.username !== username || !member.active) continue;
      const audience =
        member.role === 'event_admin'
          ? 'manage'
          : member.role === 'team_manager'
            ? 'team-manager'
            : 'scorekeeper';
      if (
        !workspaces.some((workspace) => workspace.slug === slug && workspace.audience === audience)
      )
        workspaces.push({
          slug,
          audience,
          label:
            allowed.find((item) => item.slug === slug && item.audience === audience)?.label ??
            source.event.title,
        });
    }
  }
  return workspaces.map((workspace) => {
    const source = fixtures.get(workspace.slug);
    if (!source) return workspace;
    const { event, records } = source;
    const teamIds = new Set(
      workspace.audience === 'team-manager'
        ? records.members
            .filter(
              (member) =>
                member.username === username && member.active && member.role === 'team_manager',
            )
            .map(({ teamId }) => teamId)
        : [],
    );
    const teamNames = records.teams.filter(({ id }) => teamIds.has(id)).map(({ name }) => name);
    return {
      ...workspace,
      eventName: event.title,
      institutionName: event.institution,
      eventStatus: event.status,
      ...(teamNames.length ? { teamName: teamNames[0], teamNames } : {}),
    };
  });
});
const newsReceipts = new Map<string, NewsStatus | 'deleted'>();
let receiptEpoch = mockAuth.session.getSnapshot().epoch;
mockAuth.session.subscribe(() => {
  const nextEpoch = mockAuth.session.getSnapshot().epoch;
  if (receiptEpoch !== nextEpoch) {
    newsReceipts.clear();
    receiptEpoch = nextEpoch;
  }
});

function fail(
  code: ConstructorParameters<typeof AdapterError>[0],
  message: string,
  fields?: string[],
): never {
  throw new AdapterError(code, message, fields);
}

function requireSession() {
  const activeSession = mockAuth.session.current();
  if (!activeSession) fail('UNAUTHENTICATED', 'กรุณาเข้าสู่ระบบเพื่อเปิดพื้นที่ทำงาน');
  if (activeSession.mustChangePassword) fail('FORBIDDEN', 'กรุณาเปลี่ยนรหัสผ่านก่อนเปิดพื้นที่ทำงาน');
  return activeSession;
}

function fixture(slug: string): FixtureEvent {
  const value = fixtures.get(slug);
  if (!value) fail('NOT_FOUND', 'ไม่พบงานกีฬา');
  return value;
}

function scoped(slug: string, audience: Session['workspaces'][number]['audience'], write = false) {
  if (
    !mockAuth
      .workspacesFor(requireSession().username)
      .some((x) => x.slug === slug && x.audience === audience)
  ) {
    fail('FORBIDDEN', 'บัญชีนี้ไม่มีสิทธิ์เข้าถึงพื้นที่ดังกล่าว');
  }
  if (audience === 'super-admin') return;
  const value = fixture(slug);
  if (write && ['archived', 'suspended'].includes(value.event.status))
    fail('FORBIDDEN', 'พื้นที่นี้เปิดให้อ่านอย่างเดียว');
  return value;
}

function mockScope(
  slug: string,
  audience: 'manage' | 'scorekeeper' | 'team-manager',
  write = false,
) {
  scoped(slug, audience, write);
  return fixture(slug);
}

function publicListing(event: SportEvent) {
  return event.visibility === 'public' && ['active', 'archived'].includes(event.status);
}

function projection(source: FixtureEvent, isPublic = false): EventData {
  const { news, sports, divisions, teams, venues, entries } = source.records;
  const now = Date.now();
  const currentNews = news.filter((item) => !source.deletedNews?.has(item.id));
  if (source.event.status === 'active') {
    for (const item of currentNews) {
      if (item.status === 'scheduled' && Date.parse(item.publishedAt) <= now)
        item.status = 'published';
    }
  }
  const visibleSports = sports.filter(
    (sport) => !source.deletedSports?.has(sport.id) && (!isPublic || sport.active),
  );
  const visibleDivisions = isPublic
    ? divisions.filter((division) => visibleSports.some((sport) => sport.id === division.sportId))
    : divisions;
  const placements = source.records.placements.filter(({ divisionId }) =>
    visibleDivisions.some(({ id }) => id === divisionId),
  );
  const placementsByDivision = Object.fromEntries(
    visibleDivisions.map(({ id }) => [
      id,
      placements.filter(({ divisionId }) => divisionId === id).sort((a, b) => a.rank - b.rank),
    ]),
  );
  return structuredClone({
    event: source.event,
    sports: isPublic
      ? visibleSports.map(
          ({ contactInfo: _contactInfo, rulebookMetadata: _metadata, ...sport }) => sport,
        )
      : visibleSports,
    divisions: visibleDivisions,
    teams,
    venues,
    entries: entries
      .filter((entry) => visibleDivisions.some((division) => division.id === entry.divisionId))
      .map((entry) => ({
        ...entry,
        name: teams.find(({ id }) => id === entry.teamId)?.name ?? entry.name,
        status: entry.status ?? 'active',
      })),
    news: isPublic
      ? currentNews.filter(
          (item) => item.status === 'published' && Date.parse(item.publishedAt) <= now,
        )
      : currentNews,
    matches: source.matches
      .filter((match) => visibleDivisions.some((d) => d.id === match.divisionId))
      .map((match) =>
        isPublic
          ? {
              ...match,
              entries: undefined,
              reportedBy: undefined,
              verifiedBy: undefined,
              reportedById: undefined,
              selfVerified: undefined,
              winnerEntryId: undefined,
              loserEntryId: undefined,
              exceptionReason: undefined,
            }
          : match,
      ),
    bracket: bracketProjection(
      source.matches.filter(({ divisionId }) =>
        visibleDivisions.some(({ id }) => id === divisionId),
      ),
      teams,
    ),
    medals: tallyPlacements(source.records.placements, teams),
    ...(isPublic && source.standings ? { standingsByDivision: source.standings } : {}),
    ...(isPublic ? { placementsByDivision } : {}),
    medalsByDivision: Object.fromEntries(
      Object.entries(placementsByDivision).map(([id, rows]) => [
        id,
        tallyPlacements(
          rows,
          teams.filter((team) => rows.some(({ teamId }) => teamId === team.id)),
        ),
      ]),
    ),
  });
}

function matchFor(source: FixtureEvent, matchId: string) {
  const match = source.matches.find((item) => item.id === matchId);
  if (!match) fail('NOT_FOUND', 'ไม่พบการแข่งขัน');
  return match;
}

function buildScheduleMatch(
  source: FixtureEvent,
  command: CreateScheduleMatch | UpdateScheduleMatch,
  current?: Match,
) {
  if (current && scheduleLocked(current)) fail('CONFLICT', 'แมตช์นี้เปิดให้อ่านอย่างเดียว');
  const input = parseScheduleCommand(command, current);
  const divisionId = current?.divisionId ?? ('divisionId' in input ? String(input.divisionId) : '');
  const division = source.records.divisions.find(({ id }) => id === divisionId);
  if (!division) fail('NOT_FOUND', 'ไม่พบรุ่นการแข่งขันในงานนี้');
  const sport = requireDivisionSport(source, division.sportId);
  if (!current && !sport.active) fail('VALIDATION', 'ชนิดกีฬานี้ไม่ได้เปิดใช้งาน');
  const venueId = input.venueId === undefined ? (current?.venueId ?? '') : (input.venueId ?? '');
  if (venueId && !source.records.venues.some(({ id }) => id === venueId)) {
    fail('VALIDATION', 'สนามแข่งขันต้องอยู่ในงานนี้', ['venueId']);
  }

  let homeId = current?.homeId ?? '';
  let awayId = current?.awayId ?? '';
  if (input.entries) {
    if (new Set(input.entries.map(({ slot }) => slot)).size !== input.entries.length) {
      fail('VALIDATION', 'ตำแหน่งคู่แข่งขันซ้ำกัน', ['entries']);
    }
    const eligible = eligibleScheduleEntries(
      source.records.entries,
      source.records.teams,
      divisionId,
    );
    const teamForSlot = (slot: number) => {
      const selection = input.entries?.find((entry) => entry.slot === slot);
      if (!selection) return '';
      const entry = eligible.find(({ id }) => id === selection.entryId);
      if (!entry) fail('VALIDATION', 'เลือกรายการสมัครที่ใช้งานอยู่ในรุ่นนี้', ['entries']);
      return entry.teamId;
    };
    homeId = teamForSlot(1);
    awayId = teamForSlot(2);
    if (homeId && homeId === awayId) fail('VALIDATION', 'เลือกคู่แข่งขันคนละทีม', ['entries']);
  }

  const numbers = current && scheduleNumbers(current);
  const roundNumber = input.roundNumber ?? numbers?.roundNumber ?? 1;
  const match: Match = {
    ...(current ?? { resultStatus: 'pending', score: null, scoreDisplay: null, locked: false }),
    id: current?.id ?? `M-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    divisionId,
    roundNumber,
    matchNumber: input.matchNumber ?? numbers?.matchNumber ?? 1,
    round: current && roundNumber === numbers?.roundNumber ? current.round : `รอบที่ ${roundNumber}`,
    homeId,
    awayId,
    entries:
      input.entries?.map(
        (entry) =>
          current?.entries?.find(
            ({ slot, entryId }) => slot === entry.slot && entryId === entry.entryId,
          ) ?? entry,
      ) ?? current?.entries,
    venueId,
    startsAt:
      input.startAt === undefined
        ? (current?.startsAt ?? null)
        : input.startAt
          ? new Date(input.startAt).toISOString()
          : null,
    duration: input.durationMinutes ?? current?.duration ?? 60,
    matchStatus: input.status ?? current?.matchStatus ?? 'scheduled',
    version: (current?.version ?? 0) + 1,
  };
  return match;
}

function withMatches(matches: Match[], ...updates: Match[]) {
  const next = [...matches];
  for (const update of updates) storeRecord(next, update);
  return next;
}

function assertScheduleAvailable(match: Match, matches: Match[]) {
  const collisions = scheduleCollisions(match, matches);
  if (collisions.length) throw new ScheduleConflict(collisions);
}

function writeScheduleMatch(
  source: FixtureEvent,
  command: CreateScheduleMatch | UpdateScheduleMatch,
  current?: Match,
) {
  if (
    current?.bracketConfigured &&
    command.entries !== undefined &&
    bracketLocked(current, source.matches)
  ) {
    fail('CONFLICT', 'แมตช์ปลายทางเปิดให้อ่านอย่างเดียว');
  }
  const match = buildScheduleMatch(source, command, current);
  assertScheduleAvailable(match, source.matches);
  const next = withMatches(source.matches, match);
  if (match.bracketConfigured && command.entries !== undefined) validateBracketGraph(next);
  source.matches = next;
}

function writeBracketMatch(
  source: FixtureEvent,
  command: CreateBracketMatch | UpdateBracketMatch,
  current?: Match,
) {
  if (current && bracketLocked(current, source.matches)) {
    fail('CONFLICT', 'แมตช์หรือแมตช์ปลายทางเปิดให้อ่านอย่างเดียว');
  }
  const {
    stage,
    groupName,
    isBye,
    nextMatchId,
    nextSlot,
    loserNextMatchId,
    loserNextSlot,
    ...schedule
  } = parseBracketCommand(command, Boolean(current));
  const match = buildScheduleMatch(source, schedule, current);
  const eligible = eligibleScheduleEntries(
    source.records.entries,
    source.records.teams,
    match.divisionId,
  );
  if (eligible.length > bracketEntryLimit)
    fail('VALIDATION', 'สายแข่งขันรองรับรายการสมัครที่ใช้งานได้ไม่เกิน 32 รายการ');
  if (current && isBye !== undefined && isBye !== Boolean(current.isBye)) {
    fail('VALIDATION', 'กำหนด Bye ได้เมื่อสร้างแมตช์ใหม่เท่านั้น');
  }
  Object.assign(match, {
    bracketConfigured: true,
    stage: stage === undefined ? (current?.stage ?? null) : stage,
    groupName: groupName === undefined ? (current?.groupName ?? null) : groupName,
    isBye: isBye ?? current?.isBye ?? false,
    nextMatchId: nextMatchId === undefined ? (current?.nextMatchId ?? null) : nextMatchId,
    nextSlot: nextSlot === undefined ? (current?.nextSlot ?? null) : nextSlot,
    loserNextMatchId:
      loserNextMatchId === undefined ? (current?.loserNextMatchId ?? null) : loserNextMatchId,
    loserNextSlot: loserNextSlot === undefined ? (current?.loserNextSlot ?? null) : loserNextSlot,
  });

  const previous = new Map(current ? bracketEdges(current).map((edge) => [edge.kind, edge]) : []);
  for (const edge of bracketEdges(match)) {
    const prior = previous.get(edge.kind);
    if (edge.id === prior?.id && edge.slot === prior?.slot) continue;
    const protectedTarget = source.matches.find(
      (item) =>
        item.divisionId === match.divisionId &&
        (item.id === edge.id || item.id === prior?.id) &&
        bracketLocked(item, source.matches),
    );
    if (protectedTarget) fail('CONFLICT', 'ปลายทางเปิดให้อ่านอย่างเดียว ต้องตรวจสอบการปลดล็อกก่อน');
  }
  const next = withMatches(source.matches, match);
  validateBracketGraph(next);
  if (!current || match.homeId !== current.homeId || match.awayId !== current.awayId) {
    assertScheduleAvailable(match, next);
  }

  if (!current && match.isBye) {
    if (match.entries?.length !== 1 || match.loserNextMatchId) {
      fail('VALIDATION', 'Bye ต้องมีรายการสมัครเดียวและไม่มีปลายทางผู้แพ้');
    }
    // MatchesScoringService.createMatch records a Bye and advances the sole entry on POST.
    match.matchStatus = 'finished';
    match.resultStatus = 'official';
    match.locked = true;
    storeRecord(next, match);
    if (match.nextMatchId && match.nextSlot) {
      const destination = matchFor(source, match.nextMatchId);
      const side = match.nextSlot === 1 ? 'homeId' : 'awayId';
      const entryId = match.entries[0]!.entryId;
      const teamId = match.homeId || match.awayId;
      if (destination[side] || destination.homeId === teamId || destination.awayId === teamId) {
        fail('CONFLICT', 'ช่องปลายทางไม่ว่างหรือมีรายการสมัครนี้แล้ว');
      }
      const advanced = {
        ...destination,
        [side]: teamId,
        version: destination.version + 1,
        entries: [...(destination.entries ?? []), { entryId, slot: match.nextSlot }],
      };
      storeRecord(next, advanced);
      assertScheduleAvailable(advanced, next);
      validateBracketGraph(next);
    }
  }
  source.matches = next;
}

function activeMemberships(source: FixtureEvent, role: SetupRecords['members']['role']) {
  const username = requireSession().username;
  return source.records.members.filter(
    (member) => member.username === username && member.role === role && member.active,
  );
}

function assignedScope(slug: string) {
  const source = mockScope(slug, 'scorekeeper');
  const memberships = activeMemberships(source, 'scorekeeper');
  if (!memberships.length) fail('FORBIDDEN', 'ไม่มีสิทธิ์เปิดพื้นที่ผู้บันทึกคะแนน');
  const sportIds = new Set(memberships.flatMap((member) => member.sportIds));
  const sports = source.records.sports.filter(
    ({ id }) => sportIds.has(id) && !source.deletedSports?.has(id),
  );
  const divisionIds = new Set(
    source.records.divisions
      .filter(({ sportId }) => sports.some(({ id }) => id === sportId))
      .map(({ id }) => id),
  );
  return { source, sports, divisionIds };
}

function assignedMatch(matches: Match[], divisionIds: Set<string>, matchId: string) {
  const match = matches.find(({ id, divisionId }) => id === matchId && divisionIds.has(divisionId));
  if (!match) fail('NOT_FOUND', 'ไม่พบแมตช์ในรายการที่ได้รับมอบหมาย');
  return match;
}

function scorekeeperLocked(match: Match, matches: Match[]) {
  return (
    resultProtected(match) ||
    match.matchStatus === 'cancelled' ||
    bracketEdges(match).some(({ id }) => {
      if (!id) return false;
      const next = matches.find((item) => item.id === id && item.divisionId === match.divisionId);
      return !next || next.matchStatus === 'live' || next.matchStatus === 'finished';
    })
  );
}

function assignedMatchView(match: Match, locked: boolean): Match {
  const {
    id,
    divisionId,
    homeId,
    awayId,
    venueId,
    round,
    roundNumber,
    matchNumber,
    entries,
    bracketConfigured,
    stage,
    groupName,
    isBye,
    nextMatchId,
    nextSlot,
    loserNextMatchId,
    loserNextSlot,
    startsAt,
    updatedAt,
    duration,
    matchStatus,
    resultStatus,
    score,
    scoreDisplay,
    version,
    exception,
  } = match;
  return {
    id,
    divisionId,
    homeId,
    awayId,
    venueId,
    round,
    roundNumber,
    matchNumber,
    entries: entries?.map(({ entryId, slot }) => ({ entryId, slot })),
    bracketConfigured,
    stage,
    groupName,
    isBye,
    nextMatchId,
    nextSlot,
    loserNextMatchId,
    loserNextSlot,
    startsAt,
    updatedAt,
    duration,
    matchStatus,
    resultStatus,
    score,
    scoreDisplay,
    version,
    exception,
    locked,
  };
}

function resultActor() {
  const session = requireSession();
  return { id: session.username ?? session.email, name: session.name };
}

function storeRecord<T extends { id: string }>(records: T[], record: T) {
  const index = records.findIndex((item) => item.id === record.id);
  if (index === -1) records.push(structuredClone(record));
  else records[index] = structuredClone(record);
}

function requireDivisionSport(source: FixtureEvent, sportId: string) {
  const sport = source.records.sports.find(({ id }) => id === sportId);
  if (source.deletedSports?.has(sportId) || !sport) fail('NOT_FOUND', 'ไม่พบชนิดกีฬาในงานนี้');
  return sport;
}

function existsInAnotherEvent(source: FixtureEvent, kind: SetupKind, id: string) {
  return Array.from(fixtures.values()).some(
    (event) => event !== source && event.records[kind].some((record) => record.id === id),
  );
}

function findMemberAccount(value: string, by: 'id' | 'username' | 'email') {
  const existing = mockAuth.findAccount(value, by) ?? findPlatformFixture(value, by);
  if (existing) return existing;
  // Pending invite identities live with the event memberships and have no demo credentials.
  for (const source of fixtures.values()) {
    const pending = source.records.members.find(
      (member) => member.invited && (by === 'id' ? member.userId : member[by]) === value,
    );
    if (pending)
      return {
        id: pending.userId,
        username: pending.username,
        email: pending.email,
        fullName: pending.name,
        isActive: false,
        isSuperAdmin: false,
      };
  }
  return undefined;
}

const membership = createMemberMock({
  scopeFor(slug) {
    const source = mockScope(slug, 'manage', true);
    return {
      ...source.records,
      sports: source.records.sports.filter(({ id }) => !source.deletedSports?.has(id)),
    };
  },
  findAccount: findMemberAccount,
  actor: () => requireSession().username ?? requireSession().email,
  invalidateIfCurrent(username) {
    if (mockAuth.session.current()?.username === username) mockAuth.session.invalidate();
  },
});

const adapter: VersportAdapter = {
  ...createResultMock({
    access(slug, write) {
      const state = mockScope(slug, 'manage', write);
      return { state, actor: resultActor() };
    },
    accessAssigned(slug, matchId) {
      const { source, divisionIds } = assignedScope(slug);
      const match = assignedMatch(source.matches, divisionIds, matchId);
      if (source.event.status !== 'active') fail('FORBIDDEN', 'พื้นที่นี้เปิดให้อ่านอย่างเดียว');
      if (scorekeeperLocked(match, source.matches)) fail('FORBIDDEN', 'ล็อกผล · ติดต่อผู้ดูแลงาน');
      return { state: source, actor: resultActor() };
    },
  }),
  ...membership,
  async directory() {
    return structuredClone(
      Array.from(fixtures.values(), ({ event }) => event).filter(publicListing),
    );
  },
  async publicEvent(slug) {
    const source = fixture(slug);
    if (!publicListing(source.event)) fail('NOT_FOUND', 'ไม่พบงานกีฬาที่เผยแพร่');
    return projection(source, true);
  },
  async management(slug): Promise<ManagementData> {
    const source = mockScope(slug, 'manage');
    return {
      ...projection(source),
      members: structuredClone(
        source.records.members.map((member) => {
          const account = findMemberAccount(member.userId, 'id');
          return {
            ...member,
            accountActive: account?.isActive,
            protected: member.protected || account?.isSuperAdmin,
          };
        }),
      ),
      placements: structuredClone(source.records.placements),
    };
  },
  async replacePlacements(slug, divisionId, input, expectedPlacements) {
    const source = mockScope(slug, 'manage', true);
    const { divisions, entries, placements, teams } = source.records;
    const division = divisions.find(({ id }) => id === divisionId);
    if (!division) fail('NOT_FOUND', 'ไม่พบรุ่นการแข่งขันในงานนี้');
    if (source.event.status === 'pending')
      fail('FORBIDDEN', 'งานรออนุมัติ เปิดให้อ่านอย่างเดียวสำหรับการจัดอันดับ');
    const divisionEntries = entries.filter((entry) => entry.divisionId === divisionId);
    const rows = validatePlacementInputs(input, division.thirdPlace, divisionEntries);
    if (!placementReadiness(source.matches, divisionId).ready)
      fail('CONFLICT', 'ต้องมีแมตช์ที่ไม่ยกเลิกและรับรองผลครบก่อนบันทึกอันดับ');
    const existing = placements.filter((placement) => placement.divisionId === divisionId);
    const snapshot = (list: typeof placements) =>
      [...list]
        .sort((a, b) => a.id.localeCompare(b.id))
        .map(({ id, entryId, teamId, rank, medalType, points }) => [
          id,
          entryId,
          teamId,
          rank,
          medalType,
          points,
        ]);
    if (JSON.stringify(snapshot(existing)) !== JSON.stringify(snapshot(expectedPlacements)))
      fail('CONFLICT', 'รายการอันดับเปลี่ยนแล้ว กรุณาเปิดรุ่นการแข่งขันใหม่');
    const previous = new Map(existing.map((row) => [placementEntryId(row, divisionEntries), row]));
    const replacement = rows.map((row) => {
      const entry = divisionEntries.find(({ id }) => id === row.entryId)!;
      const team = teams.find(({ id }) => id === entry.teamId);
      if (!team) fail('VALIDATION', 'ไม่พบทีมของรายการสมัครในงานนี้');
      return {
        ...row,
        id: previous.get(entry.id)?.id ?? crypto.randomUUID(),
        name: team.name,
        divisionId,
        teamId: entry.teamId,
      };
    });
    source.records.placements = [
      ...placements.filter((placement) => placement.divisionId !== divisionId),
      ...replacement,
    ];
  },
  async assigned(slug, matchId) {
    const { source, sports, divisionIds } = assignedScope(slug);
    const scopedMatches =
      matchId === undefined
        ? source.matches.filter(({ divisionId }) => divisionIds.has(divisionId))
        : [assignedMatch(source.matches, divisionIds, matchId)];
    const data = projection(source);
    const matches = scopedMatches.map((match) =>
      assignedMatchView(match, scorekeeperLocked(match, source.matches)),
    );
    const matchIds = new Set(matches.map(({ id }) => id));
    const teamIds = new Set(matches.flatMap(({ homeId, awayId }) => [homeId, awayId]));
    const venueIds = new Set(matches.map(({ venueId }) => venueId));
    return {
      event: data.event,
      divisions: data.divisions.filter(({ id }) => divisionIds.has(id)),
      sports: sports.map(({ id, name, slug, active, description, venueId, ruleUrl }) => ({
        id,
        name,
        slug,
        active,
        description,
        venueId,
        ruleUrl,
      })),
      matches: structuredClone(matches),
      teams: data.teams.filter(({ id }) => teamIds.has(id)),
      venues: data.venues.filter(({ id }) => venueIds.has(id)),
      entries: data.entries.filter(
        ({ divisionId, teamId }) =>
          divisionIds.has(divisionId) &&
          (matchId === undefined || (matches[0]?.divisionId === divisionId && teamIds.has(teamId))),
      ),
      news: [],
      bracket: data.bracket.filter(({ matchId }) => matchIds.has(matchId)),
      medals: [],
    };
  },
  async ownTeam(slug, requestedTeam) {
    const source = mockScope(slug, 'team-manager');
    const memberships = activeMemberships(source, 'team_manager');
    if (!memberships.length) fail('FORBIDDEN', 'ไม่มีสิทธิ์เปิดพื้นที่ผู้จัดการทีม');
    const assigned = new Set(memberships.map(({ teamId }) => teamId));
    const { teams, sports, entries, divisions, venues, placements } = source.records;
    const teamOptions = teams
      .filter(({ id }) => assigned.has(id))
      .map(({ id, name }) => ({ id, name }));
    const teamId = requestedTeam ?? teamOptions[0]?.id;
    if (requestedTeam !== undefined && !teamOptions.some(({ id }) => id === requestedTeam))
      fail('NOT_FOUND', 'ไม่พบทีมในรายการที่ได้รับมอบหมาย');
    const ownTeams = teams.filter(({ id }) => id === teamId);
    const ownMatches = source.matches
      .filter(({ homeId, awayId }) => homeId === teamId || awayId === teamId)
      .map(
        ({
          id,
          divisionId,
          homeId,
          awayId,
          venueId,
          round,
          startsAt,
          matchStatus,
          resultStatus,
          scoreDisplay,
        }) => ({
          id,
          divisionId,
          homeId,
          awayId,
          venueId,
          round,
          startsAt,
          matchStatus,
          resultStatus,
          scoreDisplay,
        }),
      );
    const ownEntries = divisions.flatMap(({ id }) =>
      eligibleScheduleEntries(entries, ownTeams, id).map(({ id, divisionId }) => ({
        id,
        divisionId,
      })),
    );
    const ownPlacements = placements
      .filter((row) => row.teamId === teamId)
      .map(({ id, divisionId, rank, medalType }) => ({
        id,
        divisionId,
        rank,
        medalType: medalType ?? medalForRank(rank),
      }));
    const divisionIds = new Set(
      [...ownEntries, ...ownMatches, ...ownPlacements].map(({ divisionId }) => divisionId),
    );
    const ownDivisions = divisions
      .filter(({ id }) => divisionIds.has(id))
      .map(({ id, name, sportId }) => ({ id, name, sportId }));
    const opponents = new Set(ownMatches.flatMap(({ homeId, awayId }) => [homeId, awayId]));
    const venueIds = new Set(ownMatches.map(({ venueId }) => venueId));
    const { title, teamLabel, visibility, status, theme } = source.event;
    const { preset, mode, brand, font, assets } = theme;
    const logo = assets?.logo;
    const banner = assets?.banner;
    return structuredClone({
      event: {
        slug,
        title,
        teamLabel,
        visibility,
        status,
        theme: {
          preset,
          mode,
          brand,
          font,
          assets: {
            logo: logo && { name: logo.name, src: logo.src },
            banner: banner && { name: banner.name, src: banner.src },
          },
        },
      },
      teamOptions,
      teams: ownTeams.map(({ id, name, abbreviation, description, color, logoUrl }) => ({
        id,
        name,
        abbreviation,
        description,
        color,
        logoUrl,
      })),
      entries: ownEntries,
      divisions: ownDivisions,
      sports: sports
        .filter(({ id }) => ownDivisions.some(({ sportId }) => sportId === id))
        .map(({ id, name }) => ({ id, name })),
      venues: venues.filter(({ id }) => venueIds.has(id)).map(({ id, name }) => ({ id, name })),
      matches: ownMatches,
      opponents: Object.fromEntries(
        teams
          .filter(({ id }) => id !== teamId && opponents.has(id))
          .map(({ id, name, logoUrl }) => [id, { name, logoUrl }]),
      ),
      opponentNames: Object.fromEntries(
        teams
          .filter(({ id }) => id !== teamId && opponents.has(id))
          .map(({ id, name }) => [id, name]),
      ),
      placements: ownPlacements,
      medals: ownPlacements.length
        ? tallyPlacements(placements, teams).filter((row) => row.teamId === teamId)
        : [],
    });
  },
  async saveTheme(slug, values) {
    const source = mockScope(slug, 'manage', true);
    if (
      values.title.trim().length < 2 ||
      values.institution.trim().length < 2 ||
      !values.teamLabel.trim()
    )
      fail('VALIDATION', 'ตรวจสอบชื่องาน ชื่อสถาบัน และคำเรียกทีม');
    if (values.theme.brand && !opaqueHex.test(values.theme.brand))
      fail('VALIDATION', 'สีต้องอยู่ในรูปแบบ #RRGGBB');
    const dateError = invalidThemeDates(values);
    if (dateError) fail('VALIDATION', dateError);
    source.event = { ...source.event, ...structuredClone(values) };
    return structuredClone(source.event);
  },
  async saveNews(slug, newsId, command, coverPreview) {
    const source = mockScope(slug, 'manage', true);
    const result = newsCommandSchema.safeParse(command);
    if (!result.success) {
      const issue = result.error.issues[0];
      fail('VALIDATION', issue?.message ?? 'ตรวจสอบข้อมูลข่าว', issue?.path.map(String));
    }
    const input = result.data;
    const current = source.records.news.find(
      (item) => item.id === newsId && !source.deletedNews?.has(item.id),
    );
    if (newsId && !current) fail('NOT_FOUND', 'ไม่พบข่าวในงานนี้');
    if (
      source.records.news.some(
        (row) => row.id !== newsId && row.slug === input.slug && !source.deletedNews?.has(row.id),
      )
    )
      fail('CONFLICT', 'Slug นี้ถูกใช้งานแล้ว', ['slug']);
    if (
      input.status === 'published' &&
      input.publishedAt &&
      Date.parse(input.publishedAt) > Date.now()
    )
      fail('VALIDATION', 'ใช้สถานะตั้งเวลาเมื่อวันเผยแพร่อยู่ในอนาคต', ['publishedAt']);
    storeRecord(source.records.news, {
      id: newsId ?? crypto.randomUUID(),
      name: input.title,
      slug: input.slug,
      category: input.category,
      body: input.content,
      summary: current?.summary ?? '',
      coverUrl: coverPreview ?? undefined,
      status: input.status,
      publishedAt:
        input.publishedAt ?? (input.status === 'published' ? new Date().toISOString() : ''),
      pinned: input.isPinned,
    });
    newsReceipts.set(slug, input.status);
  },
  async deleteNews(slug, id) {
    const source = mockScope(slug, 'manage', true);
    const item = source.records.news.find((row) => row.id === id && !source.deletedNews?.has(id));
    if (!item) fail('NOT_FOUND', 'ไม่พบข่าวในงานนี้');
    (source.deletedNews ??= new Map()).set(id, new Date().toISOString());
    item.pinned = false;
    newsReceipts.set(slug, 'deleted');
  },
  takeNewsReceipt(slug) {
    const session = mockAuth.session.current();
    if (
      !session ||
      session.mustChangePassword ||
      !session.workspaces.some(
        (workspace) => workspace.slug === slug && workspace.audience === 'manage',
      )
    )
      return undefined;
    const receipt = newsReceipts.get(slug);
    newsReceipts.delete(slug);
    return receipt;
  },
  async saveRecord<K extends SetupKind>(slug: string, kind: K, record: SetupRecordInput<K>) {
    const source = mockScope(slug, 'manage', true);
    if (kind === 'members') fail('FORBIDDEN', 'ใช้คำสั่งจัดการสมาชิกสำหรับงานนี้');
    if (kind === 'placements') fail('FORBIDDEN', 'ใช้คำสั่งบันทึกอันดับทั้งรุ่น');
    const records = source.records[kind] as SetupRecords[K][];
    if (kind === 'venues') {
      const venues = source.records.venues;
      const existing = venues.find(({ id }) => id === record.id);
      if (!existing && existsInAnotherEvent(source, kind, record.id))
        fail('NOT_FOUND', 'ไม่พบสนามในงานนี้');
      const patch = Object.fromEntries(
        Object.entries(record).filter(([, value]) => value !== undefined),
      );
      if (existing && Object.keys(patch).length === 1)
        fail('VALIDATION', 'ระบุข้อมูลสนามอย่างน้อยหนึ่งช่องเพื่อแก้ไข');
      storeRecord(venues, validateVenue({ ...existing, ...patch }));
      return;
    }
    if (kind === 'entries') {
      const entry = validateEntry(record);
      const { entries, teams, divisions } = source.records;
      const existing = entries.find(({ id }) => id === entry.id);
      const team = teams.find(({ id }) => id === entry.teamId);
      const division = divisions.find(({ id }) => id === entry.divisionId);
      if (!team || !division || (!existing && existsInAnotherEvent(source, kind, entry.id)))
        fail('NOT_FOUND', 'ไม่พบทีมหรือรุ่นการแข่งขันในงานนี้');
      if (
        existing &&
        (existing.teamId !== entry.teamId || existing.divisionId !== entry.divisionId)
      )
        fail('VALIDATION', 'เปลี่ยนทีมหรือรุ่นของรายการสมัครเดิมไม่ได้');
      const sport = requireDivisionSport(source, division.sportId);
      if (sport.sportCategory === 'individual')
        fail('VALIDATION', 'กีฬาประเภทบุคคลต้องมีนักกีฬา การลงสมัครยังไม่พร้อมในรุ่นนี้');
      const divisionEntries = entries.filter((row) => row.divisionId === division.id);
      const status = entry.status ?? existing?.status ?? 'active';
      if (
        !existing &&
        status === 'active' &&
        divisionEntries.filter((row) => (row.status ?? 'active') === 'active').length >=
          activeEntryLimit
      )
        fail('VALIDATION', 'รุ่นนี้มีรายการสมัครที่ใช้งานครบ 32 รายการแล้ว');
      if (!existing && divisionEntries.some((row) => row.teamId === entry.teamId))
        fail('CONFLICT', 'ทีมนี้มีรายการสมัครในรุ่นนี้แล้ว');
      if (
        entry.seedNumber != null &&
        divisionEntries.some((row) => row.id !== entry.id && row.seedNumber === entry.seedNumber)
      )
        fail('CONFLICT', 'หมายเลขทีมวางนี้ถูกใช้ในรุ่นนี้แล้ว');
      storeRecord(entries, {
        ...entry,
        name: team.name,
        status,
        groupName: entry.groupName === undefined ? (existing?.groupName ?? null) : entry.groupName,
        seedNumber:
          entry.seedNumber === undefined ? (existing?.seedNumber ?? null) : entry.seedNumber,
      });
      return;
    }
    if (kind === 'teams') {
      const team = validateTeam(record, 'mock');
      const teams = source.records.teams;
      const existing = teams.find(({ id }) => id === team.id);
      if (!existing && existsInAnotherEvent(source, kind, team.id))
        fail('NOT_FOUND', 'ไม่พบทีมในงานนี้');
      if (teams.some(({ id, name }) => id !== team.id && name === team.name))
        fail('CONFLICT', 'ชื่อทีมนี้มีอยู่ในงานนี้แล้ว');
      storeRecord(teams, { ...team, description: existing?.description ?? '' });
      return;
    }
    if (kind === 'sports') {
      const item = record as SetupRecords['sports'];
      if (source.deletedSports?.has(item.id)) fail('NOT_FOUND', 'ไม่พบชนิดกีฬา');
      if (item.venueId && !source.records.venues.some(({ id }) => id === item.venueId))
        fail('VALIDATION', 'เลือกสนามภายในงานนี้');
      const { minAthletesPerTeam: min, maxAthletesPerTeam: max } = item;
      if (
        [min, max].some(
          (limit) => limit != null && (!Number.isInteger(limit) || limit < 1 || limit > 200),
        ) ||
        (min != null && max != null && min > max)
      )
        fail('VALIDATION', 'จำนวนผู้เล่นต่อทีมต้องอยู่ระหว่าง 1 ถึง 200 และค่าต่ำสุดต้องไม่เกินค่าสูงสุด');
      if (item.contactInfo && item.contactInfo.length > 255)
        fail('VALIDATION', 'ข้อมูลติดต่อยาวเกิน 255 ตัวอักษร');
      if (
        source.records.sports.some(
          (row) =>
            row.id !== item.id && row.slug === item.slug && !source.deletedSports?.has(row.id),
        )
      )
        fail('CONFLICT', 'Slug นี้ถูกใช้งานแล้ว');
    }
    if (kind === 'divisions') {
      const division = validateDivision(record);
      requireDivisionSport(source, division.sportId);
      const divisions = source.records.divisions;
      const existing = divisions.find(({ id }) => id === division.id);
      if (
        (existing && existing.sportId !== division.sportId) ||
        (!existing && existsInAnotherEvent(source, kind, division.id))
      )
        fail('NOT_FOUND', 'ไม่พบรุ่นการแข่งขันในชนิดกีฬานี้');
      if (
        divisions.some(
          (row) =>
            row.id !== division.id &&
            row.sportId === division.sportId &&
            row.name === division.name,
        )
      )
        fail('CONFLICT', 'ชื่อรุ่นนี้มีอยู่ในกีฬานี้แล้ว');
      if (
        existing &&
        (existing.format !== division.format || existing.scoreType !== division.scoreType) &&
        source.matches.some(({ divisionId }) => divisionId === division.id)
      )
        fail('CONFLICT', 'เปลี่ยนรูปแบบหรือประเภทคะแนนไม่ได้หลังจากสร้างแมตช์แล้ว');
      storeRecord(divisions, {
        ...division,
        scoringConfig: division.scoringConfig ?? existing?.scoringConfig,
        qualificationConfig: division.qualificationConfig ?? existing?.qualificationConfig,
        tieBreakerRules:
          division.tieBreakerRules ?? existing?.tieBreakerRules ?? defaultTieBreakers,
      });
      return;
    }
    storeRecord(records, record as SetupRecords[K]);
  },
  async removeRecord(slug, kind, id) {
    if (
      kind !== 'sports' &&
      kind !== 'divisions' &&
      kind !== 'teams' &&
      kind !== 'entries' &&
      kind !== 'venues'
    )
      fail('FORBIDDEN', 'การดำเนินการนี้ยังไม่พร้อม');
    const source = mockScope(slug, 'manage', true);
    if (kind === 'venues') {
      const venues = source.records.venues;
      const index = venues.findIndex((venue) => venue.id === id);
      if (index < 0) fail('NOT_FOUND', 'ไม่พบสนามในงานนี้');
      if (
        source.matches.some(({ venueId }) => venueId === id) ||
        source.records.sports.some(
          (sport) => sport.venueId === id && !source.deletedSports?.has(sport.id),
        )
      )
        fail('CONFLICT', 'ลบสนามไม่ได้เนื่องจากมีแมตช์หรือชนิดกีฬาอ้างถึง');
      venues.splice(index, 1);
      return;
    }
    if (kind === 'teams') {
      const { teams, entries, members, placements } = source.records;
      const index = teams.findIndex((team) => team.id === id);
      if (index < 0) fail('NOT_FOUND', 'ไม่พบทีมในงานนี้');
      if (
        entries.some(({ teamId }) => teamId === id) ||
        source.athleteTeamIds?.includes(id) ||
        members.some(({ teamId }) => teamId === id) ||
        placements.some(({ teamId }) => teamId === id) ||
        source.matches.some(({ homeId, awayId }) => homeId === id || awayId === id)
      )
        fail('CONFLICT', 'ลบทีมไม่ได้เนื่องจากมีข้อมูลการแข่งขันหรือตัวแทนทีมอ้างถึง');
      teams.splice(index, 1);
      return;
    }
    if (kind === 'entries') {
      const { entries, placements } = source.records;
      const index = entries.findIndex((entry) => entry.id === id);
      const entry = entries[index];
      if (!entry) fail('NOT_FOUND', 'ไม่พบรายการสมัครในงานนี้');
      const division = source.records.divisions.find(({ id }) => id === entry.divisionId);
      if (!division) fail('NOT_FOUND', 'ไม่พบรุ่นการแข่งขันในงานนี้');
      requireDivisionSport(source, division.sportId);
      if (
        source.rosterEntryIds?.includes(id) ||
        source.matches.some(
          ({ divisionId, homeId, awayId }) =>
            divisionId === entry.divisionId && (homeId === entry.teamId || awayId === entry.teamId),
        ) ||
        placements.some(
          ({ divisionId, teamId }) => divisionId === entry.divisionId && teamId === entry.teamId,
        )
      )
        fail('CONFLICT', 'ลบรายการสมัครไม่ได้เนื่องจากมีแมตช์ รายชื่อผู้เล่น หรืออันดับอ้างถึง');
      entries.splice(index, 1);
      return;
    }
    if (kind === 'divisions') {
      const divisions = source.records.divisions;
      const index = divisions.findIndex((division) => division.id === id);
      const division = divisions[index];
      if (!division) fail('NOT_FOUND', 'ไม่พบรุ่นการแข่งขันในงานนี้');
      requireDivisionSport(source, division.sportId);
      if (
        source.records.entries.some(({ divisionId }) => divisionId === id) ||
        source.matches.some(({ divisionId }) => divisionId === id) ||
        source.records.placements.some(({ divisionId }) => divisionId === id)
      )
        fail('CONFLICT', 'ลบรุ่นไม่ได้เนื่องจากมีรายการสมัคร แมตช์ หรืออันดับอ้างถึง');
      divisions.splice(index, 1);
      return;
    }
    const sport = source.records.sports.find((item) => item.id === id);
    if (!sport || source.deletedSports?.has(id)) fail('NOT_FOUND', 'ไม่พบชนิดกีฬา');
    sport.active = false;
    (source.deletedSports ??= new Set()).add(id);
  },
  async createScheduleMatch(slug, command) {
    const source = mockScope(slug, 'manage', true);
    writeScheduleMatch(source, command);
  },
  async updateScheduleMatch(slug, matchId, command) {
    const source = mockScope(slug, 'manage', true);
    writeScheduleMatch(source, command, matchFor(source, matchId));
  },
  async createBracketMatch(slug, command) {
    writeBracketMatch(mockScope(slug, 'manage', true), command);
  },
  async updateBracketMatch(slug, matchId, command) {
    const source = mockScope(slug, 'manage', true);
    writeBracketMatch(source, command, matchFor(source, matchId));
  },
};

// Historical placements for adapter regressions that exercise referential integrity.
export function seedPlacementForTest(slug: string, placement: SetupRecords['placements']) {
  const source = mockScope(slug, 'manage', true);
  storeRecord(source.records.placements, structuredClone(placement));
}

export function resetCompetitionFixturesForTest() {
  for (const event of demoEvents) {
    fixtures.set(event.slug, makeFixture(structuredClone(event)));
  }
  mockAuth.session.invalidate();
}

export function setCompetitionStateForTest(
  slug: string,
  state: {
    status?: SportEvent['status'];
    matches?: Match[];
    placements?: SetupRecords['placements'][];
    members?: SetupRecords['members'][];
  },
) {
  const source = mockScope(slug, 'manage');
  if (state.status) source.event.status = state.status;
  if (state.matches) source.matches = structuredClone(state.matches);
  if (state.placements) source.records.placements = structuredClone(state.placements);
  if (state.members) source.records.members = structuredClone(state.members);
}

export default adapter;
