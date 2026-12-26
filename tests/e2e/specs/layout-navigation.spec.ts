import { expect, test } from '@playwright/test';
import { auditAccessiblePage } from '../support/accessibility';

const eventManage = '/e/npru-games/manage';

for (const [persona, path, platform] of [
  ['demo', '/super-admin/events', true],
<<<<<<< HEAD
  ['event-admin', '/e/npru-games/manage', false],
  ['limited', '/me/workspaces', false],
=======
  ['event-admin', eventManage, false],
  ['limited', '/workspace', false],
>>>>>>> origin/develop
] as const) {
  test(`Layout navigation for ${persona}: responsive targets, role scope and drawer recovery`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.goto('/login?returnTo=' + encodeURIComponent(path));
    const submit = page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true });
    await expect(submit).toBeEnabled();
    await page.getByLabel('บัญชีผู้ใช้').fill(persona);
    await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
    await submit.click();
    await expect(page).toHaveURL(path, { timeout: 15000 });
    await expect(page.locator('main h1')).toBeVisible();

    if (persona === 'limited') {
      const navigation = page.getByRole('navigation', { name: 'เมนูแพลตฟอร์ม' });
      const workspace = navigation.getByRole('link', { name: 'พื้นที่ทำงานของฉัน' });
      const account = navigation.getByRole('link', { name: 'บัญชีของฉัน' });
      await expect(page.getByRole('link', { name: 'เว็บไซต์สาธารณะ' })).toHaveAttribute('href', '/');
      for (const width of [360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(workspace).toHaveAttribute('aria-current', 'page');
        await expect(navigation.getByRole('link')).toHaveCount(2);
        await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
        await expect(navigation).toHaveCSS('position', width < 1280 ? 'fixed' : 'static');
        await expect(navigation).toHaveCSS('backdrop-filter', width < 1280 ? 'blur(12px)' : 'none');
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        for (const link of await navigation.getByRole('link').all()) {
          const bounds = await link.boundingBox();
          expect(bounds?.width).toBeGreaterThanOrEqual(44);
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
        }
      }
      await expect(page.locator('a[href^="/super-admin/"], a[href$="/manage"]')).toHaveCount(0);
      await page.setViewportSize({ width: 390, height: 844 });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setSafeAreaInsetsOverride', {
        insets: { left: 22, right: 26, bottom: 36 },
      });
      await expect(navigation).toHaveCSS('left', '22px');
      await expect(navigation).toHaveCSS('right', '26px');
      await expect(navigation).toHaveCSS('bottom', '36px');
      await expect(page.locator('html')).toHaveCSS('scroll-padding-bottom', '120px');
      await workspace.focus();
      await page.keyboard.press('Tab');
      await expect(account).toBeFocused();
      expect(await account.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/me/account');
      await expect(account).toHaveAttribute('aria-current', 'page');
      await expect(navigation).toHaveCSS('bottom', '36px');
      await expect.poll(() => navigation.evaluate((element) =>
        getComputedStyle(element, '::before').animationName,
      )).toContain('select-account');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect.poll(() => navigation.evaluate((element) =>
        getComputedStyle(element, '::before').animationName,
      )).toBe('none');
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect.poll(async () => {
        const content = await page.locator('main > :last-child').boundingBox();
        const nav = await navigation.boundingBox();
        return Boolean(content && nav && content.y + content.height < nav.y);
      }).toBe(true);
      await page.goBack();
      await expect(workspace).toHaveAttribute('aria-current', 'page');
      await page.goForward();
      await expect(account).toHaveAttribute('aria-current', 'page');
      await cdp.detach();
      await expect(page.locator('a[href^="/super-admin/"], a[href$="/manage"]')).toHaveCount(0);
      return;
    }

    for (const width of [390, 768, 900, 901, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      const sidebar = page.locator('.vs-sidebar');
      if (width <= 900) {
        await expect(sidebar).toBeHidden();
        await expect(page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' })).toBeVisible();
      } else {
        await expect(sidebar).toBeVisible();
        await expect(sidebar.locator('[aria-current="page"]')).toHaveCount(1);
        if (!platform) await expect(sidebar.locator('a[href^="/super-admin/"]')).toHaveCount(0);
        for (const control of await sidebar
          .locator('a:visible, button:visible, select:visible')
          .all()) {
          const bounds = await control.boundingBox();
          expect(bounds?.width).toBeGreaterThanOrEqual(44);
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
        }
      }
    }

    await page.setViewportSize({ width: 390, height: 844 });
    const bottomMenu = page.getByRole('button', { name: 'เมนูทั้งหมด', exact: true });
    await bottomMenu.focus();
    await page.keyboard.press('Enter');
    const drawer = page.getByRole('dialog', { name: 'เมนูจัดการงาน' });
    await expect(drawer).toBeVisible();
    if (!platform) await expect(drawer.locator('a[href^="/super-admin/"]')).toHaveCount(0);
    expect((await auditAccessiblePage(page)).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect(bottomMenu).toBeFocused();

    const headerMenu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน', includeHidden: true });
    await headerMenu.click();
    await expect(headerMenu).toHaveAttribute('aria-expanded', 'true');
    await expect(drawer.locator('a[href="/account"]')).toHaveCount(1);
    await drawer.getByRole('link', { name: 'บัญชีของฉัน', exact: true }).click();
    await expect(page).toHaveURL('/me/account');
    await expect(page.locator('main h1')).toHaveText('บัญชีของฉัน');
    await expect(page.getByRole('dialog')).toBeHidden();
  });
}

test('Super Admin can return to platform management from an event', async ({ page }) => {
  await page.goto('/login?returnTo=' + encodeURIComponent(eventManage));
  await page.getByLabel('บัญชีผู้ใช้').fill('demo');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('versport-demo');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(page).toHaveURL(eventManage);
  await expect(page.locator('main h1')).toBeVisible();

  const mobileMenu = page.getByRole('button', { name: 'เปิดเมนูจัดการงาน' });
  if (await mobileMenu.isVisible()) await mobileMenu.click();
  const navigation = page.getByRole('navigation', { name: 'เมนูจัดการงาน' });
  await expect(navigation.locator('a[href^="/super-admin/"]')).toHaveCount(1);
  await expect(navigation.getByRole('link', { name: 'ภาพรวม', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await navigation.getByRole('link', { name: 'กลับไปจัดการแพลตฟอร์ม' }).click();
  await expect(page).toHaveURL('/super-admin/events');
  await expect(page.locator('main h1')).toBeVisible();
});
