import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { setupScorekeeperService } from '../support/scorekeeper-browser-service';
import { id, matchId } from '../support/scorekeeper-fixtures';

test.use({ baseURL: process.env.SCOREKEEPER_REAL_BASE_URL ?? 'http://localhost:3101' });

test('reference empty state has assignment counts, working refresh, help and account disclosure', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  const transport = await setupScorekeeperService(page, 'empty');
  await expect(page.getByRole('heading', { name: 'ยังไม่มีแมตช์ที่ได้รับมอบหมายในขณะนี้' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^ฟุตบอล\s*0 แมตช์/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^ทั้งหมด\s*0/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const readsBefore = transport.reads.length;
  await page.getByRole('button', { name: 'รีเฟรชตรวจสอบอีกครั้ง', exact: true }).click();
  await expect.poll(() => transport.reads.length).toBeGreaterThan(readsBefore);
  const menu = page.getByRole('button', { name: 'เปิดเมนูผู้บันทึกคะแนน' });
  const mobile = await menu.isVisible();
  if (mobile) await menu.click();
  const account = page.getByRole('navigation', { name: 'เมนูผู้บันทึกคะแนน', exact: true });
  await expect(account.getByRole('link', { name: 'บัญชีและความปลอดภัย' })).toHaveAttribute(
    'href',
    '/me/account',
  );
  if (mobile) {
    await page.keyboard.press('Escape');
    await expect(account).toBeHidden();
  }
  const help = page.getByRole('button', { name: /คู่มือการบันทึกผล|วิธีบันทึกคะแนน/ }).first();
  await help.click();
  const dialog = page.getByRole('dialog', { name: 'วิธีบันทึกคะแนน' });
  await expect(dialog).toContainText('ส่งผลเมื่อจบแมตช์แล้วเท่านั้น');
  await dialog.getByRole('button', { name: 'เข้าใจแล้ว' }).click();
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({ path: testInfo.outputPath('reference-empty.png'), fullPage: true });
  expect(transport.unexpected).toEqual([]);
  expect(transport.writes).toHaveLength(0);
});

test('reference toolbar sorts matches and resets a filtered empty state', async ({ page }) => {
  await setupScorekeeperService(page, 'normal', { twoMatches: true });
  const list = page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' });
  await expect(list.getByRole('link').first()).toHaveAttribute(
    'href',
    expect.stringContaining(matchId),
  );
  await page.getByLabel('เรียงตาม', { exact: true }).selectOption('time');
  await expect(list.getByRole('link').first()).toHaveAttribute(
    'href',
    expect.stringContaining(id(94)),
  );
  await page.getByLabel('ค้นหาแมตช์ ทีม หรือสนาม').fill('ทีมที่ไม่มีอยู่');
  await expect(page.getByRole('heading', { name: 'ไม่พบแมตช์ตามตัวกรอง' })).toBeVisible();
  await page.getByRole('button', { name: 'แสดงแมตช์ทั้งหมด', exact: true }).click();
  await expect(page.getByLabel('ค้นหาแมตช์ ทีม หรือสนาม')).toHaveValue('');
  await expect(list.getByRole('article')).toHaveCount(2);
  await expect(page.getByLabel('เรียงตาม', { exact: true })).toHaveValue('time');
});
