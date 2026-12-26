import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import adapter, { mockAuth } from '../../../apps/web/src/features/versport/mock-adapter';
import { photoFixture } from '../support/image-fixtures';

const event = '/e/npru-games';
const eventB = '/e/university-cup';
const manage = event + '/manage';
const archive = '/e/npru-games-2568/manage';
const news = manage + '/news';
const menuName = 'เปิดเมนูจัดการงาน';
const png = {
  name: 'event-mark.png',
  mimeType: 'image/png',
  buffer: Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3xkAAAAASUVORK5CYII=',
    'base64',
  ),
};

async function login(page: Page, path: string, username = 'demo') {
  await page.goto('/login?returnTo=' + encodeURIComponent(path));
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill(username);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
}

async function open(page: Page, path: string) {
  const link = page.locator(`a[href="${path}"]:visible`).first();
  const menu = page.getByRole('button', { name: menuName });
  await expect(link.or(menu).first()).toBeVisible();
  if (!(await link.isVisible()) && (await menu.isVisible())) await menu.click();
  await link.click();
  await expect(page).toHaveURL(new RegExp(path + '$'));
}

async function article(page: Page, title: string, slug: string, body: string) {
  await page.getByLabel('หัวข้อข่าว').fill(title);
  await page.getByLabel('Slug', { exact: true }).fill(slug);
  await page.getByLabel('เนื้อหา', { exact: true }).fill(body);
}

test('UX-EA-01 requires an Event Admin membership and shows scoped dashboard actions', async ({
  page,
}) => {
  await page.goto(manage);
  await expect(page.getByRole('heading', { name: 'กรุณาเข้าสู่ระบบ' })).toBeVisible();
  for (const [path, user] of [
    [eventB + '/manage/theme', 'event-admin'],
    [manage + '/news', 'team-manager'],
    [manage, 'limited'],
    [manage, 'platform-admin'],
  ] as const) {
    await login(page, path, user);
    await expect(page).toHaveURL(/\/me\/workspaces$/);
    await expect(page.locator(`a[href="${path}"]`)).toHaveCount(0);
  }
  await login(page, manage, 'event-admin');
  await expect(page.getByRole('heading', { name: 'ภาพรวมงานกีฬา' })).toBeVisible();
  await expect(page.getByText('รอตรวจผล', { exact: true }).first()).toBeVisible();
  const main = page.getByRole('main');
  await expect(main.getByRole('link', { name: 'สมาชิกและสิทธิ์' })).toHaveAttribute(
    'href',
    manage + '/members',
  );
  await expect(main.getByRole('link', { name: /^จัดตารางการแข่งขัน/ })).toHaveAttribute(
    'href',
    `${manage}/schedule`,
  );
  await expect(main.getByRole('link', { name: /^สร้างสายการแข่งขัน/ })).toHaveAttribute(
    'href',
    `${manage}/bracket`,
  );
  await expect(main.getByRole('link', { name: /^ตรวจรับรองผลการแข่งขัน/ })).toHaveAttribute(
    'href',
    `${manage}/results`,
  );
  await expect(main.getByRole('link', { name: /^อันดับและเหรียญรางวัล/ })).toHaveAttribute(
    'href',
    '/e/npru-games/manage/placements',
  );
  await expect(main.getByRole('link', { name: /^จัดตารางการแข่งขัน/ })).toHaveCount(1);
  await page.getByRole('link', { name: 'เปิด Theme Studio' }).click();
  await expect(page.getByLabel('ชื่อสถาบัน')).toHaveValue('มหาวิทยาลัยราชภัฏนครปฐม');
});

test('UX-EA-02 saves and discards drafts without crossing event or product scopes', async ({
  page,
}) => {
  await login(page, manage + '/theme');
  const title = page.getByLabel('ชื่องาน');
  await title.fill('Preview only FE06A');
  const preview = page.getByLabel('ตัวอย่างธีม');
  await expect(preview).toContainText('Preview only FE06A');
  await preview.getByRole('button', { name: 'เว็บไซต์', exact: true }).click();
  await expect(preview.locator('[data-device="web"]')).toBeVisible();
  await preview.getByLabel('เวอร์ชันตัวอย่าง').selectOption('saved');
  await expect(preview).toContainText('NPRU Sport Games');
  await preview.getByRole('button', { name: 'มือถือ', exact: true }).click();
  await expect(preview.locator('[data-device="phone"]')).toBeVisible();
  await page.getByRole('button', { name: 'ยกเลิกการแก้ไข' }).click();
  await page.getByRole('button', { name: 'ทิ้งฉบับร่าง' }).click();
  await expect(title).toHaveValue('NPRU Sport Games');

  await title.fill('Published FE06A');
  await page.getByText('รายละเอียดและช่วงเวลาของงาน', { exact: true }).click();
  await page.getByLabel('ชื่อสถาบัน').fill('FE06A University');
  await page.getByLabel('วันเริ่มงาน').fill('2027-02-10');
  await page.getByLabel('วันสิ้นสุดงาน').fill('2027-02-09');
  await page.getByRole('button', { name: 'บันทึกธีม (จำลอง)' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('วันสิ้นสุด');
  await page.getByLabel('วันสิ้นสุดงาน').fill('2027-02-12');
  await page.getByLabel('เปิดรับสมัคร (กรุงเทพฯ)', { exact: true }).fill('2027-02-10T10:45');
  await page.getByLabel('ปิดรับสมัคร (กรุงเทพฯ)', { exact: true }).fill('2027-02-10T12:00');
  await page.getByRole('button', { name: 'Future', exact: true }).click();
  await page.getByRole('button', { name: 'สว่าง', exact: true }).click();
  await page.getByLabel('สีหลัก').fill('#FFFFFF');
  await expect(page.getByText(/ผ่าน WCAG AA · 21.00:1/)).toBeVisible();
  await page.getByLabel('สีหลัก').fill('red');
  await page.getByRole('button', { name: 'บันทึกธีม (จำลอง)' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('#RRGGBB');
  await page.getByLabel('สีหลัก').fill('#FFFFFF');
  await page.getByLabel('Favicon', { exact: true }).setInputFiles(png);
  await page.getByRole('button', { name: 'บันทึกธีม (จำลอง)' }).click();
  await expect(page.getByText('บันทึกธีมในโหมดตัวอย่างแล้ว')).toBeVisible();
  await open(page, event);
  await expect(page.getByRole('heading', { name: 'Published FE06A' })).toBeVisible();
  await expect(page.locator('[data-versport-theme="Future / Light"]')).toBeVisible();
  await expect(page.locator('head link[data-versport-event-icon="npru-games"]')).toHaveAttribute(
    'href',
    /^data:image\/png/,
  );
  await page.locator('.vs-public-header').getByRole('link', { name: 'versport' }).click();
  await expect(page.locator('head link[data-versport-event-icon]')).toHaveCount(0);
  await open(page, eventB);
  await expect(page.getByRole('heading', { name: 'University Cup' })).toBeVisible();
  await expect(page.locator('[data-versport-theme="Sport Tech / Light"]')).toBeVisible();
});

test('UX-EA-02 compresses theme assets and preserves transparent logos', async ({ page }) => {
  await login(page, manage + '/theme');
  const photo = await photoFixture(page);
  await page.getByLabel('ภาพปก', { exact: true }).setInputFiles(photo);
  await expect(page.getByText('event-photo.webp', { exact: true })).toBeVisible();
  await expect(page.getByText(/ลดลง \d+%/)).toBeVisible();
  const transparent = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const context = canvas.getContext('2d')!;
    const gradient = context.createLinearGradient(0, 0, 600, 600);
    gradient.addColorStop(0, '#2255ff');
    gradient.addColorStop(1, '#aa4422');
    context.fillStyle = gradient;
    context.fillRect(100, 100, 400, 400);
    return canvas.toDataURL('image/png').split(',')[1]!;
  });
  const logo = page.getByLabel('โลโก้', { exact: true });
  await logo.setInputFiles({
    name: 'transparent-logo.png',
    mimeType: 'image/png',
    buffer: Buffer.from(transparent, 'base64'),
  });
  const thumbnail = page.locator('.vs-theme-asset').filter({ has: logo }).locator('img');
  await expect(thumbnail).toHaveAttribute('src', /^data:image\//);
  const alpha = await thumbnail.evaluate(async (element: HTMLImageElement) => {
    await element.decode();
    const canvas = document.createElement('canvas');
    canvas.width = element.naturalWidth;
    canvas.height = element.naturalHeight;
    const context = canvas.getContext('2d')!;
    context.drawImage(element, 0, 0);
    return [context.getImageData(0, 0, 1, 1).data[3], context.getImageData(300, 300, 1, 1).data[3]];
  });
  expect(alpha).toEqual([0, 255]);
  await page.getByRole('button', { name: 'บันทึกธีม (จำลอง)' }).click();
  await expect(page.getByText('บันทึกธีมในโหมดตัวอย่างแล้ว')).toBeVisible();
});

test('UX-EA-02 validates images and blocks archived writes', async ({ page }, testInfo) => {
  await login(page, manage + '/theme');
  const logo = page.getByLabel('โลโก้', { exact: true });
  await logo.setInputFiles({
    name: 'fake.png',
    mimeType: 'image/png',
    buffer: Buffer.from('invalid'),
  });
  await expect(page.getByRole('main').getByRole('alert')).toContainText('เนื้อหาไฟล์ไม่ตรง');
  await logo.setInputFiles({ ...png, buffer: Buffer.alloc(2_000_001) });
  await expect(page.getByRole('main').getByRole('alert')).toContainText('ขนาดเกิน 2 MB');
  await page.screenshot({ path: testInfo.outputPath('fe06a-invalid-asset.png'), fullPage: true });
  await logo.setInputFiles(png);
  await expect(page.getByLabel('ตัวอย่างธีม').locator('.vs-public-header img')).toBeVisible();
  await page.getByRole('button', { name: 'ยกเลิกการแก้ไข' }).click();
  await page.getByRole('button', { name: 'ทิ้งฉบับร่าง' }).click();
  await expect(page.getByLabel('ตัวอย่างธีม').locator('.vs-public-header img')).toHaveCount(0);
  await login(page, archive + '/theme');
  await expect(page.getByText('พื้นที่นี้เปิดให้อ่านอย่างเดียว')).toBeVisible();
  await expect(page.getByLabel('ชื่องาน')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'บันทึกธีม (จำลอง)' })).toBeDisabled();
  await page.screenshot({ path: testInfo.outputPath('fe06a-theme-readonly.png'), fullPage: true });
  await open(page, archive + '/news');
  await expect(page.getByRole('link', { name: 'เพิ่มข่าว' })).toHaveCount(0);
});

test('UX-EA-03 creates, edits, pins, schedules and then soft-deletes event news', async ({
  page,
}, testInfo) => {
  await page.clock.setFixedTime(new Date('2026-12-11T00:00:00Z'));
  await login(page, news);
  await open(page, news + '/new');
  await article(page, 'FE06A Bulletin', 'fe06a-bulletin', 'Brief notice');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page).toHaveURL(/\/manage\/news$/);
  await expect(page.getByText('บันทึกข่าวแล้ว · ฉบับร่าง (จำลอง)')).toBeVisible();
  const pages = page.getByRole('navigation', { name: 'หน้ารายการข่าว' });
  await expect(pages.getByRole('status')).toContainText('หน้า 1 / 2');
  await pages.getByRole('button', { name: 'ถัดไป' }).click();
  await expect(pages.getByRole('status')).toContainText('หน้า 2 / 2');
  await page.getByLabel('สถานะข่าว').selectOption('draft');
  await expect(page.getByRole('link', { name: 'แก้ไข FE06A Bulletin' })).toBeVisible();

  await page.getByRole('link', { name: 'แก้ไข FE06A Bulletin' }).click();
  await page.getByLabel('หัวข้อข่าว').fill('FE06A Updated Bulletin');
  await page.getByLabel('สถานะ', { exact: true }).selectOption('scheduled');
  await page.getByLabel('ปักหมุด', { exact: true }).selectOption('true');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('ระบุวันและเวลา');
  await page.getByLabel('วันและเวลาเผยแพร่ (กรุงเทพฯ)').fill('2026-12-11T11:15');
  await page.getByRole('button', { name: 'ดูตัวอย่างข่าว' }).click();
  await expect(page.getByRole('dialog').locator('time')).toHaveAttribute(
    'datetime',
    '2026-12-11T04:15:00.000Z',
  );
  await expect(page.getByRole('dialog')).toContainText('2569');
  await page.screenshot({
    path: testInfo.outputPath('fe06a-scheduled-preview.png'),
    fullPage: true,
  });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page).toHaveURL(/\/manage\/news$/);
  const row = page.getByRole('listitem').filter({ hasText: 'FE06A Updated Bulletin' });
  await expect(row).toContainText('ตั้งเวลา');
  await expect(row).toContainText('ปักหมุด');

  await open(page, event);
  await open(page, event + '/more');
  await open(page, event + '/news');
  await expect(page.getByRole('link', { name: /FE06A Updated Bulletin/ })).toHaveCount(0);
  await page.clock.setFixedTime(new Date('2026-12-11T05:00:00Z'));
  await open(page, event + '/more');
  await open(page, event + '/news');
  await expect(page.getByRole('link', { name: /FE06A Updated Bulletin/ })).toBeVisible();

  await page.goBack();
  await page.goBack();
  await page.goBack();
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(/\/manage\/news$/);
  await page.getByRole('link', { name: 'แก้ไข FE06A Updated Bulletin' }).click();
  await page.getByRole('button', { name: 'ลบข่าว', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('FE06A Updated Bulletin');
  await page.screenshot({
    path: testInfo.outputPath('fe06a-delete-confirmation.png'),
    fullPage: true,
  });
  await page.getByRole('button', { name: 'ยืนยันลบ (จำลอง)' }).click();
  await expect(page).toHaveURL(/\/manage\/news$/);
  await expect(page.getByRole('link', { name: 'แก้ไข FE06A Updated Bulletin' })).toHaveCount(0);
  await expect(page.getByText('นำข่าวออกจากรายการแล้ว (จำลอง)')).toBeVisible();
  await open(page, event);
  await open(page, event + '/more');
  await open(page, event + '/news');
  await expect(page.getByRole('link', { name: /FE06A Updated Bulletin/ })).toHaveCount(0);
});

test('UX-EA-03 handles duplicate slugs and previews formatting as safe React content', async ({
  page,
}) => {
  await login(page, news + '/new');
  await article(
    page,
    'FE06A Safe Text',
    'daily-schedule',
    '**Bold**\n<img src=x onerror=alert(1)>\n[no](javascript:alert(1))',
  );
  await page.getByRole('button', { name: 'ดูตัวอย่างข่าว' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('strong')).toHaveText('Bold');
  await expect(dialog).toContainText('<img src=x onerror=alert(1)>');
  await expect(dialog.locator('img, a[href^="javascript:"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toContainText('Slug นี้ถูกใช้งานแล้ว');
  await expect(page.getByLabel('Slug', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('หัวข้อข่าว')).toHaveValue('FE06A Safe Text');
});

test('FE-06A adapter denies cross-event, archived and platform-only mutations', async () => {
  async function grant(username: string) {
    const result = await mockAuth.adapter.login(username, 'versport-demo');
    if (result.kind !== 'authenticated') throw new Error('Expected mock session');
    mockAuth.session.accept(result.grant, mockAuth.session.getSnapshot().epoch);
  }
  const command = {
    title: 'Scope check',
    slug: 'scope-check',
    category: 'general',
    content: 'Draft',
    isPinned: false,
    status: 'draft',
    publishedAt: null,
  } as const;
  await grant('event-admin');
  await expect(adapter.management('university-cup')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  await expect(adapter.saveNews('university-cup', undefined, command)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await grant('platform-admin');
  await expect(adapter.saveNews('npru-games', undefined, command)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await grant('demo');
  await expect(adapter.saveNews('npru-games-2568', undefined, command)).rejects.toMatchObject({
    code: 'FORBIDDEN',
  });
  await expect(adapter.saveNews('university-cup', 'daily-schedule', command)).rejects.toMatchObject(
    { code: 'NOT_FOUND' },
  );
  await adapter.saveNews('npru-games', undefined, command);
  expect(adapter.takeNewsReceipt('university-cup')).toBeUndefined();
  expect(
    (await adapter.publicEvent('npru-games')).news.some(({ slug }) => slug === command.slug),
  ).toBe(false);
  mockAuth.session.invalidate();
  await expect(adapter.management('npru-games')).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
  await grant('demo');
  expect(adapter.takeNewsReceipt('npru-games')).toBeUndefined();
});

test('FE-06A renders B6 dashboard, theme and news at six widths with keyboard and axe', async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  await login(page, manage);
  async function widths(screen: string) {
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [360, 390, 430, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      for (const target of await page
        .locator(
          'main a:visible, main button:visible, main input:visible:not(.sr-only), main select:visible',
        )
        .all()) {
        const bounds = await target.boundingBox();
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
      }
      if (width === 390 || width === 1440)
        await page.screenshot({
          path: testInfo.outputPath(`fe06a-${screen}-${width}.png`),
          fullPage: true,
        });
    }
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
  }
  await expect(page.getByRole('heading', { name: 'ภาพรวมงานกีฬา' })).toBeVisible();
  await widths('dashboard');
  await open(page, manage + '/theme');
  await expect(page.getByLabel('ชื่องาน')).toBeVisible();
  await widths('theme');
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.getByRole('button', { name: menuName });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await open(page, news);
  await expect(page.getByRole('searchbox', { name: 'ค้นหาข่าว' })).toBeVisible();
  await widths('news');
  await open(page, news + '/new');
  await expect(page.getByLabel('หัวข้อข่าว')).toBeVisible();
  await widths('news-editor');
});
