import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { Scorekeeper } from '../../../apps/web/src/features/versport/competition-screens';
import adapter, {
  mockAuth,
  resetCompetitionFixturesForTest,
  setCompetitionStateForTest,
} from '../../../apps/web/src/features/versport/mock-adapter';
import { resolveScreen } from '../../../apps/web/src/features/versport/routes';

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
      route: resolveScreen(['e', slug, 'scorekeeper']),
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

test('FE-08A filters Bangkok dates, sports and match status, then opens a readonly match by keyboard', async ({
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
  await expect(page.getByText('ยังไม่เปิดให้บันทึกคะแนน · ดูรายละเอียดได้อย่างเดียว')).toBeVisible();
  await expect(page.locator('main form')).toHaveCount(0);
  await expect(page.getByText('ล็อกผล')).toBeVisible();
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
