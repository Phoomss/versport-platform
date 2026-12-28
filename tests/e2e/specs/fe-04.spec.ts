import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  AuthError,
  type AuthAdapter,
  type SessionGrant,
} from '../../../apps/web/src/features/versport/auth/contracts';
import { createSessionStore } from '../../../apps/web/src/features/versport/auth/session';

async function submitLogin(page: Page, user: string, password = 'versport-demo') {
  await page.getByLabel('บัญชีผู้ใช้').fill(user);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
}

async function newPassword(page: Page, value: string, confirmation = value) {
  await page.getByLabel('รหัสผ่านใหม่', { exact: true }).fill(value);
  await page.getByLabel('ยืนยันรหัสผ่านใหม่', { exact: true }).fill(confirmation);
}

function monitorLoginUrls(page: Page, ...canaries: string[]) {
  let exposed = false;
  function inspect(value: string) {
    const url = new URL(value);
    const decoded = decodeURIComponent(url.href);
    exposed ||=
      ['identifier', 'username', 'password', 'code'].some((key) => url.searchParams.has(key)) ||
      canaries.some((canary) => decoded.includes(canary));
  }
  page.on('request', (request) => inspect(request.url()));
  page.on('framenavigated', (frame) => inspect(frame.url()));
  return () =>
    expect(exposed, 'Credential data appeared in a request or navigation URL').toBe(false);
}

test('FE-07E login rejects and accepts Enter submissions without credentials in URLs', async ({
  page,
}) => {
  const checkUrls = monitorLoginUrls(
    page,
    'native-check@example.test',
    'native-check-secret',
    'versport-demo',
  );
  const destination = '/e/npru-games/manage/placements';
  await page.goto(`/login?returnTo=${encodeURIComponent(destination)}`);
  const identifier = page.getByLabel('บัญชีผู้ใช้');
  const password = page.getByLabel('รหัสผ่าน', { exact: true });
  const submit = page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true });
  await expect(submit).toBeEnabled();
  await identifier.fill('native-check@example.test');
  await password.fill('native-check-secret');
  await password.press('Enter');
  await expect(page.locator('main').getByRole('alert')).toContainText('บัญชีผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
  await expect(password).toBeEmpty();
  await identifier.fill('demo');
  await password.fill('versport-demo');
  await password.press('Enter');
  await expect(page).toHaveURL(destination);
  await expect(page.getByRole('heading', { name: 'จัดการอันดับและรางวัล' })).toBeVisible();
  checkUrls();
});

for (const mode of ['delayed hydration', 'failed initialization', 'JavaScript disabled'] as const) {
  test(`FE-07E login fails closed with ${mode}`, async ({ browser, page, baseURL }) => {
    const fallback =
      mode === 'JavaScript disabled'
        ? await browser.newPage({ baseURL, javaScriptEnabled: false })
        : page;
    let releaseScripts!: () => void;
    const gate = new Promise<void>((resolve) => {
      releaseScripts = resolve;
    });
    if (mode !== 'JavaScript disabled') {
      await fallback.route('**/_next/**/*.js*', async (route) => {
        if (mode === 'failed initialization') return route.abort();
        await gate;
        await route.continue();
      });
    }
    const checkUrls = monitorLoginUrls(
      fallback,
      'native-check@example.test',
      'native-check-secret',
    );
    let nativeRequests = 0;
    let nativeData = false;
    await fallback.route('**/login**', async (route) => {
      const request = route.request();
      if (request.method() === 'POST' || new URL(request.url()).searchParams.has('identifier')) {
        nativeRequests++;
        nativeData ||= Boolean(request.postData());
        await route.fulfill({ status: 204 });
      } else await route.continue();
    });
    try {
      await fallback.goto('/login', { waitUntil: 'commit' });
      const form = fallback.locator('main form');
      const password = fallback.getByLabel('รหัสผ่าน', { exact: true });
      const submit = form.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true });
      await expect(submit).toBeDisabled();
      await fallback.getByLabel('บัญชีผู้ใช้').fill('native-check@example.test');
      await password.fill('native-check-secret');
      await password.press('Enter');
      expect(nativeRequests).toBe(0);
      expect(
        await form.evaluate((element: HTMLFormElement) => [...new FormData(element)].length),
      ).toBe(0);
      const attempted = fallback.waitForResponse(
        (response) =>
          response.request().isNavigationRequest() && response.request().method() === 'POST',
      );
      await form.evaluate((element: HTMLFormElement) => element.submit());
      await attempted;
      expect(nativeRequests).toBe(1);
      expect(nativeData).toBe(false);
      await expect(fallback).toHaveURL('/login');
      if (mode === 'delayed hydration') {
        releaseScripts();
        await expect(submit).toBeEnabled();
      }
      checkUrls();
    } finally {
      releaseScripts();
      if (fallback !== page) await fallback.close();
    }
  });
}

test('UX-AUT-01 username login, visibility, generic credentials and access restrictions', async ({
  page,
}) => {
  await page.goto('/login');
  const password = page.getByLabel('รหัสผ่าน', { exact: true });
  const visibility = page.getByRole('button', { name: 'แสดงรหัสผ่าน' });
  await visibility.focus();
  await page.keyboard.press('Enter');
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'ซ่อนรหัสผ่าน' }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await submitLogin(page, 'unknown');
  const generic = await page.locator('main').getByRole('alert').innerText();
  await submitLogin(page, 'demo', 'wrong');
  await expect(page.locator('main').getByRole('alert')).toHaveText(generic);
  await expect(password).toHaveValue('');
  for (const persona of ['rate', 'locked', 'suspended']) {
    await submitLogin(page, persona);
    await expect(page.locator('main').getByRole('alert')).toContainText(
      { rate: 'มีคำขอมากเกินไป', locked: 'ชั่วคราว', suspended: 'บัญชีนี้ถูกระงับ' }[persona]!,
    );
  }
  await submitLogin(page, 'demo');
  await expect(page).toHaveURL(/\/me\/workspaces$/);
});

test('UX-AUT-01 MFA challenge, TOTP validation and successful login', async ({ page }) => {
  await page.goto('/login');
  await submitLogin(page, 'mfa@example.test');
  await expect(page.getByRole('heading', { name: 'ยืนยันตัวตนเพิ่มเติม' })).toBeFocused();
  await expect(page.getByLabel('รหัสผ่าน', { exact: true })).toHaveCount(0);
  const code = page.getByLabel('รหัส TOTP');
  await code.fill('12x');
  await page.getByRole('button', { name: 'ยืนยันรหัส' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('รหัสยืนยันไม่ถูกต้อง');
  await code.fill('123456');
  await page.getByRole('button', { name: 'ยืนยันรหัส' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('รหัสยืนยันไม่ถูกต้อง');
  await code.fill('000000');
  await page.getByRole('button', { name: 'ยืนยันรหัส' }).click();
  await expect(page).toHaveURL(/\/me\/workspaces$/);
});

test('UX-AUT-02 indistinguishable forgot response, activation/reset validation and used links', async ({
  page,
}) => {
  await page.goto('/forgot-password');
  await page.getByLabel('อีเมลบัญชี').fill('demo@example.test');
  await page.getByRole('button', { name: 'ส่งคำขอ' }).click();
  const response = await page.locator('main').getByRole('status').innerText();
  await page.getByRole('link', { name: 'กลับเข้าสู่ระบบ' }).click();
  await page.getByRole('link', { name: 'ลืมรหัสผ่าน' }).click();
  await page.getByLabel('อีเมลบัญชี').fill('missing@example.test');
  await page.getByRole('button', { name: 'ส่งคำขอ' }).click();
  await expect(page.locator('main').getByRole('status')).toHaveText(response);

  await page.getByRole('link', { name: 'กลับเข้าสู่ระบบ' }).click();
  await page.getByRole('link', { name: 'เปิดใช้งานบัญชี' }).click();
  await page.getByLabel('รหัสจากลิงก์').fill('demo-activate-link');
  await newPassword(page, 'short');
  await page.getByRole('button', { name: 'เปิดใช้งานบัญชี' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('10–128');
  await newPassword(page, 'versport-new-example', 'different-password');
  await page.getByRole('button', { name: 'เปิดใช้งานบัญชี' }).click();
  await expect(page.locator('main').getByRole('alert')).toBeVisible();
  await newPassword(page, 'versport-new-example');
  await page.getByRole('button', { name: 'เปิดใช้งานบัญชี' }).click();
  await expect(page.getByRole('heading', { name: 'ตั้งรหัสผ่านเรียบร้อย' })).toBeVisible();
  await page.getByRole('link', { name: 'กลับเข้าสู่ระบบ' }).click();
  await page.getByRole('link', { name: 'เปิดใช้งานบัญชี' }).click();
  await page.getByLabel('รหัสจากลิงก์').fill('demo-activate-link');
  await newPassword(page, 'versport-new-example');
  await page.getByRole('button', { name: 'เปิดใช้งานบัญชี' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('ลิงก์หมดอายุหรือถูกใช้งานแล้ว');
  await page.goto('/reset-password?token=demo-reset-link-01');
  await expect(page).toHaveURL(/\/reset-password$/);
  await expect(page.getByLabel('รหัสจากลิงก์')).toHaveCount(0);
  await newPassword(page, 'versport-reset-example');
  await page.getByRole('button', { name: 'ตั้งรหัสผ่านใหม่' }).click();
  await expect(page.getByRole('heading', { name: 'ตั้งรหัสผ่านเรียบร้อย' })).toBeVisible();
  await page.getByRole('link', { name: 'กลับเข้าสู่ระบบ' }).click();
  await submitLogin(page, 'demo', 'versport-reset-example');
  await expect(page).toHaveURL(/\/me\/workspaces$/);
  await page.goto('/reset-password?token=demo-expired-link');
  await newPassword(page, 'versport-reset-example');
  await page.getByRole('button', { name: 'ตั้งรหัสผ่านใหม่' }).click();
  await expect(page.locator('main').getByRole('alert')).toContainText('ลิงก์หมดอายุหรือถูกใช้งานแล้ว');
});

test('UX-AUT-03 personal route aliases preserve query strings and signed-out access', async ({
  page,
  request,
}) => {
  for (const [legacy, canonical] of [
    ['/workspace?source=bookmark', '/me/workspaces?source=bookmark'],
    ['/account?change=1&source=bookmark', '/me/account?change=1&source=bookmark'],
  ]) {
    const response = await request.get(legacy, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toBe(canonical);
    await page.goto(canonical);
    await expect(page.getByRole('heading', { name: 'กรุณาเข้าสู่ระบบ' })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'เข้าสู่ระบบ', exact: true })).toHaveAttribute(
    'href',
    '/login?returnTo=%2Fme%2Faccount%3Fchange%3D1',
  );

  await page.goto('/login?returnTo=%2Faccount%3Fchange%3D1');
  await submitLogin(page, 'limited');
  await expect(page).toHaveURL('/me/account?change=1');
  await expect(page.getByRole('heading', { name: 'เปลี่ยนรหัสผ่าน', level: 1 })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'เมนูแพลตฟอร์ม' })
    .getByRole('link', { name: 'พื้นที่ทำงานของฉัน' })
    .click();
  await expect(page).toHaveURL('/me/workspaces');
  await expect(page.locator('main a[href$="/manage"]')).toHaveCount(0);
});

test('UX-AUT-03 malicious return URL, membership isolation and mandatory password change', async ({
  page,
}) => {
  await page.goto('/login?returnTo=' + encodeURIComponent('//outside.example.test/'));
  await submitLogin(page, 'demo');
  await expect(page).toHaveURL(/\/me\/workspaces$/);
  await page.goto('/login?returnTo=%2Fe%2Fnpru-games%2Fmanage');
  await submitLogin(page, 'limited');
  await expect(page).toHaveURL(/\/me\/workspaces$/);
  await expect(page.locator('a[href="/e/npru-games/scorekeeper"]')).toBeVisible();
  await expect(page.locator('a[href="/e/npru-games/manage"]')).toHaveCount(0);
  await expect(page.locator('a[href="/super-admin/events"]')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'พื้นที่ทำงานของฉัน' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'ตั้งค่าอัตลักษณ์' })).toHaveCount(0);

  await page.goto('/login?returnTo=%2Fme%2Faccount');
  await submitLogin(page, 'change');
  await expect(page).toHaveURL(/\/me\/account\?change=1$/);
  await expect(page.getByText('เปลี่ยนรหัสผ่านก่อนเปิดพื้นที่ทำงาน')).toBeVisible();
  await expect(page.getByRole('link', { name: 'พื้นที่ทำงานของฉัน' })).toHaveCount(0);
  await page.getByLabel('รหัสผ่านปัจจุบัน').fill('versport-demo');
  await newPassword(page, 'versport-changed-example');
  await page.getByRole('button', { name: 'บันทึก', exact: true }).click();
  await expect(page).toHaveURL(/\/login\?changed=1$/);
  await submitLogin(page, 'change', 'versport-changed-example');
  await expect(page).toHaveURL(/\/me\/workspaces$/);

  await page.goto('/login');
  await submitLogin(page, 'empty');
  await expect(page.getByText('ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย')).toBeVisible();
});

test('UX-AUT-03 refresh recovers once, then expiry hides private profile', async ({ page }) => {
  await page.clock.install();
  await page.goto('/login?returnTo=%2Fme%2Faccount');
  await submitLogin(page, 'short');
  await expect(page.getByRole('heading', { name: 'short@example.test' })).toBeVisible();
  await page.clock.runFor(16_000);
  await expect(page.getByRole('heading', { name: 'short@example.test' })).toBeVisible();
  await page.clock.runFor(15_000);
  await expect(page.getByRole('heading', { name: 'เซสชันหมดอายุ' })).toBeVisible();
  await expect(page.getByText('short@example.test')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'เข้าสู่ระบบ' })).toHaveAttribute(
    'href',
    '/login?returnTo=%2Fme%2Faccount',
  );
});

test('UX-AUT-03 logout-all invalidates other tabs and discards private draft', async ({
  page,
  context,
}) => {
  await page.goto('/login');
  await submitLogin(page, 'demo');
  await page.locator('a[href="/e/npru-games/manage"]').click();
  await page.locator('main a[href="/e/npru-games/manage/theme"]').first().click();
  await page.getByLabel('ชื่องาน', { exact: true }).fill('ชื่อฉบับร่างก่อนออกจากระบบ');
  const other = await context.newPage();
  await other.goto('/login?returnTo=%2Fme%2Faccount');
  await submitLogin(other, 'demo');
  const logoutAll = other.getByRole('button', { name: 'ออกจากระบบทุกอุปกรณ์', exact: true });
  await logoutAll.click();
  const confirmation = other.getByRole('dialog', { name: 'ออกจากระบบทุกอุปกรณ์' });
  await expect(confirmation).toBeVisible();
  await other.keyboard.press('Escape');
  await expect(confirmation).toBeHidden();
  await expect(logoutAll).toBeFocused();
  await logoutAll.click();
  await confirmation.getByRole('button', { name: 'ยืนยันการออกจากระบบ' }).click();
  await expect(other).toHaveURL(/\/login$/);
  await expect(page.locator('main').getByRole('alert')).toContainText('กรุณาเข้าสู่ระบบ');
  await expect(page.getByLabel('ชื่องาน')).toHaveCount(0);
  await page.getByRole('link', { name: 'เข้าสู่ระบบ' }).click();
  await submitLogin(page, 'demo');
  await expect(page).toHaveURL(/\/manage\/theme$/);
  await expect(page.getByLabel('ชื่องาน', { exact: true })).toHaveValue('NPRU Sport Games');
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
});

test('UX-AUT-03 concurrent refresh shares one request and ignores late completion after invalidation', async () => {
  const grant: SessionGrant = {
    profile: { name: 'Test', email: 'test@example.test', workspaces: [] },
    expiresAt: Date.now() + 60_000,
  };
  let resolve!: (value: SessionGrant) => void;
  const delayed = new Promise<SessionGrant>((done) => {
    resolve = done;
  });
  let count = 0;
  const adapter: AuthAdapter = {
    async login() {
      return { kind: 'authenticated', grant };
    },
    async verifyMfa() {
      return grant;
    },
    cancelMfa() {},
    refresh() {
      count++;
      return delayed;
    },
    async revoke() {},
    discard() {},
    async forgotPassword() {},
    async redeem() {},
    async changePassword() {},
  };
  const session = createSessionStore(adapter);
  session.accept(grant, 0);
  const first = session.recover();
  const second = session.recover();
  expect(second).toBe(first);
  await Promise.resolve();
  expect(count).toBe(1);
  session.invalidate();
  resolve(grant);
  await expect(first).resolves.toBe(false);
  expect(session.current()).toBeNull();
  const expired = createSessionStore({
    ...adapter,
    async refresh() {
      count++;
      throw new AuthError('UNAVAILABLE');
    },
  });
  expired.accept(grant, 0);
  await expect(expired.recover()).resolves.toBe(false);
  await expect(expired.recover()).resolves.toBe(false);
  expect(count).toBe(2);
  expect(expired.getSnapshot().status).toBe('expired');
});

test('FE-04 B6 primary authentication states, responsive and axe', async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  async function capture(name: string, heading: string) {
    const isPlatformOverview = /^AUT-03-(workspace|account)(-dark)?$/.test(name);
    await expect(page.getByRole('heading', { name: heading, exact: true, level: 1 })).toBeVisible();
    await expect(
      page.locator('.vs-auth-shell').or(page.getByRole('navigation', { name: 'เมนูแพลตฟอร์ม' })),
    ).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo(0, 0));
    if (!isPlatformOverview) {
      await page.screenshot({ path: info.outputPath(name + '-390.png'), scale: 'css' });
    }
    const audit = await new AxeBuilder({ page })
      .include('main')
      .include('nav[aria-label="เมนูแพลตฟอร์ม"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(
      audit.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      })),
      name,
    ).toEqual([]);
    for (const width of [360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      if (isPlatformOverview) {
        const navigation = page.getByRole('navigation', { name: 'เมนูแพลตฟอร์ม' });
        await expect(navigation.getByRole('link', { name: heading, exact: true })).toHaveAttribute(
          'aria-current',
          'page',
        );
        await expect(navigation).toHaveCSS('position', width < 1280 ? 'fixed' : 'static');
        await expect(page.locator('main').locator('..')).toHaveCSS(
          'background-color',
          name.endsWith('-dark') ? 'rgb(8, 8, 8)' : 'rgb(255, 255, 255)',
        );
        if ([390, 768, 1440].includes(width)) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: info.outputPath(`${name}-${width}.png`), scale: 'css' });
        }
      }
      expect(
        await page.locator('main').evaluate((main) => ({
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          small: [...main.querySelectorAll('button, a')]
            .filter((element) => {
              const bounds = element.getBoundingClientRect();
              return Math.min(bounds.width, bounds.height) < 44;
            })
            .map((element) => element.textContent),
        })),
        name + ' ' + width,
      ).toEqual({ overflow: 0, small: [] });
    }
    await page.setViewportSize({ width: 390, height: 844 });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/forgot-password');
  await capture('AUT-02-forgot', 'ลืมรหัสผ่าน');
  await page.getByRole('link', { name: 'กลับเข้าสู่ระบบ' }).click();
  await capture('AUT-01-login', 'เข้าสู่ระบบ');
  await submitLogin(page, 'mfa');
  await capture('AUT-01-mfa', 'ยืนยันตัวตนเพิ่มเติม');
  await page.getByLabel('รหัส TOTP').fill('000000');
  await page.getByRole('button', { name: 'ยืนยันรหัส' }).click();
  await expect(page).toHaveURL(/\/me\/workspaces$/);
  await capture('AUT-03-workspace', 'พื้นที่ทำงานของฉัน');
  await page.getByRole('link', { name: 'บัญชีของฉัน' }).click();
  await capture('AUT-03-account', 'บัญชีของฉัน');
  await page.getByRole('button', { name: 'มืด', exact: true }).click();
  await expect(page.getByRole('button', { name: 'มืด', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await capture('AUT-03-account-dark', 'บัญชีของฉัน');
  await page.getByRole('link', { name: 'พื้นที่ทำงานของฉัน', exact: true }).click();
  await expect(page.locator('[data-versport-theme="Athletic / Dark"]')).toBeVisible();
  await capture('AUT-03-workspace-dark', 'พื้นที่ทำงานของฉัน');
  await page.getByRole('link', { name: 'บัญชีของฉัน' }).click();
  await page.getByRole('link', { name: 'เปลี่ยนรหัสผ่าน', exact: true }).click();
  await capture('AUT-03-change', 'เปลี่ยนรหัสผ่าน');
});
