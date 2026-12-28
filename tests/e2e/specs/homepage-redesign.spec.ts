import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const school = '/e/school-sports-2569';
const realBaseURL = process.env.DEV03_REAL_BASE_URL;
const modes = [
  {
    name: 'Mock',
    baseURL: process.env.DEV03_MOCK_BASE_URL ?? 'http://localhost:3000',
    university: '/e/npru-games',
  },
  { name: 'Real', baseURL: realBaseURL, university: '/e/versport-demo' },
];

async function openHome(page: Page) {
  await page.clock.setFixedTime(new Date('2026-12-27T03:00:00Z'));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'EVERY SPORT. EVERY SCALE.' })).toBeVisible();
  await expect(page.locator(`#featured a[href="${school}"]`)).toBeVisible();
  await expect(page.locator('#browse-sports button').first()).toBeVisible();
  await expect(page.locator('#home-news-list a').first()).toBeVisible();
}

for (const mode of modes) {
  test.describe(`${mode.name} Athletic Liquid homepage`, () => {
    test.skip(!mode.baseURL, 'Set DEV03_REAL_BASE_URL to enable the live published-API suite');
    test.use({ baseURL: mode.baseURL, colorScheme: 'dark', reducedMotion: 'reduce' });

    test('filters the catalog and links published matches, standings and articles', async ({
      page,
    }) => {
      let apiCalls = 0;
      if (mode.name === 'Mock') {
        await page.route('**/api/**', (route) => {
          apiCalls++;
          return route.abort();
        });
      } else {
        await page.route('**/api/v1/e/**', (route) => {
          apiCalls++;
          return route.abort();
        });
      }
      await openHome(page);
      const catalog = page.locator('#events');
      const matchCenter = page.locator('#matches');
      const search = page.getByRole('search', { name: 'ค้นหางานกีฬา', exact: true });
      await expect(catalog.locator(`a[href="${mode.university}"]`).first()).toBeVisible();
      await search.getByRole('textbox').fill('กีฬาสีสัมพันธ์');
      await search.getByRole('textbox').press('Enter');
      await expect(catalog.locator('article')).toHaveCount(1);
      await expect(page.getByRole('heading', { name: 'สำรวจงานกีฬา', exact: true })).toBeFocused();
      await catalog.getByRole('button', { name: 'มุมมองตาราง' }).click();
      await expect(page).toHaveURL(/view=grid/);
      await page.reload();
      await expect(catalog.getByRole('button', { name: 'มุมมองตาราง' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expect(catalog.locator('article')).toHaveCount(1);
      await catalog.getByRole('button', { name: 'ล้างตัวกรอง' }).click();
      await catalog.getByLabel('สถาบัน').selectOption({ label: 'โรงเรียนสาธิตสายรุ้ง' });
      await catalog.getByLabel('ปีการแข่งขัน').selectOption('2026');
      await expect(catalog.locator('article')).toHaveCount(1);
      await catalog.getByRole('button', { name: /^เร็ว ๆ นี้/ }).click();
      await expect(catalog.getByText('ไม่พบงานกีฬาที่ตรงกับตัวกรอง')).toBeVisible();
      await catalog.getByRole('button', { name: 'ล้างตัวกรอง' }).click();
      await page
        .locator('#browse-sports')
        .getByRole('button', { name: 'ฟุตซอล', exact: true })
        .click();
      await expect(catalog.getByLabel('ประเภทกีฬา')).toHaveValue('futsal');
      await expect(catalog.locator('article')).toHaveCount(1);
      await matchCenter.getByRole('button', { name: 'โปรแกรมแข่ง' }).click();
      await expect(matchCenter.locator('article').first()).toContainText('รอแข่งขัน');
      await matchCenter.getByRole('button', { name: 'ผลล่าสุด' }).click();
      await expect(matchCenter.locator('article').first()).toContainText('จบการแข่งขัน');
      await matchCenter.getByRole('button', { name: 'กำลังแข่ง' }).click();
      const live = matchCenter.locator('article').filter({ hasText: 'กีฬาสีสัมพันธ์ 2569' });
      await expect(live).toContainText('LIVE');
      await live.getByRole('button', { name: 'ตารางคะแนน' }).click();
      await expect(matchCenter.getByRole('table')).toBeVisible();
      const detailsLink = await live.getByRole('link', { name: 'ดูรายละเอียด' }).getAttribute('href');
      await live.getByRole('link', { name: 'ดูรายละเอียด' }).click();
      await expect(page).toHaveURL(new RegExp(`${detailsLink}$`));
      await page.goBack();
      const news = page.locator('#news');
      await news.getByRole('button', { name: 'ประกาศ', exact: true }).click();
      const article = news.locator(`a[href^="${school}/news/"]`).first();
      const articleLink = await article.getAttribute('href');
      await article.click();
      await expect(page).toHaveURL(new RegExp(`${articleLink}$`));
      expect(apiCalls).toBe(0);
    });

    test('captures both themes at desktop, tablet and mobile widths without broken images or overflow', async ({
      page,
    }, info) => {
      await openHome(page);
      const root = page.locator('[data-homepage-mode]');
      await expect.poll(() => page.locator('main img').count()).toBeGreaterThan(4);
      await page.locator('main img').evaluateAll((images) => {
        images.forEach((image) => {
          (image as HTMLImageElement).loading = 'eager';
        });
      });
      await expect
        .poll(() =>
          page
            .locator('main img')
            .evaluateAll((images) =>
              images.every((image) => (image as HTMLImageElement).naturalWidth > 0),
            ),
        )
        .toBe(true);
      for (const theme of ['dark', 'light']) {
        if (theme === 'light') await page.getByRole('button', { name: 'สลับโหมดมืด' }).click();
        await expect(root).toHaveAttribute('data-homepage-mode', theme);
        for (const width of [390, 768, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBeLessThanOrEqual(width);
          await page.screenshot({
            path: info.outputPath(`${theme}-${width}.png`),
            fullPage: true,
            animations: 'disabled',
          });
        }
        await expect(
          new AxeBuilder({ page }).include('[data-homepage-mode]').analyze(),
        ).resolves.toMatchObject({ violations: [] });
      }
    });
  });
}

test.describe('Real homepage resilience and public branding', () => {
  test.skip(!realBaseURL, 'Set DEV03_REAL_BASE_URL');
  test.use({ baseURL: realBaseURL });

  test('shows catalog and section failures and recovers via retry', async ({ page }) => {
    let unavailable = true;
    await page.route('**/api/v1/public/events?*', async (route) => {
      if (unavailable) return route.fulfill({ status: 503, body: '{}' });
      return route.continue();
    });
    await page.goto('/');
    await expect(page.locator('#featured').getByRole('alert')).toBeVisible();
    unavailable = false;
    await page.locator('#featured').getByRole('button', { name: 'ลองอีกครั้ง' }).click();
    await expect(page.locator(`#featured a[href="${school}"]`)).toBeVisible();
    let newsUnavailable = true;
    await page.route('**/api/v1/public/e/*/news?*', async (route) => {
      if (newsUnavailable) return route.fulfill({ status: 503, body: '{}' });
      return route.continue();
    });
    await page.reload();
    await expect(page.locator('#news').getByRole('alert')).toBeVisible();
    await expect(page.locator('#matches article').first()).toBeVisible();
    newsUnavailable = false;
    await page.locator('#news').getByRole('button', { name: 'ลองอีกครั้ง' }).click();
    await expect(page.locator('#home-news-list a').first()).toBeVisible();
  });

  test('renders the saved public cover and accepts an uploaded branding logo from the public DTO', async ({
    page,
  }) => {
    const profile = await (await page.request.get(`/api/v1/public${school}`)).json();
    const logo = profile.heroBannerUrl.replace('/hero_banner/', '/logo/');
    await page.route(logo, async (route) =>
      route.fulfill({
        response: await page.request.get(profile.heroBannerUrl),
      }),
    );
    await page.route('**/api/v1/public/events?*', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      data.items = data.items.map((event: { slug: string }) =>
        event.slug === school.slice(3) ? { ...event, logoUrl: logo } : event,
      );
      await route.fulfill({ response, json: data });
    });
    await openHome(page);
    const feature = page
      .locator('#featured article')
      .filter({ has: page.locator(`a[href="${school}"]`) });
    for (const url of [profile.heroBannerUrl, logo]) {
      const photo = feature.locator(`img[src="${url}"]`);
      await expect(photo).toBeVisible();
      await expect
        .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
    }
  });
});
