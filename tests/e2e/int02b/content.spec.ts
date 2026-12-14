import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const slug = 'int02b-control';
const base = `/e/${slug}`;
const id = '01937a3e-1234-7a2b-8a5c-123456789abc';
const other = '01937a3e-1234-7a2b-8a5c-123456789abd';
const division = '01937a3e-1234-7a2b-8a5c-123456789abe';
const teamId = '01937a3e-1234-7a2b-8a5c-123456789abf';
const airport = '01937a3e-1234-7a2b-8a5c-123456789aa1';
const profile = {
  id,
  slug,
  name: 'Approved test event',
  institutionName: 'Test institution',
  description: null,
  teamLabel: 'ทีม',
  status: 'active',
  startDate: null,
  endDate: null,
  registrationOpenAt: null,
  registrationCloseAt: null,
  timezone: 'Asia/Bangkok',
  logoUrl: null,
  heroBannerUrl: null,
  faviconUrl: null,
  themeConfig: null,
};
const baseNews = {
  eventId: id,
  slug: 'public-notice',
  status: 'published',
  title: 'Public notice',
  category: 'ประกาศ',
  publishedAt: '2026-12-14T10:00:00.000Z',
  isPinned: true,
  authorId: 'unexpected-author-id',
  author: { username: 'unexpected-author' },
  coverImage: null,
};
const team = {
  id: teamId,
  eventId: id,
  name: 'Public red team',
  shortName: null,
  colorHex: '#1D4ED8',
  logoUrl: null,
};
const venue = {
  id: airport,
  eventId: id,
  name: 'Public stadium',
  locationNote: 'North gate',
  mapLat: 13.75,
  mapLng: 100.5,
  mapImageUrl: null,
  googleMapsUrl: 'javascript:alert(1)',
  qrCodeToken: 'unexpected-qr',
};
const sport = {
  id: other,
  eventId: id,
  slug: 'football',
  name: 'Public football',
  sportCategory: 'team',
  isActive: true,
  coverImage: null,
  description: null,
  rulesContent: '<p>Public rules</p><script>window.executed = true</script>',
  rulebookUrl: 'https://example.test/rules.pdf',
  defaultVenueId: venue.id,
  contactInfo: 'unexpected-contact',
  divisions: [
    { id: division, eventId: id, sportId: other, name: 'Open division', format: 'ranking' },
  ],
};
const profilePath = (slug: string) => `/api/v1/public/e/${slug}`;
const path = (suffix: string) => `**${profilePath(slug)}/${suffix}`;
const pageResult = (items: unknown[], page: number, limit: number, total: number) => ({
  items,
  pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
});

test.beforeEach(async ({ page }) => {
  await page.route(`**${profilePath(slug)}`, (route) => route.fulfill({ json: profile }));
});

test('filters and pages published news with Backend queries and retains the list link', async ({
  page,
}) => {
  await page.route(path('news?*'), (route) => {
    const url = new URL(route.request().url());
    const page = Number(url.searchParams.get('page'));
    const category = url.searchParams.get('category');
    const item = page === 2 ? { ...baseNews, slug: 'later-news', title: 'Later news' } : baseNews;
    return route.fulfill({
      json: pageResult(category === 'empty' ? [] : [item], page, 20, category === 'empty' ? 0 : 21),
    });
  });
  await page.route(path('news/later-news'), (route) =>
    route.fulfill({
      json: {
        ...baseNews,
        slug: 'later-news',
        title: 'Later news',
        content: '<p>Public article</p>',
      },
    }),
  );
  await page.goto(`${base}/news`);
  await expect(page.getByRole('link', { name: /Public notice/ })).toBeVisible();
  const filter = page.getByLabel('หมวดหมู่');
  await filter.fill('ประกาศ');
  const filtered = page.waitForRequest(
    (request) => new URL(request.url()).searchParams.get('category') === 'ประกาศ',
  );
  await page.getByRole('button', { name: 'กรองข่าว' }).click();
  await filtered;
  const next = page.getByRole('link', { name: 'หน้าถัดไป' });
  await expect(next).toHaveAttribute('href', /page=2&category=/);
  await next.click();
  await expect(page.getByRole('link', { name: /Later news/ })).toBeVisible();
  await page.getByRole('link', { name: /Later news/ }).click();
  await expect(page.getByText('Public article')).toBeVisible();
  await expect(page.getByRole('link', { name: 'กลับข่าวสาร' })).toHaveAttribute(
    'href',
    /page=2&category=/,
  );
  await page.getByRole('link', { name: 'กลับข่าวสาร' }).click();
  await filter.fill('empty');
  await page.getByRole('button', { name: 'กรองข่าว' }).click();
  await expect(page.getByText('ไม่พบข่าวในหมวดหมู่นี้')).toBeVisible();
  await expect(page.getByText('unexpected-author')).toHaveCount(0);
});

test('renders allowlisted HTML without executable markup or network side effects, then handles missing article', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('unsafe.invalid')) requests.push(request.url());
  });
  await page.route(path('news/public-notice'), (route) =>
    route.fulfill({
      json: {
        ...baseNews,
        coverImage: 'javascript:alert(1)',
        content:
          '<p><strong>Trusted formatting</strong> <a href="https://example.test/">Safe link</a> <a href="jav&#x61;script:alert(1)">Unsafe link</a></p><img src="https://unsafe.invalid/image.png" onerror="window.executed=true"><script>window.executed=true</script><iframe src="https://unsafe.invalid/frame"></iframe><svg onload="window.executed=true"></svg>',
      },
    }),
  );
  await page.route(path('news/missing-news'), (route) => route.fulfill({ status: 404, json: {} }));
  await page.goto(`${base}/news/public-notice`);
  await expect(page.locator('article strong')).toHaveText('Trusted formatting');
  await expect(page.getByRole('link', { name: 'Safe link' })).toHaveAttribute(
    'href',
    'https://example.test/',
  );
  await expect(page.getByRole('link', { name: 'Unsafe link' })).toHaveCount(0);
  await expect(
    page.locator('article script, article img, article iframe, article svg, article [onerror]'),
  ).toHaveCount(0);
  expect(await page.evaluate(() => 'executed' in window)).toBe(false);
  expect(requests).toEqual([]);
  await page.goto(`${base}/news/missing-news`);
  await expect(page.getByText('ไม่พบข่าวที่เผยแพร่')).toBeVisible();
  await expect(page.getByText('Trusted formatting')).toHaveCount(0);
});

test('maps sport detail and active team entries while omitting individual and unpublished records', async ({
  page,
}) => {
  await page.route(path('sports'), (route) => route.fulfill({ json: [sport] }));
  await page.route(path('sports/football'), (route) => route.fulfill({ json: sport }));
  await page.route(path(`divisions/${division}/entries`), (route) =>
    route.fulfill({
      json: [
        { divisionId: division, teamId, eventId: id, status: 'active', athleteId: null, team },
        {
          divisionId: division,
          teamId,
          eventId: id,
          status: 'active',
          athleteId: other,
          team: { ...team, name: 'Individual record' },
        },
        {
          divisionId: division,
          teamId,
          eventId: id,
          status: 'withdrawn',
          athleteId: null,
          team: { ...team, name: 'Withdrawn record' },
        },
      ],
    }),
  );
  await page.goto(`${base}/sports`);
  await expect(page.getByText('1 รุ่นการแข่งขัน')).toBeVisible();
  await page.getByRole('link', { name: /Public football/ }).click();
  await expect(page.getByText('Open division · จัดอันดับ')).toBeVisible();
  await expect(page.getByText('Public rules')).toBeVisible();
  await expect(page.getByRole('link', { name: /PDF/ })).toHaveAttribute(
    'href',
    'https://example.test/rules.pdf',
  );
  await expect(page.getByText('unexpected-contact')).toHaveCount(0);
  await page.getByRole('button', { name: /ดูทีมที่ลงทะเบียน/ }).click();
  await expect(page.getByRole('link', { name: 'Public red team' })).toHaveAttribute(
    'href',
    `${base}/teams/${teamId}`,
  );
  await expect(page.getByText('Individual record')).toHaveCount(0);
  await expect(page.getByText('Withdrawn record')).toHaveCount(0);
});

test('resolves list-based team and venue details and ignores private fields', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/v1/')) requested.push(new URL(request.url()).pathname);
  });
  await page.route(path('teams'), (route) => route.fulfill({ json: [team] }));
  await page.route(path('venues'), (route) => route.fulfill({ json: [venue] }));
  await page.goto(`${base}/teams`);
  await page.getByRole('link', { name: /Public red team/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Public red team' })).toBeVisible();
  await page.goto(`${base}/teams/${other}`);
  await expect(page.getByText('ไม่พบทีม')).toBeVisible();
  await page.goto(`${base}/venues`);
  await page.getByRole('link', { name: /Public stadium/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Public stadium' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'เปิดแผนที่' })).toHaveAttribute(
    'href',
    /https:\/\/www\.google\.com\/maps\/search/,
  );
  await expect(page.getByText('unexpected-qr')).toHaveCount(0);
  await page.goto(`${base}/venues/${other}`);
  await expect(page.getByText('ไม่พบสนามแข่งขัน')).toBeVisible();
  expect([...new Set(requested)].sort()).toEqual(
    [profilePath(slug), `${profilePath(slug)}/teams`, `${profilePath(slug)}/venues`].sort(),
  );
});

async function announcements(page: Page, eventSlug: string) {
  await page.route(`**${profilePath(eventSlug)}/news?*`, (route) =>
    route.fulfill({
      json: pageResult([{ ...baseNews, eventId: eventSlug === slug ? id : other }], 1, 3, 1),
    }),
  );
  await page.route(`**${profilePath(eventSlug)}/tickers`, (route) =>
    route.fulfill({
      json: [
        {
          ...baseNews,
          eventId: eventSlug === slug ? id : other,
          title: 'Current announcement',
          isTicker: true,
          tickerExpiresAt: null,
        },
        {
          ...baseNews,
          eventId: eventSlug === slug ? id : other,
          slug: 'old-announcement',
          title: 'Expired announcement',
          isTicker: true,
          tickerExpiresAt: '2020-01-01T00:00:00.000Z',
        },
      ],
    }),
  );
}

test('recovers from a failed content request and isolates a cross-event response', async ({
  page,
}) => {
  const otherSlug = 'int02b-another';
  await page.route(`**${profilePath(otherSlug)}`, (route) =>
    route.fulfill({ json: { ...profile, slug: otherSlug, id: other } }),
  );
  let wrongEvent = true;
  await page.route(path('teams'), (route) => route.fulfill({ status: 503 }));
  await page.route(`**${profilePath(otherSlug)}/teams`, (route) =>
    route.fulfill({ json: wrongEvent ? [team] : [] }),
  );
  await page.goto(`${base}/teams`);
  await expect(page.getByRole('main').getByRole('alert')).toContainText('โหลดข้อมูลไม่สำเร็จ');
  await page.route(path('teams'), (route) => route.fulfill({ json: [team] }));
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(page.getByText('Public red team')).toBeVisible();
  await page.evaluate(
    (url) =>
      (
        window as unknown as { next: { router: { push: (href: string) => void } } }
      ).next.router.push(url),
    `/e/${otherSlug}/teams`,
  );
  await expect(page.getByRole('main').getByRole('alert')).toContainText('โหลดข้อมูลไม่สำเร็จ');
  await expect(page.getByText('Public red team')).toHaveCount(0);
  wrongEvent = false;
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(page.getByText('ยังไม่มีข้อมูลทีมที่เผยแพร่')).toBeVisible();
});

test('discards a delayed team list when navigation changes the event', async ({ page }) => {
  const target = 'int02b-other';
  let release!: () => void;
  let settle!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const completed = new Promise<void>((resolve) => {
    settle = resolve;
  });
  await page.route(path('teams'), async (route) => {
    await pending;
    await route.fulfill({ json: [team] }).catch(() => {});
    settle();
  });
  await page.route(`**${profilePath(target)}`, (route) =>
    route.fulfill({ json: { ...profile, slug: target, id: other } }),
  );
  await page.route(`**${profilePath(target)}/teams`, (route) => route.fulfill({ json: [] }));
  const started = page.waitForRequest((request) =>
    request.url().endsWith(profilePath(slug) + '/teams'),
  );
  await page.goto(`${base}/teams`);
  await started;
  try {
    await page.evaluate(
      (href) =>
        (
          window as unknown as { next: { router: { push: (path: string) => void } } }
        ).next.router.push(href),
      `/e/${target}/teams`,
    );
    await expect(page.getByText('ยังไม่มีข้อมูลทีมที่เผยแพร่')).toBeVisible();
  } finally {
    release();
  }
  await completed;
  await expect(page.getByText('Public red team')).toHaveCount(0);
  await expect(page.getByText('ยังไม่มีข้อมูลทีมที่เผยแพร่')).toBeVisible();
});

test('renders live-shaped Homepage announcements and a mobile accessible news list', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await announcements(page, slug);
  await page.goto(base);
  await expect(page.getByText('Current announcement')).toBeVisible();
  await expect(page.getByText('Expired announcement')).toHaveCount(0);
  await expect(page.getByText('Public notice')).toBeVisible();
  await page.route(path('news?*'), (route) =>
    route.fulfill({ json: pageResult([baseNews], 1, 20, 1) }),
  );
  await page.getByRole('link', { name: 'ดูข่าวทั้งหมด' }).click();
  await expect(page.getByText('Public notice')).toBeVisible();
  const category = await page.getByRole('textbox', { name: 'หมวดหมู่' }).boundingBox();
  expect(category?.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze())
      .violations,
  ).toEqual([]);
});
