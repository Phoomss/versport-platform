import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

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
  const state = { failure: '', failureStatus: 503, directoryFailure: false };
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
      const filtered = Boolean(url.searchParams.get('search') || url.searchParams.get('status'));
      await route.fulfill({
        json: {
          items: [{ ...event, slug: `event-${pageNumber}`, name: `งานกีฬาหน้า ${pageNumber}` }],
          pagination: {
            page: pageNumber,
            limit: 100,
            total: filtered ? 1 : 101,
            totalPages: filtered ? 1 : 2,
          },
          counts: { all: 101, active: 101, archived: 0 },
        },
      });
      return;
    }
    const suffix = path.replace(`/public/e/${event.slug}`, '');
    if (state.failure && suffix === state.failure) {
      await route.fulfill({ status: state.failureStatus, json: { message: 'Unavailable' } });
      return;
    }
    const json =
      suffix === ''
        ? event
        : suffix === '/sports'
          ? [sport]
          : suffix === '/news' || suffix === '/media'
            ? { items: [], pagination: { page: 1, limit: 100, total: 0, totalPages: 0 } }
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
    await page.goto(`/e/${event.slug}/schedule`);
    await expect(page.getByRole('heading', { name: 'ไม่สามารถโหลดข้อมูลงานกีฬาได้' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'ไม่พบหน้าเว็บงานกีฬา' })).toHaveCount(0);
    state.failure = '';
    await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
    await expect(page.getByText('ยังไม่มีรายการแข่งขัน', { exact: true })).toBeVisible();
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
  await page.getByRole('button', { name: 'เปิดให้เข้าชม', exact: true }).click();
  await expect
    .poll(() =>
      reads.some(
        (url) =>
          url.searchParams.get('status') === 'active' && url.searchParams.get('page') === '1',
      ),
    )
    .toBe(true);
  await expect(page.getByRole('link', { name: /งานกีฬาหน้า 1/ })).toBeVisible();
  await page.getByRole('button', { name: 'ทั้งหมด', exact: true }).click();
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
