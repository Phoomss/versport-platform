import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import adapter, { mockAuth } from '../../../apps/web/src/features/versport/mock-adapter';

const slug = 'npru-games';
const sportsPath = `/e/${slug}/manage/sports`;
const archive = 'npru-games-2568';
const pdf = {
  name: 'sports-rulebook.pdf',
  mimeType: 'application/pdf',
  buffer: Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF'),
};

async function openSports(page: Page, path = sportsPath) {
  await page.goto('/login?returnTo=' + encodeURIComponent(path));
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(path + '$'));
}

test('Sports creates, edits, validates rulebook metadata and rejects a duplicate slug', async ({
  page,
}) => {
  await openSports(page);
  const add = page.getByRole('button', { name: 'เพิ่มชนิดกีฬา' });
  await add.click();
  await page.getByLabel('ชื่อกีฬา').fill('กีฬา FE-06B');
  await page.getByLabel('Slug', { exact: true }).fill('fe06b-sport');
  await page.getByLabel('รายละเอียด').fill('กีฬาในงานทดสอบ');
  await page.getByLabel('ผู้เล่นขั้นต่ำต่อทีม').fill('4');
  await page.getByLabel('ผู้เล่นสูงสุดต่อทีม').fill('8');
  await page.getByLabel('ข้อมูลติดต่อผู้ประสานงาน').fill('ฝ่ายจัดการแข่งขัน');
  const file = page.getByLabel('ระเบียบการแข่งขัน PDF');
  const save = page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true });
  await file.setInputFiles({ ...pdf, buffer: Buffer.from('<html>not a PDF</html>') });
  await expect(file).toHaveAttribute('aria-invalid', 'true');
  await save.click();
  await expect(page.locator('form').getByRole('alert')).toContainText('เนื้อหาไฟล์ไม่ตรง');
  const oversized = Buffer.alloc(10 * 1024 * 1024 + 1);
  pdf.buffer.copy(oversized);
  await file.setInputFiles({ ...pdf, buffer: oversized });
  await expect(page.getByText(/ขนาดเกิน 10 MB/)).toBeVisible();
  const largerRulebook = Buffer.alloc(2 * 1024 * 1024 + 1, ' ');
  pdf.buffer.copy(largerRulebook);
  await file.setInputFiles({ ...pdf, buffer: largerRulebook });
  await expect(page.getByText(/sports-rulebook\.pdf · PDF · 2,097,153 ไบต์/)).toBeVisible();
  await file.setInputFiles(pdf);
  await expect(page.getByText(`${pdf.name} · PDF · ${pdf.buffer.length} ไบต์`)).toBeVisible();
  await save.click();
  const row = page.locator('.vs-management-record').filter({ hasText: 'กีฬา FE-06B' });
  await row.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  await expect(page.getByText(`${pdf.name} · PDF · ${pdf.buffer.length} ไบต์`)).toBeVisible();
  await expect(page.getByLabel('ผู้เล่นสูงสุดต่อทีม')).toHaveValue('8');
  await page.getByLabel('ชื่อกีฬา').fill('กีฬา FE-06B ฉบับแก้ไข');
  await save.click();
  await expect(row).toContainText('ฉบับแก้ไข');
  await add.click();
  await page.getByLabel('ชื่อกีฬา').fill('ชื่อใหม่');
  await page.getByLabel('Slug', { exact: true }).fill('fe06b-sport');
  await page.getByLabel('รายละเอียด').fill('ทดสอบ slug ซ้ำ');
  await save.click();
  await expect(page.locator('form').getByRole('alert')).toContainText('Slug');
});

test('Sports rejects foreign venues and archived writes and soft-deletes with history intact', async () => {
  const login = await mockAuth.adapter.login('demo', 'versport-demo');
  if (login.kind !== 'authenticated') throw new Error('Expected mock session');
  mockAuth.session.accept(login.grant, mockAuth.session.getSnapshot().epoch);
  const event = await adapter.management(slug);
  const sport = event.sports.find(({ id }) => id === 'football')!;
  const { venues } = await adapter.publicEvent('bracket-32-demo');
  expect(venues).not.toHaveLength(0);
  await expect(
    adapter.saveRecord(slug, 'sports', { ...sport, venueId: venues[0].id }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(adapter.saveRecord(archive, 'sports', sport)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.removeRecord(archive, 'sports', sport.id)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(
    adapter.saveRecord(slug, 'sports', { ...sport, minAthletesPerTeam: 8, maxAthletesPerTeam: 4 }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  expect((await adapter.management(slug)).sports.find(({ id }) => id === sport.id)).toEqual(sport);

  const referenced = event.divisions.filter(({ sportId }) => sportId === sport.id);
  expect(referenced).not.toHaveLength(0);
  await adapter.saveRecord(slug, 'sports', {
    ...sport,
    contactInfo: 'internal coordinator',
    rulebookMetadata: { name: 'internal-file.pdf', size: 10 },
    active: false,
  });
  expect((await adapter.publicEvent(slug)).sports).not.toContainEqual(
    expect.objectContaining({ id: sport.id }),
  );
  await adapter.saveRecord(slug, 'sports', { ...sport, contactInfo: 'internal coordinator' });
  const published = (await adapter.publicEvent(slug)).sports.find(({ id }) => id === sport.id);
  expect(published).toBeDefined();
  expect(published).not.toHaveProperty('contactInfo');
  await adapter.removeRecord(slug, 'sports', sport.id);
  const management = await adapter.management(slug);
  expect(management.sports).not.toContainEqual(expect.objectContaining({ id: sport.id }));
  expect(management.divisions).toEqual(expect.arrayContaining(referenced));
  expect(management.matches).toEqual(event.matches);
  const publicEvent = await adapter.publicEvent(slug);
  expect(publicEvent.sports).not.toContainEqual(expect.objectContaining({ id: sport.id }));
  expect(publicEvent.divisions).not.toContainEqual(expect.objectContaining({ sportId: sport.id }));
  expect(publicEvent.medalsByDivision?.['football-open']).toBeUndefined();
  await expect(adapter.saveRecord(slug, 'sports', sport)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  await adapter.saveRecord(slug, 'sports', { ...sport, id: 'replacement-football' });
  expect((await adapter.publicEvent(slug)).sports).toContainEqual(
    expect.objectContaining({ id: 'replacement-football' }),
  );
});

test('Sports list and editor support mobile and desktop keyboard and axe checks', async ({
  page,
}, testInfo) => {
  await openSports(page);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const add = page.getByRole('button', { name: 'เพิ่มชนิดกีฬา' });
    await expect(add).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    expect((await add.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
    await page.screenshot({ path: testInfo.outputPath(`sports-${width}.png`), fullPage: true });
    await add.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('ชื่อกีฬา')).toBeVisible();
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
    await page.getByRole('button', { name: 'กลับรายการ' }).click();
  }
});
const divisionPath = `${sportsPath}/football/divisions`;
const divisionDraft = {
  id: 'fe06b-division',
  sportId: 'volleyball',
  name: 'FE-06B Division',
  format: 'knockout',
  scoreType: 'points',
  thirdPlace: 'single',
} as const;

test('Division creates, edits, validates conditional fields and confirms removal', async ({
  page,
}) => {
  await openSports(page, divisionPath);
  const add = page.getByRole('button', { name: 'เพิ่มรุ่นการแข่งขัน' });
  const save = page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true });
  await add.click();
  await page.getByLabel('ชื่อรุ่น').fill(divisionDraft.name);
  await expect(page.getByLabel('จำนวนกลุ่ม', { exact: true })).toHaveCount(0);
  await page.getByLabel('รูปแบบ', { exact: true }).selectOption('group_knockout');
  await page.getByLabel('ประเภทคะแนน').selectOption('sets');
  await expect(page.getByLabel('เกณฑ์ตัดสินตามเวลา')).toHaveCount(0);
  await page.getByLabel('จำนวนกลุ่ม', { exact: true }).fill('2');
  await page.getByLabel('จำนวนเซตหรือเกมสูงสุด').selectOption('3');
  await page.getByLabel('คะแนนต่อเซต').fill('25');
  await save.click();
  const error = page.locator('form').getByRole('alert');
  await expect(error).toContainText('qualificationConfig.advance_per_group');
  await page.getByLabel('จำนวนทีมเข้ารอบต่อกลุ่ม').fill('2');
  const criteria = page.getByLabel(/เกณฑ์ตัดสินเมื่อเสมอตามลำดับ/);
  await criteria.fill('unknown');
  await save.click();
  await expect(error).toContainText('tieBreakerRules.criteria');
  await criteria.fill('points, set_ratio');
  await save.click();
  const row = page.locator('.vs-management-record').filter({ hasText: divisionDraft.name });
  await expect(row).toContainText('group_knockout · sets');
  await row.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  await expect(page.getByLabel('คะแนนต่อเซต')).toHaveValue('25');
  await expect(criteria).toHaveValue('points, set_ratio');
  await page.getByLabel('ประเภทคะแนน').selectOption('time');
  await expect(page.getByLabel('คะแนนต่อเซต')).toHaveCount(0);
  await page.getByLabel('เกณฑ์ตัดสินตามเวลา').selectOption('lowest_wins');
  await save.click();
  await expect(row).toContainText('group_knockout · time');
  await add.click();
  await page.getByLabel('ชื่อรุ่น').fill(divisionDraft.name);
  await save.click();
  await expect(error).toContainText('ชื่อรุ่นนี้มีอยู่ในกีฬานี้แล้ว');
  await page.getByRole('button', { name: 'กลับรายการ' }).click();
  await row.getByRole('button', { name: 'นำออก' }).click();
  await expect(row).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'ยืนยันนำออก (จำลอง)' }).click();
  await expect(row).toHaveCount(0);
});

test('Division adapter enforces schemas, parent scope, match locks and reference restrictions', async () => {
  const login = await mockAuth.adapter.login('demo', 'versport-demo');
  if (login.kind !== 'authenticated') throw new Error('Expected mock session');
  mockAuth.session.accept(login.grant, mockAuth.session.getSnapshot().epoch);
  const foreign = (await adapter.publicEvent('bracket-32-demo')).divisions[0];
  expect(foreign).toBeDefined();
  await expect(adapter.saveRecord(slug, 'divisions', foreign)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  await expect(
    adapter.saveRecord(slug, 'divisions', { ...foreign, sportId: divisionDraft.sportId }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(adapter.removeRecord(slug, 'divisions', foreign.id)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  await expect(
    adapter.saveRecord(slug, 'divisions', { ...divisionDraft, sportId: 'missing' }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(adapter.saveRecord(archive, 'divisions', divisionDraft)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.removeRecord(archive, 'divisions', divisionDraft.id)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  const scoringConfig = {
    schema_version: 1,
    win_points: 3,
    draw_points: 1,
    loss_points: 0,
    allow_draw: true,
  } as const;
  await expect(
    adapter.saveRecord(slug, 'divisions', {
      ...divisionDraft,
      scoringConfig: { ...scoringConfig, win_points: -1 },
    }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.saveRecord(slug, 'divisions', {
      ...divisionDraft,
      tieBreakerRules: { schema_version: 1, criteria: [] },
    }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  const qualificationConfig = {
    schema_version: 1,
    group_count: 2,
    advance_per_group: 2,
    best_third_count: 0,
  } as const;
  await expect(
    adapter.saveRecord(slug, 'divisions', {
      ...divisionDraft,
      qualificationConfig: { ...qualificationConfig, group_count: 17 },
    }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  const draft = {
    ...divisionDraft,
    format: 'group_knockout',
    scoringConfig,
    qualificationConfig,
  } as const;
  await adapter.saveRecord(slug, 'divisions', draft);
  await adapter.saveRecord(slug, 'divisions', {
    ...draft,
    scoringConfig: null,
    qualificationConfig: null,
  });
  const division = (await adapter.management(slug)).divisions.find(({ id }) => id === draft.id);
  expect(division).toMatchObject({ scoringConfig, qualificationConfig });
  await expect(
    adapter.saveRecord(slug, 'divisions', { ...draft, sportId: 'basketball' }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });

  const { teams, venues, sports } = await adapter.management(slug);
  const [home, away] = teams;
  const entryOnly = { ...draft, id: 'division-entry', name: 'Entry only' };
  const placementOnly = { ...draft, id: 'division-placement', name: 'Placement only' };
  await adapter.saveRecord(slug, 'divisions', entryOnly);
  await adapter.saveRecord(slug, 'divisions', placementOnly);
  await adapter.saveRecord(slug, 'entries', {
    id: 'fe06b-division-entry',
    name: home.name,
    teamId: home.id,
    divisionId: entryOnly.id,
  });
  await adapter.saveRecord(slug, 'placements', {
    id: 'fe06b-division-placement',
    name: home.name,
    teamId: home.id,
    divisionId: placementOnly.id,
    rank: 1,
  });
  await adapter.saveMatch(slug, {
    divisionId: draft.id,
    homeId: home.id,
    awayId: away.id,
    venueId: venues[0].id,
    round: 'Test',
    startsAt: null,
    duration: 60,
    matchStatus: 'scheduled',
  });
  for (const field of [{ format: 'knockout' }, { scoreType: 'sets' }] as const) {
    await expect(
      adapter.saveRecord(slug, 'divisions', { ...draft, ...field }),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
  }
  for (const record of [draft, entryOnly, placementOnly]) {
    await expect(adapter.removeRecord(slug, 'divisions', record.id)).rejects.toMatchObject({
      code: 'CONFLICT',
    });
  }
  await adapter.saveRecord(slug, 'divisions', { ...draft, name: 'Valid rename' });
  expect((await adapter.management(slug)).divisions).toContainEqual(
    expect.objectContaining({
      id: draft.id,
      name: 'Valid rename',
      format: draft.format,
      scoreType: draft.scoreType,
    }),
  );

  const sport = { ...sports[0], id: 'fe06b-parent', slug: 'fe06b-parent' };
  const child = { ...divisionDraft, sportId: sport.id, id: 'fe06b-child' };
  await adapter.saveRecord(slug, 'sports', sport);
  await adapter.saveRecord(slug, 'divisions', child);
  await adapter.removeRecord(slug, 'sports', sport.id);
  await expect(adapter.saveRecord(slug, 'divisions', child)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  await expect(adapter.removeRecord(slug, 'divisions', child.id)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
});

test('Division list and conditional editor pass keyboard and axe checks and archive is readonly', async ({
  page,
}, testInfo) => {
  await openSports(page, divisionPath);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const add = page.getByRole('button', { name: 'เพิ่มรุ่นการแข่งขัน' });
    expect((await add.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
    await page.screenshot({ path: testInfo.outputPath(`divisions-${width}.png`), fullPage: true });
    await add.focus();
    await page.keyboard.press('Enter');
    await page.getByLabel('รูปแบบ', { exact: true }).focus();
    await page.keyboard.press('End');
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('จำนวนกลุ่ม', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`division-form-${width}.png`),
      fullPage: true,
    });
    await page.getByRole('button', { name: 'กลับรายการ' }).click();
  }
  await openSports(page, divisionPath.replace(slug, archive));
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  // The archived fixture contains no sports or divisions.
  await expect(page.getByText('ไม่พบชนิดกีฬา', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'เพิ่มรุ่นการแข่งขัน' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'นำออก', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true })).toHaveCount(0);
});
