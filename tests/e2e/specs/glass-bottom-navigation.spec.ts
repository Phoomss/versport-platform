import AxeBuilder from '@axe-core/playwright';
import { expect as playwrightExpect, test, type Locator, type Page } from '@playwright/test';

const expect = playwrightExpect.configure({ timeout: 20_000 });
const event = '/e/school-sports-2569';
const widths = [320, 375, 390, 430];
const modes = {
  Mock: process.env.DEV04_MOCK_BASE_URL,
  Real: process.env.DEV04_REAL_BASE_URL,
};
const dock = (page: Page) => page.locator('[data-glass-bottom-navigation]');

async function checkFooterClearance(page: Page) {
  await expect
    .poll(() =>
      page
        .locator('footer a:visible')
        .last()
        .evaluate((link) => {
          // Real Mode may still be filling in content above the footer.
          window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
          const navigation = document.querySelector('[data-glass-bottom-navigation]')!;
          return navigation.getBoundingClientRect().top - link.getBoundingClientRect().bottom;
        }),
    )
    .toBeGreaterThan(0);
}

async function checkGeometry(page: Page, nav: Locator) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    await expect(nav).toBeVisible();
    const geometry = await nav.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        fits: rect.left > 0 && rect.right < innerWidth && innerHeight - rect.bottom >= 16,
        overflow: document.documentElement.scrollWidth > innerWidth,
        touchTargets: Array.from(element.querySelectorAll('a')).every((link) => {
          const target = link.getBoundingClientRect();
          return target.width >= 44 && target.height >= 44;
        }),
      };
    });
    expect(geometry, `width ${width}`).toEqual({ fits: true, overflow: false, touchTargets: true });
    await checkFooterClearance(page);
  }
}

for (const [mode, baseURL] of Object.entries(modes)) {
  test.describe(`${mode} public glass navigation`, () => {
    test.skip(!baseURL, `Set DEV04_${mode.toUpperCase()}_BASE_URL`);
    test.use({ baseURL, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    test.setTimeout(120_000);

    test('keeps the event shell mounted and moves one indicator across route changes', async ({
      page,
    }, info) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto(event);
      const nav = dock(page);
      const indicator = nav.locator('[data-motion-indicator]');
      await expect(indicator).toBeVisible({ timeout: 30_000 });
      expect(await indicator.evaluate((node) => node.getAnimations().length)).toBe(0);
      await nav.evaluate((node) => node.setAttribute('data-persistence-probe', 'original'));
      const contents = page.locator('[data-motion-content]');
      await expect(contents).toHaveAttribute('data-motion-content', 'home/');

      for (const section of ['news', 'schedule', 'results', 'more', 'news']) {
        await nav.locator(`a[href="${event}/${section}"]`).click();
        await expect(contents).toHaveAttribute('data-motion-content', `${section}/`);
        await expect(nav).toHaveAttribute('data-persistence-probe', 'original');
        await expect(indicator).toHaveCount(1);
      }
      await page.goBack();
      await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', `${event}/more`);
      await page.goForward();
      await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', `${event}/news`);
      await expect(indicator).toHaveCSS('transition-duration', '0.35s');
      await expect(nav).toHaveAttribute('data-persistence-probe', 'original');

      await page.setViewportSize({ width: 320, height: 844 });
      await expect
        .poll(async () =>
          indicator.evaluate((node) => {
            const selected = node.parentElement!.querySelector('[aria-current]')!;
            const actual = node.getBoundingClientRect();
            const expected = selected.getBoundingClientRect();
            return Math.max(
              Math.abs(actual.left - expected.left),
              Math.abs(actual.width - expected.width),
            );
          }),
        )
        .toBeLessThan(1);
      await page.screenshot({ path: info.outputPath('event-sliding-navigation.png') });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await nav.locator(`a[href="${event}/schedule"]`).click();
      await expect(contents).toHaveAttribute('data-motion-content', 'schedule/');
      expect(await contents.evaluate((node) => node.getAnimations().length)).toBe(0);
    });

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`homepage ${colorScheme} anchors, clearance and breakpoints`, async ({ page }, info) => {
        await page.emulateMedia({ colorScheme });
        await page.goto('/#matches');
        const nav = dock(page);
        await expect(page.locator('[data-homepage-mode]')).toHaveAttribute(
          'data-homepage-mode',
          colorScheme,
        );
        await expect(nav.locator('[aria-current=location]')).toHaveAttribute('href', '#matches');
        await expect(nav).toHaveCSS('--primary', '#c6f432');
        await expect(nav).toHaveCSS('backdrop-filter', /blur.*saturate/);

        for (const hash of ['#home', '#events', '#news']) {
          const link = nav.locator(`a[href="${hash}"]`);
          await link.click();
          await expect(nav.locator('[aria-current=location]')).toHaveAttribute('href', hash);
        }
        await page.goBack();
        const active = nav.locator('[aria-current=location]');
        await expect(active).toHaveAttribute('href', '#events');
        await expect(active).toHaveCSS('transition-property', 'none');
        await page.keyboard.press('Tab');
        await nav.getByRole('link').first().focus();
        await expect(nav.getByRole('link').first()).toHaveCSS('outline-style', 'solid');
        await checkGeometry(page, nav);

        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/');
        await expect(nav).toBeVisible();
        await expect(page.locator('[data-homepage-mode]')).toHaveAttribute(
          'data-homepage-mode',
          colorScheme,
        );
        await page.screenshot({ path: info.outputPath(`after-homepage-${colorScheme}.png`) });
        expect(
          (await new AxeBuilder({ page }).include('[data-glass-bottom-navigation]').analyze())
            .violations,
        ).toEqual([]);

        for (const width of [768, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          await expect(nav).toBeHidden();
          await expect(
            page.getByRole('navigation', { name: 'เมนูหลัก' }).locator('a[href="#events"]'),
          ).toBeVisible();
        }
      });
    }

    test('event destinations, More, nested state and responsive clearance', async ({
      page,
    }, info) => {
      await page.goto(event);
      const nav = dock(page);
      await expect(nav.getByRole('link')).toHaveCount(5);
      await checkGeometry(page, nav);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(event);
      await expect(nav).toHaveCSS('backdrop-filter', /blur.*saturate/);
      await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', event);
      await page.screenshot({ path: info.outputPath('after-event.png') });
      expect(
        (await new AxeBuilder({ page }).include('[data-glass-bottom-navigation]').analyze())
          .violations,
      ).toEqual([]);

      for (const section of ['/news', '/schedule', '/results', '/more']) {
        await nav.locator(`a[href="${event}${section}"]`).click();
        await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', event + section);
      }
      await page.locator(`main a[href="${event}/medals"]`).click();
      await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', event + '/results');
      await page.goBack();
      await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', event + '/more');
      await page.locator(`main a[href="${event}/teams"]`).click();
      await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', event + '/more');

      for (const [route, selected] of [
        ['/news/example', '/news'],
        ['/matches/example', '/schedule'],
        ['/matches/example?from=results', '/results'],
        ['/bracket/example', '/results'],
        ['/sports/example', '/more'],
        ['/teams/example', '/more'],
        ['/venues/example', '/more'],
        ['/about', '/more'],
      ]) {
        await page.goto(event + route);
        await expect(nav.locator('[aria-current=page]')).toHaveAttribute('href', event + selected);
      }

      for (const width of [768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await expect(nav).toBeHidden();
        await expect(
          page.getByRole('navigation', { name: 'เมนูงานกีฬา', exact: true }),
        ).toBeVisible();
      }
    });
  });
}

test('mobile dock keeps clear of a nonzero safe-area inset', async ({ page }) => {
  test.skip(!modes.Mock, 'Set DEV04_MOCK_BASE_URL');
  await page.setViewportSize({ width: 390, height: 844 });
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setSafeAreaInsetsOverride', {
    insets: { bottom: 34, left: 21, right: 23 },
  });
  for (const path of ['/', event]) {
    await page.goto(new URL(path, modes.Mock).href);
    const nav = dock(page);
    await expect(nav).toHaveCSS('bottom', '34px');
    await expect(nav).toHaveCSS('left', '21px');
    await expect(nav).toHaveCSS('right', '23px');
    await expect(page.locator('html')).toHaveCSS('scroll-padding-bottom', '122px');
    await checkFooterClearance(page);
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(nav).toHaveCSS('backdrop-filter', 'none');
    await page.emulateMedia({ forcedColors: 'none' });
  }
});

for (const mode of ['Mock', 'Real'] as const) {
  test(`${mode} Team Manager quick navigation and drawer still work`, async ({ page }, info) => {
    const baseURL = modes[mode];
    const real = mode === 'Real';
    const password = real ? process.env.TEAM_MANAGER_PASSWORD : 'versport-demo';
    test.skip(!baseURL || !password, 'Requires the mode URL and seeded Team Manager credentials');
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 390, height: 844 });
    const workspace = `/e/${real ? 'versport-demo' : 'npru-games'}/team-manager`;
    await page.goto(new URL(`/login?returnTo=${encodeURIComponent(workspace)}`, baseURL).href);
    await page.getByLabel('บัญชีผู้ใช้').fill(real ? 'teammanager' : 'team-manager');
    await page.getByLabel('รหัสผ่าน', { exact: true }).fill(password!);
    await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
    await expect(page).toHaveURL(new URL(workspace, baseURL).href);
    const nav = page.locator('.vs-management-bottom-nav');
    await expect(nav).toBeVisible();
    const selected = nav.locator('[aria-current=page]');
    await expect(selected).toHaveCount(1);
    await nav.getByRole('button', { name: 'ตารางและผลแข่ง' }).click();
    await expect(selected).toHaveAccessibleName('ตารางและผลแข่ง');
    await expect(nav.locator('[data-motion-indicator]')).toBeVisible();
    const filters = page.getByRole('tablist', { name: 'กรองการแข่งขัน' });
    await filters.getByRole('tab').last().click();
    await expect(filters.getByRole('tab').last()).toHaveAttribute('aria-selected', 'true');
    await expect(filters.locator('[data-motion-indicator]')).toBeVisible();
    await nav.getByRole('button', { name: 'เมนูทั้งหมด' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(nav).toBeVisible();
    await page.screenshot({ path: info.outputPath('team-manager.png') });
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(nav).toBeHidden();
    await expect(dock(page)).toHaveCount(0);
  });
}

test('Mock event dock inherits each of the ten preset modes', async ({ page }) => {
  test.skip(!modes.Mock, 'Set DEV04_MOCK_BASE_URL');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const palettes = [
    ['Athletic', '#C6F432'],
    ['Sport Tech', '#2563EB'],
    ['Future', '#7C3AED'],
    ['Energy', '#EA580C'],
    ['Universal', '#059669'],
  ];
  for (const [preset, primary] of palettes) {
    for (const mode of ['light', 'dark']) {
      await page.goto(
        new URL(`/e/npru-games?preset=${encodeURIComponent(preset!)}&mode=${mode}`, modes.Mock)
          .href,
      );
      await expect(page.locator('.vs-event-home')).toHaveAttribute(
        'data-versport-theme',
        `${preset} / ${mode === 'light' ? 'Light' : 'Dark'}`,
      );
      await expect(dock(page)).toHaveCSS('--primary', new RegExp(`^${primary}$`, 'i'));
    }
  }
});

test('Real event dock follows published primary, accent and background changes', async ({
  page,
}, info) => {
  test.skip(!modes.Real, 'Set DEV04_REAL_BASE_URL');
  await page.setViewportSize({ width: 390, height: 844 });
  const url = new URL(event, modes.Real).href;
  const profilePath = '**/api/v1/public/e/school-sports-2569';
  let publishedTheme = {
    schema_version: 1,
    primary_color: '#B91C1C',
    accent_color: '#047857',
    background_color: '#FFFFFF',
    surface_color: '#F8FAFC',
  };
  await page.route(profilePath, async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    await route.fulfill({ response, json: { ...json, themeConfig: publishedTheme } });
  });
  await page.goto(url);
  await expect(dock(page)).toHaveCSS('--primary', '#B91C1C');
  await expect(dock(page)).toHaveCSS('--glass-nav-accent', '#047857');
  await expect(page.locator('.vs-event-home')).toHaveAttribute('data-versport-theme', /Light$/);

  publishedTheme = {
    ...publishedTheme,
    primary_color: '#7C3AED',
    accent_color: '#FACC15',
    background_color: '#0F172A',
    surface_color: '#1E293B',
  };
  await page.reload();
  await expect(dock(page)).toHaveCSS('--primary', '#7C3AED');
  await expect(dock(page)).toHaveCSS('--glass-nav-accent', '#FACC15');
  await expect(page.locator('.vs-event-home')).toHaveAttribute('data-versport-theme', /Dark$/);
  await page.screenshot({ path: info.outputPath('after-event-dark.png') });
  expect(
    (await new AxeBuilder({ page }).include('[data-glass-bottom-navigation]').analyze()).violations,
  ).toEqual([]);
});
