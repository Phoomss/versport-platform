import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const eventPath = '/e/npru-games';
const modes = [
  ['Athletic', '#f5f7f2', '#111710'],
  ['Sport Tech', '#f1f5f9', '#0b1220'],
  ['Future', '#f5f3ff', '#17132b'],
  ['Energy', '#faf7f2', '#1c1815'],
  ['Universal', '#f0fdf4', '#092b23'],
] as const;

test('FE-01 Home fits the six review widths, with loaded fonts and 44px controls', async ({
  page,
}, info) => {
  test.setTimeout(60_000);
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 });
    await page.goto(eventPath);
    await expect(page.locator('.vs-home-news')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const geometry = await page.evaluate(() => {
      const nav = document.querySelector('.vs-public-nav')!;
      const controls = Array.from(
        document.querySelectorAll(
          '.vs-public-header a, .vs-home-content a, .vs-home-content button, .vs-public-nav a',
        ),
      );
      return {
        viewport: document.documentElement.clientWidth,
        contentWidth: document.documentElement.scrollWidth,
        navBottom: nav.getBoundingClientRect().bottom,
        targets: controls.every((control) => {
          const { width, height } = control.getBoundingClientRect();
          return width >= 44 && height >= 44;
        }),
        faces: Array.from(document.fonts)
          .filter((face) => face.status === 'loaded')
          .map((face) => face.family.replaceAll('"', '').replaceAll("'", '')),
      };
    });
    expect(geometry.contentWidth).toBe(geometry.viewport);
    expect(geometry.navBottom).toBeLessThanOrEqual(width <= 430 ? 844 : 900);
    expect(geometry.targets).toBe(true);
    expect(geometry.faces).toEqual(
      expect.arrayContaining(['Noto Sans Thai', 'Barlow Condensed', 'Inter']),
    );
    if (width === 390) {
      const positions = await page.evaluate(() =>
        [
          '.vs-hero',
          '.vs-hero .vs-primary',
          '.vs-home-actions',
          '.vs-match-featured',
          '.vs-home-news',
          '.vs-home-content > button',
          '.vs-public-nav',
        ].map((selector) => {
          const { x, y, width, height } = document.querySelector(selector)!.getBoundingClientRect();
          return [x, y, width, height];
        }),
      );
      // B6 / 30:279, measured against the 390 × 844 frame.
      expect(positions).toEqual([
        [16, 78, 358, 196],
        [32, 215, 326, 48],
        [16, 286, 358, 48],
        [16, 346, 358, 146],
        [16, 564, 358, 100],
        [16, 676, 358, 48],
        [16, 751, 358, 73],
      ]);
    }
    await page.screenshot({ path: info.outputPath(`home-${width}.png`), animations: 'disabled' });
  }
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations.map((violation) => violation.id)).toEqual([]);
});

test('FE-01 all ten Figma theme modes resolve and stay local to the preview', async ({ page }) => {
  for (const [preset, light, dark] of modes) {
    for (const [mode, expected] of [
      ['light', light],
      ['dark', dark],
    ] as const) {
      const params = new URLSearchParams({ preset, mode });
      await page.goto(`${eventPath}?${params}`);
      const scope = page.locator('.vs-event-home');
      await expect(scope).toHaveAttribute(
        'data-versport-theme',
        `${preset} / ${mode === 'light' ? 'Light' : 'Dark'}`,
      );
      expect(
        await scope.evaluate((node) =>
          getComputedStyle(node).getPropertyValue('--background').trim().toLowerCase(),
        ),
      ).toBe(expected);
    }
  }
  await page.goto(eventPath);
  await expect(page.locator('.vs-event-home')).toHaveAttribute(
    'data-versport-theme',
    'Athletic / Dark',
  );
});

test('FE-01 Home uses a loading skeleton, handles empty and missing events, and opens share', async ({
  page,
  browser,
}) => {
  const staticView = await browser.newPage({ javaScriptEnabled: false });
  try {
    await staticView.goto(eventPath);
    await expect(staticView.getByRole('status')).toContainText('กำลังโหลด');
  } finally {
    await staticView.close();
  }
  await page.goto('/e/university-cup');
  await expect(page.getByRole('status')).toContainText('ยังไม่มีการแข่งขันหรือข่าวปักหมุด');
  await page.goto('/e/does-not-exist');
  await expect(page.locator('#main-content').getByRole('alert')).toContainText('ไม่พบงานกีฬา');
  await page.goto(eventPath);
  await page.getByRole('button', { name: 'แชร์งานกีฬา / QR' }).click();
  await expect(page.getByRole('dialog', { name: 'แชร์ลิงก์' })).toBeVisible();
  await expect(page.getByRole('img', { name: 'QR สำหรับเปิดลิงก์นี้' })).toBeVisible();
  await page.getByRole('button', { name: 'ปิด' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('FE-01 custom brand selects readable text and stays inside the draft scope', async ({
  page,
}) => {
  await page.goto('/login');
  await page.getByLabel('บัญชีผู้ใช้').fill('demo@example.test');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();
  await page.locator('a[href="/e/npru-games/manage"]').click();
  await page.locator('a[href="/e/npru-games/manage/theme"]').first().click();
  const custom = page.getByLabel('สีหลัก');
  const preview = page.locator('[data-theme-preview]');
  const tokens = () =>
    preview.evaluate((element) => {
      const draftTheme = getComputedStyle(element);
      return [
        draftTheme.getPropertyValue('--primary').trim().toLowerCase(),
        draftTheme.getPropertyValue('--primary-foreground').trim().toLowerCase(),
        getComputedStyle(document.body).getPropertyValue('--primary').trim().toLowerCase(),
      ];
    });
  await custom.fill('#111111');
  await expect.poll(tokens).toEqual(['#111111', '#ffffff', '#c6f432']);
  await custom.fill('#FFFFFF');
  await expect.poll(tokens).toEqual(['#ffffff', '#000000', '#c6f432']);
});
