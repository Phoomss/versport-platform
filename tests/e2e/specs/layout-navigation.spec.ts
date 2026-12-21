import { expect, test } from '@playwright/test';
import { auditAccessiblePage } from '../support/accessibility';

for (const [persona, path, platform] of [
  ['demo', '/super-admin/events', true],
  ['event-admin', '/e/npru-games/manage', false],
  ['limited', '/workspace', false],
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
      for (const width of [360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(navigation.getByRole('link', { name: 'เลือกพื้นที่ทำงาน' }))
          .toHaveAttribute('aria-current', 'page');
        await expect(navigation.getByRole('link', { name: 'เว็บไซต์สาธารณะ' })).toHaveAttribute('href', '/');
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
        for (const link of await navigation.getByRole('link').all()) {
          const bounds = await link.boundingBox();
          expect(bounds?.width).toBeGreaterThanOrEqual(44);
          expect(bounds?.height).toBeGreaterThanOrEqual(44);
        }
      }
      await expect(page.locator('a[href^="/super-admin/"], a[href$="/manage"]')).toHaveCount(0);
      const account = navigation.getByRole('link', { name: 'บัญชีของฉัน' });
      await navigation.getByRole('link', { name: 'เลือกพื้นที่ทำงาน' }).focus();
      await page.keyboard.press('Tab');
      await expect(account).toBeFocused();
      expect(await account.evaluate((element) => element.matches(':focus-visible'))).toBe(true);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/account');
      await expect(account).toHaveAttribute('aria-current', 'page');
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
    await drawer.getByRole('link', { name: 'บัญชีของฉัน', exact: true }).click();
    await expect(page).toHaveURL('/account');
    await expect(page.locator('main h1')).toHaveText('บัญชีของฉัน');
    await expect(page.getByRole('dialog')).toBeHidden();
  });
}
