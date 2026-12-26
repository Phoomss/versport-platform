import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const event = '/e/npru-games';
const manage = event + '/manage';

test('FE-09A obsolete and deferred routes do not open a workspace', async ({ request }) => {
  for (const path of [event + '/manager', '/verify/sample-code', '/obs/overlay/sample-token']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    expect(await response.text(), path).not.toContain('Team Manager Portal');
  }
});

async function login(page: Page, username = 'demo@example.test') {
  await page.goto('/login');
  await page.getByLabel('บัญชีผู้ใช้').fill(username);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ' }).click();
  await expect(page.getByRole('heading', { name: 'พื้นที่ทำงานของฉัน' })).toBeVisible();
}

async function open(page: Page, path: string) {
  const link = page.locator(`a[href="${path}"]:visible`).first();
  const menu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  await expect(link.or(menu).first()).toBeVisible();
  if (!(await link.isVisible()) && (await menu.isVisible())) await menu.click();
  await link.click();
  await expect(page).toHaveURL(new RegExp(path + '$'));
}

test('Event Admin can publish a news item and scheduling reports an overlapping match', async ({
  page,
}) => {
  await login(page);
  await open(page, manage);
  await open(page, manage + '/news');
  await open(page, manage + '/news/new');
  await page.getByLabel('หัวข้อข่าว').fill('ข่าวจากการทดสอบ');
  await page.getByLabel('Slug', { exact: true }).fill('smoke-published-news');
  await page.getByLabel('หมวดหมู่').fill('ประกาศ');
  await page.getByLabel('เนื้อหา').fill('เนื้อหาข่าวทดสอบสำหรับผู้ชม');
  await page.getByLabel('สถานะ', { exact: true }).selectOption('published');
  await page.getByRole('button', { name: 'บันทึก (จำลอง)' }).click();
  await expect(page).toHaveURL(/\/manage\/news$/);
  await expect(page.getByRole('link', { name: /ข่าวจากการทดสอบ/ })).toBeVisible();
  await open(page, manage + '/schedule');
  await page.getByRole('button', { name: 'สร้างแมตช์' }).click();
  const form = page.locator('main form');
  await form.getByLabel('ชนิดกีฬา').selectOption('football');
  await form.getByLabel('รุ่นการแข่งขัน').selectOption('football-open');
  await form.getByLabel('ทีมเหย้า').selectOption('football-sci');
  await form.getByLabel('ทีมเยือน').selectOption('football-edu');
  await form.getByLabel('สนามแข่งขัน').selectOption('venue-01');
  await form.getByLabel('วัน / เวลาเริ่ม (เวลาไทย)').fill('2026-12-07T14:15');
  await form.getByRole('button', { name: 'ตรวจและบันทึก (จำลอง)' }).click();
  const conflict = page.getByRole('dialog', { name: 'พบช่วงเวลาแข่งขันซ้อนทับ' });
  await expect(conflict).toContainText('M01');
  await expect(conflict).toContainText('14:00–15:00');
  await conflict.getByRole('button', { name: 'กลับแก้ไขเวลา' }).click();
  await form.getByRole('button', { name: 'กลับตาราง' }).click();
  await page
    .getByRole('dialog', { name: 'ละทิ้งการเปลี่ยนแปลงหรือไม่' })
    .getByRole('button', { name: 'ละทิ้งการเปลี่ยนแปลง', exact: true })
    .click();
  await open(page, event);
  await open(page, event + '/more');
  await open(page, event + '/news');
  await page.getByRole('link', { name: /ข่าวจากการทดสอบ/ }).click();
  await expect(page.getByText('เนื้อหาข่าวทดสอบสำหรับผู้ชม')).toBeVisible();
});

test('public registry routes load as a guest and exclude private event and draft content', async ({
  page,
}) => {
  const routes = [
    ['/', 'ค้นหางานกีฬา'],
    [event, 'NPRU Sport Games'],
    [event + '/news', 'ข่าวสาร'],
    [event + '/schedule', 'ตารางการแข่งขัน'],
    [event + '/matches/M04', 'รายละเอียดการแข่งขัน'],
    [event + '/sports', 'กีฬา'],
    [event + '/teams', 'ทีม / คณะ'],
    [event + '/venues', 'สนามแข่งขัน'],
    [event + '/results', 'ผลการแข่งขัน'],
    [event + '/bracket/football-open', 'สายการแข่งขัน'],
    [event + '/medals', 'ตารางเหรียญรางวัล'],
    [event + '/about', 'เกี่ยวกับผู้พัฒนา'],
  ];
  for (const [path, title] of routes) {
    await page.goto(path!);
    const heading = page.getByRole('heading', { name: title, exact: true, level: 1 });
    await expect(heading).toHaveCount(1);
    await expect(page.locator('#main-content')).toBeVisible();
    await expect(page.getByText('งานภายใน (จำลอง)')).toHaveCount(0);
    await expect(page.getByText('ร่างประกาศภายใน')).toHaveCount(0);
  }
  await page.goto('/e/private-demo');
  await expect(page.locator('#main-content').getByRole('alert')).toContainText('ไม่พบงานกีฬาที่เผยแพร่');
});

test('schedule filters, zero scores, share QR and mobile navigation', async ({ page }) => {
  await page.goto(event + '/schedule');
  await page.getByLabel('กีฬา', { exact: true }).selectOption('football');
  await expect(page).toHaveURL(/sport=football/);
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M01/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M04/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'ตัวกรองเพิ่มเติม' }).click();
  await page.getByLabel('วันที่', { exact: true }).fill('2026-12-08');
  await page.getByRole('button', { name: 'แสดงผลการแข่งขัน' }).click();
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M07/ })).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง' }).click();
  await expect(page.getByRole('link', { name: /เปิดแมตช์ M04/ })).toBeVisible();
  await page.getByRole('link', { name: /เปิดแมตช์ M06/ }).click();
  await expect(page.getByText('0 : 0')).toBeVisible();
  await page.getByRole('button', { name: 'แชร์การแข่งขัน / QR' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('img', { name: 'QR สำหรับเปิดลิงก์นี้' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('protected deep link requires login, then Scorekeeper submits and Admin reviews the same match', async ({
  page,
}) => {
  await page.goto(event + '/scorekeeper/matches/M06');
  await expect(page.locator('#main-content').getByRole('alert')).toContainText('กรุณาเข้าสู่ระบบ');
  await login(page, 'limited');
  await open(page, event + '/scorekeeper');
  await page.getByRole('link', { name: /เปิดแมตช์ M06/ }).click();
  const score = page.locator('main form');
  await score.getByRole('spinbutton').first().fill('2');
  await score.getByRole('button', { name: 'ส่งผลจบแมตช์ (จำลอง)' }).click();
  await page
    .getByRole('dialog', { name: 'ตรวจทานก่อนส่งผล' })
    .getByRole('button', { name: 'ยืนยันส่งผล (จำลอง)' })
    .click();
  await expect(page.getByRole('heading', { name: 'ส่งผลแล้ว (จำลอง)' })).toBeVisible();
  const matchDetails = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'รายละเอียดแมตช์' }),
  });
  await expect(matchDetails.getByText(/เวอร์ชัน 5$/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'ส่งผลจบแมตช์ (จำลอง)' })).toHaveCount(0);
  await page.getByRole('button', { name: 'ออกจากระบบ', exact: true }).click();
  await expect(page).toHaveURL('/login');
  await page.getByLabel('บัญชีผู้ใช้').fill('demo@example.test');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL('/me/workspaces');
  await open(page, manage);
  await open(page, manage + '/results');
  await page.getByLabel('ค้นหาผลการแข่งขัน').fill('M06');
  await page.getByRole('link', { name: 'เปิดรายละเอียด M06' }).click();
  await expect(page).toHaveURL(manage + '/results/M06');
  await expect(page.getByText('2 : 0', { exact: true })).toBeVisible();
  await expect(page.getByText('แมตช์: จบการแข่งขัน · ผล: ส่งผลแล้ว', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ตรวจรับรองผล', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'ยืนยันการตรวจรับรองผล' })
    .getByRole('button', { name: 'ยืนยัน (จำลอง)' })
    .click();
  await expect(page.getByText('ตรวจรับรองผลแล้ว (จำลอง)')).toBeVisible();
  await expect(page.getByRole('button', { name: 'ประกาศผลอย่างเป็นทางการ' })).toBeVisible();
});

test('management registry and event-scoped preview', async ({ page }) => {
  await login(page);
  await open(page, manage);
  const sections = [
    ['theme', 'อัตลักษณ์และธีม'],
    ['news', 'จัดการข่าวสาร'],
    ['sports', 'ชนิดกีฬา'],
    ['divisions', 'รุ่นการแข่งขัน'],
    ['teams', 'ทีมและรายการสมัคร'],
    ['venues', 'สนามแข่งขัน'],
    ['schedule', 'ตารางแข่งขัน'],
    ['bracket', 'สายแข่งขัน'],
    ['results', 'ตรวจรับรองผล'],
    ['placements', 'จัดการอันดับและรางวัล'],
    ['members', 'สมาชิกและสิทธิ์'],
  ];
  for (const [section, title] of sections) {
    await open(page, manage + '/' + section);
    await expect(page.getByRole('heading', { name: title, exact: true, level: 1 })).toBeVisible();
  }
  await open(page, manage + '/theme');
  await page.getByLabel('ชื่องาน').fill('ชื่อฉบับร่าง');
  await expect(page.getByLabel('ตัวอย่างธีม')).toContainText('ชื่อฉบับร่าง');
  if (await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).isVisible())
    await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).click();
  await page
    .getByRole('navigation', { name: 'เมนูจัดการงาน' })
    .getByRole('link', { name: 'หน้าสาธารณะ' })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'ออกโดยไม่บันทึก' }).click();
  await expect(page.getByRole('heading', { name: 'NPRU Sport Games' })).toHaveCount(1);
  await expect(page.getByText('ชื่อฉบับร่าง')).toHaveCount(0);
});

test('workspace, account recovery and platform navigation', async ({ page }) => {
  for (const path of ['/activate', '/forgot-password', '/reset-password']) {
    await page.goto(path);
    await expect(page.locator('#main-content form')).toBeVisible();
  }
  await login(page, 'team-manager');
  await open(page, event + '/team-manager');
  await expect(page.getByRole('heading', { name: 'วิทยาศาสตร์' })).toBeVisible();
  const more = page.getByRole('navigation', { name: 'เมนูผู้จัดการทีม' }).getByRole('button', { name: 'เพิ่มเติม' });
  if (await more.isVisible()) await more.click();
  await open(page, '/me/workspaces');
  await expect(page.getByRole('heading', { name: 'NPRU Sport Games', exact: true })).toBeVisible();
  await expect(page.locator('main a[href="/e/npru-games/team-manager"]')).toBeVisible();
  await expect(page.locator('main a[href$="/manage"], main a[href$="/scorekeeper"], main a[href^="/super-admin/"]')).toHaveCount(0);
  await login(page);
  await open(page, '/super-admin/events');
  await open(page, '/super-admin/events/new');
  await expect(page.getByLabel('ชื่องาน')).toBeVisible();
  const accounts = page.getByRole('link', { name: 'บัญชีผู้ใช้', exact: true });
  const mobileMenu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  if (await mobileMenu.isVisible()) await mobileMenu.click();
  await accounts.click();
  await expect(page).toHaveURL(/\/super-admin\/accounts$/);
<<<<<<< HEAD
  await expect(page.getByRole('heading', { name: 'บัญชีผู้ใช้', exact: true, level: 1 })).toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'ค้นหาบัญชี' })).toBeVisible();
  if (await mobileMenu.isVisible()) await mobileMenu.click();
  await page.getByRole('link', { name: 'บัญชีของฉัน', exact: true }).click();
  await expect(page).toHaveURL(/\/me\/account$/);
  await page
    .getByLabel('รหัสผ่านและเซสชัน')
    .getByRole('button', { name: 'ออกจากระบบ', exact: true })
    .click();
  await page.getByRole('dialog', { name: 'ออกจากระบบ', exact: true })
    .getByRole('button', { name: 'ยืนยันการออกจากระบบ' })
    .click();
=======
  await expect(page.getByRole('heading', { name: 'บัญชีผู้ใช้', level: 1 })).toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'ค้นหาบัญชี' })).toBeVisible();
  if (await mobileMenu.isVisible()) await mobileMenu.click();
  await page.getByRole('link', { name: 'บัญชีของฉัน', exact: true }).click();
  await expect(page).toHaveURL(/\/account$/);
  await page.getByRole('main').getByRole('button', { name: 'ออกจากระบบ', exact: true }).click();
>>>>>>> origin/develop
  await expect(page).toHaveURL(/\/login$/);
});

test('event home has no automated WCAG AA violations and public actions have mobile targets', async ({
  page,
}, testInfo) => {
  await page.goto(event);
  await expect(page.locator('.vs-hero')).toBeVisible();
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(result.violations.map((issue) => issue.id)).toEqual([]);
  const tabs = page.getByRole('navigation', { name: 'เมนูงานกีฬา' }).getByRole('link');
  expect(
    await tabs.evaluateAll((links) =>
      links.every((link) => {
        const { width, height } = link.getBoundingClientRect();
        return width >= 44 && height >= 44;
      }),
    ),
  ).toBe(true);
  await testInfo.attach('event-home', { body: await page.screenshot(), contentType: 'image/png' });
});
