import { expect, test } from '@playwright/test';

test.skip(process.env.INT02A_LIVE !== '1', 'Requires the approved local Backend and Caddy proxy.');

test('live seed profile renders in Homepage and About through anonymous same-origin transport', async ({
  page,
  context,
  baseURL,
}) => {
  const path = '/api/v1/public/e/versport-demo';
  await context.addCookies([{ name: 'int02a_synthetic', value: 'present', url: baseURL! }]);
  await page.setViewportSize({ width: 1280, height: 900 });
  const waiting = page.waitForResponse((response) => response.url() === baseURL + path);
  await page.goto('/e/versport-demo');
  const response = await waiting;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  const headers = await response.request().allHeaders();
  expect(
    Object.keys(headers).filter((name) => /cookie|authorization|csrf|xsrf|x-api-key/i.test(name)),
  ).toEqual([]);
  expect((await context.cookies()).some((cookie) => cookie.name === 'int02a_synthetic')).toBe(true);
  const profile = await response.json();
  expect(profile.slug).toBe('versport-demo');
  await expect(page.getByRole('heading', { name: profile.name })).toBeAttached();
  await expect(page.getByText(profile.institutionName)).toBeVisible();
  await expect(page.getByText(profile.timezone)).toBeVisible();
  await expect(page.getByText('NPRU Sport Games')).toHaveCount(0);
  await expect(
    page.locator('main header img, .vs-published-banner, link[data-versport-event-icon]'),
  ).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'ดูตารางการแข่งขัน' })).toHaveCSS(
    'background-color',
    'rgb(29, 78, 216)',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
  await page.getByRole('link', { name: 'เพิ่มเติม' }).click();
  await page.getByRole('link', { name: 'เกี่ยวกับผู้พัฒนา' }).click();
  await expect(page.getByRole('heading', { name: 'เกี่ยวกับผู้พัฒนา' })).toBeVisible();
  await expect(page.getByText(profile.description)).toBeVisible();
});

test('live missing profile keeps the Backend 404 and does not display a mock event', async ({
  page,
  baseURL,
}) => {
  const slug = 'int02a-missing';
  const waiting = page.waitForResponse(
    (response) => response.url() === `${baseURL}/api/v1/public/e/${slug}`,
  );
  await page.goto(`/e/${slug}`);
  const response = await waiting;
  expect(response.status()).toBe(404);
  expect((await response.json()).error.code).toBe('EVENT_NOT_FOUND');
  await expect(page.getByRole('status')).toHaveText('ไม่พบงานกีฬาที่เปิดเผยสาธารณะ');
  await expect(page.locator('[data-versport-theme]')).toHaveCount(0);
  await expect(page.getByText('NPRU Sport Games')).toHaveCount(0);
});
