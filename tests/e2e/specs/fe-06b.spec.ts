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

async function openSports(page: Page) {
  await page.goto('/login?returnTo=' + encodeURIComponent(sportsPath));
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(sportsPath + '$'));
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
