import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { Scorekeeper } from '../../../apps/web/src/features/versport/competition-screens';
import {
  AdapterError,
  type Match,
  type ScoreValue,
} from '../../../apps/web/src/features/versport/contracts';
import { createResultMock } from '../../../apps/web/src/features/versport/event-admin/result-mock';
import { scoreEntries } from '../../../apps/web/src/features/versport/event-admin/result-model';
import adapter, {
  mockAuth,
  resetCompetitionFixturesForTest,
  setCompetitionStateForTest,
} from '../../../apps/web/src/features/versport/mock-adapter';

const slug = 'npru-games';
const workspace = `/e/${slug}/scorekeeper`;
const detail = (matchId: string) => `${workspace}/matches/${matchId}`;

test.beforeEach(() => resetCompetitionFixturesForTest());

const webRequire = createRequire(resolve(__dirname, '../../../apps/web/package.json'));

async function renderAssignedState(page: Page) {
  const { createElement } = webRequire('react');
  const { renderToStaticMarkup } = webRequire('react-dom/server');
  const markup = renderToStaticMarkup(
    createElement(Scorekeeper, {
      data: await adapter.assigned(slug),
    }),
  );
  await page.setContent(`<main>${markup}</main>`);
}

test('FE-08A closeout renders distinct empty states for no matches and no assignments', async ({
  page,
}) => {
  await session('demo');
  const member = (await adapter.management(slug)).members.find(
    ({ username }) => username === 'limited',
  )!;
  setCompetitionStateForTest(slug, { matches: [] });
  await session('limited');
  await renderAssignedState(page);
  await expect(page.getByText('ยังไม่มีแมตช์ที่ได้รับมอบหมาย', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'กรองแมตช์', exact: true })).toBeVisible();
  await expect(page.getByRole('article')).toHaveCount(0);

  await session('demo');
  await adapter.changeMemberSports(slug, member.id, { kind: 'replace', sportIds: [] });
  await session('limited');
  await renderAssignedState(page);
  await expect(page.getByText('ยังไม่ได้รับมอบหมายชนิดกีฬา', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'กรองแมตช์', exact: true })).toHaveCount(0);
  await expect(page.getByRole('article')).toHaveCount(0);
});

test('FE-08A closeout renders readonly notices for lifecycle-restricted lists', async ({
  page,
}) => {
  const labels = { pending: 'งานนี้รออนุมัติ', suspended: 'งานนี้ถูกระงับ', archived: 'งานนี้เก็บถาวร' };
  for (const status of ['pending', 'suspended', 'archived'] as const) {
    await session('demo');
    setCompetitionStateForTest(slug, { status });
    await session('limited');
    await renderAssignedState(page);
    await expect(
      page.getByText(`${labels[status]} · เปิดให้อ่านอย่างเดียว`, { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'เปิดแมตช์ M07' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'เปิดแมตช์ M09' })).toHaveCount(0);
    await expect(page.locator('form')).toHaveCount(0);
  }
});

async function session(username: string) {
  const result = await mockAuth.adapter.login(username, 'versport-demo');
  if (result.kind !== 'authenticated') throw new Error('Expected a mock session');
  mockAuth.session.accept(result.grant, mockAuth.session.getSnapshot().epoch);
  return result.grant;
}

async function login(page: Page, target = workspace) {
  await page.goto(`/login?returnTo=${encodeURIComponent(target)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill('limited');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(target);
}

test('FE-08A scopes list and detail to multiple assigned sports and reflects Admin Schedule', async () => {
  await session('demo');
  await adapter.createScheduleMatch(slug, {
    divisionId: 'football-open',
    venueId: 'venue-01',
    matchNumber: 980,
    roundNumber: 2,
    startAt: '2028-01-25T00:45:00+07:00',
    entries: [
      { entryId: 'football-sci', slot: 1 },
      { entryId: 'football-edu', slot: 2 },
    ],
  });
  const added = (await adapter.management(slug)).matches.find(
    ({ matchNumber }) => matchNumber === 980,
  )!;
  expect(added.startsAt).toBe('2028-01-24T17:45:00.000Z');
  await session('limited');
  const assigned = await adapter.assigned(slug);
  expect(assigned.sports.map(({ id }) => id)).toEqual([
    'football',
    'volleyball',
    'running',
    'esports',
  ]);
  expect(assigned.matches.map(({ id }) => id)).toEqual(
    expect.arrayContaining(['M01', 'M04', 'M05', 'M06', added.id]),
  );
  expect(assigned.matches.map(({ id }) => id)).not.toContain('M09');
  expect(assigned.divisions.map(({ id }) => id)).not.toContain('basketball-open');
  expect(assigned.entries.map(({ divisionId }) => divisionId)).not.toContain('basketball-open');
  expect(assigned.bracket.map(({ matchId }) => matchId)).not.toContain('M09');
  expect(assigned.news).toEqual([]);
  expect(assigned.medalsByDivision).toBeUndefined();
  expect((await adapter.assigned(slug, added.id)).matches).toEqual([added]);
  expect((await adapter.assigned(slug, 'M07')).matches).toMatchObject([
    { locked: true, resultStatus: 'official' },
  ]);
  await expect(adapter.assigned(slug, 'M09')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(adapter.assigned('university-cup', 'M01')).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.assigned('university-cup')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  for (const role of ['team-manager', 'event-admin', 'platform-admin']) {
    await session(role);
    await expect(adapter.assigned(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(adapter.assigned(slug, 'M01')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  }
});

test('FE-08A sport revocation and membership deactivation invalidate an open session', async () => {
  await session('demo');
  const { members } = await adapter.management(slug);
  const member = members.find(
    ({ role, username }) => role === 'scorekeeper' && username === 'limited',
  )!;
  setCompetitionStateForTest(slug, {
    members: [...members, { ...member, id: 'fe08-dual-role', role: 'event_admin', sportIds: [] }],
  });
  const openGrant = await session('limited');
  await expect(adapter.assigned(slug, 'M01')).resolves.toBeDefined();
  const epoch = mockAuth.session.getSnapshot().epoch;
  await adapter.changeMemberSports(slug, member.id, { kind: 'replace', sportIds: [] });
  expect(mockAuth.session.getSnapshot().epoch).toBeGreaterThan(epoch);
  await expect(adapter.assigned(slug)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  mockAuth.session.accept(openGrant, mockAuth.session.getSnapshot().epoch);
  expect(await adapter.assigned(slug)).toMatchObject({
    sports: [],
    matches: [],
    teams: [],
    venues: [],
  });
  await expect(adapter.assigned(slug, 'M01')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await adapter.updateMember(slug, member.id, { isActive: false });
  await expect(adapter.assigned(slug)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  mockAuth.session.accept(openGrant, mockAuth.session.getSnapshot().epoch);
  await expect(adapter.assigned(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(adapter.assigned(slug, 'M01')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  expect((await session('limited')).profile.workspaces.map(({ audience }) => audience)).toEqual([
    'manage',
  ]);
});

test('FE-08A retains assigned reads in pending, suspended and archived events', async () => {
  try {
    for (const status of ['pending', 'suspended', 'archived'] as const) {
      await session('demo');
      setCompetitionStateForTest(slug, { status });
      await session('limited');
      expect((await adapter.assigned(slug)).event.status).toBe(status);
      expect(await adapter.assigned(slug, 'M07')).toMatchObject({
        event: { status },
        matches: [{ id: 'M07', locked: true }],
      });
      await expect(adapter.assigned(slug, 'M09')).rejects.toMatchObject({ code: 'NOT_FOUND' });
    }
  } finally {
    await session('demo');
    setCompetitionStateForTest(slug, { status: 'active' });
  }
});

test('FE-08A filters Bangkok dates, sports and match status, then opens a locked match by keyboard', async ({
  page,
}, testInfo) => {
  test.setTimeout(75_000);
  await login(page);
  const list = page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' });
  const sport = page.getByLabel('ชนิดกีฬา', { exact: true });
  const filters = page.getByRole('button', { name: 'กรองแมตช์', exact: true });
  const day = page.getByLabel('วันที่แข่งขัน (เวลาไทย)');
  const status = page.getByLabel('สถานะแมตช์');
  await expect(page.getByRole('heading', { name: 'แมตช์ที่ได้รับมอบหมาย', exact: true })).toBeVisible();
  await expect(list.getByRole('link', { name: 'เปิดแมตช์ M04' })).toBeVisible();
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    expect((await filters.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(
      (await list.getByRole('link', { name: 'เปิดแมตช์ M01' }).boundingBox())?.height,
    ).toBeGreaterThanOrEqual(44);
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`scorekeeper-assigned-${width}.png`),
      fullPage: true,
    });
  }
  await filters.focus();
  await page.keyboard.press('Enter');
  await expect(filters).toHaveAttribute('aria-expanded', 'true');
  expect((await sport.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await expect(sport.locator('option[value=basketball]')).toHaveCount(0);
  await expect(day.locator('option[value="2026-12-07"]')).toContainText('2569');
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await day.selectOption('2026-12-07');
  await sport.selectOption('football');
  await status.selectOption('finished');
  await expect(list.getByRole('article')).toHaveCount(1);
  await expect(list).toContainText('14:00');
  await expect(list).toContainText('จบการแข่งขัน');
  await expect(list).toContainText('ตรวจรับรองแล้ว');
  await expect(list).toContainText('ล็อกผล');
  await status.selectOption('cancelled');
  await expect(page.getByText('ไม่พบแมตช์ตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง' }).click();
  const open = list.getByRole('link', { name: 'เปิดแมตช์ M01' });
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(detail('M01'));
  await expect(page.getByText('ล็อกผล · ติดต่อผู้ดูแลงาน')).toBeVisible();
  await expect(page.locator('main form')).toHaveCount(0);
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({ path: testInfo.outputPath('scorekeeper-readonly.png'), fullPage: true });
  await page.getByRole('link', { name: 'กลับแมตช์ที่ได้รับมอบหมาย' }).click();
  await expect(page).toHaveURL(workspace);
  await page.getByRole('link', { name: 'เลือกพื้นที่ทำงาน', exact: true }).click();
  await expect(page).toHaveURL('/workspace');
  await page.locator(`a[href="${workspace}"]`).click();
  await page.getByRole('button', { name: 'ออกจากระบบ', exact: true }).click();
  await expect(page).toHaveURL('/login');
  await page.goto(workspace);
  await expect(page.locator('main').getByRole('alert')).toContainText('กรุณาเข้าสู่ระบบ');
  await expect(page.getByRole('link', { name: 'เปิดแมตช์ M01' })).toHaveCount(0);
});

test('FE-08A rejects deep links without showing unassigned match or cross-event data', async ({
  page,
}) => {
  await login(page, detail('M09'));
  await expect(page.locator('main').getByRole('alert')).toContainText(
    'ไม่พบแมตช์ในรายการที่ได้รับมอบหมาย',
  );
  await expect(page.getByRole('article')).toHaveCount(0);
  const foreign = '/e/university-cup/scorekeeper';
  await page.goto(`/login?returnTo=${encodeURIComponent(foreign)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill('limited');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL('/workspace');
  await expect(page.locator(`a[href="${foreign}"]`)).toHaveCount(0);
  await expect(page.getByRole('article')).toHaveCount(0);
});

const provisional = 'บันทึกคะแนนชั่วคราว';
const submit = 'ส่งผลจบแมตช์ (จำลอง)';
const latestScore = 'คะแนนล่าสุด';

const points = (home: number, away: number): ScoreValue => ({ type: 'points', home, away });
const command = (match: Match, score: ScoreValue, requestId = crypto.randomUUID()) => ({
  version: match.version,
  entries: scoreEntries(match, score),
  client_request_id: requestId,
});
const assignedMatch = async (id: string) => (await adapter.assigned(slug, id)).matches[0]!;

test('FE-08B saves zero and submits points, sets, time and esports into the shared projections', async () => {
  await session('demo');
  await adapter.createScheduleMatch(slug, {
    divisionId: 'running-open',
    venueId: 'venue-01',
    matchNumber: 981,
    roundNumber: 2,
    startAt: '2028-01-25T10:00:00+07:00',
    entries: [
      { entryId: 'running-sci', slot: 1 },
      { entryId: 'running-hum', slot: 2 },
    ],
  });
  const timeMatch = (await adapter.management(slug)).matches.find(
    ({ matchNumber }) => matchNumber === 981,
  )!;
  await session('limited');
  const pointMatch = await assignedMatch('M02');
  expect(pointMatch.score).toBeNull();
  const invalid = command(pointMatch, points(NaN, 0));
  await expect(adapter.saveAssignedScore(slug, pointMatch.id, invalid)).rejects.toMatchObject({
    code: 'VALIDATION',
  });
  await expect(
    adapter.saveAssignedScore(slug, pointMatch.id, command(pointMatch, points(-1, 0))),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  expect(await assignedMatch('M02')).toEqual(pointMatch);
  await adapter.saveAssignedScore(slug, pointMatch.id, command(pointMatch, points(0, 0)));
  const publicLive = (await adapter.publicEvent(slug)).matches.find(({ id }) => id === 'M02')!;
  expect(publicLive).toMatchObject({
    scoreDisplay: '0 : 0',
    resultStatus: 'live_provisional',
    matchStatus: 'live',
  });
  expect(publicLive.reportedById).toBeUndefined();
  expect(publicLive.reportedBy).toBeUndefined();

  const cases = [
    ['M02', points(0, 1), '0 : 1'],
    [
      'M04',
      {
        type: 'sets',
        sets: [
          { home: 25, away: 20 },
          { home: 25, away: 18 },
        ],
      },
      '2 : 0',
    ],
    [timeMatch.id, { type: 'time', homeSeconds: 54.6, awaySeconds: 56.1 }, '54.6 : 56.1'],
    ['M06', { type: 'esports', home: 2, away: 1, map: 'Arena' }, '2 : 1'],
  ] as const satisfies ReadonlyArray<readonly [string, ScoreValue, string]>;
  for (const [id, value, display] of cases) {
    const match = await assignedMatch(id);
    await adapter.submitAssignedResult(slug, id, command(match, value));
    const latest = await assignedMatch(id);
    expect(latest).toMatchObject({
      version: match.version + 1,
      score: value,
      matchStatus: 'finished',
      resultStatus: 'submitted',
      scoreDisplay: display,
    });
    const publicResult = (await adapter.publicEvent(slug)).matches.find((item) => item.id === id)!;
    expect(publicResult).toMatchObject({ scoreDisplay: display, resultStatus: 'submitted' });
    for (const field of [
      'entries',
      'reportedBy',
      'reportedById',
      'verifiedBy',
      'winnerEntryId',
    ] as const)
      expect(publicResult[field]).toBeUndefined();
  }
  await session('demo');
  const admin = await adapter.management(slug);
  for (const [id, , display] of cases)
    expect(admin.matches.find((item) => item.id === id)).toMatchObject({
      scoreDisplay: display,
      resultStatus: 'submitted',
      reportedById: 'limited',
    });
});

test('FE-08B rejects knockout draws, incomplete best-of sets and competing versions', async () => {
  await session('limited');
  const pointsMatch = await assignedMatch('M02');
  const setMatch = await assignedMatch('M04');
  for (const [match, value, message] of [
    [pointsMatch, points(1, 1), 'รุ่นหรือรอบนี้ต้องมีผู้ชนะ'],
    [setMatch, { type: 'sets', sets: [{ home: 25, away: 10 }] }, 'Best of 3'],
  ] as const satisfies ReadonlyArray<readonly [Match, ScoreValue, string]>) {
    await expect(
      adapter.submitAssignedResult(slug, match.id, command(match, value)),
    ).rejects.toThrow(message);
    expect(await assignedMatch(match.id)).toEqual(match);
  }
  const first = command(pointsMatch, points(0, 1));
  await Promise.all([
    adapter.submitAssignedResult(slug, pointsMatch.id, first),
    adapter.submitAssignedResult(slug, pointsMatch.id, first),
  ]);
  await expect(
    adapter.submitAssignedResult(
      slug,
      pointsMatch.id,
      command(pointsMatch, points(1, 0), first.client_request_id),
    ),
  ).rejects.toThrow('รหัสคำขอเดิม');
  await expect(adapter.saveAssignedScore(slug, pointsMatch.id, first)).rejects.toThrow(
    'รหัสคำขอเดิม',
  );
  await expect(
    adapter.submitAssignedResult(slug, pointsMatch.id, command(pointsMatch, points(1, 0))),
  ).rejects.toThrow('ข้อมูลมีการเปลี่ยนแปลง');
  const latest = await assignedMatch(pointsMatch.id);
  expect(latest).toMatchObject({
    scoreDisplay: '0 : 1',
    version: pointsMatch.version + 1,
    resultStatus: 'submitted',
  });
  await expect(
    adapter.saveAssignedScore(slug, latest.id, command(latest, points(0, 2))),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
});

test('FE-08B checks current scope, retargeting, lifecycle and both downstream links before mutations', async () => {
  await session('demo');
  const { matches } = await adapter.management(slug);
  const target = matches.find(({ id }) => id === 'M02')!;
  const downstream = matches.find(({ id }) => id === 'M03')!;
  const input = command(target, points(2, 0));
  await session('limited');
  for (const action of [adapter.saveAssignedScore, adapter.submitAssignedResult]) {
    await expect(action('university-cup', target.id, input)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    await expect(action(slug, 'M09', input)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(action(slug, 'M07', input)).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await expect(action(slug, 'M03', input)).rejects.toMatchObject({ code: 'CONFLICT' });
  }
  for (const [link, status] of [
    ['nextMatchId', 'live'],
    ['loserNextMatchId', 'finished'],
  ] as const) {
    await session('demo');
    setCompetitionStateForTest(slug, {
      matches: matches.map((match) =>
        match.id === target.id
          ? { ...target, [link]: downstream.id }
          : match.id === downstream.id
            ? { ...downstream, matchStatus: status }
            : match,
      ),
    });
    await session('limited');
    expect((await assignedMatch(target.id)).locked).toBe(true);
    await expect(adapter.saveAssignedScore(slug, target.id, input)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    await expect(adapter.submitAssignedResult(slug, target.id, input)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
  }
  await session('demo');
  setCompetitionStateForTest(slug, { matches });
  for (const status of ['pending', 'suspended', 'archived'] as const) {
    await session('demo');
    setCompetitionStateForTest(slug, { status });
    await session('limited');
    expect((await adapter.assigned(slug, target.id)).event.status).toBe(status);
    await expect(adapter.saveAssignedScore(slug, target.id, input)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    await expect(adapter.submitAssignedResult(slug, target.id, input)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(await assignedMatch(target.id)).toEqual(target);
  }
});

test('FE-08B denies replay after assignment revocation, session invalidation and role change', async () => {
  await session('demo');
  const { members } = await adapter.management(slug);
  const member = members.find(
    ({ role, username }) => role === 'scorekeeper' && username === 'limited',
  )!;
  const grant = await session('limited');
  const match = await assignedMatch('M02');
  const input = command(match, points(0, 1));
  await adapter.saveAssignedScore(slug, match.id, input);
  const result = { version: match.version + 1 };
  const privileged = [
    () => adapter.verifyResult(slug, match.id, result),
    () => adapter.officializeResult(slug, match.id, result),
    () => adapter.previewUnlock(slug, match.id),
    () =>
      adapter.unlock(slug, match.id, {
        ...result,
        expectedImpactHash: '0123456789abcdef',
        confirmCascade: true,
        reason: 'Test only',
      }),
    () =>
      adapter.recordResultException(slug, match.id, {
        ...result,
        exceptionType: 'cancelled',
        reason: 'Test only',
      }),
  ];
  for (const action of privileged)
    await expect(action()).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await session('demo');
  await adapter.changeMemberSports(slug, member.id, { kind: 'replace', sportIds: [] });
  mockAuth.session.accept(grant, mockAuth.session.getSnapshot().epoch);
  await expect(adapter.saveAssignedScore(slug, match.id, input)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  mockAuth.session.invalidate();
  await expect(adapter.submitAssignedResult(slug, match.id, input)).rejects.toMatchObject({
    code: 'UNAUTHENTICATED',
  });
  await session('demo');
  setCompetitionStateForTest(slug, {
    members: members.map((row) => (row.id === member.id ? { ...row, role: 'team_manager' } : row)),
  });
  mockAuth.session.accept(grant, mockAuth.session.getSnapshot().epoch);
  await expect(adapter.assigned(slug, match.id)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(adapter.submitAssignedResult(slug, match.id, input)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await session('platform-admin');
  await expect(adapter.saveAssignedScore(slug, match.id, input)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
});

test('FE-08B reconciles a committed score with a lost response and an exact replay', async () => {
  await session('demo');
  const { matches, divisions, venues, placements } = await adapter.management(slug);
  const state = { matches, records: { divisions, venues, placements } };
  const context = () => ({ state, actor: { id: 'test', name: 'Test' } });
  let commits = 0;
  const simulated = createResultMock({
    access: context,
    accessAssigned: context,
    afterCommit() {
      commits++;
      throw new AdapterError('UNKNOWN_OUTCOME', 'Injected lost response');
    },
  });
  const match = matches.find(({ id }) => id === 'M02')!;
  const input = command(match, points(0, 1));
  await expect(simulated.saveAssignedScore(slug, match.id, input)).rejects.toMatchObject({
    code: 'UNKNOWN_OUTCOME',
  });
  expect(state.matches.find(({ id }) => id === match.id)).toMatchObject({
    version: match.version + 1,
    scoreDisplay: '0 : 1',
    resultStatus: 'live_provisional',
  });
  await expect(
    simulated.saveAssignedScore(
      slug,
      match.id,
      command(match, points(0, 2), input.client_request_id),
    ),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await simulated.saveAssignedScore(slug, match.id, input);
  expect(commits).toBe(1);
});

test('FE-08B mobile points entry keeps the draft on network failure and supports keyboard and touch', async ({
  page,
  context,
}, testInfo) => {
  test.setTimeout(90_000);
  await login(page, detail('M02'));
  const scores = page.getByRole('spinbutton');
  const plus = page.getByRole('button', { name: /^เพิ่มคะแนน/ });
  const save = page.getByRole('button', { name: provisional, exact: true });
  const send = page.getByRole('button', { name: submit, exact: true });
  const latest = page.getByLabel(latestScore);
  await expect(page.getByRole('heading', { name: 'บันทึกคะแนน M02' })).toBeVisible();
  await expect(scores.first()).toHaveValue('');
  await expect(latest).toHaveText('คะแนนล่าสุด –');
  await send.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('ตรวจสอบข้อมูลผลการแข่งขัน');
  await scores.first().fill('0');
  await scores.last().fill('0');
  await send.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('รุ่นหรือรอบนี้ต้องมีผู้ชนะ');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath('score-entry-draw.png'),
    fullPage: true,
    scale: 'css',
  });
  await save.click();
  await expect(latest).toHaveText('คะแนนล่าสุด 0 : 0');
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    for (const control of [plus.first(), scores.first(), save, send]) {
      const box = (await control.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(
        control === save || control === send ? 44 : 64,
      );
    }
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
    if (width === 390)
      await page.screenshot({
        path: testInfo.outputPath('score-entry-points.png'),
        fullPage: true,
        scale: 'css',
      });
  }
  if (testInfo.project.name === 'mobile-chrome') await plus.first().tap();
  else {
    await plus.first().focus();
    await page.keyboard.press('Enter');
  }
  await expect(scores.first()).toHaveValue('1');
  await context.setOffline(true);
  await send.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('ออฟไลน์');
  await expect(scores.first()).toHaveValue('1');
  await expect(latest).toHaveText('คะแนนล่าสุด 0 : 0');
  await expect(send).toBeDisabled();
  await context.setOffline(false);
  await page.getByRole('button', { name: 'ตรวจสอบคะแนนล่าสุด' }).click();
  await expect(send).toBeEnabled();
  await expect(scores.first()).toHaveValue('1');
  await expect(latest).toHaveText('คะแนนล่าสุด 0 : 0');
  await send.evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว (จำลอง)' })).toBeFocused();
  await expect(latest).toHaveText('คะแนนล่าสุด 1 : 0');
  await expect(page.getByRole('article')).toContainText('Version 6');
  await expect(page.locator('main form')).toHaveCount(0);
  for (const name of ['ตรวจรับรองผล', 'ประกาศผลอย่างเป็นทางการ', 'ปลดล็อกผล'])
    await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({
    path: testInfo.outputPath('score-entry-submitted.png'),
    fullPage: true,
    scale: 'css',
  });
});

test('FE-08B edits set pairs, enforces best-of and submits a corrected result', async ({
  page,
}, testInfo) => {
  await login(page, detail('M04'));
  const send = page.getByRole('button', { name: submit, exact: true });
  await page.getByRole('button', { name: 'ลบเซตสุดท้าย' }).click();
  await send.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('Best of 3');
  await page.getByRole('spinbutton', { name: 'วิทยาศาสตร์ เซต 2' }).fill('25');
  await page.getByRole('spinbutton', { name: 'ครุศาสตร์ เซต 2' }).fill('18');
  await expect(page.getByText('ผลรวมเซต 2 : 0')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({
    path: testInfo.outputPath('score-entry-sets.png'),
    fullPage: true,
    scale: 'css',
  });
  await send.click();
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว (จำลอง)' })).toBeVisible();
  await expect(page.getByLabel(latestScore)).toHaveText('คะแนนล่าสุด 2 : 0');
  await page.screenshot({
    path: testInfo.outputPath('score-entry-sets-submitted.png'),
    fullPage: true,
    scale: 'css',
  });
});

test('FE-08B enters elapsed time for a running match created in Admin Schedule', async ({
  page,
}) => {
  const schedule = `/e/${slug}/manage/schedule`;
  await page.goto(`/login?returnTo=${encodeURIComponent(schedule)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(schedule);
  await page.getByRole('button', { name: 'สร้างแมตช์' }).click();
  const form = page.locator('main form');
  await form.getByLabel('ชนิดกีฬา').selectOption('running');
  await form.getByLabel('รุ่นการแข่งขัน').selectOption('running-open');
  await form.getByLabel('ทีมเหย้า').selectOption('running-sci');
  await form.getByLabel('ทีมเยือน').selectOption('running-hum');
  await form.getByLabel('วัน / เวลาเริ่ม (เวลาไทย)').fill('2028-01-25T10:00');
  await form.getByLabel('สนามแข่งขัน').selectOption('venue-01');
  await form.getByLabel('เลขแมตช์').fill('981');
  await form.getByRole('button', { name: 'ตรวจและบันทึก (จำลอง)' }).click();
  await expect(page.getByText('บันทึกตารางการแข่งขันแล้ว (จำลอง)')).toBeVisible();
  await page.getByLabel('ค้นหาแมตช์').fill('981');
  const added = page.getByRole('list', { name: 'รายการแมตช์' }).getByRole('listitem');
  const label = (await added.getByRole('button').getAttribute('aria-label'))!;
  const matchId = label.split(' ').at(-1)!;
  const menu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: 'ออกจากระบบ (จำลอง)' }).click();
  await expect(page).toHaveURL('/login');
  await page.getByLabel('บัญชีผู้ใช้').fill('limited');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL('/workspace');
  await page.locator(`a[href="${workspace}"]`).click();
  await page.getByRole('link', { name: `เปิดแมตช์ ${matchId}`, exact: true }).click();
  await expect(page).toHaveURL(detail(matchId));
  const home = page.getByRole('spinbutton', { name: 'วิทยาศาสตร์ (วินาที)' });
  const away = page.getByRole('spinbutton', { name: 'มนุษยศาสตร์ (วินาที)' });
  await home.fill('0');
  await away.fill('56.1');
  const send = page.getByRole('button', { name: submit, exact: true });
  await send.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('ต้องมากกว่า 0');
  await home.fill('54.6');
  await send.click();
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว (จำลอง)' })).toBeVisible();
  await expect(page.getByLabel(latestScore)).toHaveText('คะแนนล่าสุด 54.6 : 56.1');
});
