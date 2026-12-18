import { auditAccessiblePage } from '../support/accessibility';
import { photoFixture } from '../support/image-fixtures';
import { expect, test, type Page } from '@playwright/test';
import adapter, {
  mockAuth,
  seedPlacementForTest,
} from '../../../apps/web/src/features/versport/mock-adapter';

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
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(path + '$'), { timeout: 15000 });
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

test('Sports saves an optimized cover image through the shared image reader', async ({ page }) => {
  await openSports(page);
  await page.getByRole('button', { name: 'เพิ่มชนิดกีฬา' }).click();
  await page.getByLabel('ชื่อกีฬา').fill('Optimized photo sport');
  await page.getByLabel('Slug', { exact: true }).fill('optimized-photo');
  const imageInput = page.locator('input[type=file][accept*="image/png"]');
  const photo = await photoFixture(page);
  await imageInput.setInputFiles(photo);
  await page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true }).click();
  const row = page.locator('.vs-management-record').filter({ hasText: 'Optimized photo sport' });
  await row.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  const image = page.getByRole('img', { name: 'ภาพปัจจุบัน' });
  await expect(image).toHaveAttribute('src', /^data:image\/webp;base64,/);
  const result = await image.evaluate(async (element: HTMLImageElement) => {
    await element.decode();
    return { size: (await (await fetch(element.src)).blob()).size, width: element.naturalWidth };
  });
  expect(result.size).toBeLessThanOrEqual(300_000);
  expect(result.size).toBeLessThan(photo.buffer.length);
  expect(result.width).toBeLessThanOrEqual(1920);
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
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({ path: testInfo.outputPath(`sports-${width}.png`), fullPage: true });
    await add.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('ชื่อกีฬา')).toBeVisible();
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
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
  await expect(row).toContainText('รอบกลุ่มและแพ้คัดออก · เซต');
  await row.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  await expect(page.getByLabel('คะแนนต่อเซต')).toHaveValue('25');
  await expect(criteria).toHaveValue('points, set_ratio');
  await page.getByLabel('ประเภทคะแนน').selectOption('time');
  await expect(page.getByLabel('คะแนนต่อเซต')).toHaveCount(0);
  await page.getByLabel('เกณฑ์ตัดสินตามเวลา').selectOption('lowest_wins');
  await save.click();
  await expect(row).toContainText('รอบกลุ่มและแพ้คัดออก · เวลา');
  await add.click();
  await page.getByLabel('ชื่อรุ่น').fill(divisionDraft.name);
  await save.click();
  await expect(error).toContainText('ชื่อรุ่นนี้มีอยู่ในกีฬานี้แล้ว');
  await page.getByRole('button', { name: 'กลับรายการ' }).click();
  await page.getByRole('button', { name: 'ทิ้งการแก้ไข' }).click();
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
  const [home] = teams;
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
  seedPlacementForTest(slug, {
    id: 'fe06b-division-placement',
    name: home.name,
    teamId: home.id,
    divisionId: placementOnly.id,
    rank: 1,
  });
  await adapter.createScheduleMatch(slug, {
    divisionId: draft.id,
    venueId: venues[0].id,
    roundNumber: 1,
    matchNumber: 1,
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
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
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
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`division-form-${width}.png`),
      fullPage: true,
    });
    await page.getByRole('button', { name: 'กลับรายการ' }).click();
    await page.getByRole('button', { name: 'ทิ้งการแก้ไข' }).click();
  }
  await openSports(page, divisionPath.replace(slug, archive));
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  // The archived fixture contains no sports or divisions.
  await expect(page.getByText('ไม่พบชนิดกีฬา', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'เพิ่มรุ่นการแข่งขัน' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'นำออก', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true })).toHaveCount(0);
});

const teamsPath = `/e/${slug}/manage/teams`;

test('Teams and Entries create, edit, enforce duplicates and confirm removals', async ({
  page,
}) => {
  await openSports(page, teamsPath);
  const addTeam = page.getByRole('button', { name: 'เพิ่มคณะ', exact: true });
  const addEntry = page.getByRole('button', { name: 'เพิ่มรายการสมัคร' });
  const save = page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true });
  const back = page.getByRole('button', { name: 'กลับรายการ', exact: true });
  const dialog = page.getByRole('dialog');
  const confirm = dialog.getByRole('button', { name: 'ยืนยันนำออก (จำลอง)' });
  const records = page.locator('.vs-management-record');
  await addTeam.click();
  await page.getByLabel('ชื่อคณะ').fill('คณะทดสอบ');
  await page.getByLabel('ชื่อย่อ').fill('QA');
  await page.getByLabel('สีทีม', { exact: true }).fill('#1956AB');
  await page.getByLabel('โลโก้ทีม').setInputFiles({
    name: 'logo.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3xkAAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await save.click();
  const team = records.filter({ hasText: 'คณะทดสอบ' });
  await expect(team).toContainText('QA');
  await team.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  await expect(page.getByLabel('สีทีม', { exact: true })).toHaveValue('#1956AB');
  await page.getByLabel('ชื่อคณะ').fill('คณะทดสอบแก้ไข');
  await save.click();
  await expect(team).toContainText('คณะทดสอบแก้ไข');
  await addTeam.click();
  await page.getByLabel('ชื่อคณะ').fill('คณะทดสอบแก้ไข');
  await save.click();
  await expect(page.locator('form').getByRole('alert')).toContainText('ชื่อทีมนี้มีอยู่ในงานนี้แล้ว');
  await back.click();
  await page.getByRole('dialog').getByRole('button', { name: 'ทิ้งการแก้ไข' }).click();

  await addEntry.click();
  await page.getByLabel('คณะ', { exact: true }).selectOption({ label: 'คณะทดสอบแก้ไข' });
  await page.getByLabel('รุ่นการแข่งขัน', { exact: true }).selectOption('football-open');
  await expect(page.getByText('รายการสมัครที่ใช้งาน 2 / 32')).toBeVisible();
  await page.getByLabel('ชื่อกลุ่ม').fill('A');
  await page.getByLabel('หมายเลขทีมวาง').fill('4');
  await save.click();
  const entry = team.filter({ hasText: 'เปิดใช้งาน' });
  await entry.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  await expect(page.getByLabel('คณะ', { exact: true })).toBeDisabled();
  await expect(page.getByLabel('รุ่นการแข่งขัน', { exact: true })).toBeDisabled();
  await expect(page.getByLabel('ชื่อกลุ่ม')).toHaveValue('A');
  await page.getByLabel('สถานะรายการสมัคร').selectOption('withdrawn');
  await save.click();
  const withdrawn = team.filter({ hasText: 'ถอนตัว' });
  await expect(withdrawn).toBeVisible();
  await withdrawn.getByRole('button', { name: 'นำออก' }).click();
  await expect(withdrawn).toBeVisible();
  await confirm.click();
  await expect(withdrawn).toHaveCount(0);
  await team.getByRole('button', { name: 'นำออก' }).click();
  await expect(team).toBeVisible();
  await confirm.click();
  await expect(team).toHaveCount(0);
});

test('Teams and Entries adapter enforces DTO fields, tenant boundaries and reference constraints', async () => {
  const login = await mockAuth.adapter.login('demo', 'versport-demo');
  if (login.kind !== 'authenticated') throw new Error('Expected mock session');
  mockAuth.session.accept(login.grant, mockAuth.session.getSnapshot().epoch);
  const data = await adapter.management(slug);
  const team = {
    id: 'teams-qa',
    name: 'QA Team',
    abbreviation: 'QA',
    color: '#1956AB',
    description: '',
  };
  await expect(adapter.saveRecord(slug, 'teams', { ...team, color: 'red' })).rejects.toMatchObject({
    code: 'VALIDATION',
  });
  await expect(
    adapter.saveRecord(slug, 'teams', { ...team, abbreviation: 'A'.repeat(51) }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.saveRecord(slug, 'teams', { ...team, logoUrl: 'javascript:alert(1)' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await adapter.saveRecord(slug, 'teams', team);
  await expect(
    adapter.saveRecord(slug, 'teams', { ...team, name: ` ${data.teams[0].name} ` }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await expect(adapter.saveRecord(archive, 'teams', team)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.removeRecord(archive, 'teams', team.id)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  const foreign = await adapter.publicEvent('bracket-32-demo');
  const division = data.divisions.find(({ sportId }) => sportId === 'volleyball')!;
  const entry = {
    id: 'entry-qa',
    name: 'Will be derived',
    teamId: team.id,
    divisionId: division.id,
    groupName: ' A ',
    seedNumber: 51,
  };
  await expect(
    adapter.saveRecord(slug, 'entries', { ...entry, teamId: foreign.teams[0].id }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(
    adapter.saveRecord(slug, 'entries', { ...entry, divisionId: foreign.divisions[0].id }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(
    adapter.saveRecord(slug, 'entries', { ...entry, groupName: 'A'.repeat(65) }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.saveRecord(slug, 'entries', { ...entry, seedNumber: 65 }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(adapter.saveRecord(archive, 'entries', entry)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.removeRecord(archive, 'entries', entry.id)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await adapter.saveRecord(slug, 'entries', entry);
  await expect(
    adapter.saveRecord(slug, 'entries', { ...entry, id: 'duplicate-team', seedNumber: 52 }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await expect(
    adapter.saveRecord(slug, 'entries', {
      ...entry,
      id: 'duplicate-seed',
      teamId: data.teams[0].id,
    }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await expect(
    adapter.saveRecord(slug, 'entries', { ...entry, teamId: data.teams[0].id }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.saveRecord(slug, 'entries', { ...entry, divisionId: 'basketball-open' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(adapter.removeRecord(slug, 'teams', team.id)).rejects.toMatchObject({
    code: 'CONFLICT',
  });
  await adapter.saveRecord(slug, 'teams', { ...team, name: 'Renamed Team' });
  await adapter.saveRecord(slug, 'entries', {
    ...entry,
    groupName: null,
    seedNumber: null,
    status: 'disqualified',
  });
  expect((await adapter.publicEvent(slug)).entries).toContainEqual(
    expect.objectContaining({
      id: entry.id,
      name: 'Renamed Team',
      groupName: null,
      seedNumber: null,
      status: 'disqualified',
    }),
  );
  seedPlacementForTest(slug, {
    id: 'entry-qa-placement',
    name: team.name,
    divisionId: division.id,
    teamId: team.id,
    rank: 3,
  });
  await expect(adapter.removeRecord(slug, 'entries', entry.id)).rejects.toMatchObject({
    code: 'CONFLICT',
  });

  const membershipTeam = { ...team, id: 'membership-team', name: 'Membership Team' };
  await adapter.saveRecord(slug, 'teams', membershipTeam);
  const account = await adapter.lookupMember(slug, { username: 'official.demo' });
  if (!account) throw new Error('Expected platform fixture');
  await adapter.createMember(slug, {
    userId: account.id,
    teamId: membershipTeam.id,
    role: 'team_manager',
  });
  const member = (await adapter.management(slug)).members.find(
    ({ teamId }) => teamId === membershipTeam.id,
  )!;
  await adapter.updateMember(slug, member.id, { isActive: false });
  await expect(adapter.removeRecord(slug, 'teams', membershipTeam.id)).rejects.toMatchObject({
    code: 'CONFLICT',
  });

  const individual = {
    ...data.sports[0],
    id: 'individual-sport',
    slug: 'individual-sport',
    sportCategory: 'individual',
  } as const;
  await adapter.saveRecord(slug, 'sports', individual);
  const individualDivision = { ...division, id: 'individual-division', sportId: individual.id };
  await adapter.saveRecord(slug, 'divisions', individualDivision);
  const individualEntry = { ...entry, id: 'individual-entry', divisionId: individualDivision.id };
  await expect(adapter.saveRecord(slug, 'entries', individualEntry)).rejects.toMatchObject({
    code: 'VALIDATION',
  });
  await adapter.removeRecord(slug, 'sports', individual.id);
  await expect(adapter.saveRecord(slug, 'entries', individualEntry)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
});

test('Entry capacity blocks a 33rd active creation and preserves Backend reactivation behavior', async () => {
  const login = await mockAuth.adapter.login('demo', 'versport-demo');
  if (login.kind !== 'authenticated') throw new Error('Expected mock session');
  mockAuth.session.accept(login.grant, mockAuth.session.getSnapshot().epoch);
  const division = { ...divisionDraft, id: 'capacity-division', name: 'Capacity Division' };
  await adapter.saveRecord(slug, 'divisions', division);
  const entries = [];
  for (let index = 1; index <= 33; index++) {
    const team = {
      id: `capacity-team-${index}`,
      name: `Capacity Team ${index}`,
      description: '',
      abbreviation: '',
      color: '',
    };
    await adapter.saveRecord(slug, 'teams', team);
    const entry = {
      id: `capacity-entry-${index}`,
      name: team.name,
      teamId: team.id,
      divisionId: division.id,
      seedNumber: index,
    };
    entries.push(entry);
    if (index <= 32) await adapter.saveRecord(slug, 'entries', entry);
  }
  const last = entries[32];
  await expect(adapter.saveRecord(slug, 'entries', last)).rejects.toMatchObject({
    code: 'VALIDATION',
  });
  await adapter.saveRecord(slug, 'entries', { ...last, status: 'withdrawn' });
  await adapter.saveRecord(slug, 'entries', { ...last, status: 'active' });
  const active = (await adapter.management(slug)).entries.filter(
    ({ divisionId, status }) => divisionId === division.id && status === 'active',
  );
  expect(active).toHaveLength(33);
  const [home, away] = entries;
  await adapter.createScheduleMatch(slug, {
    divisionId: division.id,
    entries: [
      { entryId: home.id, slot: 1 },
      { entryId: away.id, slot: 2 },
    ],
    roundNumber: 1,
    matchNumber: 1,
  });
  await expect(adapter.removeRecord(slug, 'entries', home.id)).rejects.toMatchObject({
    code: 'CONFLICT',
  });
  await adapter.removeRecord(slug, 'entries', last.id);
  await adapter.removeRecord(slug, 'teams', last.teamId);
  const publicData = await adapter.publicEvent(slug);
  expect(publicData.entries).not.toContainEqual(expect.objectContaining({ id: last.id }));
  expect(publicData.teams).not.toContainEqual(expect.objectContaining({ id: last.teamId }));
});

test('Teams and Entries support keyboard and axe at two widths and archive is readonly', async ({
  page,
}, testInfo) => {
  await openSports(page, teamsPath);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const add = page.getByRole('button', { name: 'เพิ่มรายการสมัคร' });
    expect((await add.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`teams-entries-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    await add.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('สถานะรายการสมัคร')).toBeVisible();
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`entry-form-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    await page.getByRole('button', { name: 'กลับรายการ' }).click();
  }
  await openSports(page, teamsPath.replace(slug, archive));
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(page.getByRole('button', { name: /เพิ่มคณะ|เพิ่มรายการสมัคร|นำออก/ })).toHaveCount(0);
});

const venuesPath = `/e/${slug}/manage/venues`;
const publicVenuesPath = `/e/${slug}/venues`;
const mapPng = {
  name: 'campus-map.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3xkAAAAASUVORK5CYII=',
    'base64',
  ),
};

test('Venue creates, edits, validates maps and shares a public page QR', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openSports(page, venuesPath);
  await page.getByRole('button', { name: 'เพิ่มสนาม', exact: true }).click();
  await page.getByLabel('ชื่อสนาม').fill('สนาม FE-06B');
  const lat = page.getByLabel('ละติจูด', { exact: true });
  const lng = page.getByLabel('ลองจิจูด', { exact: true });
  const save = page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true });
  await lat.fill('91');
  await lng.fill('181');
  expect(await lat.evaluate((input: HTMLInputElement) => input.validity.rangeOverflow)).toBe(true);
  expect(await lng.evaluate((input: HTMLInputElement) => input.validity.rangeOverflow)).toBe(true);
  await lat.fill('0');
  await lng.clear();
  await save.click();
  await expect(page.locator('form').getByRole('alert')).toContainText('กรอกละติจูดและลองจิจูดคู่กัน');
  await lng.fill('0');
  const file = page.getByLabel('เลือกภาพแผนที่');
  await file.setInputFiles({
    ...mapPng,
    buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),
  });
  await expect(file).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('.vs-ea-asset-current img')).toHaveCount(0);
  await file.setInputFiles(mapPng);
  await expect(page.locator('.vs-ea-asset-current img')).toHaveAttribute(
    'src',
    /^data:image\/png;base64,/,
  );
  await save.click();
  const row = page.locator('.vs-management-record').filter({ hasText: 'สนาม FE-06B' });
  await row.getByRole('button', { name: 'เปิดรายละเอียด' }).click();
  await expect(lat).toHaveValue('0');
  await expect(lng).toHaveValue('0');
  await expect(page.getByText('ภาพแผนที่ที่บันทึกไว้')).toBeVisible();
  await page.getByLabel('หมายเหตุ').fill('แผนที่สำหรับทดสอบ');
  await save.click();
  await expect(row).toContainText('แผนที่สำหรับทดสอบ');
  await row.getByRole('button', { name: 'แชร์ลิงก์ / QR สนาม' }).click();
  const share = page.getByRole('dialog');
  const publicUrl = await share.getByRole('textbox').inputValue();
  expect(new URL(publicUrl).pathname).toMatch(new RegExp(`^${publicVenuesPath}/[^/]+$`));
  await expect(share.getByRole('img')).toHaveAttribute('src', /^data:image\/png;base64,/);
  await expect(share.getByRole('link', { name: 'ดาวน์โหลด QR' })).toHaveAttribute(
    'download',
    'versport-qr.png',
  );
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'หน้าสาธารณะ' }).click();
  await page.getByRole('link', { name: 'เพิ่มเติม', exact: true }).click();
  await page.locator(`a[href="${publicVenuesPath}"]:visible`).first().click();
  await page.getByRole('link', { name: /สนาม FE-06B/ }).click();
  await expect(page).toHaveURL(publicUrl);
  await expect(page.getByRole('img', { name: 'แผนที่ สนาม FE-06B' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดแผนที่' })).toHaveAttribute('href', /query=0%2C0$/);
});

test('Venue filters navigation readiness and protects unsaved form edits', async ({ page }) => {
  await openSports(page, venuesPath);
  await expect(page.getByRole('group', { name: 'ภาพรวมสนามแข่งขัน' })).toBeVisible();
  await page.getByLabel('กรองสนาม', { exact: true }).selectOption('missing');
  for (const row of await page.locator('.vs-management-record').all())
    await expect(row).toContainText('ยังไม่มีข้อมูลนำทาง');
  await page.getByLabel('กรองสนาม', { exact: true }).selectOption('');
  await page.getByRole('button', { name: 'เพิ่มสนาม', exact: true }).click();
  await page.getByLabel('ชื่อสนาม').fill('Unsaved venue');
  await page.getByLabel('หมายเหตุ').fill('Entrance two');
  await expect(page.getByLabel('หมายเหตุ')).toHaveAttribute('maxlength', '2000');
  await page.getByRole('button', { name: 'กลับรายการ' }).click();
  const dialog = page.getByRole('dialog', { name: 'ยังไม่ได้บันทึกสนาม' });
  await dialog.getByRole('button', { name: 'แก้ไขต่อ' }).click();
  await expect(page.getByLabel('ชื่อสนาม')).toHaveValue('Unsaved venue');
  await page.getByRole('button', { name: 'กลับรายการ' }).click();
  await dialog.getByRole('button', { name: 'ทิ้งการแก้ไข' }).click();
  await expect(page.getByRole('button', { name: 'เพิ่มสนาม', exact: true })).toBeFocused();
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
});

test('Venue adapter merges coordinate patches and protects referenced venues', async () => {
  const login = await mockAuth.adapter.login('demo', 'versport-demo');
  if (login.kind !== 'authenticated') throw new Error('Expected mock session');
  mockAuth.session.accept(login.grant, mockAuth.session.getSnapshot().epoch);
  const draft = { id: 'fe06b-venue', name: 'Venue QA' };
  for (const patch of [
    { name: 'A' },
    { notes: 'a'.repeat(2001) },
    { mapUrl: 'data:image/svg+xml;base64,PHN2Zz4=' },
    { latitude: 0 },
  ]) {
    await expect(adapter.saveRecord(slug, 'venues', { ...draft, ...patch })).rejects.toMatchObject({
      code: 'VALIDATION',
    });
  }
  await adapter.saveRecord(slug, 'venues', { ...draft, latitude: -90, longitude: 180 });
  await expect(adapter.saveRecord(slug, 'venues', { id: draft.id })).rejects.toMatchObject({
    code: 'VALIDATION',
  });
  await adapter.saveRecord(slug, 'venues', { id: draft.id, latitude: 90, longitude: -180 });
  await adapter.saveRecord(slug, 'venues', { id: draft.id, latitude: 0 });
  for (const patch of [{ latitude: 90.001 }, { longitude: -180.001 }, { longitude: null }]) {
    await expect(
      adapter.saveRecord(slug, 'venues', { id: draft.id, ...patch }),
    ).rejects.toMatchObject({ code: 'VALIDATION' });
  }
  const readPublic = async () =>
    (await adapter.publicEvent(slug)).venues.find(({ id }) => id === draft.id);
  expect(await readPublic()).toMatchObject({ name: draft.name, latitude: 0, longitude: -180 });
  await adapter.saveRecord(slug, 'venues', { id: draft.id, latitude: null, longitude: null });
  await expect(
    adapter.saveRecord(slug, 'venues', { id: draft.id, longitude: 0 }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  expect(await readPublic()).toMatchObject({ latitude: null, longitude: null });
  const [foreign] = (await adapter.publicEvent('bracket-32-demo')).venues;
  await expect(
    adapter.saveRecord(slug, 'venues', { ...foreign, name: 'Foreign venue' }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(adapter.removeRecord(slug, 'venues', foreign.id)).rejects.toMatchObject({
    code: 'NOT_FOUND',
  });
  await expect(adapter.saveRecord(archive, 'venues', draft)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.removeRecord(archive, 'venues', draft.id)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });

  const event = await adapter.management(slug);
  const sport = {
    ...event.sports[0],
    id: 'fe06b-venue-sport',
    slug: 'fe06b-venue-sport',
    venueId: draft.id,
    active: false,
  };
  await adapter.saveRecord(slug, 'sports', sport);
  await expect(adapter.removeRecord(slug, 'venues', draft.id)).rejects.toMatchObject({
    code: 'CONFLICT',
  });
  await adapter.removeRecord(slug, 'sports', sport.id);
  await adapter.removeRecord(slug, 'venues', draft.id);
  expect(await readPublic()).toBeUndefined();
  const matchVenue = { id: 'fe06b-match-venue', name: 'Match Venue QA' };
  await adapter.saveRecord(slug, 'venues', matchVenue);
  await adapter.createScheduleMatch(slug, {
    divisionId: event.divisions.find(({ sportId }) => sportId === 'volleyball')!.id,
    venueId: matchVenue.id,
    roundNumber: 1,
    matchNumber: 1,
  });
  await expect(adapter.removeRecord(slug, 'venues', matchVenue.id)).rejects.toMatchObject({
    code: 'CONFLICT',
  });
  expect((await adapter.publicEvent(slug)).venues).toContainEqual(
    expect.objectContaining(matchVenue),
  );
});

test('Venue supports keyboard, axe, confirmed deletion and archived readonly', async ({
  page,
}, testInfo) => {
  await openSports(page, venuesPath);
  const add = page.getByRole('button', { name: 'เพิ่มสนาม', exact: true });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect((await add.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`venues-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    await add.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('ชื่อสนาม')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`venue-form-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    await page.getByRole('button', { name: 'กลับรายการ' }).click();
  }
  await add.click();
  await page.getByLabel('ชื่อสนาม').fill('สนามที่ไม่ถูกใช้งาน');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true }).click();
  const row = page.locator('.vs-management-record').filter({ hasText: 'สนามที่ไม่ถูกใช้งาน' });
  await row.getByRole('button', { name: 'นำออก' }).click();
  await expect(row).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'ยืนยันนำออก (จำลอง)' }).click();
  await expect(row).toHaveCount(0);
  await openSports(page, venuesPath.replace(slug, archive));
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(page.getByRole('button', { name: /เพิ่มสนาม|นำออก/ })).toHaveCount(0);
});

const membersPath = `/e/${slug}/manage/members`;

async function memberSession(username: string) {
  const login = await mockAuth.adapter.login(username, 'versport-demo');
  if (login.kind !== 'authenticated') throw new Error('Expected authenticated fixture');
  mockAuth.session.accept(login.grant, mockAuth.session.getSnapshot().epoch);
  return login.grant.profile;
}

test('Member links an exact account, invites, filters and paginates', async ({ page }) => {
  await openSports(page, membersPath);
  const dialog = page.getByRole('dialog');
  await page.getByRole('button', { name: 'เชื่อมบัญชีเดิม' }).click();
  await dialog.getByLabel('ค้นหาด้วย').selectOption('username');
  await dialog.getByLabel('ชื่อผู้ใช้ที่ตรงกัน').fill('emp');
  await dialog.getByRole('button', { name: 'ค้นหาบัญชี' }).click();
  await expect(dialog.getByText('ไม่พบบัญชีที่ตรงกัน')).toBeVisible();
  await dialog.getByLabel('ชื่อผู้ใช้ที่ตรงกัน').fill('empty');
  await dialog.getByRole('button', { name: 'ค้นหาบัญชี' }).click();
  await expect(dialog.getByText('empty@example.test · บัญชีเปิดใช้งาน')).toBeVisible();
  await dialog.getByLabel('บทบาทสมาชิก').selectOption('team_manager');
  await expect(dialog.getByLabel('คณะ', { exact: true })).toHaveAttribute('required', '');
  await dialog.getByLabel('คณะ', { exact: true }).selectOption('sci');
  await dialog.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  const row = page.locator('.vs-management-record').filter({ hasText: 'empty@example.test' });
  await expect(row).toContainText('ผู้จัดการทีม');
  await row.getByRole('button', { name: 'ปิดใช้งานสมาชิก', exact: true }).click();
  await expect(dialog).toContainText('การเปลี่ยนสถานะนี้มีผลกับสมาชิกในงานนี้');
  await dialog.getByRole('button', { name: 'ยืนยันปิดใช้งานสมาชิก' }).click();
  await page.getByLabel('กรองสถานะสมาชิก').selectOption('inactive');
  await expect(row).toContainText('สมาชิกปิดใช้งาน');
  await expect(page.locator('.vs-management-record')).toHaveCount(1);
  await page.getByLabel('กรองสถานะสมาชิก').selectOption('');
  for (const [username, domain] of [
    ['new-member', 'example.test'],
    ['failure-member', 'delivery-failure.example.test'],
  ]) {
    await page.getByRole('button', { name: 'เชิญสมาชิกใหม่' }).click();
    await dialog.getByLabel('ชื่อผู้ใช้ใหม่').fill(username);
    await dialog.getByLabel('อีเมลใหม่').fill(`${username}@${domain}`);
    await dialog.getByLabel('ชื่อสมาชิก').fill(username);
    await dialog.getByRole('button', { name: 'เชิญ (จำลอง)' }).click();
    await expect(dialog).toHaveCount(0);
  }
  await expect(page.getByText('บันทึกสมาชิกแล้ว แต่จำลองการส่งคำเชิญไม่สำเร็จ')).toBeVisible();
  await expect(page.getByText('หน้า 1 / 2 · 6 สมาชิก')).toBeVisible();
  await page.getByRole('button', { name: 'ถัดไป', exact: true }).click();
  await expect(page.getByText('หน้า 2 / 2 · 6 สมาชิก')).toBeVisible();
  await expect(page.getByText('บัญชีจำลองรอเปิดใช้งาน')).toBeVisible();
  await page.getByLabel('ค้นหาสมาชิกในงาน').fill('new-member');
  await expect(page.getByText('หน้า 1 / 1 · 1 สมาชิก')).toBeVisible();
  await expect(page.getByText('new-member@example.test', { exact: true })).toBeVisible();
  await page.getByLabel('กรองบทบาท').selectOption('team_manager');
  await expect(page.getByText('ไม่พบสมาชิกที่ตรงกับตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง' }).click();
  await expect(page.getByText('หน้า 1 / 2 · 6 สมาชิก')).toBeVisible();
  await expect(page.getByLabel('ค้นหาสมาชิกในงาน')).toHaveValue('');
});

test('Member adapter prevents escalation, invalid references, duplicates and archived writes', async () => {
  await memberSession('demo');
  const empty = await adapter.lookupMember(slug, { email: ' EMPTY@example.test ' });
  expect(empty).toMatchObject({
    username: 'empty',
    isActive: true,
    existingMembershipsInEvent: [],
  });
  expect(await adapter.lookupMember(slug, { username: 'emp' })).toBeNull();
  const official = await adapter.lookupMember(slug, { username: 'official.demo' });
  expect(official).toMatchObject({ isActive: false });
  const outside = await adapter.publicEvent('bracket-32-demo');
  const data = await adapter.management(slug);
  const command = { userId: empty!.id, role: 'scorekeeper' } as const;
  await expect(
    adapter.createMember(slug, { ...command, role: 'event_admin' }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(
    adapter.createMember(slug, { ...command, userId: 'platform-admin' }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(
    adapter.updateMember(slug, 'event-admin', { isActive: false }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(
    adapter.changeMemberSports(slug, 'event-admin', { kind: 'replace', sportIds: [] }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(
    adapter.createMember(slug, { ...command, role: 'team_manager' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  await expect(
    adapter.createMember(slug, { ...command, role: 'team_manager', teamId: outside.teams[0].id }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(
    adapter.createMember(slug, { ...command, sportIds: [outside.sports[0].id] }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(adapter.createMember(archive, command)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(adapter.lookupMember(archive, { username: 'empty' })).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await adapter.createMember(slug, command);
  const member = (await adapter.management(slug)).members.find(
    ({ userId }) => userId === empty!.id,
  )!;
  await adapter.updateMember(slug, member.id, { isActive: false });
  await expect(adapter.createMember(slug, command)).rejects.toMatchObject({ code: 'CONFLICT' });
  expect(await adapter.lookupMember(slug, { username: 'empty' })).toMatchObject({
    isActive: true,
    existingMembershipsInEvent: [{ membershipId: member.id, isActive: false }],
  });
  expect(
    (await adapter.lookupMember('university-cup', { username: 'empty' }))
      ?.existingMembershipsInEvent,
  ).toEqual([]);
  await expect(
    adapter.updateMember('university-cup', member.id, { isActive: true }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(
    adapter.updateMember(slug, member.id, { role: 'event_admin' }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });
  const removed = { ...data.sports[0], id: 'member-removed-sport', slug: 'member-removed-sport' };
  await adapter.saveRecord(slug, 'sports', removed);
  await adapter.removeRecord(slug, 'sports', removed.id);
  await expect(
    adapter.changeMemberSports(slug, member.id, { kind: 'assign', sportIds: [removed.id] }),
  ).rejects.toMatchObject({ code: 'NOT_FOUND' });
  await expect(
    adapter.changeMemberSports(archive, member.id, { kind: 'replace', sportIds: [] }),
  ).rejects.toMatchObject({ code: 'FORBIDDEN' });

  const invited = {
    username: 'member-invited',
    email: 'member@delivery-failure.example.test',
    fullName: 'Member QA',
  };
  await expect(
    adapter.createMember(slug, { createUser: invited, role: 'team_manager' }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  expect(await adapter.lookupMember(slug, { email: invited.email })).toBeNull();
  expect(await adapter.createMember(slug, { createUser: invited, role: 'scorekeeper' })).toEqual({
    invitation: 'failed',
  });
  expect(await adapter.lookupMember(slug, { email: invited.email })).toMatchObject({
    isActive: false,
  });
  await expect(
    adapter.createMember(slug, { createUser: invited, role: 'scorekeeper' }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await memberSession('event-admin');
  for (let attempt = 0; attempt < 20; attempt++)
    expect(await adapter.lookupMember(slug, { username: 'nonexistent' })).toBeNull();
  await expect(adapter.lookupMember(slug, { username: 'empty' })).rejects.toMatchObject({
    code: 'RATE_LIMITED',
  });
  const epoch = mockAuth.session.getSnapshot().epoch;
  await adapter.createMember(slug, { userId: 'event-admin', role: 'scorekeeper' });
  expect(mockAuth.session.getSnapshot().epoch).toBeGreaterThan(epoch);
  expect(mockAuth.session.current()).toBeNull();
  await memberSession('limited');
  await expect(adapter.lookupMember(slug, { username: 'empty' })).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
});

test('Member sport assignment and role changes update workspace authorization', async () => {
  await memberSession('demo');
  const data = await adapter.management(slug);
  const volleyball = data.sports.find(({ id }) => id === 'volleyball')!;
  const basketball = data.sports.find(({ id }) => id === 'basketball')!;
  const member = data.members.find(({ username }) => username === 'limited')!;
  await adapter.changeMemberSports(slug, member.id, { kind: 'replace', sportIds: [volleyball.id] });
  await expect(
    adapter.changeMemberSports(slug, member.id, { kind: 'assign', sportIds: [volleyball.id] }),
  ).rejects.toMatchObject({ code: 'CONFLICT' });
  await adapter.changeMemberSports(slug, member.id, { kind: 'assign', sportIds: [basketball.id] });
  await adapter.changeMemberSports(slug, member.id, { kind: 'revoke', sportId: volleyball.id });
  expect((await memberSession('limited')).workspaces).toEqual([
    expect.objectContaining({ slug, audience: 'scorekeeper' }),
  ]);
  const assigned = await adapter.assigned(slug);
  expect(assigned.sports.map(({ id }) => id)).toEqual([basketball.id]);
  expect(
    assigned.matches.every((match) => assigned.divisions.some(({ id }) => id === match.divisionId)),
  ).toBe(true);
  await expect(adapter.management(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await memberSession('demo');
  await adapter.updateMember(slug, member.id, { role: 'team_manager', teamId: 'edu' });
  expect((await adapter.management(slug)).members.find(({ id }) => id === member.id)).toMatchObject(
    { role: 'team_manager', sportIds: [] },
  );
  await expect(
    adapter.changeMemberSports(slug, member.id, { kind: 'replace', sportIds: [] }),
  ).rejects.toMatchObject({ code: 'VALIDATION' });
  expect((await memberSession('limited')).workspaces).toEqual([
    expect.objectContaining({ slug, audience: 'team-manager' }),
  ]);
  await expect(adapter.assigned(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  expect((await adapter.ownTeam(slug)).teams.map(({ id }) => id)).toEqual(['edu']);
  await memberSession('demo');
  await adapter.updateMember(slug, member.id, { isActive: false });
  expect((await memberSession('limited')).workspaces).toEqual([]);
  await expect(adapter.ownTeam(slug)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await memberSession('demo');
  await adapter.updateMember(slug, member.id, { isActive: true });
  expect((await memberSession('limited')).workspaces).toEqual([
    expect.objectContaining({ slug, audience: 'team-manager' }),
  ]);
});

test('Member list and assignment are responsive and keyboard accessible, archive is readonly', async ({
  page,
}, testInfo) => {
  await openSports(page, membersPath);
  await expect(
    page.getByRole('main').getByRole('heading', { level: 1, name: 'สมาชิกและสิทธิ์' }),
  ).toBeVisible();
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`members-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    const assignment = page.getByRole('button', { name: 'มอบหมายกีฬา' });
    expect((await assignment.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await assignment.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog').getByLabel('วิธีมอบหมายกีฬา')).toBeVisible();
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.screenshot({
      path: testInfo.outputPath(`member-assignment-${width}.png`),
      fullPage: true,
      scale: 'css',
    });
    await page.keyboard.press('Escape');
    await expect(assignment).toBeFocused();
  }
  const assignment = page.getByRole('button', { name: 'มอบหมายกีฬา' });
  const dialog = page.getByRole('dialog');
  await assignment.click();
  await dialog.getByRole('checkbox', { name: 'บาสเกตบอล' }).check();
  await dialog.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page.getByText('กีฬา 5 รายการ', { exact: true })).toBeVisible();
  await assignment.click();
  await dialog.getByRole('button', { name: 'ถอนสิทธิ์กีฬา ฟุตบอลชาย' }).click();
  await expect(page.getByText('กีฬา 4 รายการ', { exact: true })).toBeVisible();
  await assignment.click();
  await dialog.getByLabel('วิธีมอบหมายกีฬา').selectOption('replace');
  for (const choice of await dialog.getByRole('checkbox').all()) await choice.uncheck();
  await dialog.getByRole('checkbox', { name: 'บาสเกตบอล' }).check();
  await dialog.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page.getByText('กีฬา 1 รายการ', { exact: true })).toBeVisible();
  await assignment.click();
  await dialog.getByLabel('วิธีมอบหมายกีฬา').selectOption('replace');
  await dialog.getByRole('checkbox', { name: 'บาสเกตบอล' }).uncheck();
  await dialog.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  const confirmation = page.getByRole('dialog', { name: 'ยืนยันถอนสิทธิ์กีฬาทั้งหมด', exact: true });
  await expect(confirmation).toBeVisible();
  await confirmation.getByRole('button', { name: 'กลับไปเลือกกีฬา' }).click();
  await expect(dialog.getByRole('checkbox', { name: 'บาสเกตบอล' })).not.toBeChecked();
  await dialog.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await confirmation.getByRole('button', { name: 'ยืนยันถอนสิทธิ์ทั้งหมด' }).click();
  await expect(page.getByText('กีฬา 0 รายการ', { exact: true })).toBeVisible();
  await expect(page.getByText('ยังไม่ได้มอบหมายกีฬา — เลือกมอบหมายกีฬาเพื่อเริ่มบันทึกคะแนน')).toBeVisible();
  await page.getByRole('button', { name: 'เชิญสมาชิกใหม่' }).click();
  await page.screenshot({
    path: testInfo.outputPath('member-invite-1440.png'),
    fullPage: true,
    scale: 'css',
  });
  await openSports(page, membersPath.replace(slug, archive));
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(page.getByRole('button', { name: /เชื่อมบัญชีเดิม|เชิญสมาชิกใหม่|มอบหมายกีฬา/ })).toHaveCount(
    0,
  );
});

for (const width of [360, 430, 768, 1280]) {
  test(`FE-06B master data keyboard, targets and axe at ${width}px`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    const editors = [
      [sportsPath, 'เพิ่มชนิดกีฬา', 'ชื่อกีฬา'],
      [divisionPath, 'เพิ่มรุ่นการแข่งขัน', 'ชื่อรุ่น'],
      [teamsPath, 'เพิ่มคณะ', 'ชื่อคณะ'],
      [teamsPath, 'เพิ่มรายการสมัคร', 'คณะ'],
      [venuesPath, 'เพิ่มสนาม', 'ชื่อสนาม'],
    ] as const;
    for (const [path, action, firstField] of editors) {
      await openSports(page, path);
      const add = page.getByRole('button', { name: action, exact: true });
      await expect(add).toBeVisible();
      expect((await add.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      expect((await add.boundingBox())?.width).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
      await add.focus();
      await page.keyboard.press('Enter');
      const form = page.locator('main form');
      await expect(form.getByRole('heading', { level: 2 })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(form.getByLabel(firstField, { exact: true })).toBeFocused();
      const back = form.getByRole('button', { name: 'กลับรายการ' });
      expect((await back.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
      await back.focus();
      await page.keyboard.press('Enter');
      await expect(add).toBeFocused();
    }

    await openSports(page, membersPath);
    const invite = page.getByRole('button', { name: 'เชิญสมาชิกใหม่' });
    await expect(invite).toBeVisible();
    expect((await invite.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect((await invite.boundingBox())?.width).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await invite.focus();
    await page.keyboard.press('Enter');
    const inviteDialog = page.getByRole('dialog');
    await expect(inviteDialog.getByLabel('ชื่อผู้ใช้ใหม่')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await expect(auditAccessiblePage(page)).resolves.toMatchObject({ violations: [] });
    await page.keyboard.press('Escape');
    await expect(invite).toBeFocused();
  });
}

test('FE-06B Dashboard setup links and public sport projection reflect master-data changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const dashboard = `/e/${slug}/manage`;
  await openSports(page, dashboard);
  const setup = page.getByRole('main');
  for (const path of [sportsPath, teamsPath, venuesPath, membersPath]) {
    await expect(setup.locator(`a[href="${path}"]`).first()).toBeVisible();
  }
  const count = page
    .getByRole('group', { name: 'สรุปข้อมูลภาพรวมงานกีฬา' })
    .locator('a')
    .filter({ has: page.getByText('ชนิดกีฬา', { exact: true }) })
    .locator('strong');
  const initialCount = Number(await count.textContent());
  expect(initialCount).toBeGreaterThan(0);
  await setup.locator(`a[href="${sportsPath}"]`).first().click();
  await page.getByRole('button', { name: 'เพิ่มชนิดกีฬา', exact: true }).click();
  await page.getByLabel('ชื่อกีฬา').fill('กีฬาตรวจรับ');
  await page.getByLabel('Slug', { exact: true }).fill('acceptance-sport');
  await page.getByLabel('รายละเอียด').fill('รายการตรวจรับ FE-06B');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)', exact: true }).click();
  await expect(
    page.locator('.vs-management-record').filter({ hasText: 'กีฬาตรวจรับ' }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'เส้นทางหน้าปัจจุบัน' })
    .getByRole('link', { name: 'ภาพรวม', exact: true })
    .click();
  await expect(count).toHaveText(String(initialCount + 1));
  await page.getByRole('link', { name: 'ดูหน้าสาธารณะ', exact: true }).click();
  await page.getByRole('link', { name: 'เพิ่มเติม', exact: true }).click();
  await page.locator(`a[href="/e/${slug}/sports"]:visible`).first().click();
  await expect(page.getByRole('link', { name: /กีฬาตรวจรับ/ })).toBeVisible();
});
