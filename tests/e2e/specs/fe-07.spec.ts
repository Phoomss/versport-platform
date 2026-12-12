import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import adapter, { mockAuth } from '../../../apps/web/src/features/versport/mock-adapter';
import {
  eligibleScheduleEntries,
  scheduleCollisions,
} from '../../../apps/web/src/features/versport/event-admin/schedule-model';
import { bangkokInput } from '../../../apps/web/src/features/versport/setup-screens';

const slug = 'npru-games';
const event = `/e/${slug}`;
const manage = `${event}/manage`;
const schedule = `${manage}/schedule`;
const archived = 'npru-games-2568';
const saveName = 'ตรวจและบันทึก (จำลอง)';
const startLabel = 'วัน / เวลาเริ่ม (เวลาไทย)';

async function login(page: Page, target = schedule) {
  await page.goto(`/login?returnTo=${encodeURIComponent(target)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(target);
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
  const count = page.locator('.vs-ea-metrics > div', { hasText: 'แมตช์วันนี้' }).locator('dd');
  const before = Number(await count.textContent());
  await page.getByRole('main').getByRole('link', { name: 'ตารางแข่งขัน', exact: true }).click();
  await expect(page).toHaveURL(schedule);
  const form = await startForm(page);
  await expect(form.getByLabel('ทีมเหย้า').locator('option')).toHaveCount(3);
  await expect(form.getByLabel('ทีมเหย้า').locator('option[value="hum"]')).toHaveCount(0);
  await form.getByLabel('ทีมเหย้า').selectOption('football-sci');
  await form.getByLabel('ทีมเยือน').selectOption('football-sci');
  const today = bangkokInput(new Date().toISOString()).slice(0, 10);
  await form.getByLabel(startLabel).fill(`${today}T23:48`);
  await form.getByLabel('สนามแข่งขัน').selectOption('venue-01');
  await form.getByLabel('เลขแมตช์').fill('321');
  await form.getByLabel('ระยะเวลา (นาที)').fill('4');
  await form.getByRole('button', { name: saveName }).click();
  await expect(form.getByLabel('ระยะเวลา (นาที)')).toBeFocused();
  await form.getByLabel('ระยะเวลา (นาที)').fill('35');
  await form.getByRole('button', { name: saveName }).click();
  await expect(form.getByText('เลือกคู่แข่งขันคนละทีม')).toBeVisible();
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
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({ path: testInfo.outputPath('schedule-conflict.png'), fullPage: true });
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(form.getByLabel('ทีมเหย้า')).toHaveValue('football-sci');
});

test('FE-07A filters and paginates with keyboard focus and unsaved-changes confirmation', async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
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
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const create = page.getByRole('button', { name: 'สร้างแมตช์' });
    await expect(create).toBeVisible();
    expect((await create.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect((await create.boundingBox())?.width).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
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
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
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
  const dashboard = page.getByRole('link', { name: 'ภาพรวม', exact: true });
  if (!(await dashboard.isVisible()))
    await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).click();
  await dashboard.click();
  await expect(page.getByRole('dialog', { name: 'ละทิ้งการเปลี่ยนแปลงหรือไม่' })).toBeVisible();
  await page.getByRole('button', { name: 'ละทิ้งการเปลี่ยนแปลง', exact: true }).click();
  await expect(page).toHaveURL(manage);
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
