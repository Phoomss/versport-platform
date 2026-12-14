import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const event = '/e/npru-games';
const schedule = event + '/schedule';
const results = event + '/results';

test('UX-PUB-02 → UX-PUB-04: combined filters, history, no results and reset', async ({
  page,
  browser,
}) => {
  const initial = await browser.newPage({ javaScriptEnabled: false });
  try {
    await initial.goto(schedule);
    await expect(initial.getByRole('status')).toContainText('กำลังโหลด');
  } finally {
    await initial.close();
  }
  await page.goto(event);
  await page.getByRole('link', { name: 'ดูตารางการแข่งขัน' }).click();
  await expect(page).toHaveURL(/\/schedule$/);
  await page.getByLabel('กีฬา', { exact: true }).selectOption('football');
  await expect(page).toHaveURL(/sport=football/);
  await page.getByRole('button', { name: 'ตัวกรองเพิ่มเติม' }).click();
  await expect(page.getByRole('heading', { name: 'ตัวกรองการแข่งขัน' })).toBeFocused();
  await expect(page.getByLabel('กีฬา', { exact: true })).toHaveValue('football');
  await page.getByLabel('วันที่', { exact: true }).fill('2026-12-07');
  await page.getByLabel('คณะ', { exact: true }).selectOption('sci');
  await page.getByLabel('สนาม', { exact: true }).selectOption('venue-01');
  await page.getByLabel('สถานะ', { exact: true }).selectOption('finished');
  await page.getByRole('button', { name: 'แสดงผลการแข่งขัน' }).click();
  await expect(page).toHaveURL(/date=2026-12-07.*team=sci.*venue=venue-01.*status=finished/);
  await expect(page.getByRole('button', { name: 'ตัวกรองเพิ่มเติม' })).toBeFocused();
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M01/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M04/ })).toHaveCount(0);
  await page.getByRole('link', { name: /เปิดแมตช์ M01/ }).click();
  await page.getByRole('link', { name: 'กลับตารางการแข่งขัน' }).click();
  await expect(page).toHaveURL(/date=2026-12-07.*status=finished/);
  await page.getByRole('button', { name: /6 ธันวาคม 2569/ }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'ไม่พบการแข่งขันที่ตรงกับตัวกรอง' }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M01/ })).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await expect(page).toHaveURL(/\/schedule$/);
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M04/ })).toBeVisible();
  await page.goto('/e/university-cup/schedule');
  await expect(page.getByText('ยังไม่มีรายการแข่งขัน')).toBeVisible();
  await page.goto('/e/private-demo/schedule');
  await expect(page.locator('main').getByRole('alert')).toContainText('ไม่พบงานกีฬาที่เผยแพร่');
});

test('UX-PUB-05 and UX-PUB-09: official status, zero and null scores, share and source navigation', async ({
  page,
  context,
}) => {
  await page.goto(results);
  await page.getByRole('button', { name: 'ตัวกรองผลการแข่งขัน' }).click();
  await page.getByLabel('สถานะ', { exact: true }).selectOption('official');
  await page.getByRole('button', { name: 'แสดงผลการแข่งขัน' }).click();
  await expect(page).toHaveURL(/status=official/);
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M01/ })).toHaveCount(0);
  await page.getByRole('link', { name: /เปิดแมตช์ M09/ }).click();
  await expect(page).toHaveURL(/\/matches\/M09\?/);
  await expect(page.getByText('ผลทางการ', { exact: true })).toBeVisible();
  await expect(page.getByText('สถานะผล: ผลทางการ')).toBeVisible();
  await page.getByRole('button', { name: 'แชร์การแข่งขัน / QR' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox')).toHaveValue(/\/matches\/M09$/);
  await expect(dialog.getByRole('img', { name: 'QR สำหรับเปิดลิงก์นี้' })).toBeVisible();
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await dialog.getByRole('button', { name: 'คัดลอกลิงก์' }).click();
  await expect(dialog.getByRole('status')).toHaveText('คัดลอกลิงก์แล้ว');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    new URL(event + '/matches/M09', page.url()).href,
  );
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'กลับผลการแข่งขัน', exact: true }).click();
  await expect(page).toHaveURL(/\/results\?status=official$/);
  await page.goto(event + '/matches/M01');
  await expect(page.getByText('ผลไม่เป็นทางการ', { exact: true })).toBeVisible();
  await expect(page.getByText('จบการแข่งขัน', { exact: true })).toBeVisible();
  await page.goto(event + '/matches/M06');
  await expect(page.locator('.vs-score')).toHaveText('0 : 0');
  await page.goto(event + '/matches/M08');
  await expect(page.locator('.vs-score')).toHaveText('–');
  await expect(page.getByText('ยังไม่ยืนยันวันและเวลาแข่งขัน')).toBeVisible();
  await page.getByRole('link', { name: /ข้อมูลสนาม · สนาม 03/ }).click();
  await expect(page).toHaveURL(/\/venues\/venue-03$/);
  await page.goto('/e/university-cup/matches/M01');
  await expect(page.locator('main').getByRole('alert')).toContainText('ไม่พบการแข่งขัน');
  await page.goto('/e/university-cup/results');
  await expect(page.getByText('ยังไม่มีผลการแข่งขัน')).toBeVisible();
});

test('UX-PUB-10: 32 teams, 31 links, five rounds, TBD and Bye with keyboard list', async ({
  page,
}) => {
  await page.goto(event + '/bracket/football-open');
  await expect(page.getByText('TBD · รอคู่แข่งขัน')).toBeVisible();
  await page.getByLabel('รุ่นการแข่งขัน').selectOption('basketball-open');
  await expect(page.getByText('Bye · บาย')).toBeVisible();
  await page.goto('/e/bracket-32-demo/bracket/cup-open');
  const toggle = page.getByRole('button', { name: 'ดูแบบรายการตามรอบ' });
  await expect(toggle).toBeInViewport();
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'ดูผังสายการแข่งขัน' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.vs-bracket-list .vs-bracket-node')).toHaveCount(31);
  await expect(page.locator('.vs-bracket-list h2')).toHaveCount(5);
  await expect(page.getByText(/^ทีมมหาวิทยาลัย \d\d$/, { exact: true })).toHaveCount(32);
  await page.getByLabel('รอบการแข่งขัน').selectOption('รอบชิงชนะเลิศ');
  await expect(page.locator('.vs-bracket-list .vs-bracket-node')).toHaveCount(1);
  const final = page.locator('a[href="/e/bracket-32-demo/matches/K31"]');
  await final.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/bracket-32-demo\/matches\/K31$/);
  await expect(page.locator('.vs-score')).toHaveText('–');
  await page.getByRole('link', { name: 'ดูสายการแข่งขัน' }).click();
  await page.getByRole('link', { name: 'กลับผลการแข่งขัน' }).click();
  await expect(page).toHaveURL(/\/bracket-32-demo\/results$/);
  await page.goto(event + '/matches/K31');
  await expect(page.locator('main').getByRole('alert')).toContainText('ไม่พบการแข่งขัน');
});

test('UX-PUB-11: adapter medal order, shared ranks, scoped filtering and share', async ({
  page,
}) => {
  await page.goto(results);
  await page.getByRole('link', { name: 'ตารางเหรียญ', exact: true }).click();
  const table = page.getByRole('table', { name: 'สรุปเหรียญตามทีม' });
  await expect(table.getByRole('row')).toHaveCount(5);
  const ranks = table.locator('tbody tr td:first-child');
  await expect(ranks).toHaveText(['01', '02', '03', '03']);
  await expect(table.getByRole('columnheader', { name: 'ทองแดง' })).toBeVisible();
  await page.getByRole('button', { name: 'กรองตารางเหรียญ' }).click();
  await page.getByLabel('รุ่นการแข่งขัน').selectOption('football-open');
  await page.getByLabel('คณะ', { exact: true }).selectOption('hum');
  await expect(table.getByRole('row')).toHaveCount(2);
  await expect(ranks).toHaveText(['03']);
  await page.getByRole('button', { name: 'แชร์ตารางเหรียญ' }).click();
  await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue(
    /team=hum.*division=football-open/,
  );
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'กลับผลการแข่งขัน' }).click();
  await expect(page).toHaveURL(/\/results$/);
  await page.goto('/e/university-cup/medals');
  await expect(page.getByText('ยังไม่มีตารางเหรียญสำหรับรายการที่เลือก')).toBeVisible();
});

test('FE-02 B6 visual evidence at 390px, six review widths and axe', async ({ page }, info) => {
  test.setTimeout(120_000);
  const cases = [
    ['PUB-02', '', 'หน้าแรก'],
    ['PUB-04', '/schedule', 'ตาราง'],
    ['PUB-05', '/matches/M01', 'ตาราง'],
    ['PUB-09', '/results', 'ผลแข่ง'],
    ['PUB-10', '/bracket/football-open', 'ผลแข่ง'],
    ['PUB-11', '/medals', 'ผลแข่ง'],
  ];
  for (const [id, path, active] of cases) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(event + path);
    const screen = page.locator(id === 'PUB-02' ? '.vs-home-content' : '.vs-competition');
    await expect(screen).toBeVisible();
    await expect(
      page
        .getByRole('navigation', { name: 'เมนูงานกีฬา' })
        .getByRole('link', { name: active, exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('.vs-event-home')).toHaveAttribute(
      'data-versport-theme',
      'Athletic / Dark',
    );
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: info.outputPath(`${id}-390.png`),
      animations: 'disabled',
      scale: 'css',
    });
    const audit = await new AxeBuilder({ page })
      .include('.vs-event-home')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(
      audit.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]),
      id,
    ).toEqual([]);
    for (const width of [360, 390, 430, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 });
      const geometry = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        targets: [
          ...document.querySelectorAll(
            '.vs-public-nav a, .vs-competition button, .vs-competition a, .vs-competition select',
          ),
        ]
          .filter((el) => el.getClientRects().length)
          .map((el) => {
            const { width, height } = el.getBoundingClientRect();
            return {
              label: el.getAttribute('aria-label') ?? el.textContent?.trim(),
              size: Math.min(width, height),
            };
          }),
      }));
      expect(geometry.overflow, `${id} at ${width}px`).toBe(0);
      expect(
        geometry.targets.filter(({ size }) => size < 44),
        `${id} at ${width}px`,
      ).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(schedule);
  await page.getByRole('button', { name: 'ตัวกรองเพิ่มเติม' }).click();
  await expect(page.getByRole('heading', { name: 'ตัวกรองการแข่งขัน' })).toBeFocused();
  await page.screenshot({ path: info.outputPath('PUB-04-filters-390.png'), scale: 'css' });
  await page.goto(schedule + '?date=2026-12-07&sport=football&status=finished');
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M01/ })).toBeVisible();
  await page.screenshot({ path: info.outputPath('PUB-04-filtered-390.png'), scale: 'css' });
  await page.goto(schedule + '?date=2026-12-06');
  await expect(page.getByText('ไม่พบการแข่งขันที่ตรงกับตัวกรอง')).toBeVisible();
  await page.screenshot({ path: info.outputPath('PUB-04-no-results-390.png'), scale: 'css' });
  await page.goto(event + '/matches/M09');
  await expect(page.getByText('ผลทางการ', { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('PUB-05-official-390.png'), scale: 'css' });
  await page.getByRole('button', { name: 'แชร์การแข่งขัน / QR' }).click();
  await expect(page.getByRole('img', { name: 'QR สำหรับเปิดลิงก์นี้' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('PUB-05-share-390.png'), scale: 'css' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/e/bracket-32-demo/bracket/cup-open');
  await expect(page.locator('.vs-event-home')).toHaveAttribute(
    'data-versport-theme',
    'Athletic / Light',
  );
  await expect(page.locator('.vs-bracket-node')).toHaveCount(31);
  await page.screenshot({
    path: info.outputPath('PUB-10-32-teams-1440.png'),
    fullPage: true,
    scale: 'css',
  });
});
