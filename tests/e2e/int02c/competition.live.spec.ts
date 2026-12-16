import { expect, test } from '@playwright/test';

test.skip(process.env.INT02C_LIVE !== '1', 'Requires the approved local Backend, seed and Caddy.');

test('live public competition endpoints through Caddy and credential-free browser dispatch', async ({
  page,
  context,
  baseURL,
  request,
}) => {
  const event = '/e/versport-demo';
  const api = '/api/v1/public' + event;
  const profile = await (await request.get(api)).json();
  const sports = await (await request.get(api + '/sports')).json();
  const division = sports[0].divisions[0].id;
  const matchQuery = new URLSearchParams({
    sportId: sports[0].id,
    divisionId: division,
    date: '2026-12-15',
    status: 'scheduled',
  });
  for (const path of [
    '/matches',
    `/matches?${matchQuery}`,
    ...['bracket', 'standings', 'entries', 'placements'].map(
      (key) => `/divisions/${division}/${key}`,
    ),
    '/medals',
  ]) {
    const response = await request.get(api + path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['set-cookie']).toBeUndefined();
    const payload = await response.json();
    if (Array.isArray(payload)) {
      for (const row of payload) {
        expect(row.eventId).toBe(profile.id);
        if (path.startsWith('/divisions/')) expect(row.divisionId).toBe(division);
        expect(row.obsOverlayToken).toBeUndefined();
      }
    } else {
      expect(payload.eventId).toBe(profile.id);
      expect(typeof payload.cached).toBe('boolean');
      expect(Number.isFinite(Date.parse(payload.calculatedAt))).toBe(true);
    }
  }
  await context.addCookies([{ name: 'int02c-live', value: 'present', url: baseURL! }]);
  const publicRead = page.waitForResponse(
    (response) => response.url() === baseURL + api + '/matches',
  );
  await page.goto(event + '/schedule');
  const response = await publicRead;
  expect(response.status()).toBe(200);
  expect(
    Object.keys(await response.request().allHeaders()).filter((header) =>
      /cookie|authorization|csrf|xsrf|x-api-key/i.test(header),
    ),
  ).toEqual([]);
  if (!(await response.json()).length)
    await expect(page.getByText('ยังไม่มีรายการแข่งขัน')).toBeVisible();

  const medalRead = page.waitForResponse((res) => res.url() === baseURL + api + '/medals');
  await page.goto(event + '/medals');
  const medals = (await (await medalRead).json()).standings;
  if (medals.length) await expect(page.getByRole('table')).toContainText(medals[0].teamName);

  const missing = await request.get(
    api + '/divisions/01937a3e-1234-7a2b-8a5c-000000000999/bracket',
  );
  expect(missing.status()).toBe(404);
});
