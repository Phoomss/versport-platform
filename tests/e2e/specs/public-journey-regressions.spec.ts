import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { match as matchFixture, venue as venueFixture } from '../support/scorekeeper-fixtures';

test.use({ baseURL: process.env.PUBLIC_JOURNEY_BASE_URL ?? 'http://localhost:3102' });

const id = (value: number) => `10000000-0000-4000-8000-${String(value).padStart(12, '0')}`;
const timestamp = '2026-12-22T00:00:00.000Z';
const event = {
  id: id(1),
  slug: 'public-journey',
  institutionName: 'มหาวิทยาลัยทดสอบ',
  name: 'งานกีฬาทดสอบ',
  description: null,
  teamLabel: 'ทีม',
  logoUrl: null,
  heroBannerUrl: null,
  faviconUrl: null,
  themeConfig: null,
  status: 'active',
  startDate: '2026-12-22',
  endDate: null,
  timezone: 'Asia/Bangkok',
  registrationOpenAt: null,
  registrationCloseAt: null,
};
const division = {
  id: id(3),
  eventId: event.id,
  sportId: id(2),
  name: 'รุ่นทั่วไป',
  format: 'knockout',
  thirdPlaceRule: 'shared',
  scoreType: 'points',
  tieBreakerRules: null,
  scoringConfig: null,
  qualificationConfig: null,
  createdAt: timestamp,
  updatedAt: timestamp,
};
const sport = {
  id: id(2),
  eventId: event.id,
  name: 'ฟุตบอล',
  slug: 'football',
  sportCategory: 'team',
  iconUrl: null,
  coverImage: null,
  description: null,
  rulesContent: null,
  rulebookUrl: null,
  defaultVenueId: null,
  contactInfo: null,
  minAthletesPerTeam: null,
  maxAthletesPerTeam: null,
  defaultMatchDurationMin: 60,
  isActive: true,
  createdAt: timestamp,
  updatedAt: timestamp,
  divisions: [division],
};
const placements = [
  ['ทีมทอง', 1, 'gold', 10],
  ['ทีมเงิน', 2, 'silver', 7],
  ['ทีม ก', 3, 'bronze', 5],
  ['ทีม ข', 3, 'bronze', 5],
  ['ทีมถัดไป', 5, 'none', 0],
].map(([name, rank, medalType, points], index) => ({
  id: id(20 + index),
  eventId: event.id,
  divisionId: division.id,
  entryId: id(30 + index),
  teamId: id(40 + index),
  teamName: name,
  rank,
  medalType,
  points,
  createdAt: timestamp,
  updatedAt: timestamp,
}));

async function service(page: Page) {
  const state = {
    failure: '',
    failureStatus: 503,
    directoryFailure: false,
    profileFailure: 0,
    matches: [] as (typeof matchFixture)[],
    venues: [] as (typeof venueFixture)[],
    richNews: false,
    multipleEvents: false,
  };
  const articles = ['ประกาศ', 'กิจกรรม'].map((category, index) => ({
    id: id(70 + index),
    eventId: event.id,
    authorId: id(90),
    title: `ข่าวทดสอบ ${category}`,
    slug: `news-${index}`,
    category,
    content: '<p>รายละเอียดข่าวทดสอบสำหรับผู้เข้าชม</p>',
    coverImage: null,
    status: 'published',
    isPinned: index === 0,
    isTicker: index === 0,
    tickerExpiresAt: null,
    publishedAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  }));
  const reads: URL[] = [];
  await page.route('**/api/v1/**', async (route) => {
    const url = new URL(route.request().url());
    reads.push(url);
    const path = url.pathname.replace('/api/v1', '');
    if (path.startsWith('/auth/')) {
      await route.fulfill({ status: 401, json: { message: 'Unauthenticated' } });
      return;
    }
    if (path === '/public/events') {
      if (state.directoryFailure) {
        await route.fulfill({ status: 503, json: { message: 'Unavailable' } });
        return;
      }
      const pageNumber = Number(url.searchParams.get('page') ?? 1);
      const search = url.searchParams.get('search');
      const filtered = Boolean(search || url.searchParams.get('status')) && search !== 'keep';
      const empty = url.searchParams.get('status') === 'archived' || search === 'missing';
      const directoryEvent = {
        ...event,
        slug: `event-${pageNumber}`,
        name: `งานกีฬาหน้า ${pageNumber}`,
      };
      await route.fulfill({
        json: {
          items: empty
            ? []
            : state.multipleEvents
              ? [
                  directoryEvent,
                  {
                    ...directoryEvent,
                    id: id(200),
                    slug: 'second-event',
                    name: 'การแข่งขันกีฬามหาวิทยาลัยและสถาบันการศึกษาทั่วประเทศไทย ประจำปี 2569',
                  },
                ]
              : [directoryEvent],
          pagination: {
            page: pageNumber,
            limit: 100,
            total: empty ? 0 : filtered ? 1 : 101,
            totalPages: empty ? 0 : filtered ? 1 : 2,
          },
          counts: {
            all: search === 'missing' ? 0 : filtered && search ? 1 : 101,
            active: search === 'missing' ? 0 : filtered && search ? 1 : 101,
            archived: 0,
          },
        },
      });
      return;
    }
    const requestedSlug = path.split('/')[3] ?? event.slug;
    const suffix = path.replace(`/public/e/${requestedSlug}`, '');
    if (suffix === '' && state.profileFailure) {
      await route.fulfill({ status: state.profileFailure, json: { message: 'Unavailable' } });
      return;
    }
    if (state.failure && suffix === state.failure) {
      await route.fulfill({ status: state.failureStatus, json: { message: 'Unavailable' } });
      return;
    }
    const json =
      suffix === ''
        ? {
            ...event,
            slug: requestedSlug,
            name: requestedSlug.startsWith('event-')
              ? `งานกีฬาหน้า ${requestedSlug.slice(6)}`
              : event.name,
          }
        : suffix === '/sports'
          ? [sport]
          : suffix === '/matches'
            ? state.matches
            : suffix === '/venues'
              ? state.venues
              : suffix === '/tickers'
                ? state.richNews
                  ? articles.filter((article) => article.isTicker)
                  : []
                : suffix === '/news' || suffix === '/media'
                  ? {
                      items: suffix === '/news' && state.richNews ? articles : [],
                      pagination: {
                        page: 1,
                        limit: 100,
                        total: suffix === '/news' && state.richNews ? 2 : 0,
                        totalPages: 1,
                      },
                    }
                  : suffix === '/medals'
                    ? { eventId: event.id, calculatedAt: timestamp, standings: [] }
                    : suffix.endsWith('/placements')
                      ? placements
                      : [];
    await route.fulfill({ json });
  });
  return { state, reads };
}

for (const endpoint of [
  'matches',
  'news',
  'medals',
  'sports',
  'venues',
  'teams',
  'tickers',
  'media',
  `divisions/${division.id}/entries`,
  `divisions/${division.id}/placements`,
]) {
  test(`public ${endpoint} failure shows retry rather than empty data`, async ({ page }) => {
    const { state } = await service(page);
    state.failure = `/${endpoint}`;
    // A child 404 must not imply that the event itself does not exist.
    state.failureStatus = endpoint === 'news' ? 404 : 503;
    await page.goto(`/e/${event.slug}`);
    await expect(page.getByText('ข้อมูลบางส่วนโหลดไม่สำเร็จ', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: event.name, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'ไม่พบหน้าเว็บงานกีฬา' })).toHaveCount(0);
    state.failure = '';
    await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
    await expect(page.getByText('ข้อมูลบางส่วนโหลดไม่สำเร็จ', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'ลองอีกครั้ง' })).toHaveCount(0);
  });
}

test('division medals keep shared ranks and skip the next occupied position', async ({ page }) => {
  await service(page);
  await page.goto(`/e/${event.slug}/medals`);
  await page.getByLabel('รุ่นการแข่งขัน', { exact: true }).selectOption(division.id);
  const table = page.getByRole('table', { name: 'สรุปเหรียญตามทีม' });
  await expect(table.locator('tbody tr td:first-child')).toHaveText(['1', '2', '3', '3', '5']);
  await expect(table.locator('tbody tr th')).toHaveText([
    'ทีมทอง',
    'ทีมเงิน',
    'ทีม ก',
    'ทีม ข',
    'ทีมถัดไป',
  ]);
});

test('home keeps schedule usable when news fails and hides false empty news', async ({ page }) => {
  const { state } = await service(page);
  state.failure = '/news';
  await page.goto(`/e/${event.slug}`);
  await expect(page.getByText('ข้อมูลบางส่วนโหลดไม่สำเร็จ', { exact: true })).toBeVisible();
  await expect(page.getByText('ยังไม่มีข่าวประชาสัมพันธ์ในขณะนี้')).toHaveCount(0);
  await page
    .getByRole('navigation', { name: 'ทางลัดติดตามการแข่งขัน' })
    .getByRole('link', { name: 'ตารางแข่งขัน', exact: true })
    .click();
  await expect(page.getByText('ยังไม่มีรายการแข่งขัน', { exact: true })).toBeVisible();
  await expect(page.getByText('ยังแสดงข้อมูลส่วนนี้ไม่ได้', { exact: false })).toHaveCount(0);
});

test('failed match reads never become empty schedules', async ({ page }) => {
  const { state } = await service(page);
  state.failure = '/matches';
  await page.goto(`/e/${event.slug}/schedule`);
  await expect(page.getByText('ยังแสดงข้อมูลส่วนนี้ไม่ได้', { exact: false })).toBeVisible();
  await expect(page.getByText('ยังไม่มีรายการแข่งขัน', { exact: true })).toHaveCount(0);
});

test('PCNK live schedule keeps filters and match cards usable at phone, tablet and desktop widths', async ({
  page,
}) => {
  const { state } = await service(page);
  const longName = 'มหาวิทยาลัยการแข่งขันกีฬาระหว่างสถาบัน'.repeat(5);
  state.venues = [{ ...venueFixture, name: longName }];
  state.matches = [
    ...[0, 1, 2].map((index) => ({
      ...matchFixture,
      id: id(100 + index),
      matchNumber: index + 1,
      startAt: `2026-12-${22 + index}T03:00:00.000Z`,
      entries: matchFixture.entries.map((entry) => ({
        ...entry,
        teamName: `${entry.teamName}${longName}`,
        scoreNumeric: 123456.789,
      })),
    })),
    { ...matchFixture, id: id(103), status: 'scheduled', resultStatus: 'pending' },
  ];
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/e/pcnk/schedule?status=live');
  const main = page.getByRole('main');
  const statuses = main.getByRole('group', { name: 'กรองตามสถานะ' });
  const live = statuses.getByRole('button', { name: 'กำลังแข่งขัน', exact: true });
  await expect(live).toHaveAttribute('aria-pressed', 'true');
  const list = main.getByRole('region', { name: 'รายการแข่งขัน' });
  const cards = list.getByRole('link');
  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toHaveAttribute('href', `/e/pcnk/matches/${id(100)}?status=live`);
  await main.getByRole('button', { name: 'ตัวกรองเพิ่มเติม' }).click();
  await main.getByRole('searchbox', { name: 'ค้นหาการแข่งขัน' }).fill('มหาวิทยาลัย');

  for (const [width, columns] of [
    [320, 1],
    [390, 1],
    [768, 2],
    [1440, 3],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await list.evaluate((node) => getComputedStyle(node).gridTemplateColumns.split(' ').length),
    ).toBe(columns);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    expect(
      await list.evaluate((node) =>
        [...node.querySelectorAll('a')].every((card) => card.scrollWidth <= card.clientWidth + 1),
      ),
    ).toBe(true);
    for (const control of [
      live,
      main.getByRole('button', { name: 'ล้างคำค้นหา' }),
      main.getByLabel('วันที่', { exact: true }),
    ]) {
      const box = await control.boundingBox();
      expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
    }
  }

  await main.getByRole('button', { name: 'ล้างคำค้นหา' }).click();
  await statuses.getByRole('button', { name: 'ทั้งหมด', exact: true }).click();
  await expect(cards).toHaveCount(4);
  await expect(page).toHaveURL(/\/e\/pcnk\/schedule$/);
  await page.goBack();
  await expect(live).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(3);
});

test('scheduled match becomes live while the visitor leaves home open', async ({ page }) => {
  const { state, reads } = await service(page);
  state.matches = [
    {
      ...matchFixture,
      status: 'scheduled',
      resultStatus: 'pending',
      entries: matchFixture.entries.map((entry) => ({ ...entry, scoreNumeric: null })),
    },
  ];
  await page.clock.install();
  await page.goto(`/e/${event.slug}`);
  await expect(page.getByRole('link', { name: 'ดูตารางการแข่งขัน', exact: true })).toBeVisible();
  const before = reads.filter((url) => url.pathname.endsWith('/matches')).length;
  state.matches = [matchFixture];
  await page.clock.fastForward(31_000);
  await expect(page.getByRole('link', { name: 'ดูการแข่งขันสด', exact: true })).toHaveAttribute(
    'href',
    `/e/${event.slug}/schedule?status=live`,
  );
  expect(reads.filter((url) => url.pathname.endsWith('/matches')).length).toBeGreaterThan(before);
});

test('background failure preserves content with a stale warning, but revoked access clears it', async ({
  page,
}) => {
  const { state } = await service(page);
  await page.goto(`/e/${event.slug}`);
  await expect(page.getByRole('heading', { name: event.name, exact: true })).toBeVisible();
  state.profileFailure = 503;
  await page.getByRole('button', { name: 'อัปเดตข้อมูล', exact: true }).click();
  await expect(page.getByText('อัปเดตข้อมูลไม่สำเร็จ กำลังแสดงข้อมูลก่อนหน้า')).toBeVisible();
  await expect(page.getByRole('heading', { name: event.name, exact: true })).toBeVisible();
  state.profileFailure = 403;
  await page.getByRole('button', { name: 'ลองอีกครั้ง', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ไม่พบหน้าเว็บงานกีฬา' })).toBeVisible();
  await expect(page.getByRole('heading', { name: event.name, exact: true })).toHaveCount(0);
});

test('home news, scores, share and touch controls support the public journey', async ({
  page,
}, info) => {
  const { state } = await service(page);
  state.richNews = true;
  state.matches = [
    matchFixture,
    {
      ...matchFixture,
      id: id(100),
      status: 'finished',
      resultStatus: 'official',
      isProvisional: false,
    },
  ];
  await page.goto(`/e/${event.slug}`);
  await expect(page.getByRole('heading', { name: event.name, exact: true })).toBeVisible();
  await expect(page.getByText('ผลทางการ', { exact: true }).first()).toBeVisible();
  await expect(
    page.getByText('ผลไม่เป็นทางการ · คะแนนระหว่างแข่งขัน', { exact: true }).first(),
  ).toBeVisible();
  const newsFilters = page.getByRole('group', { name: 'กรองข่าวหน้าแรกตามหมวดหมู่' });
  await newsFilters.getByRole('button', { name: 'กิจกรรม', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ข่าวทดสอบ กิจกรรม', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'แชร์ / QR งานกีฬา', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue(
    new URL(`/e/${event.slug}`, page.url()).href,
  );
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'แชร์ / QR งานกีฬา', exact: true })).toBeFocused();
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  const geometry = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    small: [...document.querySelectorAll('main a, main button')]
      .filter((el) => el.getClientRects().length)
      .map((el) => ({
        text: el.textContent,
        width: el.getBoundingClientRect().width,
        height: el.getBoundingClientRect().height,
      }))
      .filter((el) => el.width < 44 || el.height < 44),
  }));
  expect(geometry).toEqual({ overflow: 0, small: [] });
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
  });
  await page.screenshot({ path: info.outputPath('public-home-friendly.png'), fullPage: true });
  await page
    .getByRole('navigation', { name: 'ทางลัดติดตามการแข่งขัน' })
    .getByRole('link', { name: 'ตารางแข่งขัน', exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`/e/${event.slug}/schedule$`));
  await page.getByRole('link', { name: new RegExp(`เปิดแมตช์ ${matchFixture.id}`) }).click();
  await expect(page).toHaveURL(new RegExp(`/matches/${matchFixture.id}`));
  await page.getByRole('link', { name: 'กลับตารางการแข่งขัน', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/e/${event.slug}/schedule`));
});

test('directory opens page two, retries failures and resets pages for search and status', async ({
  page,
}, info) => {
  const { state, reads } = await service(page);
  await page.goto('/');
  const next = page.getByRole('button', { name: 'ถัดไป', exact: true });
  const previous = page.getByRole('button', { name: 'ก่อนหน้า', exact: true });
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 1/ })).toBeVisible();
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 2/ })).toBeVisible();
  await expect(next).toBeDisabled();
  await expect(page.getByRole('status').filter({ hasText: 'หน้า 2 จาก 2' })).toBeVisible();
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({ path: info.outputPath('public-directory-page-2.png'), fullPage: true });
  await previous.click();
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 1/ })).toBeVisible();
  state.directoryFailure = true;
  await next.click();
  await expect(page.getByText('ไม่สามารถโหลดรายการงานกีฬาได้', { exact: true })).toBeVisible();
  state.directoryFailure = false;
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 2/ })).toBeVisible();
  await page.getByRole('button', { name: /^งานปัจจุบัน/ }).click();
  await expect
    .poll(() =>
      reads.some(
        (url) =>
          url.searchParams.get('status') === 'active' && url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 1/ })).toBeVisible();
  await page.getByRole('button', { name: /^ทั้งหมด/ }).click();
  await expect(next).toBeEnabled();
  await next.click();
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 2/ })).toBeVisible();
  await page.getByRole('searchbox').fill('ทดสอบ');
  await expect
    .poll(() =>
      reads.some(
        (url) => url.searchParams.get('search') === 'ทดสอบ' && url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 1/ })).toBeVisible();
  await expect(next).toHaveCount(0);
});

test('directory URL restores search, status and page after reload and event navigation', async ({
  page,
}) => {
  await service(page);
  await page.goto('/?search=keep&status=active&page=2');
  await expect(page.getByRole('searchbox')).toHaveValue('keep');
  await expect(page.getByRole('button', { name: /^งานปัจจุบัน/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 2/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('searchbox')).toHaveValue('keep');
  await page.getByRole('link', { name: /งานกีฬาหน้า 2/ }).click();
  await expect(page).toHaveURL(/\/e\/event-2$/);
  await expect(
    page.getByRole('heading', { name: 'งานกีฬาหน้า 2', level: 1, exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('keep');
  await expect(page).toHaveURL(/search=keep&status=active&page=2$/);
  await expect(page.getByRole('button', { name: /^งานปัจจุบัน/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.getByRole('button', { name: /^ทั้งหมด/ }).click();
  await expect(page).not.toHaveURL(/page=/);
  await page.goBack();
  await expect(page).toHaveURL(/status=active&page=2$/);
});

test('directory shortcuts open schedule and results directly and return to filtered events', async ({
  page,
}) => {
  await service(page);
  await page.goto('/?search=keep');
  const shortcuts = page.getByRole('navigation', { name: 'ทางลัด งานกีฬาหน้า 1', exact: true });
  await shortcuts.getByRole('link', { name: 'ตารางแข่ง', exact: true }).click();
  await expect(page).toHaveURL(/\/e\/event-1\/schedule$/);
  await expect(page.getByText('ยังไม่มีรายการแข่งขัน', { exact: true })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('keep');
  await shortcuts.getByRole('link', { name: 'ผลการแข่งขัน', exact: true }).click();
  await expect(page).toHaveURL(/\/e\/event-1\/results$/);
  await page.goBack();
  await expect(page.getByRole('searchbox')).toHaveValue('keep');
});

test('directory counts and empty messages distinguish archives from search and reset together', async ({
  page,
}) => {
  await service(page);
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'ทั้งหมด (101)', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ดูย้อนหลัง (0)', exact: true }).click();
  await expect(page.getByText('ยังไม่มีงานกีฬาย้อนหลัง', { exact: true })).toBeVisible();
  await expect(page.getByText('ไม่พบงานกีฬาที่ตรงกับคำค้นหา', { exact: true })).toHaveCount(0);
  await page.getByRole('searchbox').fill('missing');
  await expect(page.getByText('ไม่พบงานกีฬาที่ตรงกับคำค้นหา', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ดูงานกีฬาทั้งหมด', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('searchbox')).toHaveValue('');
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 1/ })).toBeVisible();
});

test('directory recovers an out-of-range shared page and explains API errors without a zero count', async ({
  page,
}) => {
  const { state } = await service(page);
  await page.goto('/?page=99');
  await expect(page).toHaveURL(/page=2$/);
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 2/ })).toBeVisible();
  state.directoryFailure = true;
  await page.reload();
  await expect(page.locator('main').getByRole('alert')).toContainText('ไม่สามารถโหลดรายการงานกีฬาได้');
  await expect(page.getByText('ยังไม่สามารถแสดงจำนวนงานได้', { exact: true })).toBeVisible();
  await expect(page.getByText('0 งาน', { exact: true })).toHaveCount(0);
});

test('directory featured and multiple event cards remain accessible across screen sizes', async ({
  page,
}, info) => {
  const { state } = await service(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'งานกีฬาหน้า 1', exact: true })).toBeVisible();
  const cardWidth = await page
    .locator('main article')
    .first()
    .evaluate((el) => el.getBoundingClientRect().width);
  const sectionWidth = await page
    .getByRole('region', { name: 'งานกีฬาทั้งหมด', exact: true })
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(Math.abs(cardWidth - sectionWidth)).toBeLessThan(2);
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  await page.screenshot({ path: info.outputPath('directory-featured.png'), fullPage: true });
  for (const width of [360, 390, 430, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    const sizes = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      small: [...document.querySelectorAll('a,button,input')]
        .filter((el) => el.getClientRects().length)
        .map((el) => el.getBoundingClientRect())
        .filter((rect) => rect.height < 44 || rect.width < 44).length,
    }));
    expect(sizes, `directory at ${width}px`).toEqual({ overflow: 0, small: 0 });
  }
  state.multipleEvents = true;
  await page.reload();
  await expect(page.locator('main article')).toHaveCount(2);
  await page.setViewportSize({ width: 360, height: 844 });
  await expect(
    page.locator('header').getByRole('link', { name: 'เจ้าหน้าที่', exact: true }),
  ).toBeVisible();
  await expect(new AxeBuilder({ page }).analyze()).resolves.toMatchObject({ violations: [] });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
});

async function liveTransport(page: Page) {
  let send: (event: string, payload: unknown) => void;
  await page.routeWebSocket(/\/socket\.io\//, (socket) => {
    socket.send(
      '0' +
        JSON.stringify({
          sid: 'qa',
          upgrades: [],
          pingInterval: 25000,
          pingTimeout: 20000,
          maxPayload: 1000000,
        }),
    );
    socket.onMessage((message) => {
      const packet = String(message);
      if (packet.startsWith('40/live,')) socket.send('40/live,{"sid":"qa-live"}');
      const join = /^42\/live,(\d+)(.*)$/.exec(packet);
      if (!join) return;
      const [name] = JSON.parse(join[2]!);
      const resync =
        name === 'join:obs'
          ? {
              ...matchFixture,
              matchId: matchFixture.id,
              eventName: event.name,
              sportName: sport.name,
              divisionName: division.name,
              entries: matchFixture.entries.map((e) => ({ ...e, shortName: null })),
            }
          : undefined;
      socket.send('43/live,' + join[1] + JSON.stringify([{ ok: true, eventId: event.id, resync }]));
      send = (topic, payload) => socket.send('42/live,' + JSON.stringify([topic, payload]));
    });
  });
  return {
    score(version: number, value: number) {
      send('match:score_updated', {
        ...matchFixture,
        matchId: matchFixture.id,
        version,
        entries: matchFixture.entries.map((e, i) => ({ ...e, scoreNumeric: i ? 1 : value })),
      });
    },
    rotate() {
      send('obs:token_rotated', {});
    },
  };
}

test('live fan pins survive reload, update within one second and ignore stale frames', async ({
  page,
}) => {
  const { state } = await service(page);
  state.matches = [matchFixture];
  await page.route('**/public/e/*/teams', (route) =>
    route.fulfill({
      json: matchFixture.entries.map((e) => ({
        id: e.teamId,
        name: e.teamName,
        eventId: event.id,
        shortName: null,
        colorHex: null,
        logoUrl: null,
        createdAt: timestamp,
        updatedAt: timestamp,
      })),
    }),
  );
  const socket = await liveTransport(page);
  await page.goto('/e/' + event.slug);
  await page.locator('summary').filter({ hasText: 'ทีมโปรด' }).click();
  await page.getByRole('checkbox', { name: 'ทีมแดง' }).check();
  const pin = page.getByRole('region', { name: 'ปักหมุดแมตช์ทีมโปรด' });
  await expect(pin).toContainText('ทีมแดง');
  await page.reload();
  await expect(pin).toContainText('ทีมแดง');
  await expect(page.getByText(/เชื่อมต่อคะแนนสดแล้ว/)).toBeVisible();
  socket.score(4, 8);
  await expect(pin).toContainText('8 : 1', { timeout: 1000 });
  socket.score(3, 2);
  await page.getByRole('button', { name: 'อัปเดตข้อมูล', exact: true }).click();
  await expect(page.getByRole('button', { name: 'อัปเดตข้อมูล', exact: true })).toBeEnabled();
  await expect(pin).toContainText('8 : 1');
});

test('OBS refreshes its provisional score and drops all data on rotation', async ({ page }) => {
  const socket = await liveTransport(page);
  const response = await page.goto('/obs/overlay/test-token-for-overlay-qa');
  expect(response?.headers()['referrer-policy']).toBe('no-referrer');
  await expect(page.getByText(/PROVISIONAL/)).toBeVisible();
  socket.score(4, 12);
  await expect(page.getByText('12', { exact: true })).toBeVisible({ timeout: 1000 });
  socket.rotate();
  await expect(page.getByText(/ถูกยกเลิกแล้ว/)).toBeVisible();
  await expect(page.getByText('ทีมแดง')).toHaveCount(0);
});

test('LINE registration and cancellation use the selected event without persisting identifiers', async ({
  page,
}) => {
  await service(page);
  const requests: unknown[] = [];
  await page.route('**/public/e/*/subscriptions', (route) => {
    const request = route.request();
    requests.push(request.postDataJSON());
    return route.fulfill({
      json:
        request.method() === 'POST'
          ? { channel: 'line', eventId: event.id, isActive: true }
          : { unsubscribed: true },
    });
  });
  await page.goto('/e/' + event.slug);
  await page.locator('summary').filter({ hasText: 'Web Push' }).click();
  await page.getByLabel('ช่องทางแจ้งเตือน').selectOption('line');
  const input = page.getByLabel(/LINE User ID/);
  await input.fill('qa-line-identity');
  await page.getByRole('button', { name: 'สมัครรับการแจ้งเตือน', exact: true }).click();
  await expect(page.getByText('สมัครรับการแจ้งเตือนแล้ว')).toBeVisible();
  await input.fill('qa-line-identity');
  await page.getByRole('button', { name: 'ยกเลิกการแจ้งเตือน', exact: true }).click();
  await expect(page.getByText('ยกเลิกการแจ้งเตือนของงานนี้แล้ว')).toBeVisible();
  expect(requests).toEqual([
    expect.objectContaining({ channel: 'line', lineUserId: 'qa-line-identity' }),
    { lineUserId: 'qa-line-identity' },
  ]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('qa-line-identity');
});

test('Web Push uses browser subscription keys and removes only the current event', async ({
  page,
}) => {
  await service(page);
  await page.addInitScript(() => {
    const existing = {
      endpoint: 'https://example.test/push/123',
      toJSON: () => ({ keys: { p256dh: 'qa-public-key', auth: 'qa-auth-key' } }),
    };
    let active = false;
    Object.defineProperty(window, 'PushManager', { value: class {} });
    Object.defineProperty(window, 'Notification', {
      value: { requestPermission: async () => 'granted' },
    });
    Object.defineProperty(navigator.serviceWorker, 'getRegistration', {
      value: async () => ({
        active: true,
        pushManager: {
          getSubscription: async () => (active ? existing : null),
          subscribe: async () => {
            active = true;
            return existing;
          },
        },
      }),
    });
  });
  const requests: unknown[] = [];
  await page.route('**/web-push-key', (route) => route.fulfill({ json: { publicKey: 'AQIDBA' } }));
  await page.route('**/public/e/*/subscriptions', (route) => {
    const request = route.request();
    requests.push(request.postDataJSON());
    return route.fulfill({
      json:
        request.method() === 'POST'
          ? { channel: 'web_push', eventId: event.id, isActive: true }
          : { unsubscribed: true },
    });
  });
  await page.goto('/e/' + event.slug);
  await page.locator('summary').filter({ hasText: 'Web Push' }).click();
  await page.getByRole('button', { name: 'สมัครรับการแจ้งเตือน', exact: true }).click();
  await expect(page.getByText('สมัครรับการแจ้งเตือนแล้ว')).toBeVisible();
  await page.getByRole('button', { name: 'ยกเลิกการแจ้งเตือน', exact: true }).click();
  await expect(page.getByText('ยกเลิกการแจ้งเตือนของงานนี้แล้ว')).toBeVisible();
  expect(requests).toEqual([
    expect.objectContaining({ channel: 'web_push', p256dh: 'qa-public-key', auth: 'qa-auth-key' }),
    { webPushEndpoint: 'https://example.test/push/123' },
  ]);
});
