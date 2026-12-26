import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createMockAuth } from '../../../apps/web/src/features/versport/auth/mock';
import { createSuperAdminMock } from '../../../apps/web/src/features/versport/super-admin/mock';

const events = '/super-admin/events';
const accounts = '/super-admin/accounts';

async function login(page: Page, path: string = events, user = 'demo') {
  await page.goto(`/login?returnTo=${encodeURIComponent(path)}`);
  await page.getByLabel('บัญชีผู้ใช้').fill(user);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(user === 'demo' ? new RegExp(`${path}$`) : /\/me\/workspaces$/);
}

async function openAccounts(page: Page) {
  const link = page.getByRole('link', { name: 'บัญชีผู้ใช้', exact: true });
  if (!(await link.isVisible())) {
    await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).click();
  }
  await link.click();
  await expect(page).toHaveURL(/\/super-admin\/accounts$/);
}

async function eventFields(page: Page, slug: string, name: string) {
  await page.getByLabel('ชื่องาน', { exact: true }).fill(name);
  await page.getByLabel('Slug', { exact: true }).fill(slug);
  await page.getByLabel('ชื่อสถาบัน').fill('มหาวิทยาลัยทดสอบ');
  await page.getByLabel('Event Admin เริ่มต้น').selectOption({ label: 'admin.demo@example.test' });
}

async function accountFields(page: Page, username: string, email: string) {
  await page.getByLabel('ชื่อผู้ใช้', { exact: true }).fill(username);
  await page.getByLabel('อีเมลบัญชี').fill(email);
  await page.getByLabel('ชื่อที่แสดง').fill('บัญชีทดสอบ FE-05');
}

test('FE-05 rejects anonymous and all three tenant roles on direct routes', async ({ page }) => {
  for (const path of [events, events + '/new', events + '/npru-games', accounts]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: 'กรุณาเข้าสู่ระบบ' })).toBeVisible();
    await expect(page.getByText('admin.demo@example.test')).toHaveCount(0);
  }
  for (const user of ['limited', 'event-admin', 'team-manager']) {
    for (const path of [events, events + '/new', events + '/npru-games', accounts]) {
      await login(page, path, user);
      await expect(page.locator('a[href^="/super-admin/"]')).toHaveCount(0);
      await expect(page.getByText('admin.demo@example.test')).toHaveCount(0);
    }
  }
  await login(page);
  await expect(page.getByRole('heading', { name: 'งานกีฬา' })).toBeVisible();
});

test('FE-05 adapter rejects unauthorized roles and drops in-flight private state after invalidation', async () => {
  const { adapter: auth, session } = createMockAuth([
    { slug: '', audience: 'super-admin', label: 'Platform' },
    { slug: 'npru-games', audience: 'manage', label: 'Event Admin' },
    { slug: 'npru-games', audience: 'scorekeeper', label: 'Scorekeeper' },
    { slug: 'npru-games', audience: 'team-manager', label: 'Team Manager' },
  ]);
  const adapter = createSuperAdminMock(session);
  async function grant(user: string) {
    const result = await auth.login(user, 'versport-demo');
    if (result.kind !== 'authenticated') throw new Error('Expected authenticated fixture');
    session.accept(result.grant, session.getSnapshot().epoch);
  }
  await expect(adapter.read()).rejects.toThrow('คุณไม่มีสิทธิ์เปิดพื้นที่นี้');
  for (const user of ['limited', 'event-admin', 'team-manager']) {
    await grant(user);
    await expect(adapter.read()).rejects.toThrow('คุณไม่มีสิทธิ์เปิดพื้นที่นี้');
  }
  await grant('demo');
  const created = await adapter.createUser({
    username: 'one-time',
    email: 'one-time@example.test',
    fullName: 'One Time',
    sendActivationEmail: true,
  });
  await adapter.simulateActivation(created.user.id);
  await expect(adapter.simulateActivation(created.user.id)).rejects.toThrow('หมดอายุหรือถูกใช้งานแล้ว');
  const pending = adapter.createUser({
    username: 'abandoned',
    email: 'abandoned@example.test',
    fullName: 'Abandoned',
    sendActivationEmail: true,
  });
  session.invalidate();
  await expect(pending).rejects.toThrow('คุณไม่มีสิทธิ์เปิดพื้นที่นี้');
  await grant('demo');
  expect((await adapter.read()).users.map((user) => user.username)).toEqual([
    'admin.demo',
    'official.demo',
    'demo',
  ]);
});

test('UX-SA-01 validates dates and slugs, creates once and confirms the lifecycle', async ({
  page,
}, testInfo) => {
  await login(page, events + '/new');
  const save = page.getByRole('button', { name: 'สร้างงาน (จำลอง)' });
  await eventFields(page, 'admin', 'FE05 Invitational');
  await save.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('คำสงวน');
  await page.screenshot({ path: testInfo.outputPath('fe05-slug-error.png'), fullPage: true });
  await page.getByLabel('Slug', { exact: true }).fill('npru-games');
  await save.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('ถูกใช้งานแล้ว');
  await page.getByLabel('Slug', { exact: true }).fill('fe05-invitational');
  await page.getByLabel('วันเริ่มต้น').fill('2027-02-10');
  await page.getByLabel('วันสิ้นสุด').fill('2027-02-09');
  await save.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('วันสิ้นสุด');
  await page.getByLabel('วันสิ้นสุด').fill('2027-02-12');

  // Dispatch two submit attempts in the same browser tick, before React disables controls.
  await page.locator('main form').evaluate((form: HTMLFormElement) => {
    form.requestSubmit();
    form.requestSubmit();
  });
  await expect(page.getByRole('heading', { name: 'FE05 Invitational' })).toBeVisible();
  await expect(page.getByText('สร้างงานสำเร็จ (จำลอง)')).toBeVisible();
  await expect(
    page.getByText(
      new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
        dateStyle: 'medium',
        timeZone: 'Asia/Bangkok',
      }).format(new Date('2027-02-10')),
    ),
  ).toBeVisible();

  const activate = page.getByRole('button', { name: 'เปิดใช้งานงานกีฬา' });
  await activate.click();
  await expect(page.getByRole('dialog')).toContainText('ฉบับร่าง → เปิดใช้งาน');
  await page.keyboard.press('Escape');
  await expect(activate).toBeFocused();
  await activate.click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ยืนยันเปิดใช้งานงานกีฬา', exact: true })
    .click();
  await expect(page.getByText('เปิดใช้งานงานกีฬาแล้ว')).toBeVisible();

  await page.getByRole('button', { name: 'เก็บถาวรงานกีฬา' }).click();
  await expect(page.getByRole('dialog')).toContainText('เปิดใช้งาน → เก็บถาวร');
  await page.getByRole('dialog').getByLabel('เหตุผล (ไม่บังคับ)').fill('จบการแข่งขัน');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'ยืนยันเก็บถาวรงานกีฬา', exact: true })
    .click();
  await expect(page.getByText('เก็บถาวรงานกีฬาแล้ว')).toBeVisible();
  await expect(page.getByText('อ่านอย่างเดียว', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'เก็บถาวรงานกีฬา' })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('fe05-archived.png'), fullPage: true });

  await page.getByRole('link', { name: 'กลับรายการงาน' }).click();
  const pagination = page.getByRole('navigation', { name: 'หน้ารายการ' });
  await expect(pagination.getByRole('status')).toContainText('หน้า 1 / 2 · 4 รายการ');
  await page.getByRole('button', { name: 'ถัดไป' }).click();
  await expect(pagination.getByRole('status')).toContainText('หน้า 2 / 2');
  await page.getByLabel('สถานะงาน').selectOption('archived');
  await page.getByLabel('การมองเห็น').selectOption('false');
  await page.getByLabel('ค้นหางานกีฬา').fill('fe05');
  await expect(page.getByRole('link', { name: 'ดูรายละเอียด FE05 Invitational' })).toHaveCount(1);
  await page.getByLabel('ค้นหางานกีฬา').fill('no results');
  await expect(page.getByText('ไม่พบงานกีฬาตามตัวกรอง')).toBeVisible();
});

test('UX-SA-01 clone applies include options and excludes competition and membership data', async ({
  page,
}) => {
  await login(page);
  await page.getByRole('button', { name: 'โคลนงานเดิม' }).click();
  await page.getByLabel('ชื่องาน', { exact: true }).fill('FE05 Structural Clone');
  await page.getByLabel('Slug', { exact: true }).fill('fe05-clone');
  await page.getByRole('checkbox', { name: 'สนาม', exact: true }).uncheck();
  await page.getByRole('checkbox', { name: 'ธีมงาน', exact: true }).uncheck();
  await page.getByRole('button', { name: 'โคลนงาน (จำลอง)' }).click();

  const summary = page.getByRole('region', { name: 'สรุปการโคลน' });
  await expect(summary).toContainText('สนาม 0');
  await expect(summary).toContainText('กีฬา 5');
  await expect(summary).toContainText('รุ่นการแข่งขัน 7');
  await expect(summary).toContainText('ทีม 0');
  await expect(summary).toContainText('แมตช์ 0');
  await expect(summary).toContainText('ใช้ธีมเริ่มต้น');
  await expect(page.getByText('ยังไม่มีผู้ดูแล')).toBeVisible();
  await openAccounts(page);
  await page.getByRole('button', { name: 'จัดการ admin.demo@example.test' }).click();
  await expect(page.getByText('FE05 Structural Clone', { exact: false })).toHaveCount(0);
});

test('UX-SA-02 validates identifiers and activates a new account once', async ({ page }) => {
  await login(page, accounts);
  await page.getByRole('button', { name: 'สร้างบัญชี', exact: true }).click();
  const save = page.getByRole('button', { name: 'สร้างบัญชี (จำลอง)' });
  await accountFields(page, 'new-fe05', 'bad-address');
  await save.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('กรอกอีเมลให้ถูกต้อง');
  await accountFields(page, 'admin.demo', 'distinct@example.test');
  await save.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('ชื่อผู้ใช้นี้ถูกใช้งานแล้ว');
  await accountFields(page, 'new-fe05', 'ADMIN.DEMO@example.test');
  await save.click();
  await expect(page.locator('main').getByRole('alert')).toContainText('อีเมลนี้ถูกใช้งานแล้ว');
  await accountFields(page, 'new-fe05', 'new-fe05@example.test');
  await save.click();
  await expect(page.getByText('เข้าคิวส่งคำขอเปิดใช้งาน', { exact: false })).toBeVisible();
  await expect(page.locator('main input[type="password"], main a[href*="token"]')).toHaveCount(0);
  await page.getByRole('button', { name: 'จำลองการใช้คำขอเปิดใช้งาน' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ยืนยัน', exact: true }).click();
  await expect(page.getByText('ใช้คำขอครั้งเดียวเรียบร้อย', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'จำลองการใช้คำขอเปิดใช้งาน' })).toHaveCount(0);
  await page.getByRole('button', { name: 'กลับรายการบัญชี' }).click();
  await page.getByLabel('สถานะบัญชี').selectOption('Pending');
  await expect(
    page.getByRole('button', { name: 'จัดการ official.demo@example.test' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'จัดการ new-fe05@example.test' })).toHaveCount(0);
  await page.getByLabel('สถานะบัญชี').selectOption('Active');
  await page.getByLabel('ค้นหาบัญชี').fill('new-fe05');
  await expect(page.getByRole('button', { name: 'จัดการ new-fe05@example.test' })).toBeVisible();
});

test('UX-SA-02 appoints Event Admin and leaves membership status intact across global suspension', async ({
  page,
}) => {
  await login(page, accounts);
  await page.getByRole('button', { name: 'จัดการ admin.demo@example.test' }).click();
  await expect(page.getByText('สมาชิกปิดใช้งาน', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ระงับบัญชี', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ยืนยัน', exact: true }).click();
  await expect(page.getByText('ระงับบัญชีแล้ว', { exact: true })).toBeVisible();
  await expect(page.getByText('สมาชิกเปิดใช้งาน', { exact: true })).toHaveCount(2);
  await page.getByRole('button', { name: 'เปิดใช้งานบัญชีอีกครั้ง', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'ยืนยัน', exact: true }).click();
  await expect(page.getByText('เปิดใช้งานบัญชีอีกครั้งแล้ว', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'กำหนดบทบาทในงาน', exact: true }).click();
  await expect(
    page.getByLabel('งานกีฬา', { exact: true }).locator('option', { hasText: 'NPRU Games 2568' }),
  ).toHaveCount(0);
  await page.getByLabel('งานกีฬา', { exact: true }).selectOption({ label: 'NPRU Sport Games' });
  await page.getByRole('button', { name: 'ยืนยันการแต่งตั้ง' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('มีสิทธิ์ Event Admin');
  await page
    .getByLabel('บัญชีผู้ใช้', { exact: true })
    .selectOption({ label: 'official.demo@example.test' });
  await page.getByRole('button', { name: 'ยืนยันการแต่งตั้ง' }).click();
  await expect(page.getByText('แต่งตั้ง Event Admin แล้ว')).toBeVisible();
  await expect(page.getByText('NPRU Sport Games · Event Admin')).toBeVisible();
  await expect(page.locator('main dl').getByText('Pending', { exact: true })).toBeVisible();
});

test('FE-05 clears changed fixture records on logout and rejects private history', async ({
  page,
}) => {
  await login(page, accounts);
  await page.getByRole('button', { name: 'สร้างบัญชี', exact: true }).click();
  await accountFields(page, 'cleanup-user', 'cleanup-user@example.test');
  await page.getByRole('button', { name: 'สร้างบัญชี (จำลอง)' }).click();
  await expect(page.getByText('เข้าคิวส่งคำขอเปิดใช้งาน', { exact: false })).toBeVisible();
  const logout = page.getByRole('button', { name: 'ออกจากระบบ (จำลอง)', exact: true });
  if (!(await logout.isVisible()))
    await page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' }).click();
  await logout.click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goBack();
  await expect(page.getByText('cleanup-user@example.test', { exact: false })).toHaveCount(0);
  await login(page, accounts);
  await page.getByLabel('ค้นหาบัญชี').fill('cleanup-user');
  await expect(page.getByText('ไม่พบบัญชีตามตัวกรอง')).toBeVisible();
});

test('FE-05 renders six widths, keyboard drawer, accessible states and B6 screenshots', async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  await login(page);
  async function verifyWidths(screen: string) {
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    for (const width of [360, 390, 430, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      for (const target of await page
        .locator('main a:visible, main button:visible, main input:visible, main select:visible')
        .all()) {
        const bounds = await target.boundingBox();
        expect(bounds?.height).toBeGreaterThanOrEqual(44);
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
      }
      if (width === 390 || width === 1440)
        await page.screenshot({
          path: testInfo.outputPath(`fe05-${screen}-${width}.png`),
          fullPage: true,
        });
    }
  }
  const axe = async () => {
    await page.getByRole('dialog').evaluateAll(async (dialogs) => {
      await Promise.all(
        dialogs.flatMap((dialog) =>
          dialog
            .getAnimations({ subtree: true })
            .map((animation) => animation.finished.catch(() => {})),
        ),
      );
    });
    return new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
  };
  await expect(page.getByLabel('ค้นหางานกีฬา')).toBeVisible();
  await verifyWidths('events');
  expect((await axe()).violations).toEqual([]);
  await page.getByRole('link', { name: 'สร้างงานใหม่' }).click();
  await expect(page.getByLabel('ชื่อสถาบัน')).toBeVisible();
  await verifyWidths('event-form');
  expect((await axe()).violations).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  const drawer = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  await drawer.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  expect((await axe()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeFocused();
  await openAccounts(page);
  await expect(page.getByLabel('ค้นหาบัญชี')).toBeVisible();
  await verifyWidths('accounts');
  expect((await axe()).violations).toEqual([]);
  await page.getByRole('button', { name: 'สร้างบัญชี', exact: true }).click();
  await verifyWidths('account-form');
  expect((await axe()).violations).toEqual([]);
  await page.getByRole('button', { name: 'ยกเลิก' }).click();
  await page.getByRole('button', { name: 'จัดการ admin.demo@example.test' }).click();
  await page.getByRole('button', { name: 'ระงับบัญชี', exact: true }).click();
  expect((await axe()).violations).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath('fe05-suspend-1440.png'), fullPage: true });
});
