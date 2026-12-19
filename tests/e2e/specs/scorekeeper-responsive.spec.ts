import { expect, test, type Locator, type Page } from '@playwright/test';
import { setupScorekeeperService } from '../support/scorekeeper-browser-service';

test.use({ baseURL: process.env.SCOREKEEPER_REAL_BASE_URL ?? 'http://localhost:3101' });

const viewports = [
  { width: 280, height: 653 },
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 568, height: 320 },
  { width: 844, height: 390 },
  { width: 600, height: 960 },
  { width: 640, height: 800 },
  { width: 768, height: 1024 },
  { width: 820, height: 1180 },
  { width: 1024, height: 768 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1080 },
];

async function noPageOverflow(page: Page) {
  const metrics = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(metrics.content).toBeLessThanOrEqual(metrics.viewport + 1);
}

async function targetSize(locator: Locator, size: number) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(size);
  expect(box!.height).toBeGreaterThanOrEqual(size);
}

async function dialogFits(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' });
  const box = await dialog.boundingBox();
  const viewport = page.viewportSize()!;
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(
    true,
  );
}

for (const viewport of viewports) {
  test(`Scorekeeper reflows through list, entry, review and success at ${viewport.width}x${viewport.height}`, async ({
    page,
  }, testInfo) => {
    test.setTimeout(90_000);
    await page.setViewportSize(viewport);
    const transport = await setupScorekeeperService(page, 'normal', { longLabels: true });
    await noPageOverflow(page);
    const open = page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' }).getByRole('link');
    await targetSize(open, 44);
    await open.click();
    const scores = page.getByRole('spinbutton');
    await scores.first().click();
    await scores.first().fill('999999.9');
    await scores.last().click();
    await scores.last().fill('888888.8');
    for (const control of [
      scores.first(),
      scores.last(),
      page.getByRole('button', { name: /^เพิ่มคะแนน/ }).first(),
    ])
      await targetSize(control, 64);
    await noPageOverflow(page);
    const submit = page.getByRole('button', { name: 'ส่งผลจบแมตช์', exact: true });
    await targetSize(submit, 44);
    await submit.click();
    await dialogFits(page);
    const confirm = page.getByRole('dialog').getByRole('button', { name: 'ยืนยันส่งผล', exact: true });
    await confirm.click();
    await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว', exact: true })).toBeVisible();
    await noPageOverflow(page);
    expect(transport.writes).toHaveLength(1);
    expect(transport.unexpected).toEqual([]);
    if ([280, 768, 1440].includes(viewport.width))
      await page.screenshot({
        path: testInfo.outputPath('responsive-submitted.png'),
        fullPage: true,
      });
  });
}

test('Scorekeeper remains usable when the viewport shrinks for a keyboard and text is enlarged', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await setupScorekeeperService(page);
  const viewportMeta = await page.locator('meta[name="viewport"]').getAttribute('content');
  expect(viewportMeta).not.toMatch(/user-scalable=no|maximum-scale=1(?:,|$)/);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await noPageOverflow(page);
  await page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' }).getByRole('link').click();
  await noPageOverflow(page);
  const scores = page.getByRole('spinbutton');
  await scores.first().click();
  await targetSize(scores.first(), 64);
  await scores.first().fill('2');
  await scores.last().fill('1');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '';
  });
  await page.setViewportSize({ width: 390, height: 320 });
  await scores.first().click();
  await expect(scores.first()).toBeFocused();
  await expect(scores.first()).toHaveValue('2');
  await noPageOverflow(page);
  await page.getByRole('button', { name: 'ส่งผลจบแมตช์', exact: true }).click();
  await dialogFits(page);
  await page.getByRole('dialog').getByRole('button', { name: 'กลับไปแก้ไข' }).click();
  await expect(scores.first()).toHaveValue('2');
});

test('Scorekeeper touch controls support phone scoring and review', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Uses the mobile browser context with touch support');
  await setupScorekeeperService(page);
  await page.getByRole('link', { name: 'ไปบันทึกแมตช์นี้', exact: true }).tap();
  const plus = page.getByRole('button', { name: /^เพิ่มคะแนน/ }).first();
  await targetSize(plus, 64);
  await plus.tap();
  await expect(page.getByRole('spinbutton').first()).toHaveValue('1');
  await page.getByRole('button', { name: 'ส่งผลจบแมตช์', exact: true }).tap();
  await dialogFits(page);
  await page.getByRole('dialog').getByRole('button', { name: 'ยืนยันส่งผล', exact: true }).tap();
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว', exact: true })).toBeVisible();
  await noPageOverflow(page);
});

test('Scorekeeper set tables and readonly results fit a small phone, tablet and desktop', async ({
  page,
}) => {
  await setupScorekeeperService(page, 'full-sets', { longLabels: true });
  await page.getByRole('region', { name: 'รายการแมตช์ที่ได้รับมอบหมาย' }).getByRole('link').click();
  for (const viewport of [
    { width: 280, height: 653 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport);
    const table = page.getByRole('table', { name: 'คะแนนแต่ละเซต' });
    await expect(table).toBeVisible();
    await expect(table.getByRole('row')).toHaveCount(4);
    await noPageOverflow(page);
  }
});
