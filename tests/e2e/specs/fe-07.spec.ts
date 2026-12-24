import { auditAccessiblePage } from '../support/accessibility';
import { expect, test, type Page } from '@playwright/test';
import { AdapterError, type ScoreValue } from '../../../apps/web/src/features/versport/contracts';
import { createResultMock } from '../../../apps/web/src/features/versport/event-admin/result-mock';
import {
  evaluateScore,
  initialScore,
  resultParticipants,
  scoreEntries,
} from '../../../apps/web/src/features/versport/event-admin/result-model';
import adapter, {
  mockAuth,
  resetCompetitionFixturesForTest,
  seedPlacementForTest,
  setCompetitionStateForTest,
} from '../../../apps/web/src/features/versport/mock-adapter';
import {
  eligibleScheduleEntries,
  scheduleCollisions,
} from '../../../apps/web/src/features/versport/event-admin/schedule-model';
import { bangkokInput } from '../../../apps/web/src/features/versport/setup-screens';
import type {
  CreateBracketMatch,
  Match,
  PlacementInput,
  UpdateBracketMatch,
} from '../../../apps/web/src/features/versport/contracts';

const slug = 'npru-games';
const event = `/e/${slug}`;
const manage = `${event}/manage`;
const schedule = `${manage}/schedule`;
const archived = 'npru-games-2568';
const saveName = 'ตรวจและบันทึก (จำลอง)';
const startLabel = 'วัน / เวลาเริ่ม (เวลาไทย)';
const bracketPath = `${manage}/bracket/football-open`;
const bracketSave = 'ตรวจและบันทึกสาย (จำลอง)';

test.beforeEach(() => resetCompetitionFixturesForTest());

async function login(page: Page, target = schedule) {
  await page.goto(`/login?returnTo=${encodeURIComponent(target)}`);
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(target, { timeout: 15000 });
}

async function openAdminLink(page: Page, path: string) {
  const link = page.locator(`a[href="${path}"]:visible`).first();
  const menu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  if (!(await link.isVisible()) && (await menu.isVisible())) await menu.click();
  await link.click();
  await expect(page).toHaveURL(path);
}

async function startForm(page: Page) {
  await page.getByRole('button', { name: 'สร้างแมตช์' }).click();
  const form = page.locator('main form');
  await form.getByLabel('ชนิดกีฬา').selectOption('football');
  await form.getByLabel('รุ่นการแข่งขัน').selectOption('football-open');
  return form;
}

async function adapterLogin(username = 'demo') {
  const grant = await mockAuth.adapter.login(username, 'versport-demo');
  if (grant.kind !== 'authenticated') throw new Error('Expected a mock session');
  mockAuth.session.accept(grant.grant, mockAuth.session.getSnapshot().epoch);
}

test('FE-07A creates and edits a match, validates fields and updates Dashboard and public views', async ({
  page,
}, testInfo) => {
  await login(page, manage);
  const count = page
    .getByRole('group', { name: 'สรุปข้อมูลภาพรวมงานกีฬา' })
    .locator('a', { hasText: 'แมตช์วันนี้' })
    .locator('strong');
  const before = Number(await count.textContent());
  await page
    .getByRole('main')
    .getByRole('link', { name: /^จัดตารางการแข่งขัน/ })
    .click();
  await expect(page).toHaveURL(schedule);
  await expect(page.getByRole('link', { name: 'เปิดสายแข่งขัน' })).toHaveAttribute(
    'href',
    `${manage}/bracket`,
  );
  const form = await startForm(page);
  await expect(form.getByLabel('ทีมเหย้า').locator('option')).toHaveCount(3);
  await expect(form.getByLabel('ทีมเหย้า').locator('option[value="hum"]')).toHaveCount(0);
  await form.getByLabel('ทีมเหย้า').selectOption('football-sci');
  await expect(form.getByLabel('ทีมเยือน').locator('option[value="football-sci"]')).toBeDisabled();
  const today = bangkokInput(new Date().toISOString()).slice(0, 10);
  await form.getByLabel(startLabel).fill(`${today}T23:48`);
  await form.getByLabel('สนามแข่งขัน').selectOption('venue-01');
  await form.getByLabel('เลขแมตช์').fill('321');
  await form.getByLabel('ระยะเวลา (นาที)').fill('4');
  await form.getByRole('button', { name: saveName }).click();
  await expect(form.getByLabel('ระยะเวลา (นาที)')).toBeFocused();
  await form.getByLabel('ระยะเวลา (นาที)').fill('35');
  await form.getByLabel('ทีมเยือน').selectOption('football-edu');
  await form.getByRole('button', { name: saveName }).click();
  await expect(page.getByText('บันทึกตารางการแข่งขันแล้ว (จำลอง)')).toBeVisible();

  await page.getByLabel('ค้นหาแมตช์').fill('321');
  const row = page.getByRole('list', { name: 'รายการแมตช์' }).getByRole('listitem');
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('23:48');
  const matchId = (await row.getByRole('button').getAttribute('aria-label'))?.split(' ').at(-1);
  expect(matchId).toMatch(/^M-/);
  await row.getByRole('button').click();
  await expect(form.getByLabel('รุ่นการแข่งขัน')).toHaveAttribute('readonly', '');
  await expect(form.getByLabel(startLabel)).toHaveValue(`${today}T23:48`);
  await page.screenshot({ path: testInfo.outputPath('schedule-edit.png'), fullPage: true });
  await form.getByLabel(startLabel).fill(`${today}T22:47`);
  await form.getByLabel('สนามแข่งขัน').selectOption('venue-02');
  await form.getByRole('button', { name: saveName }).click();
  await expect(row).toContainText('22:47');
  await openAdminLink(page, manage);
  await expect(count).toHaveText(String(before + 1));
  await page.getByRole('main').getByRole('link', { name: 'ดูหน้าสาธารณะ' }).click();
  await page.locator(`a[href="${event}/schedule"]:visible`).first().click();
  await page.getByRole('button', { name: 'ตัวกรองเพิ่มเติม' }).click();
  await page.getByLabel('วันที่', { exact: true }).fill(today);
  await page.getByRole('button', { name: 'แสดงผลการแข่งขัน' }).click();
  const publicMatch = page.locator(`a[href^="${event}/matches/${matchId}"]`).first();
  await expect(publicMatch).toBeVisible();
  await publicMatch.click();
  const detail = page.getByRole('main');
  await expect(detail.getByText(/22:47 น\./)).toBeVisible();
  await expect(detail.getByRole('link', { name: /ข้อมูลสนาม/ })).toHaveAttribute(
    'href',
    `${event}/venues/venue-02`,
  );
});

test('FE-07A blocks venue and team collisions and retains the editor on conflict', async ({
  page,
}, testInfo) => {
  await login(page);
  const form = await startForm(page);
  await form.getByLabel('สนามแข่งขัน').selectOption('venue-01');
  await form.getByLabel(startLabel).fill('2026-12-07T14:05');
  await form.getByRole('button', { name: saveName }).click();
  const dialog = page.getByRole('dialog', { name: 'พบช่วงเวลาแข่งขันซ้อนทับ' });
  await expect(dialog).toContainText('M01');
  await expect(dialog).toContainText('14:00–15:00');
  await expect(dialog.getByText(/^สนาม:/)).toBeVisible();
  await dialog.getByRole('button', { name: 'กลับแก้ไขเวลา' }).click();
  await expect(form.getByLabel(startLabel)).toHaveValue('2026-12-07T14:05');

  await form.getByLabel('สนามแข่งขัน').selectOption('');
  await form.getByLabel('ทีมเหย้า').selectOption('football-sci');
  await form.getByRole('button', { name: saveName }).click();
  await expect(dialog.getByText('M04', { exact: true })).toBeVisible();
  await expect(dialog.getByText('M09', { exact: true })).toBeVisible();
  await expect(dialog.getByText(/^ทีม:/)).toHaveCount(3);
  await expect(dialog.getByRole('button', { name: /Override|ยืนยันบันทึก/i })).toHaveCount(0);
  await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
  await page.screenshot({ path: testInfo.outputPath('schedule-conflict.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(form.getByLabel('ทีมเหย้า')).toHaveValue('football-sci');
});

test('FE-07A filters and paginates with keyboard focus and unsaved-changes confirmation', async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  await login(page);
  const rows = page.getByRole('list', { name: 'รายการแมตช์' }).getByRole('listitem');
  await expect(rows).toHaveCount(10);
  const newMatch = await startForm(page);
  await newMatch.getByLabel('เลขแมตช์').fill('932');
  await newMatch.getByRole('button', { name: saveName }).click();
  await expect(page.getByText('11 แมตช์', { exact: true })).toBeVisible();
  const first = await rows.first().textContent();
  await page.getByRole('button', { name: 'ถัดไป' }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('แมตช์ 932');
  await expect(rows.first()).not.toHaveText(first!);
  await page.getByLabel('ค้นหาแมตช์').fill('no-match-here');
  await expect(page.getByText('ไม่พบแมตช์ตามตัวกรอง')).toBeVisible();

  await page.getByLabel('ค้นหาแมตช์').clear();
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const create = page.getByRole('button', { name: 'สร้างแมตช์' });
    await expect(create).toBeVisible();
    expect((await create.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect((await create.boundingBox())?.width).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`schedule-list-${width}.png`),
      fullPage: true,
    });
    await create.focus();
    await page.keyboard.press('Enter');
    const form = page.locator('main form');
    await expect(form.getByRole('heading')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(form.getByLabel('ชนิดกีฬา')).toBeFocused();
    await form.getByLabel('ชนิดกีฬา').selectOption('football');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`schedule-form-${width}.png`),
      fullPage: true,
    });
    await form.getByRole('button', { name: 'กลับตาราง' }).click();
    const confirm = page.getByRole('dialog', { name: 'ละทิ้งการเปลี่ยนแปลงหรือไม่' });
    await expect(confirm).toBeVisible();
    await confirm.getByRole('button', { name: 'แก้ไขต่อ' }).click();
    await expect(form.getByLabel('ชนิดกีฬา')).toHaveValue('football');
    await form.getByRole('button', { name: 'กลับตาราง' }).click();
    await confirm.getByRole('button', { name: 'ละทิ้งการเปลี่ยนแปลง', exact: true }).click();
    await expect(create).toBeFocused();
  }
  await page.getByLabel('ชนิดกีฬา').selectOption('football');
  await page.getByLabel('รุ่นการแข่งขัน').selectOption('football-open');
  await page.getByLabel('วันแข่งขัน (เวลาไทย)').fill('2026-12-07');
  await page.getByLabel('สนามแข่งขัน').selectOption('venue-02');
  await page.getByLabel('สถานะแมตช์').selectOption('scheduled');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('M02');
  await rows.getByRole('button').click();
  await page.locator('main form').getByLabel('เลขแมตช์').fill('22');
  const dashboard = page
    .getByRole('navigation', { name: 'เมนูจัดการงาน' })
    .getByRole('link', { name: 'ภาพรวม', exact: true });
  if (!(await dashboard.isVisible()))
    await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).click();
  await dashboard.click();
  await expect(page.getByRole('dialog', { name: 'ละทิ้งการเปลี่ยนแปลงหรือไม่' })).toBeVisible();
  await page.getByRole('button', { name: 'ละทิ้งการเปลี่ยนแปลง', exact: true }).click();
  await expect(page).toHaveURL(manage);
});

test('FE-07A guided schedule clears filters, prefills division and prevents duplicate participants', async ({
  page,
}) => {
  await login(page);
  await expect(page.getByRole('group', { name: 'ภาพรวมตารางแข่งขัน' })).toBeVisible();
  await page.getByLabel('ค้นหาแมตช์').fill('missing-fixture-match');
  await expect(page.getByText('ไม่พบแมตช์ตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await expect(page.getByLabel('ค้นหาแมตช์')).toHaveValue('');
  await page.getByLabel('ชนิดกีฬา', { exact: true }).selectOption('football');
  await page.getByLabel('รุ่นการแข่งขัน', { exact: true }).selectOption('football-open');
  await page.getByRole('button', { name: 'สร้างแมตช์', exact: true }).click();
  const form = page.locator('main form');
  await expect(form.getByLabel('รุ่นการแข่งขัน')).toHaveValue('football-open');
  await form.getByLabel('ทีมเหย้า').selectOption('football-sci');
  await expect(form.getByLabel('ทีมเยือน').locator('option[value="football-sci"]')).toBeDisabled();
  await form.getByLabel(startLabel).fill('2026-12-20T23:30');
  await form.getByLabel('ระยะเวลา (นาที)').fill('90');
  await expect(form).toContainText('01:00');
});

test('FE-07A locked and archived match forms are readonly', async ({ page }) => {
  await login(page);
  await page.getByLabel('ค้นหาแมตช์').fill('M07');
  await page.getByRole('button', { name: 'เปิดรายละเอียด M07' }).click();
  const form = page.locator('main form');
  await expect(form.getByText('แมตช์นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(form.getByLabel(startLabel)).toBeDisabled();
  await expect(form.getByRole('button', { name: saveName })).toHaveCount(0);
  await login(page, `/e/${archived}/manage/schedule`);
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(page.getByRole('button', { name: 'สร้างแมตช์' })).toHaveCount(0);
});

test('FE-07A mock adapter validates scope, immutable division, ISO conversion and override denial', async () => {
  await adapterLogin();
  const command = {
    divisionId: 'football-open',
    venueId: 'venue-01',
    roundNumber: 4,
    matchNumber: 731,
    durationMinutes: 30,
    startAt: '2028-01-02T00:17:00+07:00',
    entries: [
      { entryId: 'football-sci', slot: 1 },
      { entryId: 'football-edu', slot: 2 },
    ],
  };
  const foreign = 'bracket-32-demo';
  const foreignEvent = await adapter.publicEvent(foreign);
  const before = (await adapter.management(slug)).matches.length;
  await expect(
    adapter.createScheduleMatch(slug, { ...command, divisionId: foreignEvent.divisions[0]!.id }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(
    adapter.createScheduleMatch(slug, { ...command, venueId: foreignEvent.venues[0]!.id }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.createScheduleMatch(slug, { ...command, divisionId: 'volleyball-open' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.createScheduleMatch(slug, { ...command, durationMinutes: 481 }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.createScheduleMatch(slug, { ...command, startAt: '2028-01-02' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.updateScheduleMatch(slug, foreignEvent.matches[0]!.id, { durationMinutes: 40 }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(
    adapter.updateScheduleMatch(slug, 'M07', { durationMinutes: 40 }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await expect(adapter.createScheduleMatch(archived, command)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });

  const overlap = { ...command, startAt: '2026-12-07T14:02:00+07:00' };
  await expect(adapter.createScheduleMatch(slug, overlap)).rejects.toMatchObject({
    code: 'CONFLICT',
    collisions: expect.arrayContaining([
      expect.objectContaining({ matchId: 'M01', venueId: 'venue-01', teamIds: ['sci', 'edu'] }),
      expect.objectContaining({ matchId: 'M04', venueId: '', teamIds: ['sci', 'edu'] }),
    ]),
  });
  await expect(
    adapter.createScheduleMatch(slug, { ...overlap, overrideConflict: true }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.createScheduleMatch(slug, {
      ...overlap,
      overrideConflict: true,
      overrideReason: 'Schedule exception',
    }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  expect((await adapter.management(slug)).matches).toHaveLength(before);
  await adapterLogin('limited');
  await expect(
    adapter.createScheduleMatch(slug, {
      ...overlap,
      overrideConflict: true,
      overrideReason: 'Schedule exception',
    }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });

  await adapterLogin();
  await adapter.createScheduleMatch(slug, command);
  const created = (await adapter.management(slug)).matches.find(
    ({ matchNumber }) => matchNumber === 731,
  )!;
  expect(created).toMatchObject({
    startsAt: '2028-01-01T17:17:00.000Z',
    divisionId: 'football-open',
    entries: command.entries,
  });
  expect(bangkokInput(created.startsAt)).toBe('2028-01-02T00:17');
  await expect(
    adapter.updateScheduleMatch(slug, created.id, { ...command, durationMinutes: 45 }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  const boundary = { ...created, id: 'boundary', startsAt: '2028-01-01T17:47:00.000Z' };
  expect(
    scheduleCollisions(created, [
      boundary,
      { ...boundary, id: 'paused', startsAt: created.startsAt, matchStatus: 'postponed' },
    ]),
  ).toEqual([]);
  await adapter.updateScheduleMatch(slug, created.id, { venueId: null, durationMinutes: 45 });
  const projected = (await adapter.publicEvent(slug)).matches.find(({ id }) => id === created.id);
  expect(projected).toMatchObject({
    venueId: '',
    duration: 45,
    startsAt: created.startsAt,
    homeId: 'sci',
    awayId: 'edu',
    resultStatus: 'pending',
  });
  expect(projected?.entries).toBeUndefined();
});

test('FE-07A keeps all 33 reactivated eligible entries selectable', async () => {
  await adapterLogin();
  const division = (await adapter.management(slug)).divisions.find(
    ({ id }) => id === 'football-open',
  )!;
  const capacityDivision = { ...division, id: 'schedule-capacity', name: 'Schedule Capacity' };
  await adapter.saveRecord(slug, 'divisions', capacityDivision);
  const teamEntries = [];
  for (let index = 1; index <= 33; index++) {
    const team = {
      id: `schedule-team-${index}`,
      name: `Schedule Capacity ${index}`,
      abbreviation: '',
      color: '',
      description: '',
    };
    await adapter.saveRecord(slug, 'teams', team);
    const entry = {
      id: `schedule-entry-${index}`,
      name: team.name,
      teamId: team.id,
      divisionId: capacityDivision.id,
    };
    teamEntries.push(entry);
    await adapter.saveRecord(slug, 'entries', {
      ...entry,
      status: index === 33 ? 'withdrawn' : 'active',
    });
  }
  const last = teamEntries[32]!;
  await adapter.saveRecord(slug, 'entries', { ...last, status: 'active' });
  const data = await adapter.management(slug);
  const eligible = eligibleScheduleEntries(data.entries, data.teams, capacityDivision.id);
  expect(eligible).toHaveLength(33);
  expect(eligible).toContainEqual(expect.objectContaining({ id: last.id }));
  await adapter.createScheduleMatch(slug, {
    divisionId: capacityDivision.id,
    roundNumber: 1,
    matchNumber: 1,
    entries: [
      { slot: 1, entryId: last.id },
      { slot: 2, entryId: teamEntries[0]!.id },
    ],
  });
  expect((await adapter.management(slug)).matches).toContainEqual(
    expect.objectContaining({ divisionId: capacityDivision.id, homeId: last.teamId }),
  );
});

async function newBracketMatch(number: number, values: Partial<CreateBracketMatch> = {}) {
  const command = { divisionId: 'football-open', roundNumber: 1, matchNumber: number, ...values };
  await adapter.createBracketMatch(slug, command);
  const match = (await adapter.management(slug)).matches.find(
    ({ matchNumber, divisionId }) =>
      matchNumber === command.matchNumber && divisionId === command.divisionId,
  );
  if (!match) throw new Error('Expected the new bracket match');
  return match;
}

test('FE-07B selects a division and edits a match from the keyboard round list', async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  await login(page, manage);
  await page
    .getByRole('main')
    .getByRole('link', { name: /^สร้างสายการแข่งขัน/ })
    .click();
  await page.locator(`main a[href="${bracketPath}"]`).click();
  await expect(page).toHaveURL(bracketPath);
  const diagram = page.getByLabel('สายการแข่งขันตามรอบ', { exact: true });
  await expect(diagram.getByRole('button', { name: /^M03/ })).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath('bracket-preview.png'),
    fullPage: true,
    scale: 'css',
  });
  await page.getByRole('button', { name: 'ดูรายการตามรอบ' }).click();
  const list = page.getByLabel('รายการตามรอบ', { exact: true });
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const edit = list.getByRole('button', { name: 'เปิดรายละเอียด M02' });
    expect((await edit.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`bracket-list-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    await edit.focus();
    await page.keyboard.press('Enter');
    const form = page.locator('main form');
    await expect(form.getByRole('heading')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(form.getByLabel('รอบการแข่งขัน')).toBeFocused();
    await expect(form.getByLabel('แมตช์ถัดไปของผู้ชนะ')).toHaveValue('M03');
    await expect(form.getByLabel('รายการสมัครช่อง A').getByText('Seed 1 · วิทยาศาสตร์')).toHaveCount(1);
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`bracket-form-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    await form.getByRole('button', { name: 'กลับสายแข่งขัน' }).click();
    await expect(edit).toBeFocused();
  }
  await list.getByRole('button', { name: 'เปิดรายละเอียด M03' }).click();
  const invalid = page.locator('main form');
  await invalid.getByLabel('แมตช์ถัดไปของผู้ชนะ').selectOption('M02');
  await invalid.getByLabel('ช่องปลายทางผู้ชนะ').selectOption('1');
  await invalid.getByRole('button', { name: bracketSave }).click();
  await expect(invalid.getByText('สายแข่งขันมีลิงก์วน')).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath('bracket-invalid.png'),
    fullPage: true,
    scale: 'css',
  });
  await invalid.getByRole('button', { name: 'กลับสายแข่งขัน' }).click();
  await page
    .getByRole('dialog', { name: 'ยังไม่ได้บันทึกสายแข่งขัน' })
    .getByRole('button', { name: 'ทิ้งการแก้ไข' })
    .click();
  await list.getByRole('button', { name: 'เปิดรายละเอียด M01' }).click();
  await expect(page.locator('main form').getByLabel('เลขแมตช์')).toBeDisabled();
  await expect(page.getByRole('button', { name: bracketSave })).toHaveCount(0);
  await login(page, `/e/${archived}/manage/bracket`);
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(page.getByText('ยังไม่มีรุ่นการแข่งขัน')).toBeVisible();
});

test('FE-07B finds divisions and preserves an unfinished bracket draft', async ({ page }) => {
  await login(page, `${manage}/bracket`);
  const search = page.getByRole('searchbox', { name: 'ค้นหารุ่นสำหรับสายแข่งขัน' });
  await search.fill('nonexistent-division');
  await expect(page.getByText('ไม่พบรุ่นตามคำค้นหา')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างคำค้นหา' }).click();
  await expect(search).toHaveValue('');
  await page.locator(`a[href="${bracketPath}"]`).click();
  await expect(page.getByRole('group', { name: 'ภาพรวมสายแข่งขัน' })).toBeVisible();
  await page.getByRole('button', { name: 'สร้างแมตช์ในสาย' }).click();
  const form = page.locator('main form');
  await form.getByLabel('ช่วงการแข่งขัน').fill('Draft final');
  await form.getByRole('button', { name: 'กลับสายแข่งขัน' }).click();
  const dialog = page.getByRole('dialog', { name: 'ยังไม่ได้บันทึกสายแข่งขัน' });
  await dialog.getByRole('button', { name: 'แก้ไขต่อ' }).click();
  await expect(form.getByLabel('ช่วงการแข่งขัน')).toHaveValue('Draft final');
  await form.getByRole('button', { name: 'กลับสายแข่งขัน' }).click();
  await dialog.getByRole('button', { name: 'ทิ้งการแก้ไข' }).click();
  await expect(page.getByRole('button', { name: 'สร้างแมตช์ในสาย' })).toBeFocused();
});

test('FE-07B saves manual TBD and Bye matches and projects both into Public Bracket', async ({
  page,
}, testInfo) => {
  await login(page, bracketPath);
  const create = page.getByRole('button', { name: 'สร้างแมตช์ในสาย' });
  const form = page.locator('main form');
  await create.click();
  await form.getByLabel('รอบการแข่งขัน').fill('4');
  await form.getByLabel('เลขแมตช์').fill('614');
  await form.getByLabel('ช่วงการแข่งขัน').fill('รอบทดสอบ');
  await form.getByLabel('กลุ่ม').fill('A');
  await form.getByRole('button', { name: bracketSave }).click();
  await expect(page.getByText('บันทึกสายแข่งขันแล้ว (จำลอง)')).toBeVisible();
  const finalRound = page.getByRole('heading', { name: 'รอบที่ 4', exact: true }).locator('..');
  const targetId =
    (await finalRound.getByRole('button').locator('small').textContent())?.split(' · ')[0] ?? '';
  expect(targetId).toMatch(/^M-/);
  await expect(finalRound.getByRole('button')).toContainText('TBD');

  await create.click();
  await form.getByLabel('รอบการแข่งขัน').fill('3');
  await form.getByLabel('เลขแมตช์').fill('613');
  await form.getByLabel('Bye · ผ่านรอบโดยไม่มีคู่แข่งขัน').check();
  await form.getByRole('button', { name: bracketSave }).click();
  await expect(form.getByText('Bye ต้องมีรายการสมัครเดียวและไม่มีปลายทางผู้แพ้')).toBeVisible();
  await form.getByLabel('รายการสมัครช่อง A').selectOption('football-sci');
  await form.getByLabel('แมตช์ถัดไปของผู้ชนะ').selectOption(targetId);
  await form.getByLabel('ช่องปลายทางผู้ชนะ').selectOption('1');
  await page.screenshot({
    path: testInfo.outputPath('bracket-bye.png'),
    fullPage: true,
    scale: 'css',
  });
  await form.getByRole('button', { name: bracketSave }).click();
  const byeRound = page.getByRole('heading', { name: 'รอบที่ 3', exact: true }).locator('..');
  await expect(byeRound.getByRole('button')).toContainText('Bye');
  await expect(finalRound.getByRole('button')).toContainText('วิทยาศาสตร์');
  await expect(finalRound.getByRole('button')).toContainText('TBD');
  await page.getByRole('link', { name: 'ดูสายสาธารณะ' }).click();
  const projected = page.locator(`a[href="${event}/matches/${targetId}"]`);
  await expect(projected).toContainText('วิทยาศาสตร์');
  await expect(projected).toContainText('TBD');
  await projected.click();
  await expect(page.getByRole('heading', { name: 'รายละเอียดการแข่งขัน' })).toBeVisible();
  await expect(page.getByRole('main')).toContainText('วิทยาศาสตร์');
});

test('FE-07B rejects invalid graph changes and preserves schedule, slots and protected results', async () => {
  await adapterLogin();
  const target = await newBracketMatch(621, { entries: [{ entryId: 'football-edu', slot: 2 }] });
  const loser = await newBracketMatch(622);
  const third = await newBracketMatch(623);
  const source = await newBracketMatch(624, {
    nextMatchId: target.id,
    nextSlot: 1,
    loserNextMatchId: loser.id,
    loserNextSlot: 2,
  });
  const snapshot = await adapter.management(slug);
  const current = snapshot.matches.find(({ id }) => id === source.id);
  expect(current).toMatchObject({
    nextMatchId: target.id,
    nextSlot: 1,
    loserNextMatchId: loser.id,
    loserNextSlot: 2,
  });
  const rejects = async (id: string, fields: UpdateBracketMatch, code: string) => {
    await expect(adapter.updateBracketMatch(slug, id, fields)).rejects.toMatchObject({ code });
    expect(await adapter.management(slug)).toEqual(snapshot);
  };
  await rejects(source.id, { nextMatchId: source.id, nextSlot: 1 }, 'VALIDATION');
  await rejects(target.id, { nextMatchId: source.id, nextSlot: 1 }, 'VALIDATION');
  await rejects(third.id, { nextMatchId: target.id, nextSlot: 1 }, 'CONFLICT');
  await rejects(third.id, { nextMatchId: target.id, nextSlot: 2 }, 'CONFLICT');
  await rejects(third.id, { nextMatchId: 'B01', nextSlot: 1 }, 'VALIDATION');
  await rejects(third.id, { nextMatchId: 'K01', nextSlot: 1 }, 'VALIDATION');
  await rejects(third.id, { nextMatchId: target.id, nextSlot: null }, 'VALIDATION');
  await rejects(
    third.id,
    {
      entries: [
        { entryId: 'football-sci', slot: 1 },
        { entryId: 'football-edu', slot: 1 },
      ],
    },
    'VALIDATION',
  );
  await rejects(
    third.id,
    {
      entries: [
        { entryId: 'football-sci', slot: 1 },
        { entryId: 'football-sci', slot: 2 },
      ],
    },
    'VALIDATION',
  );
  await rejects(third.id, { entries: [{ entryId: 'foreign-entry', slot: 1 }] }, 'VALIDATION');
  await rejects(third.id, { isBye: true }, 'VALIDATION');
  await rejects('M07', { stage: 'อัปเดตผลแล้ว' }, 'CONFLICT');
  await rejects('M01', { nextMatchId: null, nextSlot: null }, 'CONFLICT');
  await rejects(third.id, { nextMatchId: 'M01', nextSlot: 1 }, 'CONFLICT');
  await expect(
    adapter.createBracketMatch(archived, {
      divisionId: 'football-open',
      roundNumber: 1,
      matchNumber: 629,
    }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(adapter.updateBracketMatch(archived, source.id, {})).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });

  await adapter.createScheduleMatch(slug, {
    divisionId: 'football-open',
    roundNumber: 1,
    matchNumber: 625,
    startAt: '2026-12-07T14:05:00+07:00',
    durationMinutes: 20,
  });
  const scheduled = (await adapter.management(slug)).matches.find(
    ({ matchNumber }) => matchNumber === 625,
  )!;
  await adapter.updateBracketMatch(slug, scheduled.id, { stage: 'Stage', groupName: 'A' });
  const before = await adapter.management(slug);
  await expect(
    adapter.updateBracketMatch(slug, scheduled.id, {
      entries: [{ entryId: 'football-sci', slot: 1 }],
    }),
  ).rejects.toMatchObject({ code: 'CONFLICT', collisions: expect.any(Array) });
  await expect(
    adapter.createBracketMatch(slug, {
      divisionId: 'football-open',
      roundNumber: 1,
      matchNumber: 626,
      isBye: true,
      entries: [{ entryId: 'football-sci', slot: 1 }],
      nextMatchId: scheduled.id,
      nextSlot: 1,
    }),
  ).rejects.toMatchObject({ code: 'CONFLICT', collisions: expect.any(Array) });
  await expect(
    adapter.updateScheduleMatch(slug, target.id, {
      entries: [{ entryId: 'football-sci', slot: 1 }],
    }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  expect(await adapter.management(slug)).toEqual(before);
  const projected = (await adapter.publicEvent(slug)).matches.find(({ id }) => id === scheduled.id);
  expect(projected).toMatchObject({
    startsAt: scheduled.startsAt,
    duration: scheduled.duration,
    venueId: scheduled.venueId,
    stage: 'Stage',
    groupName: 'A',
  });
});

test('FE-07B supports 32 seeded entries and 31 manual matches across five rounds and blocks 33', async () => {
  await adapterLogin();
  const division = (await adapter.management(slug)).divisions.find(
    ({ id }) => id === 'football-open',
  )!;
  const cup = { ...division, id: 'manual-bracket-32', name: 'Manual Bracket 32' };
  await adapter.saveRecord(slug, 'divisions', cup);
  const entries = [];
  for (let index = 1; index <= 33; index++) {
    const team = {
      id: `bracket-team-${index}`,
      name: `Bracket Team ${index}`,
      abbreviation: '',
      color: '',
      description: '',
    };
    await adapter.saveRecord(slug, 'teams', team);
    const entry = {
      id: `bracket-entry-${index}`,
      name: team.name,
      teamId: team.id,
      divisionId: cup.id,
      seedNumber: index,
    };
    entries.push(entry);
    await adapter.saveRecord(slug, 'entries', {
      ...entry,
      status: index === 33 ? 'withdrawn' : 'active',
    });
  }
  const rounds = new Map<number, Match[]>();
  for (let round = 5; round >= 1; round--) {
    const matches = [];
    const destinations = rounds.get(round + 1);
    for (let index = 0; index < 2 ** (5 - round); index++) {
      matches.push(
        await newBracketMatch(index + 1, {
          divisionId: cup.id,
          roundNumber: round,
          matchNumber: round * 100 + index + 1,
          entries:
            round === 1
              ? [
                  { entryId: entries[index * 2]!.id, slot: 1 },
                  { entryId: entries[index * 2 + 1]!.id, slot: 2 },
                ]
              : [],
          nextMatchId: destinations?.[Math.floor(index / 2)]?.id,
          nextSlot: destinations ? (index % 2) + 1 : undefined,
        }),
      );
    }
    rounds.set(round, matches);
  }
  const data = await adapter.management(slug);
  const matches = data.matches.filter(({ divisionId }) => divisionId === cup.id);
  expect(matches).toHaveLength(31);
  expect([...rounds.values()].map((matches) => matches.length)).toEqual([1, 2, 4, 8, 16]);
  expect(
    new Set(matches.flatMap((match) => (match.entries ?? []).map(({ entryId }) => entryId))).size,
  ).toBe(32);
  const published = await adapter.publicEvent(slug);
  expect(
    published.bracket.filter(({ matchId }) => matches.some(({ id }) => id === matchId)),
  ).toHaveLength(31);
  expect(matches.filter(({ nextMatchId }) => nextMatchId)).toHaveLength(30);
  await adapter.saveRecord(slug, 'entries', { ...entries[32]!, status: 'active' });
  const overCapacity = await adapter.management(slug);
  expect(eligibleScheduleEntries(overCapacity.entries, overCapacity.teams, cup.id)).toHaveLength(
    33,
  );
  await expect(
    adapter.createBracketMatch(slug, { divisionId: cup.id, roundNumber: 1, matchNumber: 699 }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.updateBracketMatch(slug, matches[0]!.id, { stage: 'Too many entries' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  expect(await adapter.management(slug)).toEqual(overCapacity);
});

const resultsPath = `${manage}/results`;
const points = (home: number, away: number) => ({ type: 'points', home, away }) as const;
const scoreCommand = (match: Match, score: ScoreValue, client_request_id?: string) => ({
  version: match.version,
  entries: scoreEntries(match, score),
  client_request_id,
});
async function reviewMatch(id: string) {
  const match = (await adapter.management(slug)).matches.find((item) => item.id === id);
  if (!match) throw new Error(`Missing match ${id}`);
  return match;
}

const footballEntries = [
  { entryId: 'football-sci', slot: 1 },
  { entryId: 'football-edu', slot: 2 },
];

test('FE-07E carries Master Data through competition, public awards and Controlled Unlock', async () => {
  await adapterLogin();
  const before = await adapter.management(slug);
  const baseline = await adapter.publicEvent(slug);
  const divisionId = 'fe07e-acceptance';
  const division = before.divisions.find(({ id }) => id === 'football-open')!;
  await adapter.saveRecord(slug, 'divisions', {
    ...division,
    id: divisionId,
    name: 'Acceptance division',
  });
  const entries = ['sci', 'edu'].map((teamId, index) => ({
    entryId: `${divisionId}-${teamId}`,
    teamId,
    slot: index + 1,
  }));
  for (const { entryId, teamId } of entries) {
    await adapter.saveRecord(slug, 'entries', { id: entryId, divisionId, teamId, name: teamId });
  }
  await adapter.createScheduleMatch(slug, {
    divisionId,
    matchNumber: 970,
    roundNumber: 1,
    venueId: 'venue-01',
    startAt: '2028-01-25T10:00:00+07:00',
    durationMinutes: 30,
    entries: entries.map(({ entryId, slot }) => ({ entryId, slot })),
  });
  const scheduled = (await adapter.management(slug)).matches.find(
    (match) => match.divisionId === divisionId && match.matchNumber === 970,
  )!;
  const final = await newBracketMatch(971, {
    divisionId,
    roundNumber: 2,
    entries: [{ entryId: entries[1]!.entryId, slot: 2 }],
  });
  await adapter.updateBracketMatch(slug, scheduled.id, { nextMatchId: final.id, nextSlot: 1 });
  expect((await adapter.publicEvent(slug)).bracket).toContainEqual(
    expect.objectContaining({ matchId: scheduled.id, nextMatchId: final.id }),
  );
  const officialize = async (id: string) => {
    const match = await reviewMatch(id);
    await adapter.submitResult(slug, id, scoreCommand(match, points(2, 0), `fe07e-${id}`));
    await adapter.verifyResult(slug, id, { version: (await reviewMatch(id)).version });
    await adapter.officializeResult(slug, id, { version: (await reviewMatch(id)).version });
  };
  await officialize(scheduled.id);
  const award = { entryId: entries[0]!.entryId, rank: 1, medalType: 'gold', points: 10 } as const;
  await expect(adapter.replacePlacements(slug, divisionId, [award], [])).rejects.toMatchObject({
    code: 'CONFLICT',
  });
  expect(await reviewMatch(final.id)).toMatchObject({ homeId: 'sci', awayId: 'edu' });
  await officialize(final.id);
  await adapter.replacePlacements(slug, divisionId, [award], []);
  const published = await adapter.publicEvent(slug);
  expect(published.placementsByDivision?.[divisionId]).toMatchObject([award]);
  expect(published.medalsByDivision?.[divisionId]).toMatchObject([
    { teamId: 'sci', gold: 1, totalPoints: 10 },
  ]);
  const preview = await adapter.previewUnlock(slug, scheduled.id);
  expect(preview.affectedPlacements).toMatchObject([award]);
  expect(preview.downstreamMatches.map(({ id }) => id)).toEqual([final.id]);
  await adapter.unlock(slug, scheduled.id, {
    version: preview.version,
    expectedImpactHash: preview.impactHash,
    confirmCascade: true,
    reason: 'Verify acceptance rollback and projection refresh',
  });
  const unlocked = await adapter.management(slug);
  expect(unlocked.placements).toEqual(before.placements);
  expect(unlocked.matches.filter((match) => match.divisionId !== divisionId)).toEqual(
    before.matches,
  );
  expect(unlocked.matches.find(({ id }) => id === final.id)).toMatchObject({
    homeId: '',
    score: null,
    resultStatus: 'pending',
  });
  expect((await adapter.publicEvent(slug)).medals).toEqual(baseline.medals);
});

test('FE-07C validates four score types, true zero, draw policy and division scoring configuration', async () => {
  await adapterLogin();
  const data = await adapter.management(slug);
  const base = data.matches.find(({ id }) => id === 'M02')!;
  const division = data.divisions.find(({ id }) => id === base.divisionId)!;
  expect(base.score).toBeNull();
  expect(initialScore('points', base.score)).toMatchObject({ home: NaN, away: NaN });
  expect(evaluateScore(base, division, scoreEntries(base, points(0, 0)), false).scoreDisplay).toBe(
    '0 : 0',
  );
  expect(() => evaluateScore(base, division, scoreEntries(base, points(0, 0)), true)).toThrow(
    'ต้องมีผู้ชนะ',
  );
  expect(
    evaluateScore(
      base,
      { ...division, format: 'round_robin' },
      scoreEntries(base, points(0, 0)),
      true,
    ).winnerEntryId,
  ).toBeUndefined();

  const config = {
    schema_version: 1,
    win_points: 3,
    draw_points: 1,
    loss_points: 0,
    allow_draw: true,
    best_of: 3,
  } as const;
  const sets = {
    type: 'sets',
    sets: [
      { home: 25, away: 22 },
      { home: 24, away: 26 },
      { home: 25, away: 19 },
    ],
  } as const;
  const validSets: ScoreValue = { ...sets, sets: [...sets.sets] };
  const setDivision = {
    ...division,
    scoreType: 'sets',
    scoringConfig: { ...config, points_per_set: 25, win_by_margin: 2 },
  } as const;
  expect(evaluateScore(base, setDivision, scoreEntries(base, validSets), true).scoreDisplay).toBe(
    '2 : 1',
  );
  expect(() =>
    evaluateScore(
      base,
      setDivision,
      scoreEntries(base, {
        ...validSets,
        sets: [
          { home: 25, away: 24 },
          { home: 25, away: 19 },
        ],
      }),
      true,
    ),
  ).toThrow('จบเซต');
  expect(() =>
    evaluateScore(
      base,
      setDivision,
      scoreEntries(base, { ...validSets, sets: [{ home: 25, away: 19 }] }),
      true,
    ),
  ).toThrow('Best of');
  const elapsed = scoreEntries(base, { type: 'time', homeSeconds: 4.23, awaySeconds: 5 });
  const timeDivision = { ...division, scoreType: 'time' } as const;
  expect(evaluateScore(base, timeDivision, elapsed, true).winnerEntryId).toBe(elapsed[0]!.entryId);
  expect(
    evaluateScore(
      base,
      { ...timeDivision, scoringConfig: { ...config, time_direction: 'highest_wins' } },
      elapsed,
      true,
    ).winnerEntryId,
  ).toBe(elapsed[1]!.entryId);
  expect(() =>
    evaluateScore(
      base,
      timeDivision,
      scoreEntries(base, { type: 'time', homeSeconds: 0, awaySeconds: 4 }),
      true,
    ),
  ).toThrow('มากกว่า 0');
  const esports = { ...division, scoreType: 'esports', scoringConfig: config } as const;
  expect(
    evaluateScore(
      base,
      esports,
      scoreEntries(base, { type: 'esports', home: 2, away: 0, map: 'Arena' }),
      true,
    ).score,
  ).toMatchObject({ type: 'esports', map: 'Arena' });
  expect(() =>
    evaluateScore(
      base,
      esports,
      scoreEntries(base, { type: 'esports', home: 2.5, away: 0, map: '' }),
      true,
    ),
  ).toThrow('ชนิดคะแนน');
  expect(
    resultParticipants({ ...base, entries: [...footballEntries, { entryId: 'third', slot: 3 }] }),
  ).toEqual([]);
  await expect(
    adapter.saveProvisional(slug, base.id, scoreCommand(base, points(-1, 0))),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
});

test('FE-07C checks result transitions, idempotency, self-verification, scope and advancement', async () => {
  await adapterLogin();
  const football = (await adapter.management(slug)).divisions.find(
    ({ id }) => id === 'football-open',
  )!;
  const divisionId = 'verification-single-third';
  await adapter.saveRecord(slug, 'divisions', {
    ...football,
    id: divisionId,
    name: 'Verification single third place',
    thirdPlace: 'single',
  });
  const entries = [];
  for (const [index, teamId] of ['sci', 'edu'].entries()) {
    const entryId = `verify-${teamId}`;
    await adapter.saveRecord(slug, 'entries', { id: entryId, name: teamId, teamId, divisionId });
    entries.push({ entryId, slot: index + 1 });
  }
  const destination = await newBracketMatch(751, { divisionId, roundNumber: 2 });
  const third = await newBracketMatch(752, { divisionId, roundNumber: 2 });
  const source = await newBracketMatch(753, {
    divisionId,
    entries,
    nextMatchId: destination.id,
    nextSlot: 1,
    loserNextMatchId: third.id,
    loserNextSlot: 2,
  });
  const zero = scoreCommand(source, points(0, 0), 'fe07c-provisional');
  await expect(
    adapter.officializeResult(slug, source.id, { version: source.version }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await adapter.saveProvisional(slug, source.id, zero);
  const provisional = await reviewMatch(source.id);
  expect(provisional).toMatchObject({
    matchStatus: 'live',
    resultStatus: 'live_provisional',
    scoreDisplay: '0 : 0',
    version: source.version + 1,
  });
  await adapter.saveProvisional(slug, source.id, zero);
  expect(await reviewMatch(source.id)).toEqual(provisional);
  await expect(
    adapter.saveProvisional(
      slug,
      source.id,
      scoreCommand(source, points(4, 0), zero.client_request_id),
    ),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await expect(adapter.submitResult(slug, source.id, { ...zero })).rejects.toMatchObject({
    code: 'CONFLICT',
  });
  const duplicate = scoreCommand(provisional, points(2, 0));
  duplicate.entries[1] = duplicate.entries[0]!;
  await expect(adapter.submitResult(slug, source.id, duplicate)).rejects.toMatchObject({
    code: 'VALIDATION',
  });
  await adapter.submitResult(
    slug,
    source.id,
    scoreCommand(provisional, points(2, 0), 'fe07c-submit'),
  );
  const submitted = await reviewMatch(source.id);
  expect(submitted).toMatchObject({ matchStatus: 'finished', resultStatus: 'submitted' });
  expect((await reviewMatch(destination.id)).homeId).toBe('');
  await expect(
    adapter.verifyResult(slug, source.id, { version: provisional.version }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  const verify = { version: submitted.version, client_request_id: 'fe07c-verify' };
  await adapterLogin('limited');
  await expect(adapter.verifyResult(slug, source.id, verify)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await adapterLogin();
  await expect(adapter.verifyResult('university-cup', source.id, verify)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  await expect(adapter.verifyResult(archived, source.id, verify)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await adapter.verifyResult(slug, source.id, verify);
  await adapter.verifyResult(slug, source.id, verify);
  const verified = await reviewMatch(source.id);
  expect(verified).toMatchObject({
    resultStatus: 'verified',
    locked: true,
    selfVerified: true,
    version: submitted.version + 1,
  });
  expect(await reviewMatch(destination.id)).toMatchObject({
    homeId: 'sci',
    entries: [{ entryId: 'verify-sci', slot: 1, advancedFromMatchId: source.id }],
  });
  expect(await reviewMatch(third.id)).toMatchObject({ awayId: 'edu' });
  await expect(
    adapter.updateBracketMatch(slug, source.id, { roundNumber: 4 }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await expect(
    adapter.saveProvisional(slug, source.id, scoreCommand(verified, points(4, 0))),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await adapter.officializeResult(slug, source.id, {
    version: verified.version,
    client_request_id: 'fe07c-officialize',
  });
  const projection = await adapter.publicEvent(slug);
  expect(projection.matches.find(({ id }) => id === source.id)).toMatchObject({
    resultStatus: 'official',
    scoreDisplay: '2 : 0',
  });
  expect(projection.matches.find(({ id }) => id === source.id)?.reportedById).toBeUndefined();
  expect(projection.bracket.find(({ matchId }) => matchId === destination.id)?.home).toBe(
    'วิทยาศาสตร์',
  );
  const sharedTarget = await newBracketMatch(749, { roundNumber: 2 });
  const sharedSource = await newBracketMatch(750, {
    entries: footballEntries,
    loserNextMatchId: sharedTarget.id,
    loserNextSlot: 2,
  });
  await adapter.submitResult(slug, sharedSource.id, scoreCommand(sharedSource, points(2, 1)));
  await adapter.verifyResult(slug, sharedSource.id, { version: sharedSource.version + 1 });
  expect((await reviewMatch(sharedTarget.id)).awayId).toBe('');
});

test('FE-07C records verified exceptions and blocks rescheduling collisions or bypasses', async () => {
  await adapterLogin();
  const winnerTarget = await newBracketMatch(754, { roundNumber: 2 });
  const match = await newBracketMatch(755, {
    entries: footballEntries,
    nextMatchId: winnerTarget.id,
    nextSlot: 1,
  });
  await adapter.recordResultException(slug, match.id, {
    version: match.version,
    exceptionType: 'walkover',
    winnerEntryId: 'football-sci',
    reason: 'Opponent absent',
  });
  expect(await reviewMatch(match.id)).toMatchObject({
    resultStatus: 'verified',
    matchStatus: 'finished',
    exception: 'walkover',
    score: null,
  });
  expect(await reviewMatch(winnerTarget.id)).toMatchObject({ homeId: 'sci' });
  const dq = await newBracketMatch(756, { entries: footballEntries });
  await adapter.recordResultException(slug, dq.id, {
    version: dq.version,
    exceptionType: 'dq',
    winnerEntryId: 'football-edu',
    disqualifiedEntryId: 'football-sci',
    reason: 'Disqualification recorded',
  });
  expect(await reviewMatch(dq.id)).toMatchObject({
    resultStatus: 'verified',
    exception: 'disqualified',
    winnerEntryId: 'football-edu',
  });
  const cancel = await newBracketMatch(757);
  await adapter.recordResultException(slug, cancel.id, {
    version: cancel.version,
    exceptionType: 'cancelled',
    reason: 'Venue closed',
  });
  expect(await reviewMatch(cancel.id)).toMatchObject({
    matchStatus: 'cancelled',
    resultStatus: 'official',
    score: null,
  });
  const postponed = await newBracketMatch(758, { entries: footballEntries });
  const command = {
    version: postponed.version,
    exceptionType: 'postponed' as const,
    newStartAt: '2026-12-07T14:05:00+07:00',
    newVenueId: 'venue-01',
    reason: 'Move fixture',
  };
  await expect(adapter.recordResultException(slug, postponed.id, command)).rejects.toMatchObject({
    code: 'CONFLICT',
    collisions: expect.any(Array),
  });
  await expect(
    adapter.recordResultException(slug, postponed.id, { ...command, overrideConflict: true }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  expect(await reviewMatch(postponed.id)).toEqual(postponed);
  await adapter.recordResultException(slug, postponed.id, {
    ...command,
    newStartAt: '2029-01-01T00:45:00+07:00',
  });
  expect(await reviewMatch(postponed.id)).toMatchObject({
    startsAt: '2028-12-31T17:45:00.000Z',
    matchStatus: 'scheduled',
    resultStatus: 'pending',
  });
});

test('FE-07C rejects stale cascade previews, stages rollback and preserves unrelated projections', async () => {
  await adapterLogin();
  const before = await adapter.management(slug);
  const root = before.matches.find(({ id }) => id === 'M01')!;
  const adapterPreview = await adapter.previewUnlock(slug, root.id);
  expect(adapterPreview.downstreamMatches.map(({ id }) => id)).toEqual(['M03']);
  expect(adapterPreview.affectedPlacements).toHaveLength(4);
  const extra = {
    id: 'unrelated-place',
    name: 'Unrelated',
    divisionId: 'basketball-open',
    teamId: 'sci',
    rank: 1 as const,
  };
  seedPlacementForTest(slug, extra);
  const state = {
    matches: structuredClone(before.matches),
    records: {
      divisions: before.divisions,
      venues: before.venues,
      placements: [...before.placements, extra],
    },
  };
  const grand = { ...root, id: 'cascade-grandchild', nextMatchId: null, nextSlot: null };
  state.matches = [
    ...state.matches.map((match) =>
      match.id === 'M03' ? { ...match, nextMatchId: grand.id, nextSlot: 1 } : match,
    ),
    grand,
  ];
  let failBeforeCommit = true;
  const simulated = createResultMock({
    access: () => ({ state, actor: { id: 'test', name: 'Test' } }),
    beforeCommit(operation) {
      if (operation === 'unlock' && failBeforeCommit)
        throw new AdapterError('UNAVAILABLE', 'Injected failure');
    },
  });
  const first = await simulated.previewUnlock(slug, root.id);
  expect(first.downstreamMatches.map(({ id }) => id)).toEqual(['M03', grand.id]);
  const command = {
    version: first.version,
    expectedImpactHash: first.impactHash,
    confirmCascade: true as const,
    reason: 'Correct the match result',
  };
  await expect(
    simulated.unlock(slug, root.id, { ...command, reason: '  x  ' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    simulated.unlock(slug, root.id, { ...command, version: first.version + 1 }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  state.matches.find(({ id }) => id === grand.id)!.version++;
  const snapshot = structuredClone(state);
  await expect(simulated.unlock(slug, root.id, command)).rejects.toMatchObject({
    code: 'CONFLICT',
  });
  expect(state).toEqual(snapshot);
  const latest = await simulated.previewUnlock(slug, root.id);
  const fresh = { ...command, expectedImpactHash: latest.impactHash };
  await expect(simulated.unlock(slug, root.id, fresh)).rejects.toMatchObject({
    code: 'UNAVAILABLE',
  });
  expect(state).toEqual(snapshot);
  failBeforeCommit = false;
  await simulated.unlock(slug, root.id, fresh);
  expect(state.matches.find(({ id }) => id === root.id)).toMatchObject({
    resultStatus: 'live_provisional',
    matchStatus: 'live',
    locked: false,
    scoreDisplay: root.scoreDisplay,
  });
  for (const id of ['M03', grand.id])
    expect(state.matches.find((match) => match.id === id)).toMatchObject({
      resultStatus: 'pending',
      matchStatus: 'scheduled',
      score: null,
      scoreDisplay: null,
      homeId: '',
      awayId: '',
    });
  expect(state.matches.find(({ id }) => id === 'M02')).toEqual(
    snapshot.matches.find(({ id }) => id === 'M02'),
  );
  expect(state.records.placements).toEqual([extra]);

  await adapter.unlock(slug, root.id, {
    ...command,
    version: adapterPreview.version,
    expectedImpactHash: adapterPreview.impactHash,
  });
  const published = await adapter.publicEvent(slug);
  expect(published.medalsByDivision?.['football-open']).toEqual([]);
  expect(published.medalsByDivision?.['basketball-open']).toContainEqual(
    expect.objectContaining({ teamId: 'sci', gold: 1 }),
  );
  expect(published.matches.find(({ id }) => id === 'M03')).toMatchObject({
    score: null,
    startsAt: before.matches.find(({ id }) => id === 'M03')?.startsAt,
  });
  expect(published.bracket.find(({ matchId }) => matchId === 'M03')).toMatchObject({
    home: 'รอผู้ชนะ M01',
  });
});

test('FE-07C reconciles an uncertain score response without replaying a changed command', async () => {
  await adapterLogin();
  const { matches, divisions, venues, placements } = await adapter.management(slug);
  const state = { matches, records: { divisions, venues, placements } };
  let attempts = 0;
  const simulated = createResultMock({
    access: () => ({ state, actor: { id: 'test', name: 'Test' } }),
    afterCommit() {
      attempts++;
      throw new AdapterError('UNKNOWN_OUTCOME', 'Response lost after mock commit');
    },
  });
  const match = matches.find(({ id }) => id === 'M02')!;
  const command = scoreCommand(match, points(0, 1), 'uncertain-result');
  await expect(simulated.saveProvisional(slug, match.id, command)).rejects.toMatchObject({
    code: 'UNKNOWN_OUTCOME',
  });
  expect(state.matches.find(({ id }) => id === match.id)).toMatchObject({
    version: match.version + 1,
    scoreDisplay: '0 : 1',
  });
  await expect(
    simulated.saveProvisional(
      slug,
      match.id,
      scoreCommand(match, points(0, 2), command.client_request_id),
    ),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await simulated.saveProvisional(slug, match.id, command);
  expect(attempts).toBe(1);
});

test('FE-07C result queue and Admin score review are keyboard accessible and label official status after officialization', async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  await login(page, manage);
  await page
    .getByRole('main')
    .getByRole('link', { name: /^ตรวจรับรองผลการแข่งขัน/ })
    .click();
  const search = page.getByLabel('ค้นหาผลการแข่งขัน');
  const rows = page.getByRole('list', { name: 'รายการผลการแข่งขัน' }).getByRole('listitem');
  await expect(rows).toHaveCount(8);
  await page.getByRole('button', { name: 'ถัดไป' }).click();
  await expect(rows).toHaveCount(2);
  await search.fill('ไม่พบ');
  await expect(page.getByText('ไม่พบผลการแข่งขันตามตัวกรอง')).toBeVisible();
  await search.fill('M02');
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`result-queue-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
  }
  const open = rows.getByRole('link', { name: /^เปิดรายละเอียด/ });
  expect((await open.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await open.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(`${resultsPath}/M02`);
  const form = page.locator('main form');
  await expect(form.getByRole('spinbutton').first()).toHaveValue('');
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`result-detail-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
  }
  await form.getByRole('spinbutton').first().fill('0');
  await form.getByRole('spinbutton').last().fill('2');
  await form.getByRole('button', { name: 'บันทึกคะแนนชั่วคราว' }).click();
  await expect(page.getByText('บันทึกคะแนนชั่วคราวแล้ว (จำลอง)')).toBeVisible();
  await expect(form.getByRole('spinbutton').first()).toHaveValue('0');
  await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
  await page.screenshot({
    path: testInfo.outputPath('admin-result-score.png'),
    fullPage: true,
    scale: 'css',
  });
  await form.getByRole('button', { name: 'ส่งผลจบแมตช์ (จำลอง)' }).click();
  await page.getByRole('button', { name: 'ตรวจรับรองผล', exact: true }).click();
  const review = page.getByRole('dialog', { name: 'ยืนยันการตรวจรับรองผล' });
  await expect(review.getByText('คุณเป็นผู้ส่งผลและจะตรวจรับรองด้วยบัญชีเดียวกัน')).toBeVisible();
  await review.getByRole('button', { name: 'ยืนยัน (จำลอง)' }).click();
  await expect(review.getByRole('alert')).toContainText('สนามหรือทีมมีช่วงเวลาแข่งขันซ้อนทับ');
  await expect(review.getByRole('listitem')).toContainText('M06');
  await review.getByRole('button', { name: 'ปิด' }).click();
  await openAdminLink(page, schedule);
  await page.getByLabel('ค้นหาแมตช์').fill('M03');
  await page.getByRole('button', { name: 'เปิดรายละเอียด M03' }).click();
  await form.getByLabel(startLabel).fill('2026-12-07T18:05');
  await form.getByRole('button', { name: saveName }).click();
  await expect(page.getByText('บันทึกตารางการแข่งขันแล้ว (จำลอง)')).toBeVisible();
  await openAdminLink(page, resultsPath);
  await page
    .getByRole('list', { name: 'รายการผลการแข่งขัน' })
    .getByRole('link', { name: /^ตรวจรับรองผล/ })
    .click();
  await page.getByRole('button', { name: 'ตรวจรับรองผล', exact: true }).click();
  await review.getByRole('button', { name: 'ยืนยัน (จำลอง)' }).click();
  await expect(page.getByText('ตรวจรับรองผลแล้ว (จำลอง)')).toBeVisible();
  await expect(page.getByText('ผลอย่างเป็นทางการ', { exact: true })).toHaveCount(0);
  await page.screenshot({
    path: testInfo.outputPath('result-verified.png'),
    fullPage: true,
    scale: 'css',
  });
  await page.getByRole('button', { name: 'ประกาศผลอย่างเป็นทางการ' }).click();
  await page
    .getByRole('dialog', { name: 'ยืนยันการประกาศผลอย่างเป็นทางการ' })
    .getByRole('button', { name: 'ยืนยัน (จำลอง)' })
    .click();
  await expect(page.getByText('ประกาศผลอย่างเป็นทางการแล้ว (จำลอง)')).toBeVisible();
  await expect(form.getByRole('spinbutton')).toHaveCount(0);
  await page.screenshot({
    path: testInfo.outputPath('result-official.png'),
    fullPage: true,
    scale: 'css',
  });
  await page.getByRole('link', { name: 'ดูผลสาธารณะ' }).click();
  await expect(page.locator('main')).toContainText('0 : 2');
  await expect(page.locator('main')).toContainText('ผลทางการ');
});

test('FE-07C result queue shows workload and clears the review filters', async ({ page }) => {
  await login(page, resultsPath);
  const queue = page.getByRole('group', { name: 'เลือกคิวตรวจผล' });
  const review = queue.getByRole('button', { name: /^รอตรวจรับรอง/ });
  await review.click();
  await expect(review).toHaveAttribute('aria-pressed', 'true');
  const matches = page.getByRole('list', { name: 'รายการผลการแข่งขัน' });
  await matches
    .getByRole('link', { name: /^ตรวจรับรองผล/ })
    .first()
    .click();
  await expect(page.getByRole('heading', { name: 'รายละเอียดผลการแข่งขัน' })).toBeVisible();
  await page.getByRole('link', { name: 'กลับรายการผลการแข่งขัน' }).click();
  await expect(review).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /ตัวกรองเพิ่มเติม/ }).click();
  await expect(page.getByLabel('สถานะผล', { exact: true })).toHaveValue('submitted');
  await page.getByLabel('ค้นหาผลการแข่งขัน').fill('missing-match');
  await expect(page.getByText('ไม่พบผลการแข่งขันตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await expect(page.getByLabel('สถานะผล', { exact: true })).toHaveValue('');
  await expect(page.getByLabel('ค้นหาผลการแข่งขัน')).toHaveValue('');
  await expect(
    page.getByRole('list', { name: 'รายการผลการแข่งขัน' }).getByRole('listitem'),
  ).toHaveCount(8);
});

test('FE-07C Controlled Unlock requires a reason and two explicit confirmations', async ({
  page,
}, testInfo) => {
  await login(page, `${resultsPath}/M01`);
  await page.getByRole('button', { name: 'ดูผลกระทบก่อนปลดล็อก' }).click();
  const first = page.getByRole('dialog', { name: 'ผลกระทบก่อนปลดล็อก' });
  await expect(first).toContainText('M03');
  await expect(first).toContainText('อันดับ 1');
  const reason = first.getByLabel('เหตุผลในการปลดล็อก');
  await reason.fill('x');
  await expect(first.getByRole('button', { name: 'ยืนยันขั้นที่ 1' })).toBeDisabled();
  await reason.fill('ตรวจสอบคะแนนจากรายงานกรรมการ');
  await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
  await page.screenshot({
    path: testInfo.outputPath('unlock-impact.png'),
    fullPage: true,
    scale: 'css',
  });
  await first.getByRole('button', { name: 'ยืนยันขั้นที่ 1' }).click();
  const second = page.getByRole('dialog', { name: 'ยืนยันการแก้ผลย้อนหลัง ขั้นที่ 2' });
  await expect(second.getByLabel('เหตุผลในการปลดล็อก')).toHaveAttribute('readonly', '');
  await expect(page.getByText('ปลดล็อกผลและปรับข้อมูลที่เกี่ยวข้องแล้ว (จำลอง)')).toHaveCount(0);
  await page.screenshot({
    path: testInfo.outputPath('unlock-confirmation.png'),
    fullPage: true,
    scale: 'css',
  });
  await second.getByRole('button', { name: 'ยืนยันการปลดล็อก (จำลอง)' }).click();
  await expect(page.getByText('ปลดล็อกผลและปรับข้อมูลที่เกี่ยวข้องแล้ว (จำลอง)')).toBeVisible();
  await expect(page.locator('main form').getByRole('spinbutton').first()).toHaveValue('2');
  await login(page, `/e/${archived}/manage/results`);
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(page.getByRole('button', { name: 'ดูผลกระทบก่อนปลดล็อก' })).toHaveCount(0);
});

test('FE-07D needs non-cancelled official matches and enforces event and division scope', async () => {
  await adapterLogin();
  const before = await adapter.management(slug);
  const running = 'running-open';
  const input = [{ entryId: 'running-sci', rank: 1, medalType: 'gold' }] satisfies PlacementInput[];
  const write = () => adapter.replacePlacements(slug, running, input, []);
  await expect(write()).rejects.toMatchObject({ code: 'CONFLICT' });
  const official = before.matches.map((match): Match =>
    match.divisionId === running ? { ...match, resultStatus: 'official' } : match,
  );
  try {
    setCompetitionStateForTest(slug, {
      matches: official.map((match): Match =>
        match.divisionId === running ? { ...match, matchStatus: 'cancelled' } : match,
      ),
    });
    await expect(write()).rejects.toMatchObject({ code: 'CONFLICT' });
    setCompetitionStateForTest(slug, { matches: official });
    await expect(
      adapter.replacePlacements('university-cup', running, input, []),
    ).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(
      adapter.replacePlacements(slug, running, [{ ...input[0], entryId: 'football-sci' }], []),
    ).rejects.toMatchObject({ code: 'VALIDATION' });
    for (const status of ['pending', 'suspended', 'archived'] as const) {
      setCompetitionStateForTest(slug, { status });
      expect((await adapter.management(slug)).event.status).toBe(status);
      await expect(write()).rejects.toMatchObject({ code: 'FORBIDDEN' });
      if (status === 'archived') await expect(adapter.publicEvent(slug)).resolves.toBeDefined();
      else await expect(adapter.publicEvent(slug)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    }
    expect((await adapter.management(slug)).placements).toEqual(before.placements);
  } finally {
    setCompetitionStateForTest(slug, { status: before.event.status, matches: before.matches });
  }
});

test('FE-07D validates and atomically replaces placements, then recalculates public medals after unlock', async () => {
  await adapterLogin();
  const before = await adapter.management(slug);
  const divisionId = 'football-open';
  const initial = before.placements.filter((row) => row.divisionId === divisionId);
  const matches = before.matches.map((match): Match =>
    match.divisionId === divisionId
      ? { ...match, resultStatus: 'official', matchStatus: 'finished', locked: true }
      : match,
  );
  if (matches.every(({ id }) => id !== 'M01')) throw new Error('Missing official match fixture');
  setCompetitionStateForTest(slug, { matches, placements: initial });
  const gold = { entryId: 'football-sci', rank: 1, medalType: 'gold', points: 0 } as const;
  const bronze = { entryId: 'football-hum', rank: 3, medalType: 'bronze', points: 7 } as const;
  const shared = { ...bronze, entryId: 'football-mgt' };
  const write = (rows: PlacementInput[]) =>
    adapter.replacePlacements(slug, divisionId, rows, initial);
  try {
    const invalid: PlacementInput[][] = [
      [],
      [{ ...gold, rank: 0 }],
      [{ ...gold, rank: 33 }],
      [{ ...gold, rank: 1.5 }],
      [{ ...gold, medalType: 'silver' }],
      [{ ...gold, points: -1 }],
      [{ ...gold, points: 1001 }],
      [{ ...gold, points: 0.5 }],
      [gold, { ...gold, entryId: 'football-edu' }],
      [bronze, shared, { ...bronze, entryId: 'football-edu' }],
    ];
    for (const rows of invalid) {
      await expect(write(rows)).rejects.toMatchObject({ code: 'VALIDATION' });
    }
    await expect(write([gold, gold])).rejects.toMatchObject({ code: 'CONFLICT' });
    expect((await adapter.management(slug)).placements).toEqual(initial);
    const none = { entryId: 'football-edu', rank: 4, medalType: 'none', points: 1000 } as const;
    await write([gold, bronze, shared, none]);
    const saved = await adapter.management(slug);
    const published = await adapter.publicEvent(slug);
    expect(saved.matches).toEqual(matches);
    expect(published.placementsByDivision?.[divisionId]).toEqual(
      saved.placements.filter((row) => row.divisionId === divisionId),
    );
    expect(published.medals).toEqual(saved.medals);
    expect(published.medals.slice(0, 4).map(({ teamId, rank }) => [teamId, rank])).toEqual([
      ['sci', 1],
      ['hum', 2],
      ['mgt', 2],
      ['edu', 4],
    ]);
    expect(published.medals).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          teamId: 'edu',
          gold: 0,
          silver: 0,
          bronze: 0,
          totalPoints: 1000,
        }),
      ]),
    );
    await expect(write([gold])).rejects.toMatchObject({ code: 'CONFLICT' });
    expect((await adapter.management(slug)).placements).toEqual(saved.placements);
    await adapter.replacePlacements(
      slug,
      divisionId,
      [gold, bronze, { ...shared, points: 8 }],
      saved.placements.filter((row) => row.divisionId === divisionId),
    );
    const replaced = await adapter.publicEvent(slug);
    expect(replaced.placementsByDivision?.[divisionId]?.map(({ id }) => id)).toEqual(
      saved.placements.filter(({ entryId }) => entryId !== none.entryId).map(({ id }) => id),
    );
    expect(
      replaced.medals
        .filter(({ teamId }) => ['sci', 'mgt', 'hum', 'edu'].includes(teamId))
        .map(({ teamId, rank, totalPoints }) => [teamId, rank, totalPoints]),
    ).toEqual([
      ['sci', 1, 0],
      ['mgt', 2, 8],
      ['hum', 3, 7],
      ['edu', 4, 0],
    ]);
    const preview = await adapter.previewUnlock(slug, 'M01');
    await adapter.unlock(slug, 'M01', {
      version: preview.version,
      expectedImpactHash: preview.impactHash,
      confirmCascade: true,
      reason: 'Review official result after placement replacement',
    });
    const unlocked = await adapter.publicEvent(slug);
    expect(unlocked.placementsByDivision?.[divisionId]).toEqual([]);
    expect(
      unlocked.medals.every(
        ({ rank, totalPoints, gold, silver, bronze }) =>
          rank === 1 && totalPoints === 0 && gold === 0 && silver === 0 && bronze === 0,
      ),
    ).toBe(true);
  } finally {
    setCompetitionStateForTest(slug, { matches: before.matches, placements: before.placements });
  }
});

test('FE-07D uses the single-third rule and blocks duplicate bronze placements', async () => {
  await adapterLogin();
  const { matches, placements } = await adapter.management(slug);
  setCompetitionStateForTest(slug, {
    matches: matches.map((match): Match =>
      match.id === 'M05' ? { ...match, resultStatus: 'official', locked: true } : match,
    ),
  });
  const third = { entryId: 'running-sci', rank: 3, medalType: 'bronze' } as const;
  try {
    await expect(
      adapter.replacePlacements(
        slug,
        'running-open',
        [third, { ...third, entryId: 'running-hum' }],
        [],
      ),
    ).rejects.toMatchObject({ code: 'VALIDATION' });
    await adapter.replacePlacements(slug, 'running-open', [third], []);
    expect((await adapter.publicEvent(slug)).medalsByDivision?.['running-open']).toMatchObject([
      { teamId: 'sci', bronze: 1, totalPoints: 0 },
    ]);
  } finally {
    setCompetitionStateForTest(slug, { matches, placements });
  }
});

test('FE-07D opens, validates, confirms and replaces a division with keyboard and responsive axe checks', async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  const placementsPath = `${manage}/placements`;
  await login(page, manage);
  await page
    .getByRole('main')
    .getByRole('link', { name: /^อันดับและเหรียญรางวัล/ })
    .click();
  const start = page.getByRole('button', { name: 'บันทึกอันดับรางวัล' });
  await expect(start).toBeDisabled();
  await expect(page.getByText('อันดับ 3 ร่วมได้สูงสุด 2 รายการ')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('placements-overview.png'), fullPage: true });
  await openAdminLink(page, resultsPath);
  const search = page.getByLabel('ค้นหาผลการแข่งขัน');
  await search.fill('M05');
  await page
    .getByRole('list', { name: 'รายการผลการแข่งขัน' })
    .getByRole('link', { name: /^ตรวจรับรองผล/ })
    .click();
  await page.getByRole('button', { name: 'ตรวจรับรองผล', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'ยืนยันการตรวจรับรองผล' })
    .getByRole('button', { name: 'ยืนยัน (จำลอง)' })
    .click();
  await expect(page.getByText('ตรวจรับรองผลแล้ว (จำลอง)')).toBeVisible();
  await page.getByRole('button', { name: 'ประกาศผลอย่างเป็นทางการ' }).click();
  await page
    .getByRole('dialog', { name: 'ยืนยันการประกาศผลอย่างเป็นทางการ' })
    .getByRole('button', { name: 'ยืนยัน (จำลอง)' })
    .click();
  await expect(page.getByText('ประกาศผลอย่างเป็นทางการแล้ว (จำลอง)')).toBeVisible();
  await openAdminLink(page, placementsPath);
  await page.getByLabel('ชนิดกีฬา').selectOption('running');
  await expect(page.getByLabel('รุ่นการแข่งขัน')).toHaveValue('running-open');
  await expect(start).toBeEnabled();
  await start.focus();
  await page.keyboard.press('Enter');
  const form = page.locator('main form');
  const add = form.getByRole('button', { name: 'เพิ่มรายการอันดับ' });
  await expect(page.getByRole('group', { name: 'ภาพรวมอันดับรางวัล' })).toBeVisible();
  await expect(page.getByLabel('ชนิดกีฬา', { exact: true })).toBeDisabled();
  await expect(page.getByLabel('รุ่นการแข่งขัน', { exact: true })).toBeDisabled();
  await add.click();
  await form.getByLabel('รายการสมัคร', { exact: true }).first().selectOption('running-sci');
  await form.getByLabel('คะแนน', { exact: true }).first().fill('1001');
  await form.getByRole('button', { name: 'ยกเลิก', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'ยังไม่ได้บันทึกอันดับรางวัล' })
    .getByRole('button', { name: 'แก้ไขต่อ' })
    .click();
  await expect(form.getByLabel('คะแนน', { exact: true }).first()).toHaveValue('1001');
  const review = form.getByRole('button', { name: 'ตรวจอันดับ (จำลอง)' });
  await review.click();
  await expect(form.getByRole('alert')).toContainText('0–1000');
  await page.screenshot({ path: testInfo.outputPath('placements-validation.png'), fullPage: true });
  await form.getByLabel('คะแนน', { exact: true }).first().fill('10');
  await add.click();
  await form.getByLabel('รายการสมัคร', { exact: true }).last().selectOption('running-hum');
  await form.getByLabel('อันดับ', { exact: true }).last().fill('2');
  await expect(form.getByLabel('เหรียญ', { exact: true }).last()).toHaveValue('silver');
  await form.getByLabel('เหรียญ', { exact: true }).last().selectOption('silver');
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`placements-editor-${width}.png`),
      fullPage: true,
    });
  }
  await review.click();
  const confirmation = page.getByRole('dialog', { name: 'ยืนยันอันดับรางวัล' });
  const confirm = confirmation.getByRole('button', { name: 'ยืนยัน (จำลอง)' });
  await expect(confirmation).toContainText('10 คะแนน');
  await page.keyboard.press('Escape');
  await expect(confirmation).toHaveCount(0);
  await expect(review).toBeFocused();
  await review.click();
  await confirm.click();
  await expect(page.getByText('บันทึกอันดับและอัปเดตตารางเหรียญแล้ว')).toBeVisible();
  await start.click();
  await form.getByRole('button', { name: 'นำรายการ 2 ออกจากแบบร่าง' }).click();
  await review.click();
  await expect(confirmation).toContainText('อันดับเดิมที่จะถูกนำออก');
  await expect(confirmation).toContainText('2 · มนุษยศาสตร์');
  await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
  await page.screenshot({
    path: testInfo.outputPath('placements-confirmation.png'),
    fullPage: true,
  });
  await confirm.click();
  await expect(page.getByRole('list', { name: 'อันดับที่บันทึกแล้ว' }).getByRole('listitem')).toHaveCount(
    1,
  );
  await openAdminLink(page, manage);
  await expect(page.getByText('บันทึกแล้ว 2 รุ่น', { exact: true })).toBeVisible();
  await openAdminLink(page, placementsPath);
  await page.getByRole('link', { name: 'ดูตารางเหรียญสาธารณะ' }).click();
  await expect(page).toHaveURL(`${event}/medals`);
  await expect(
    page
      .getByRole('row', { name: /วิทยาศาสตร์/ })
      .getByRole('cell')
      .nth(1),
  ).toHaveText('2');
});
