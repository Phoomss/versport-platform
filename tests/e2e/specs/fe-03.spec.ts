import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const event = '/e/npru-games';

test('UX-PUB-01 directory scopes active and archived public events', async ({ page, browser }) => {
  const serverMarkup = await browser.newPage({ javaScriptEnabled: false });
  try {
    await serverMarkup.goto('/');
    await expect(serverMarkup.getByRole('status')).toContainText('กำลังโหลด');
  } finally {
    await serverMarkup.close();
  }
  await page.goto('/');
  await expect(
    page
      .getByRole('region', { name: 'เปิดให้เข้าชม' })
      .getByRole('link', { name: /NPRU Sport Games/ }),
  ).toBeVisible();
  const archived = page.getByRole('region', { name: 'เก็บถาวร · อ่านได้' });
  await expect(archived.getByRole('link', { name: /NPRU Games 2568/ })).toHaveAttribute(
    'href',
    '/e/npru-games-2568',
  );
  for (const slug of ['draft-demo', 'private-demo', 'suspended-demo']) {
    await expect(page.locator(`a[href="/e/${slug}"]`)).toHaveCount(0);
  }
  await archived.getByRole('link').click();
  await expect(page.getByRole('heading', { name: 'NPRU Games 2568' })).toHaveCount(1);
  await page.getByRole('link', { name: 'versport', exact: true }).click();
  await page.getByRole('link', { name: /NPRU Sport Games/ }).click();
  await expect(page).toHaveURL(new RegExp(event + '$'));
  for (const slug of ['draft-demo', 'private-demo', 'suspended-demo']) {
    await page.goto(`/e/${slug}/news`);
    await expect(page.locator('main').getByRole('alert')).toContainText('ไม่พบงานกีฬาที่เผยแพร่');
  }
});

test('UX-PUB-03 pinned list, filtered history, published detail and empty states', async ({
  page,
}) => {
  await page.goto(event);
  await page.getByRole('link', { name: /กำหนดการแข่งขันประจำวัน/ }).click();
  await expect(page).toHaveURL(/\/news\/daily-schedule$/);
  await page.getByRole('link', { name: 'กลับข่าวสาร' }).click();
  const news = page.locator('a.vs-supporting-news');
  await expect(news).toHaveCount(3);
  await expect(news.first()).toContainText('ปักหมุด');
  await page.getByLabel('หมวดหมู่').selectOption('ประกาศ');
  await expect(page).toHaveURL(/category=/);
  await expect(news).toHaveCount(2);
  await page.getByRole('link', { name: /แนวทางการเข้าชมการแข่งขัน/ }).click();
  await expect(page.getByRole('heading', { name: 'แนวทางการเข้าชมการแข่งขัน' })).toBeVisible();
  await page.getByRole('link', { name: 'กลับข่าวสาร' }).click();
  await expect(page.getByLabel('หมวดหมู่')).toHaveValue('ประกาศ');
  await expect(page.getByRole('link', { name: /คลังภาพ/ })).toHaveCount(0);
  await page.goto(event + '/news?category=other');
  await expect(page.getByText('ไม่พบข่าวในหมวดหมู่นี้')).toBeVisible();
  await page.getByRole('link', { name: 'กลับข่าวทั้งหมด' }).click();
  await expect(news).toHaveCount(3);
  for (const slug of ['internal', 'future-news', 'gallery', 'invalid']) {
    await page.goto(event + '/news/' + slug);
    await expect(page.locator('main').getByRole('alert')).toContainText('ไม่พบข่าวที่เผยแพร่');
  }
  await page.goto('/e/university-cup/news');
  await expect(page.getByText('ยังไม่มีข่าวเผยแพร่')).toBeVisible();
  await expect(page.locator('[data-versport-theme]')).toHaveAttribute(
    'data-versport-theme',
    'Sport Tech / Light',
  );
});

test('UX-PUB-03 rich text is rendered as text and uploaded cover loads', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('บัญชีผู้ใช้').fill('demo@example.test');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();
  const open = (path: string) => page.locator(`a[href="${path}"]:visible`).first().click();
  await open(event + '/manage');
  await open(event + '/manage/news');
  await open(event + '/manage/news/new');
  await page.getByLabel('หัวข้อข่าว').fill('ข่าวทดสอบภาพปก');
  await page.getByLabel('Slug', { exact: true }).fill('cover-news');
  await page.getByLabel('หมวดหมู่').fill('ประกาศ');
  const body = '<strong>ตัวอย่างข้อความ</strong>';
  await page.getByLabel('เนื้อหา').fill(body);
  await page.getByLabel('ภาพปกข่าว', { exact: true }).setInputFiles({
    name: 'cover.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3xkAAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await page.getByLabel('สถานะ', { exact: true }).selectOption('published');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page).toHaveURL(/\/manage\/news$/);
  if (await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).isVisible())
    await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).click();
  await open(event);
  await open(event + '/more');
  await open(event + '/news');
  await page.getByRole('link', { name: /ข่าวทดสอบภาพปก/ }).click();
  await expect(page.locator('article p')).toHaveText(body);
  await expect(page.locator('article p strong')).toHaveCount(0);
  await expect
    .poll(() => page.locator('article img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBe(1);
});

test('UX-PUB-06/07/08/12 more menu, event links, fallbacks and venue share', async ({ page }) => {
  await page.goto(event);
  await page.getByRole('link', { name: 'เมนู', exact: true }).click();
  await page.getByRole('link', { name: 'กีฬา', exact: true }).click();
  await page.getByRole('link', { name: /ฟุตบอลชาย/ }).click();
  await expect(page.getByText('ยังไม่มีไฟล์ระเบียบการแข่งขัน PDF')).toBeVisible();
  await expect(page.getByRole('link', { name: 'สายการแข่งขัน', exact: true })).toHaveAttribute(
    'href',
    event + '/bracket/football-open',
  );
  await expect(page.getByRole('link', { name: 'ดูผลการแข่งขัน', exact: true })).toHaveAttribute(
    'href',
    event + '/results?sport=football&division=football-open',
  );
  await page.getByRole('link', { name: 'เปิดตารางการแข่งขัน' }).click();
  await expect(page).toHaveURL(/schedule\?sport=football&division=football-open$/);
  await page.getByRole('link', { name: 'เพิ่มเติม', exact: true }).click();
  await page.getByRole('link', { name: 'ทีม / คณะ' }).click();
  await page.getByRole('link', { name: /วิทยาศาสตร์/ }).click();
  await expect(page.getByText('สีประจำคณะ #366CF0')).toBeVisible();
  await expect(page.locator('.vs-team-detail-icon')).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดตารางการแข่งขัน' })).toHaveAttribute(
    'href',
    event + '/schedule?team=sci',
  );
  await page.getByRole('link', { name: /เปิดแมตช์ M04/ }).click();
  await expect(page).toHaveURL(/\/matches\/M04\?team=sci$/);
  await page.getByRole('link', { name: /ข้อมูลสนาม · สนาม 02/ }).click();
  await expect(page.getByText('ยังไม่มีแผนที่สำหรับสนามนี้')).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดตารางการแข่งขัน' })).toHaveAttribute(
    'href',
    event + '/schedule?venue=venue-02',
  );
  await page.getByRole('button', { name: 'แชร์ลิงก์ / QR สนาม' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox')).toHaveValue(
    new URL(event + '/venues/venue-02', page.url()).href,
  );
  await expect(dialog.getByRole('img', { name: 'QR สำหรับเปิดลิงก์นี้' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'แชร์ลิงก์ / QR สนาม' })).toBeFocused();
  await page.getByRole('link', { name: 'กลับรายการสนาม' }).click();
  await page.getByRole('link', { name: /สนาม 01/ }).click();
  await expect(page.getByRole('link', { name: 'เปิดแผนที่' })).toHaveAttribute(
    'href',
    /maps.*13\.833/,
  );
  await page.getByRole('link', { name: 'เมนู', exact: true }).click();
  await page.getByRole('link', { name: 'เกี่ยวกับผู้พัฒนา' }).click();
  await expect(page.getByRole('heading', { name: 'นายนรงศ์ศักดิ์ ภูมิประเสริฐ' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'นายสมหมาย สุภาวงศ์' })).toBeVisible();
  await expect(page.getByText('Full-Stack Developer', { exact: true })).toHaveCount(2);
  await page.getByRole('link', { name: 'กลับหน้าแรก' }).click();
  await expect(page.locator('[data-versport-theme]')).toHaveAttribute(
    'data-versport-theme',
    'Athletic / Dark',
  );
  for (const detail of ['sports/football', 'teams/sci', 'venues/venue-01']) {
    await page.goto('/e/university-cup/' + detail);
    await expect(page.locator('main').getByRole('alert')).toBeVisible();
    await expect(page.locator('[data-versport-theme]')).toHaveAttribute(
      'data-versport-theme',
      'Sport Tech / Light',
    );
  }
});

test('FE-03 visual evidence, responsive and axe', async ({ page }, info) => {
  test.setTimeout(150_000);
  const screens = [
    ['PUB-01', '/'],
    ['PUB-NAV', event + '/more'],
    ['PUB-03-list', event + '/news'],
    ['PUB-03-detail', event + '/news/daily-schedule'],
    ['PUB-03-filtered', event + '/news?category=ประกาศ'],
    ['PUB-03-empty', event + '/news?category=other'],
    ['PUB-06-list', event + '/sports'],
    ['PUB-06-detail', event + '/sports/football'],
    ['PUB-07-list', event + '/teams'],
    ['PUB-07-detail', event + '/teams/sci'],
    ['PUB-08-list', event + '/venues'],
    ['PUB-08-detail', event + '/venues/venue-01'],
    ['PUB-12', event + '/about'],
  ];
  for (const [id, route] of screens) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await expect(page.locator('main .vs-supporting').first()).toBeVisible();
    await expect(page.locator('[data-versport-theme]')).toHaveAttribute(
      'data-versport-theme',
      'Athletic / Dark',
    );
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: info.outputPath(`${id}-390.png`),
      animations: 'disabled',
      scale: 'css',
    });
    if (id === 'PUB-01') {
      await page.screenshot({
        path: info.outputPath('PUB-01-all-events-390.png'),
        fullPage: true,
        scale: 'css',
      });
    }
    const audit = await new AxeBuilder({ page })
      .include('main')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(
      audit.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]),
      id,
    ).toEqual([]);
    for (const width of [360, 390, 430, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      const geometry = await page.locator('main').evaluate((main) => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        tooSmall: [...main.querySelectorAll('a, button, select')]
          .filter((element) => {
            const { width, height } = element.getBoundingClientRect();
            return Math.min(width, height) < 44;
          })
          .map((element) => element.textContent?.trim()),
      }));
      expect(geometry, `${id} at ${width}px`).toEqual({ overflow: 0, tooSmall: [] });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(event + '/venues/venue-02');
  await expect(page.getByText('ยังไม่มีแผนที่สำหรับสนามนี้')).toBeVisible();
  await page.screenshot({ path: info.outputPath('PUB-08-map-unavailable-390.png'), scale: 'css' });
  await page.getByRole('button', { name: 'แชร์ลิงก์ / QR สนาม' }).click();
  await expect(page.getByRole('img', { name: 'QR สำหรับเปิดลิงก์นี้' })).toBeVisible();
  await page.screenshot({ path: info.outputPath('PUB-08-share-390.png'), scale: 'css' });
});
