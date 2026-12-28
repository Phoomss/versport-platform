import { expect, test } from '@playwright/test';

test.skip(
  process.env.INT02B_LIVE !== '1',
  'Requires the approved local Backend and same-origin Caddy.',
);

const slug = 'versport-demo';
const event = `/e/${slug}`;
const api = `/api/v1/public/e/${slug}`;

test('live sports, division entries, teams and venues render from approved development data', async ({
  page,
  baseURL,
  context,
}) => {
  await context.addCookies([{ name: 'int02b_synthetic', value: 'present', url: baseURL! }]);
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().startsWith(baseURL + api)) requests.push(new URL(request.url()).pathname);
  });
  const waitingSports = page.waitForResponse((res) => res.url() === baseURL + api + '/sports');
  await page.goto(`${event}/sports`);
  const sportsResponse = await waitingSports;
  expect(sportsResponse.status()).toBe(200);
  expect(sportsResponse.headers()['content-type']).toContain('application/json');
  const headers = await sportsResponse.request().allHeaders();
  expect(
    Object.keys(headers).filter((name) => /cookie|authorization|csrf|xsrf|x-api-key/i.test(name)),
  ).toEqual([]);
  expect((await context.cookies()).some((cookie) => cookie.name === 'int02b_synthetic')).toBe(true);
  const sports = await sportsResponse.json();
  const sport = sports.find((item: { slug: string }) => item.slug === 'football');
  expect(sport).toBeTruthy();
  const sportWait = page.waitForResponse((res) => res.url() === baseURL + api + '/sports/football');
  await page.getByRole('link', { name: new RegExp(sport.name) }).click();
  expect((await sportWait).status()).toBe(200);
  const division = sport.divisions[0];
  const entryWait = page.waitForResponse(
    (res) => res.url() === baseURL + api + `/divisions/${division.id}/entries`,
  );
  await page.getByRole('button', { name: `ดูทีมที่ลงทะเบียน ${division.name}` }).click();
  const entryResponse = await entryWait;
  expect(entryResponse.status()).toBe(200);
  expect(await entryResponse.json()).toEqual([]);
  await expect(page.getByText('ยังไม่มีรายการทีมที่ลงทะเบียนในรุ่นนี้')).toBeVisible();
  for (const collection of ['teams', 'venues']) {
    const wait = page.waitForResponse((res) => res.url() === baseURL + api + '/' + collection);
    await page.goto(`${event}/${collection}`);
    const response = await wait;
    expect(response.status()).toBe(200);
    const rows = await response.json();
    expect(rows.length).toBeGreaterThan(0);
    const first = rows[0];
    await page.getByRole('link', { name: new RegExp(first.name) }).click();
    await expect(page.getByRole('heading', { name: first.name, level: 1 })).toBeVisible();
    expect(requests.some((request) => request.startsWith(`${api}/${collection}/`))).toBe(false);
  }
});

test('live Homepage and news show genuine empty announcements and article 404', async ({
  page,
  baseURL,
}) => {
  const news = page.waitForResponse((res) => res.url().startsWith(`${baseURL}${api}/news?`));
  const tickers = page.waitForResponse((res) => res.url() === baseURL + api + '/tickers');
  await page.goto(event);
  const newsResponse = await news;
  const tickerResponse = await tickers;
  expect(newsResponse.status()).toBe(200);
  expect(tickerResponse.status()).toBe(200);
  expect((await newsResponse.json()).items).toEqual([]);
  expect(await tickerResponse.json()).toEqual([]);
  await expect(page.getByText('ยังไม่มีข่าวปักหมุด')).toBeVisible();
  await expect(page.getByText('ยังไม่มีประกาศที่กำลังแสดง')).toBeVisible();
  await page.getByRole('link', { name: 'ดูข่าวทั้งหมด' }).click();
  await expect(page.getByText('ยังไม่มีข่าวเผยแพร่')).toBeVisible();
  const missing = page.waitForResponse(
    (res) => res.url() === baseURL + api + '/news/int02b-missing',
  );
  await page.goto(`${event}/news/int02b-missing`);
  const missingResponse = await missing;
  expect(missingResponse.status()).toBe(404);
  expect((await missingResponse.json()).error.code).toBe('NEWS_NOT_FOUND');
  await expect(page.getByText('ไม่พบข่าวที่เผยแพร่')).toBeVisible();
  await expect(page.getByText('กำหนดการแข่งขันประจำวัน')).toHaveCount(0);
});

test('keeps the Homepage news link above the fixed navigation during keyboard traversal', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto(event);
  const news = page.getByRole('link', { name: 'ดูข่าวทั้งหมด' });
  await expect(news).toBeVisible();
  await expect(page.getByText('ยังไม่มีรายการแข่งขันถัดไป')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  const results = page.getByRole('link', { name: 'ผลการแข่งขัน', exact: true });
  await results.focus();
  await page.keyboard.press('Tab');
  await expect(news).toBeFocused();
  await expect
    .poll(async () => {
      const box = await news.boundingBox();
      const navigation = await page.getByRole('navigation', { name: 'เมนูงานกีฬา' }).boundingBox();
      return !!box && !!navigation && box.y >= 0 && box.y + box.height <= navigation.y;
    })
    .toBe(true);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(`${event}/news`);
});
