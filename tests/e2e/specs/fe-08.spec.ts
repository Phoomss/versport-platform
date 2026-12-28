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
  await expect(page.getByText('ยังไม่มีแมตช์ที่ได้รับมอบหมายในขณะนี้', { exact: true })).toBeVisible();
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
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('limited');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(target, { timeout: 20000 });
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
  const sports = page.getByRole('region', { name: 'กีฬาที่รับผิดชอบ' });
  const football = sports.getByRole('button', { name: /^ฟุตบอล/ });
  const filters = page.getByRole('button', { name: 'กรองแมตช์', exact: true });
  const day = page.getByLabel('วันที่แข่งขัน (เวลาไทย)');
  const status = page.getByLabel('สถานะแมตช์');
  await expect(page.getByRole('heading', { name: 'แมตช์ที่ได้รับมอบหมาย', exact: true })).toBeVisible();
  await expect(list.getByRole('link', { name: 'เปิดแมตช์ M04' })).toBeVisible();
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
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
  expect((await football.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await expect(sports.getByRole('button', { name: /^บาสเกตบอล/ })).toHaveCount(0);
  await expect(day.locator('option[value="2026-12-07"]')).toContainText('2569');
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await day.selectOption('2026-12-07');
  await football.click();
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
  await page.getByRole('link', { name: 'พื้นที่ทำงานของฉัน', exact: true }).click();
  await expect(page).toHaveURL('/me/workspaces');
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
  await expect(page).toHaveURL('/me/workspaces');
  await expect(page.locator(`a[href="${foreign}"]`)).toHaveCount(0);
  await expect(page.getByRole('article')).toHaveCount(0);
});

const provisional = 'บันทึกคะแนนชั่วคราว';
const submit = 'ส่งผลจบแมตช์ (จำลอง)';
const latestScore = 'คะแนนล่าสุด';

test('Scorekeeper searches assigned matches and reviews a draft without submitting it', async ({
  page,
}) => {
  await login(page);
  await page.getByLabel('ค้นหาแมตช์ ทีม หรือสนาม').fill('M02');
  const list = page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' });
  await expect(list.getByRole('article')).toHaveCount(1);
  await page.getByLabel('ค้นหาแมตช์ ทีม หรือสนาม').fill('ไม่มีทีมนี้');
  await expect(page.getByText('ไม่พบแมตช์ตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'แสดงแมตช์ทั้งหมด' }).click();
  await page.getByRole('button', { name: /^รอบันทึก/ }).click();
  await expect(list.getByText('ล็อกผล', { exact: true })).toHaveCount(0);
  await list.getByRole('link', { name: /^เปิดแมตช์ M02 / }).click();
  const inputs = page.getByRole('spinbutton');
  await inputs.first().fill('2');
  await inputs.last().fill('1');
  await page.getByRole('button', { name: submit, exact: true }).click();
  const review = page.getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' });
  await expect(review).toContainText('มนุษยศาสตร์');
  await expect(review).toContainText('วิทยาการจัดการ');
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await review.getByRole('button', { name: 'กลับไปแก้ไข' }).click();
  await expect(page.getByLabel(latestScore)).toHaveText('คะแนนล่าสุด –');
  await expect(inputs.first()).toHaveValue('2');
  await page.getByRole('link', { name: 'กลับแมตช์ที่ได้รับมอบหมาย', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'ออกจากหน้าบันทึกคะแนน?' })
    .getByRole('button', { name: 'อยู่หน้านี้ต่อ' })
    .click();
  await expect(page).toHaveURL(detail('M02'));
  await expect(inputs.first()).toHaveValue('2');
});

const points = (home: number, away: number): ScoreValue => ({ type: 'points', home, away });
const command = (match: Match, score: ScoreValue, requestId = crypto.randomUUID()) => ({
  version: match.version,
  entries: scoreEntries(match, score),
  client_request_id: requestId,
});
const assignedMatch = async (id: string) => (await adapter.assigned(slug, id)).matches[0]!;

test('FE-08D completes the staff competition workflow and projects Controlled Unlock', async () => {
  await session('demo');
  const baseline = await adapter.management(slug);
  const publicBefore = await adapter.publicEvent(slug);
  const divisionId = 'fe08d-acceptance';
  const division = baseline.divisions.find(({ id }) => id === 'basketball-open')!;
  await adapter.saveRecord(slug, 'divisions', {
    ...division,
    id: divisionId,
    name: 'Staff acceptance',
  });
  const home = `${divisionId}-sci`;
  const away = `${divisionId}-edu`;
  await adapter.saveRecord(slug, 'entries', { id: home, divisionId, teamId: 'sci', name: 'SCI' });
  await adapter.saveRecord(slug, 'entries', { id: away, divisionId, teamId: 'edu', name: 'EDU' });
  await adapter.createScheduleMatch(slug, {
    divisionId,
    matchNumber: 990,
    roundNumber: 1,
    venueId: 'venue-03',
    startAt: '2028-01-25T10:00:00+07:00',
    entries: [
      { entryId: home, slot: 1 },
      { entryId: away, slot: 2 },
    ],
  });
  await adapter.createBracketMatch(slug, {
    divisionId,
    matchNumber: 991,
    roundNumber: 2,
    entries: [{ entryId: away, slot: 2 }],
  });
  const created = (await adapter.management(slug)).matches;
  const first = created.find(({ matchNumber }) => matchNumber === 990)!;
  const final = created.find(({ matchNumber }) => matchNumber === 991)!;
  await adapter.updateBracketMatch(slug, first.id, { nextMatchId: final.id, nextSlot: 1 });
  await session('limited');
  await expect(adapter.assigned(slug, first.id)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await session('demo');
  const member = baseline.members.find(
    ({ role, username }) => role === 'scorekeeper' && username === 'limited',
  )!;
  await adapter.changeMemberSports(slug, member.id, { kind: 'assign', sportIds: ['basketball'] });

  await session('limited');
  const match = await assignedMatch(first.id);
  await adapter.saveAssignedScore(slug, first.id, command(match, points(0, 0)));
  const provisional = await assignedMatch(first.id);
  expect(provisional).toMatchObject({ resultStatus: 'live_provisional', scoreDisplay: '0 : 0' });
  expect(Object.keys(provisional)).not.toEqual(
    expect.arrayContaining(['reportedBy', 'reportedById']),
  );
  expect(provisional.reportedBy).toBeUndefined();
  expect(provisional.reportedById).toBeUndefined();
  expect((await adapter.assigned(slug, first.id)).entries.map(({ id }) => id)).toEqual([
    home,
    away,
  ]);
  const submitted = command(provisional, points(2, 0));
  await adapter.submitAssignedResult(slug, first.id, submitted);
  await adapter.submitAssignedResult(slug, first.id, submitted);
  expect(await assignedMatch(first.id)).toMatchObject({
    version: provisional.version + 1,
    resultStatus: 'submitted',
  });

  async function review(id: string) {
    await session('demo');
    const read = async () => (await adapter.management(slug)).matches.find((row) => row.id === id)!;
    expect((await read()).reportedById).toBe('limited');
    await adapter.verifyResult(slug, id, { version: (await read()).version });
    await adapter.officializeResult(slug, id, { version: (await read()).version });
  }
  await review(first.id);
  await session('limited');
  expect((await assignedMatch(first.id)).verifiedBy).toBeUndefined();
  const destination = await assignedMatch(final.id);
  expect(destination).toMatchObject({ homeId: 'sci', awayId: 'edu' });
  await adapter.submitAssignedResult(slug, final.id, command(destination, points(3, 1)));
  await review(final.id);
  const award = { entryId: home, rank: 1, medalType: 'gold', points: 10 } as const;
  await adapter.replacePlacements(slug, divisionId, [award], []);
  const medals = await adapter.publicEvent(slug);
  expect(medals.medalsByDivision?.[divisionId]).toMatchObject([
    { teamId: 'sci', gold: 1, totalPoints: 10 },
  ]);
  await session('team-manager');
  const own = await adapter.ownTeam(slug);
  expect(own.placements).toContainEqual(
    expect.objectContaining({ divisionId, rank: 1, medalType: 'gold' }),
  );
  expect(own.matches.filter((row) => row.divisionId === divisionId)).toHaveLength(2);
  expect(own.matches.every(({ homeId, awayId }) => homeId === 'sci' || awayId === 'sci')).toBe(
    true,
  );

  await session('demo');
  const impact = await adapter.previewUnlock(slug, first.id);
  await adapter.unlock(slug, first.id, {
    version: impact.version,
    expectedImpactHash: impact.impactHash,
    confirmCascade: true,
    reason: 'Verify Staff acceptance projection',
  });
  const admin = await adapter.management(slug);
  expect(admin.matches.filter((row) => row.divisionId !== divisionId)).toEqual(baseline.matches);
  expect(admin.placements).toEqual(baseline.placements);
  expect((await adapter.publicEvent(slug)).medals).toEqual(publicBefore.medals);
  await session('limited');
  expect(await assignedMatch(first.id)).toMatchObject({
    resultStatus: 'live_provisional',
    locked: false,
  });
  expect(await assignedMatch(final.id)).toMatchObject({ score: null, resultStatus: 'pending' });
  await session('team-manager');
  const restored = await adapter.ownTeam(slug);
  expect(restored.matches.map(({ id }) => id)).not.toContain(final.id);
  expect(restored.placements.some((row) => row.divisionId === divisionId)).toBe(false);
});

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
  await expect(page.getByRole('heading', { name: 'บันทึกคะแนน', exact: true })).toBeVisible();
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
  for (const width of [320, 360, 390, 430, 768, 1280, 1440]) {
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
  await expect(page.getByText('ออฟไลน์ · ร่างยังอยู่ในหน้านี้', { exact: false })).toBeVisible();
  await expect(scores.first()).toHaveValue('1');
  await expect(latest).toHaveText('คะแนนล่าสุด 0 : 0');
  await expect(send).toBeDisabled();
  await context.setOffline(false);
  await expect(send).toBeEnabled();
  await expect(scores.first()).toHaveValue('1');
  await expect(latest).toHaveText('คะแนนล่าสุด 0 : 0');
  await send.evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  const confirmation = page.getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' });
  await confirmation
    .getByRole('button', { name: 'ยืนยันส่งผล (จำลอง)' })
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว (จำลอง)' })).toBeFocused();
  await expect(latest).toHaveText('คะแนนล่าสุด 1 : 0');
  await expect(page.getByRole('article')).toContainText('เวอร์ชัน 6');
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
  await page
    .getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' })
    .getByRole('button', { name: 'ยืนยันส่งผล (จำลอง)' })
    .click();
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
  await expect(page).toHaveURL('/me/workspaces');
  await page.locator(`a[href="${workspace}"]`).click();
  await page.getByRole('link', { name: `เปิดแมตช์ ${matchId} · เปิดบันทึกคะแนน`, exact: true }).click();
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
  await page
    .getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' })
    .getByRole('button', { name: 'ยืนยันส่งผล (จำลอง)' })
    .click();
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว (จำลอง)' })).toBeVisible();
  await expect(page.getByLabel(latestScore)).toHaveText('คะแนนล่าสุด 54.6 : 56.1');
});

const teamWorkspace = `/e/${slug}/team-manager`;

test('FE-08C limits private fields and denies unassigned reads and administrative writes', async () => {
  await session('demo');
  const admin = await adapter.management(slug);
  await expect(adapter.ownTeam(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await session('team-manager');
  const data = await adapter.ownTeam(slug);
  expect(Object.keys(data).sort()).toEqual([
    'divisions',
    'entries',
    'event',
    'matches',
    'medals',
    'opponentNames',
    'opponents',
    'placements',
    'sports',
    'teamOptions',
    'teams',
    'venues',
  ]);
  expect(Object.keys(data.event).sort()).toEqual([
    'slug',
    'status',
    'teamLabel',
    'theme',
    'title',
    'visibility',
  ]);
  expect(data.teamOptions).toEqual([{ id: 'sci', name: 'วิทยาศาสตร์' }]);
  expect(data.teams.map(({ id }) => id)).toEqual(['sci']);
  expect(data.teams[0]?.logoUrl).toBe('/logoBranchFaculty/Science%20and%20Technology.jpg');
  expect(data.entries).toEqual(
    admin.entries
      .filter(({ teamId, status }) => teamId === 'sci' && status === 'active')
      .map(({ id, divisionId }) => ({ id, divisionId })),
  );
  expect(data.matches.map(({ id }) => id)).toEqual(
    admin.matches
      .filter(({ homeId, awayId }) => homeId === 'sci' || awayId === 'sci')
      .map(({ id }) => id),
  );
  for (const match of data.matches)
    expect(Object.keys(match).sort()).toEqual([
      'awayId',
      'divisionId',
      'homeId',
      'id',
      'matchStatus',
      'resultStatus',
      'round',
      'scoreDisplay',
      'startsAt',
      'venueId',
    ]);
  expect(data.placements).toEqual([
    { id: 'placement-1', divisionId: 'football-open', rank: 1, medalType: 'gold' },
  ]);
  expect(data.medals).toMatchObject([{ teamId: 'sci', gold: 1 }]);
  expect(Object.keys(data.venues[0]!).sort()).toEqual(['id', 'name']);
  expect(Object.keys(data.sports[0]!).sort()).toEqual(['id', 'name']);
  expect(data.opponents).toEqual({
    edu: { name: 'ครุศาสตร์', logoUrl: '/logoBranchFaculty/education.png' },
    hum: { name: 'มนุษยศาสตร์', logoUrl: '/logoBranchFaculty/Humanities.jpg' },
    mgt: { name: 'วิทยาการจัดการ', logoUrl: '/logoBranchFaculty/Management%20Science.jpg' },
  });
  await expect(adapter.ownTeam(slug, 'edu')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(adapter.ownTeam('university-cup', 'sci')).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.management(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(adapter.saveRecord(slug, 'teams', admin.teams[0]!)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.saveTheme(slug, admin.event)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(adapter.replacePlacements(slug, 'football-open', [], [])).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.verifyResult(slug, 'M01', { version: 4 })).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await session('platform-admin');
  await expect(adapter.ownTeam(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
});

test('FE-08C validates each selection, including after reassignment and revocation', async () => {
  await session('demo');
  const { members } = await adapter.management(slug);
  const manager = members.find(({ role }) => role === 'team_manager')!;
  setCompetitionStateForTest(slug, {
    members: [
      ...members,
      { ...manager, id: 'second-team', teamId: 'edu' },
      { ...manager, id: 'inactive-team', teamId: 'mgt', active: false },
      { ...manager, id: 'dual-role-manager', role: 'event_admin', teamId: undefined },
    ],
  });
  const grant = await session('team-manager');
  expect((await adapter.ownTeam(slug)).teamOptions.map(({ id }) => id)).toEqual(['sci', 'edu']);
  const edu = await adapter.ownTeam(slug, 'edu');
  expect(edu.teams.map(({ id }) => id)).toEqual(['edu']);
  expect(edu.matches.every(({ homeId, awayId }) => homeId === 'edu' || awayId === 'edu')).toBe(
    true,
  );
  expect(edu.medals).toMatchObject([{ teamId: 'edu', silver: 1 }]);
  await expect(adapter.ownTeam(slug, 'mgt')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await adapter.updateMember(slug, manager.id, { teamId: 'hum' });
  await expect(adapter.ownTeam(slug)).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  mockAuth.session.accept(grant, mockAuth.session.getSnapshot().epoch);
  await expect(adapter.ownTeam(slug, 'sci')).rejects.toMatchObject({ code: 'NOT_FOUND' });
  expect((await adapter.ownTeam(slug, 'hum')).teams.map(({ id }) => id)).toEqual(['hum']);
  await session('demo');
  setCompetitionStateForTest(slug, {
    members: members.map((row) => (row.id === manager.id ? { ...row, teamId: undefined } : row)),
  });
  await session('team-manager');
  expect(await adapter.ownTeam(slug)).toMatchObject({
    teams: [],
    teamOptions: [],
    entries: [],
    matches: [],
    medals: [],
  });
  await session('demo');
  setCompetitionStateForTest(slug, {
    members: members.map((row) => (row.id === manager.id ? { ...row, active: false } : row)),
  });
  mockAuth.session.accept(grant, mockAuth.session.getSnapshot().epoch);
  await expect(adapter.ownTeam(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
});

test('FE-08C reflects Schedule, result transitions, Controlled Unlock and readonly lifecycles', async () => {
  await session('demo');
  await adapter.createScheduleMatch(slug, {
    divisionId: 'football-open',
    venueId: 'venue-01',
    matchNumber: 983,
    roundNumber: 2,
    startAt: '2028-01-25T14:00:00+07:00',
    entries: [
      { entryId: 'football-sci', slot: 1 },
      { entryId: 'football-edu', slot: 2 },
    ],
  });
  const admin = await adapter.management(slug);
  const added = admin.matches.find(({ matchNumber }) => matchNumber === 983)!;
  async function read(status: Match['resultStatus'], display: string | null) {
    await session('team-manager');
    const view = await adapter.ownTeam(slug);
    expect(view.matches.find(({ id }) => id === added.id)).toMatchObject({
      scoreDisplay: display,
      resultStatus: status,
      startsAt: '2028-01-25T07:00:00.000Z',
    });
    await session('demo');
  }
  await read('pending', null);
  await adapter.submitResult(slug, added.id, command(added, points(2, 0)));
  await read('submitted', '2 : 0');
  await adapter.verifyResult(slug, added.id, { version: added.version + 1 });
  await read('verified', '2 : 0');
  await adapter.officializeResult(slug, added.id, { version: added.version + 2 });
  await read('official', '2 : 0');
  const root = admin.matches.find(({ id }) => id === 'M01')!;
  const impact = await adapter.previewUnlock(slug, root.id);
  await adapter.unlock(slug, root.id, {
    version: impact.version,
    expectedImpactHash: impact.impactHash,
    confirmCascade: true,
    reason: 'Controlled Unlock QA',
  });
  for (const status of ['pending', 'suspended', 'archived'] as const) {
    await session('demo');
    setCompetitionStateForTest(slug, { status });
    await session('team-manager');
    const view = await adapter.ownTeam(slug);
    expect(view.event.status).toBe(status);
    expect(view.matches.find(({ id }) => id === root.id)?.resultStatus).toBe('live_provisional');
    expect(view.placements).toEqual([]);
    expect(view.medals).toEqual([]);
    await expect(adapter.saveTheme(slug, admin.event)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  }
});

test('FE-08C renders the workspace, matches and readonly theme with keyboard and touch', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto(`/login?returnTo=${encodeURIComponent(teamWorkspace)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill('team-manager');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(teamWorkspace);
  const matches = page.getByRole('button', { name: 'ดูการแข่งขันของทีม' });
  const theme = page.getByRole('button', { name: 'ดูตัวอย่างธีม (อ่านอย่างเดียว)' });
  const navigation = page.getByRole('navigation', { name: 'เมนูผู้จัดการทีม' });
  const more = navigation.getByRole('button', { name: 'เพิ่มเติม' });
  const resultsTab = navigation.getByRole('button', { name: 'ผลแข่ง' });
  const backToMore = page.getByRole('button', { name: 'กลับเมนูเพิ่มเติม' });
  const upcoming = page.getByRole('region', { name: 'แมตช์ถัดไปและกำลังแข่งขัน' });
  await page.setViewportSize({ width: 768, height: 844 });
  await expect(page.getByRole('heading', { name: 'วิทยาศาสตร์' })).toBeVisible();
  await expect(page.getByRole('table', { name: 'สรุปเหรียญตามทีม' })).toBeVisible();
  await expect(navigation.getByRole('button', { name: 'ภาพรวมทีม' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await expect(upcoming.getByRole('button', { name: /\bM02\b/ })).toHaveCount(0);
  const compactMatch = upcoming.getByRole('button', { name: /\bM08\b/ });
  await expect(compactMatch.getByRole('img', { name: 'วิทยาศาสตร์' }).locator('img')).toHaveAttribute(
    'src',
    '/logoBranchFaculty/Science%20and%20Technology.jpg',
  );
  await expect(
    compactMatch.getByRole('img', { name: 'วิทยาการจัดการ' }).locator('img'),
  ).toHaveAttribute('src', '/logoBranchFaculty/Management%20Science.jpg');
  for (const width of [320, 360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    expect((await matches.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect((await (width < 768 ? more : theme).boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`team-workspace-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(navigation.getByRole('button')).toHaveText(['ภาพรวมทีม', 'แมตช์', 'ผลแข่ง', 'เพิ่มเติม']);
  await expect(navigation.locator('button svg')).toHaveCount(4);
  await expect(page.getByRole('table', { name: 'สรุปเหรียญตามทีม' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'โหมดมืด' })).toHaveCount(0);
  const safeArea = await page.context().newCDPSession(page);
  await safeArea.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 24, right: 28, bottom: 34 },
  });
  await expect(navigation).toHaveCSS('left', '24px');
  await expect(navigation).toHaveCSS('right', '28px');
  await expect(navigation).toHaveCSS('bottom', '34px');
  await expect(page.locator('html')).toHaveCSS('scroll-padding-bottom', '118px');
  await safeArea.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { left: 0, right: 0, bottom: 0 },
  });
  await safeArea.detach();
  await upcoming.getByRole('button', { name: 'ดูรายละเอียด M04', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'รายละเอียดแมตช์ของทีม', exact: true }),
  ).toBeFocused();
  await expect(page.getByText('สถานะผล คะแนนระหว่างแข่งขัน')).toBeVisible();
  await expect(navigation.getByRole('button', { name: 'แมตช์' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await navigation.getByRole('button', { name: 'ภาพรวมทีม' }).click();
  await matches.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'การแข่งขันของทีม', exact: true })).toBeFocused();
  await page.screenshot({
    path: testInfo.outputPath('team-matches.png'),
    fullPage: true,
    scale: 'css',
  });
  await resultsTab.click();
  await expect(resultsTab).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('tab', { name: 'ผลการแข่งขัน', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByRole('region', { name: 'ตารางแข่งขันของทีม' })).toHaveCount(0);
  await page.getByRole('button', { name: 'ดูรายละเอียด M01', exact: true }).click();
  await expect(resultsTab).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText('สถานะผล ตรวจรับรองแล้ว')).toBeVisible();
  const scoreboard = page.getByRole('article');
  await expect(
    scoreboard.getByRole('img', { name: 'วิทยาศาสตร์', exact: true }).locator('img'),
  ).toHaveAttribute('src', '/logoBranchFaculty/Science%20and%20Technology.jpg');
  await expect(
    scoreboard.getByRole('img', { name: 'ครุศาสตร์', exact: true }).locator('img'),
  ).toHaveAttribute('src', '/logoBranchFaculty/education.png');
  await page.screenshot({
    path: testInfo.outputPath('team-match.png'),
    fullPage: true,
    scale: 'css',
  });
  await page.getByRole('button', { name: 'กลับรายการแข่งขันของทีม' }).click();
  await expect(page.getByRole('tab', { name: 'ผลการแข่งขัน', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await navigation.getByRole('button', { name: 'แมตช์' }).click();
  await page.getByRole('button', { name: 'ดูรายละเอียด B01', exact: true }).click();
  const unassignedCrest = scoreboard.getByRole('img', { name: 'รอคู่แข่งขัน', exact: true });
  await expect(unassignedCrest.locator('svg')).toBeVisible();
  await expect(unassignedCrest.locator('img')).toHaveCount(0);
  await page.getByRole('button', { name: 'กลับรายการแข่งขันของทีม' }).click();
  await expect(page.getByRole('button', { name: 'กลับพื้นที่ทีม' })).toHaveCount(0);
  await more.click();
  await expect(more).toHaveAttribute('aria-current', 'page');
  const competition = page.getByRole('region', { name: 'การแข่งขัน', exact: true });
  await expect(competition.getByRole('link', { name: 'เว็บไซต์สาธารณะของงาน' })).toHaveAttribute(
    'href',
    `/e/${slug}`,
  );
  await expect(competition.getByLabel('ทีมที่ได้รับมอบหมาย')).toHaveCount(0);
  await competition.getByRole('button', { name: 'กีฬาและรุ่นที่เข้าร่วม' }).click();
  await expect(page.getByRole('heading', { name: 'กีฬาและรุ่นที่เข้าร่วม' })).toBeVisible();
  await expect(more).toHaveAttribute('aria-current', 'page');
  await backToMore.click();
  await competition.getByRole('button', { name: 'อันดับและเหรียญรางวัล' }).click();
  await expect(page.getByRole('table', { name: 'สรุปเหรียญตามทีม' })).toBeVisible();
  await backToMore.click();
  const shell = page.getByRole('main').locator('..');
  const before = await shell.getAttribute('data-versport-theme');
  if (testInfo.project.name === 'mobile-chrome') await theme.tap();
  else await theme.click();
  await expect(page.locator('[data-theme-preview]')).toBeVisible();
  await expect(shell).toHaveAttribute('data-versport-theme', before!);
  await expect(page.locator('main').locator('form, input, textarea')).toHaveCount(0);
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({
    path: testInfo.outputPath('team-theme.png'),
    fullPage: true,
    scale: 'css',
  });
  await backToMore.click();
  await page.getByRole('button', { name: 'โหมดมืด', exact: true }).click();
  await expect(shell).toHaveAttribute('data-workspace-mode', 'dark');
  await expect(page.getByRole('link', { name: 'พื้นที่ทำงานของฉัน' })).toHaveAttribute(
    'href',
    '/me/workspaces',
  );
  await page.getByRole('link', { name: 'บัญชีของฉัน' }).click();
  await expect(page).toHaveURL('/me/account');
  const platformNav = page.getByRole('navigation', { name: 'เมนูแพลตฟอร์ม' });
  await expect(platformNav).toBeVisible();
  await expect(page.locator('[data-workspace-mode]')).toHaveCount(0);
  await expect(page.locator('[data-versport-theme="Athletic / Light"]')).toBeVisible();
  await expect(page.locator('html')).toHaveCSS('scroll-padding-bottom', '100px');
  expect(
    await page
      .locator('html')
      .evaluate((element) => getComputedStyle(element).getPropertyValue('--tm-nav-clearance')),
  ).toBe('');
  await page.getByRole('button', { name: 'มืด', exact: true }).click();
  await expect(page.locator('[data-versport-theme="Athletic / Dark"]')).toBeVisible();
  await expect(navigation).toHaveCount(0);
  const platformWorkspace = platformNav.getByRole('link', { name: 'พื้นที่ทำงานของฉัน' });
  await platformWorkspace.click();
  await expect(page).toHaveURL('/me/workspaces');
  await expect(platformWorkspace).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-versport-theme="Athletic / Dark"]')).toBeVisible();
  await page.locator(`a[href="${teamWorkspace}"]`).click();
  await expect(page).toHaveURL(teamWorkspace);
  await expect(shell).toHaveAttribute('data-workspace-mode', 'light');
  await expect(matches).toBeVisible();
  await more.click();
  await page.getByRole('link', { name: 'พื้นที่ทำงานของฉัน' }).click();
  await expect(page).toHaveURL('/me/workspaces');
  await expect(page.locator('[data-versport-theme="Athletic / Dark"]')).toBeVisible();
  await page.locator(`a[href="${teamWorkspace}"]`).click();
  await expect(page).toHaveURL(teamWorkspace);
  await page.evaluate((url) => history.pushState(null, '', url), `${teamWorkspace}?team=edu`);
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'ไม่พบทีมในรายการที่ได้รับมอบหมาย',
  );
  await expect(page.getByRole('heading', { name: 'ครุศาสตร์' })).toHaveCount(0);
  await page.getByRole('link', { name: 'กลับพื้นที่ทีม' }).click();
  await more.click();
  await page.getByRole('button', { name: 'ออกจากระบบ', exact: true }).click();
  await expect(page).toHaveURL('/login');
});

test('FE-08C filters the match center and captures every view in both workspace modes', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  const adminTheme = `/e/${slug}/manage/theme`;
  await page.goto(`/login?returnTo=${encodeURIComponent(adminTheme)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(adminTheme);
  const customColor = '#EFB15C';
  await page.getByLabel('สีหลัก', { exact: true }).fill(customColor);
  await page.getByRole('button', { name: 'บันทึกธีม (จำลอง)' }).click();
  await expect(page.getByText('บันทึกธีมในโหมดตัวอย่างแล้ว')).toBeVisible();
  const menu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: 'ออกจากระบบ (จำลอง)' }).click();
  await expect(page).toHaveURL('/login');
  await page.getByLabel('บัญชีผู้ใช้').fill('team-manager');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL('/me/workspaces');
  await page.locator(`a[href="${teamWorkspace}"]`).click();
  await expect(page).toHaveURL(teamWorkspace);

  const shell = page.locator('[data-workspace-mode]');
  const navigation = page.getByRole('navigation', { name: 'เมนูผู้จัดการทีม' });
  const preview = page.locator('[data-theme-preview]');
  const mobile = testInfo.project.name === 'mobile-chrome';
  const widths = mobile ? [390] : [768, 1440];
  const more = navigation.getByRole('button', { name: 'เพิ่มเติม' });
  const matchNav = navigation.getByRole('button', { name: mobile ? 'แมตช์' : 'ตารางและผล' });
  async function capture(view: string, mode: string) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(navigation).toHaveCSS('position', width < 1280 ? 'fixed' : 'static');
      await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
      if (width < 1280) {
        const navBox = (await navigation.boundingBox())!;
        expect(navBox.y + navBox.height).toBeLessThanOrEqual(884);
        expect(navBox.x).toBeGreaterThanOrEqual(16);
        expect(navBox.x + navBox.width).toBeLessThanOrEqual(width - 16);
        const targetHeights = await navigation
          .getByRole('button')
          .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height));
        expect(targetHeights).toHaveLength(width < 768 ? 4 : 3);
        expect(Math.min(...targetHeights)).toBeGreaterThanOrEqual(44);
        await expect(navigation).toHaveCSS('backdrop-filter', 'blur(12px)');
        if ((view === 'dashboard' && width >= 768) || view === 'more') {
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
          const logout = (await page
            .getByRole('button', { name: 'ออกจากระบบ', exact: true })
            .boundingBox())!;
          expect(logout.y + logout.height).toBeLessThan(navBox.y);
          expect(
            await page
              .locator('html')
              .evaluate((element) => parseFloat(getComputedStyle(element).scrollPaddingBottom)),
          ).toBeGreaterThan(navBox.height);
          await page.evaluate(() => window.scrollTo(0, 0));
        }
      }
      await page.screenshot({
        path: testInfo.outputPath(`${view}-${mode}-${width}.png`),
        fullPage: true,
        scale: 'css',
      });
      if (view === 'dashboard') {
        await page.screenshot({
          path: testInfo.outputPath(`navigation-${mode}-${width}.png`),
          scale: 'css',
        });
      }
    }
    const scan = await new AxeBuilder({ page }).analyze();
    expect(
      scan.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) })),
    ).toEqual([]);
  }

  let eventAppearance: { name: string | null; primary: string; background: string } | undefined;
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') {
      if (mobile) await more.click();
      await page.getByRole('button', { name: 'โหมดมืด' }).click();
      if (mobile) await navigation.getByRole('button', { name: 'ภาพรวมทีม' }).click();
    }
    await expect(shell).toHaveAttribute('data-workspace-mode', mode);
    await expect(shell).toHaveCSS(
      'background-color',
      mode === 'dark' ? 'rgb(17, 17, 19)' : 'rgb(255, 255, 255)',
    );
    expect(
      await page
        .getByRole('main')
        .evaluate((element) => getComputedStyle(element).getPropertyValue('--tm-ambient').trim()),
    ).toBe(customColor);
    const upcomingCard = page.getByRole('article').filter({
      has: page.getByRole('button', { name: 'ดูรายละเอียด M04', exact: true }),
    });
    const recent = page.getByRole('region', { name: 'ผลการแข่งขันล่าสุด' });
    for (const image of await upcomingCard.locator('img[src^="/logoBranchFaculty/"]').all()) {
      await expect
        .poll(() =>
          image.evaluate(
            (element: HTMLImageElement) => element.complete && element.naturalWidth > 0,
          ),
        )
        .toBe(true);
      await expect(image).toHaveCSS('object-fit', 'contain');
    }
    await expect(upcomingCard.locator('img[src^="/logoBranchFaculty/"]')).toHaveCount(2);
    await expect(
      recent.getByRole('article').first().locator('img[src^="/logoBranchFaculty/"]'),
    ).toHaveCount(2);
    await capture('dashboard', mode);
    await page.getByRole('button', { name: 'ดูการแข่งขันของทีม', exact: true }).click();
    const upcoming = page.getByRole('region', { name: 'ตารางแข่งขันของทีม' });
    const results = page.getByRole('region', { name: 'ผลการแข่งขันของทีม' });
    await page.getByRole('tab', { name: 'ตารางแข่ง', exact: true }).click();
    await expect(upcoming).toBeVisible();
    await expect(results).toHaveCount(0);
    await page.getByRole('tab', { name: 'ผลการแข่งขัน', exact: true }).click();
    await expect(upcoming).toHaveCount(0);
    await expect(
      results.getByRole('button', { name: 'ดูรายละเอียด M10', exact: true }),
    ).toBeVisible();
    await expect(results.getByText('ยกเลิก', { exact: true })).toBeVisible();
    await page.getByRole('tab', { name: 'ทั้งหมด', exact: true }).click();
    await capture('match-center', mode);
    await results.getByRole('button', { name: 'ดูรายละเอียด M07', exact: true }).click();
    expect(
      await page
        .getByRole('article')
        .evaluate((element) => getComputedStyle(element).backgroundImage),
    ).toContain('radial-gradient');
    await expect(matchNav).toHaveAttribute('aria-current', 'page');
    await expect(page.getByText('สถานะผล ผลทางการ', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'ดูผลสาธารณะ' })).toHaveAttribute(
      'href',
      '/e/npru-games/matches/M07',
    );
    await capture('match-detail', mode);
    if (mobile) {
      await more.click();
      await expect(navigation).toHaveCSS('--tm-ambient', customColor);
      await capture('more', mode);
    }
    await page.getByRole('button', { name: 'ดูตัวอย่างธีม (อ่านอย่างเดียว)' }).click();
    await expect(preview).toBeVisible();
    const appearance = await preview.evaluate((element) => ({
      name: element.getAttribute('data-versport-theme'),
      primary: getComputedStyle(element).getPropertyValue('--primary').trim(),
      background: getComputedStyle(element).backgroundColor,
    }));
    expect(appearance.primary).toBe(customColor);
    expect(
      await shell.evaluate((element) =>
        getComputedStyle(element).getPropertyValue('--primary').trim(),
      ),
    ).toBe('#a3e635');
    if (eventAppearance) expect(appearance).toEqual(eventAppearance);
    else eventAppearance = appearance;
    await expect(shell).toHaveAttribute('data-workspace-mode', mode);
    await capture('theme-preview', mode);
    await navigation.getByRole('button', { name: 'ภาพรวมทีม' }).click();
  }

  await page.setViewportSize({ width: widths[0]!, height: 900 });
  await navigation.getByRole('button', { name: 'ภาพรวมทีม' }).focus();
  await page.keyboard.press('Tab');
  await expect(matchNav).toBeFocused();
  await expect(matchNav).toHaveCSS('outline-style', 'solid');

  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  await expect(navigation).toHaveCSS('backdrop-filter', 'none');
  await expect(navigation).toHaveCSS('background-color', 'rgb(28, 28, 31)');
  await expect(navigation).toHaveCSS('background-image', 'none');
  await cdp.detach();
  await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
  await expect(navigation).toHaveCSS('backdrop-filter', 'none');
  await expect(navigation).toHaveCSS('box-shadow', 'none');
  await expect(matchNav).toHaveCSS('transition-duration', '0s');
});

test('FE-08C selects a second authorized team without showing the first team records', async ({
  page,
}) => {
  const path = `/e/${slug}/manage/members`;
  await page.goto(`/login?returnTo=${encodeURIComponent(path)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(path);
  await page.getByRole('button', { name: 'เชื่อมบัญชีเดิม' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('ค้นหาด้วย').selectOption('username');
  await dialog.getByLabel('ชื่อผู้ใช้ที่ตรงกัน').fill('team-manager');
  await dialog.getByRole('button', { name: 'ค้นหาบัญชี' }).click();
  await expect(dialog.getByText('team-manager@example.test · บัญชีเปิดใช้งาน')).toBeVisible();
  await dialog.getByLabel('บทบาทสมาชิก').selectOption('team_manager');
  await dialog.getByLabel('คณะ', { exact: true }).selectOption('edu');
  await dialog.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(dialog).toHaveCount(0);
  const menu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: 'ออกจากระบบ (จำลอง)' }).click();
  await expect(page).toHaveURL('/login');
  await page.getByLabel('บัญชีผู้ใช้').fill('team-manager');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL('/me/workspaces');
  await expect(page.getByText('วิทยาศาสตร์ · ครุศาสตร์', { exact: true })).toBeVisible();
  await page.locator(`a[href="${teamWorkspace}"]`).click();
  await page.setViewportSize({ width: 390, height: 844 });
  const more = page
    .getByRole('navigation', { name: 'เมนูผู้จัดการทีม' })
    .getByRole('button', { name: 'เพิ่มเติม' });
  await more.click();
  const select = page.getByLabel('ทีมที่ได้รับมอบหมาย');
  await expect(select.locator('option')).toHaveCount(2);
  await select.selectOption('edu');
  await expect(page).toHaveURL(`${teamWorkspace}?team=edu`);
  await expect(page.getByRole('heading', { name: 'ครุศาสตร์', exact: true })).toBeVisible();
  await more.click();
  await expect(
    select
      .locator('..')
      .locator('../..')
      .getByRole('img', { name: 'ครุศาสตร์', exact: true })
      .locator('img'),
  ).toHaveAttribute('src', '/logoBranchFaculty/education.png');
  await page.getByRole('button', { name: 'อันดับและเหรียญรางวัล' }).click();
  await expect(page.getByRole('table').getByRole('rowheader', { name: 'วิทยาศาสตร์' })).toHaveCount(
    0,
  );
  await expect(page.getByRole('table').getByRole('rowheader', { name: 'ครุศาสตร์' })).toBeVisible();
});

test('FE-08C shows Mock Event Admin logo replacements and falls back when an opponent image fails', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.route('**/logoBranchFaculty/education.png', (route) => route.abort());
  const adminTeams = `/e/${slug}/manage/teams`;
  await page.goto(`/login?returnTo=${encodeURIComponent(adminTeams)}`);
  async function signIn(username: string) {
    await page.getByLabel('บัญชีผู้ใช้').fill(username);
    await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
    await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  }
  await signIn('demo');
  await expect(page).toHaveURL(adminTeams);
  const science = page.locator('#teams .vs-management-record').filter({
    has: page.getByText('วิทยาศาสตร์', { exact: true }),
  });
  await science.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  const upload = page.getByLabel('โลโก้ทีม', { exact: true });
  const save = page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true });
  await save.click();
  await expect(science.locator('img')).toHaveAttribute(
    'src',
    '/logoBranchFaculty/Science%20and%20Technology.jpg',
  );
  await science.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  await upload.setInputFiles(
    resolve(__dirname, '../../../apps/web/public/logoBranchFaculty/Science and Technology.jpg'),
  );
  await save.click();
  await expect(science.locator('img')).toHaveAttribute('src', /^data:image\/(jpeg|webp);base64,/);
  const updatedLogo = await science.locator('img').getAttribute('src');

  const menu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: 'ออกจากระบบ (จำลอง)' }).click();
  await expect(page).toHaveURL('/login');
  await signIn('team-manager');
  await expect(page).toHaveURL('/me/workspaces');
  await page.locator(`a[href="${teamWorkspace}"]`).click();
  await expect(page).toHaveURL(teamWorkspace);
  const currentTeamLogo = page
    .getByRole('img', { name: 'วิทยาศาสตร์', exact: true })
    .first()
    .locator('img');
  expect(await currentTeamLogo.getAttribute('src')).toBe(updatedLogo);
  const featured = page.getByRole('article').filter({
    has: page.getByRole('button', { name: 'ดูรายละเอียด M04', exact: true }),
  });
  const opposingCrest = featured.getByRole('img', { name: 'ครุศาสตร์', exact: true });
  await expect(opposingCrest.locator('svg')).toBeVisible();
  await expect(opposingCrest.locator('img')).toHaveCount(0);
});
