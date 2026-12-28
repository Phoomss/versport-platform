import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page, type Route } from '@playwright/test';

const slug = 'int02-controlled';
const id = '01937a3e-1234-7a2b-8a5c-123456789abc';
const home = `/e/${slug}`;
const api = '**/api/v1/public/e/';
// Homepage content is covered separately in INT-02B. Keep the profile fixtures local.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/v1/public/e/*/news?*', (route) =>
    route.fulfill({
      json: { items: [], pagination: { page: 1, limit: 3, total: 0, totalPages: 0 } },
    }),
  );
  await page.route('**/api/v1/public/e/*/tickers', (route) => route.fulfill({ json: [] }));
});
const assets = `http://localhost:9000/versport-public/events/${id}/branding`;
const profile = {
  id,
  slug,
  name: 'งานกีฬาสำหรับทดสอบสัญญา',
  institutionName: 'สถาบันทดสอบ',
  description: 'รายละเอียดจากโปรไฟล์สาธารณะ',
  teamLabel: 'คณะสี',
  status: 'archived',
  startDate: '2026-12-14',
  endDate: null,
  registrationOpenAt: '2026-12-14T02:30:00.000Z',
  registrationCloseAt: null,
  timezone: 'America/Los_Angeles',
  logoUrl: `${assets}/logo/controlled.webp`,
  heroBannerUrl: `${assets}/hero_banner/controlled.webp`,
  faviconUrl: `${assets}/favicon/controlled.webp`,
  themeConfig: {
    schema_version: 1,
    primary_color: '#1D4ED8',
    secondary_color: '#0F172A',
    accent_color: '#003333',
    background_color: '#FDFDFD',
    surface_color: '#F8FAFC',
    font_family: 'Noto Sans Thai',
  },
};

const setupAssets = (page: Page) =>
  page.route(`${assets}/**`, (route) =>
    route.fulfill({
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aKqUAAAAASUVORK5CYII=',
        'base64',
      ),
    }),
  );

test('maps branding, lifecycle and Thai calendar dates in Homepage and About', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setupAssets(page);
  await page.route(api + slug, (route) => route.fulfill({ json: profile }));
  await page.goto(home);
  await expect(page.getByRole('heading', { name: profile.name })).toBeAttached();
  await expect(page.getByText('เก็บถาวร')).toBeVisible();
  await expect(page.getByText('คณะสี')).toBeVisible();
  await expect(page.getByText(profile.description)).toBeVisible();
  await expect(page.getByText(profile.timezone)).toBeVisible();
  await expect(page.locator('time[datetime="2026-12-14"]')).toHaveText(/14 ธันวาคม 2569/);
  await expect(page.locator('time[datetime="2026-12-14T02:30:00.000Z"]')).toHaveText(
    /13 ธันวาคม 2569.*18:30/,
  );
  const header = page.locator('main header');
  const identity = header.getByRole('link', { name: profile.name, exact: true });
  await expect(identity).toHaveAttribute('href', home);
  await expect(identity.locator('img')).toHaveAttribute('src', profile.logoUrl);
  await expect(identity.locator('img')).toHaveAttribute('referrerpolicy', 'no-referrer');
  await expect(header.getByRole('link', { name: 'versport' })).toHaveAttribute('href', '/');
  await expect(page.locator('.vs-published-banner')).toHaveAttribute('src', profile.heroBannerUrl);
  await expect(page.locator('link[data-versport-event-icon]')).toHaveAttribute(
    'href',
    profile.faviconUrl,
  );
  const theme = page.locator('[data-versport-theme]');
  await expect(theme).toHaveAttribute('data-versport-theme', 'Athletic / Light');
  await expect(theme).toHaveCSS('background-color', 'rgb(253, 253, 253)');
  await expect(theme).toHaveCSS('font-family', /Noto Sans Thai/);
  await expect(page.locator('.vs-hero')).toHaveCSS('background-color', 'rgb(15, 23, 42)');
  await expect(page.getByRole('link', { name: 'ดูตารางการแข่งขัน' })).toHaveCSS(
    'background-color',
    'rgb(29, 78, 216)',
  );
  expect(
    await theme.evaluate((el) => getComputedStyle(el).getPropertyValue('--color-accent').trim()),
  ).toBe('#003333');
  const measured = await page.getByRole('link', { name: 'ดูตารางการแข่งขัน' }).boundingBox();
  expect(measured?.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze())
      .violations,
  ).toEqual([]);
  await expect(page.getByText('NPRU Sport Games')).toHaveCount(0);
  await expect(page.getByText(/ยังไม่มีการแข่งขันหรือข่าว/)).toHaveCount(0);
  await page.getByRole('link', { name: 'เพิ่มเติม' }).click();
  await page.getByRole('link', { name: 'เกี่ยวกับผู้พัฒนา' }).click();
  await expect(page.getByRole('heading', { name: 'เกี่ยวกับผู้พัฒนา' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'ข้อมูลงานกีฬา' })).toBeVisible();
  await expect(page.getByText(profile.institutionName)).toBeVisible();
  await expect(page.getByText('Full-Stack Developer')).toHaveCount(2);
  await page.getByRole('link', { name: 'กลับหน้าแรก' }).click();
  await expect(page).toHaveURL(new RegExp(`${home}$`));
});

test('fails closed on missing branding and malformed or unsupported theme versions', async ({
  page,
}) => {
  const variants = [
    { ...profile.themeConfig, schema_version: 2 },
    {
      ...profile.themeConfig,
      primary_color: 'url(https://untrusted.invalid/)',
      font_family: 'Unexpected',
    },
    null,
  ];
  await page.route(api + '*', (route) => {
    const key = new URL(route.request().url()).pathname.split('/').at(-1);
    const i = Number(key?.split('-').at(-1));
    return route.fulfill({
      json: {
        ...profile,
        slug: key,
        description: null,
        themeConfig: variants[i],
        logoUrl: null,
        heroBannerUrl: `http://localhost:9000/versport-public/events/other/branding/hero_banner/foreign.webp`,
        faviconUrl: 'javascript:alert(1)',
      },
    });
  });
  for (const i of variants.keys()) {
    await page.goto(`/e/theme-${i}`);
    await expect(page.getByRole('heading', { name: profile.name })).toBeAttached();
    await expect(page.getByRole('link', { name: 'ดูตารางการแข่งขัน' })).toHaveCSS(
      'background-color',
      'rgb(198, 244, 50)',
    );
    await expect(page.getByText(profile.description)).toHaveCount(0);
    await expect(
      page.locator('main header img, .vs-published-banner, link[data-versport-event-icon]'),
    ).toHaveCount(0);
  }
});

test('shows loading, then a network error, then recovers with explicit retry', async ({ page }) => {
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  let calls = 0;
  let failing = true;
  await page.route(api + slug, async (route) => {
    calls++;
    if (failing) {
      await delay;
      await route.abort();
    } else {
      await route.fulfill({ json: profile });
    }
  });
  await setupAssets(page);
  await page.goto(home);
  await expect(page.getByRole('status')).toHaveText('กำลังโหลดข้อมูลงานกีฬา');
  release();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText('โหลดข้อมูลงานกีฬาไม่สำเร็จ');
  await expect(page.getByText(profile.name)).toHaveCount(0);
  const failedCalls = calls;
  expect(failedCalls).toBeGreaterThan(0);
  failing = false;
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(page.getByRole('heading', { name: profile.name })).toBeAttached();
  expect(calls).toBe(failedCalls + 1);
});

test('rejects a wrong slug or restricted lifecycle and treats the 404 as unavailable', async ({
  page,
}) => {
  let respond: (route: Route) => Promise<void> = (route) =>
    route.fulfill({ json: { ...profile, slug: 'other-event' } });
  await page.route(api + slug, (route) => respond(route));
  await page.goto(home);
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  respond = (route) => route.fulfill({ json: { ...profile, status: 'draft' } });
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(page.getByRole('main').getByRole('alert')).toBeVisible();
  respond = (route) =>
    route.fulfill({
      status: 404,
      json: {
        error: {
          code: 'EVENT_NOT_FOUND',
          message: 'Unavailable',
          details: [],
          request_id: 'controlled-request',
          timestamp: '2026-12-14T00:00:00.000Z',
        },
      },
    });
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(page.getByRole('status')).toHaveText('ไม่พบงานกีฬาที่เปิดเผยสาธารณะ');
  await expect(page.getByText(profile.name)).toHaveCount(0);
  await expect(page.locator('[data-versport-theme], link[data-versport-event-icon]')).toHaveCount(
    0,
  );
});

test('isolates event data and theme when a prior slug responds after navigation', async ({
  page,
}) => {
  await setupAssets(page);
  const prior = 'int02-slow';
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(api + slug, (route) => route.fulfill({ json: profile }));
  await page.route(api + prior, async (route) => {
    await delay;
    await route
      .fulfill({
        json: {
          ...profile,
          slug: prior,
          name: 'งานเก่าที่ตอบช้า',
          themeConfig: { ...profile.themeConfig, primary_color: '#B91C1C' },
        },
      })
      .catch(() => {
        /* Cancellation may close the intercepted request. */
      });
  });
  const navigate = (path: string) =>
    page.evaluate((href) => {
      (
        window as unknown as { next: { router: { push: (path: string) => void } } }
      ).next.router.push(href);
    }, path);
  await page.goto(home);
  await expect(page.getByRole('heading', { name: profile.name })).toBeAttached();
  const slowRequest = page.waitForRequest((request) =>
    request.url().endsWith(`/api/v1/public/e/${prior}`),
  );
  await navigate(`/e/${prior}`);
  await slowRequest;
  await expect(page.getByRole('status')).toHaveText('กำลังโหลดข้อมูลงานกีฬา');
  await expect(page.getByText(profile.name)).toHaveCount(0);
  await expect(page.locator('link[data-versport-event-icon]')).toHaveCount(0);
  await navigate(home);
  await expect(page.getByRole('heading', { name: profile.name })).toBeAttached();
  release();
  await expect(page.getByText('งานเก่าที่ตอบช้า')).toHaveCount(0);
  await expect(page.locator('link[data-versport-event-icon]')).toHaveAttribute(
    'data-versport-event-icon',
    slug,
  );
  await expect(page.getByRole('link', { name: 'ดูตารางการแข่งขัน' })).toHaveCSS(
    'background-color',
    'rgb(29, 78, 216)',
  );
});

test('real landing and signed-out management never read public event resources', async ({
  page,
}) => {
  const apiPaths: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith('/api/')) apiPaths.push(path);
  });
  await setupAssets(page);
  await page.route('**/api/v1/auth/refresh', (route) => route.fulfill({ status: 401, json: {} }));
  await page.route(api + slug, (route) => route.fulfill({ json: profile }));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'เข้าใช้งานระบบจัดการแข่งขัน' })).toBeVisible();
  expect(apiPaths.filter((path) => path !== '/api/v1/auth/refresh')).toEqual([]);
  apiPaths.length = 0;
  await page.goto(`${home}/about`);
  await expect(page.getByRole('heading', { name: 'เกี่ยวกับผู้พัฒนา' })).toBeVisible();
  expect(apiPaths.length).toBeGreaterThan(0);
  expect([...new Set(apiPaths)]).toEqual([`/api/v1/public/e/${slug}`]);
  const priorRequests = [...apiPaths];
  await page.goto(`${home}/manage`);
  await expect(page.getByRole('heading', { name: 'กรุณาเข้าสู่ระบบ' })).toBeVisible();
  expect(apiPaths.filter((path) => path !== '/api/v1/auth/refresh')).toEqual(priorRequests);
});
