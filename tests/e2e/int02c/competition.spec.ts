import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const id = (n: number) => `01937a3e-1234-7a2b-8a5c-${String(n).padStart(12, '0')}`;
const [eventId, sport, division, group, team, opponent, venue, first, last] = Array.from(
  { length: 9 },
  (_, index) => id(index + 1),
);
const event = '/e/int02-competition';
const api = '/api/v1/public' + event;
const time = '2026-12-14T18:00:00.000Z';
const profile = {
  id: eventId,
  slug: 'int02-competition',
  name: 'Competition verification',
  institutionName: 'Instrumented public event',
  description: null,
  teamLabel: 'ทีม',
  logoUrl: null,
  heroBannerUrl: null,
  faviconUrl: null,
  themeConfig: null,
  status: 'active',
  startDate: '2026-12-14',
  endDate: null,
  registrationOpenAt: null,
  registrationCloseAt: null,
  timezone: 'Asia/Bangkok',
};
const participant = (
  slot: number,
  teamId: string,
  scoreNumeric: number | null,
  scoreDisplay: string | null = null,
) => ({ slot, teamId, scoreNumeric, scoreDisplay, entryId: 'private-entry-marker' });
const match = {
  id: first,
  eventId,
  sportId: sport,
  divisionId: division,
  venueId: venue,
  roundNumber: 1,
  matchNumber: 1,
  stage: 'knockout',
  groupName: null,
  startAt: time,
  updatedAt: time,
  status: 'finished',
  resultStatus: 'verified',
  isBye: false,
  nextMatchId: last,
  nextSlot: 1,
  loserNextMatchId: null,
  loserNextSlot: null,
  obsOverlayToken: 'private-obs-marker',
  reportedBy: 'private-actor-marker',
  entries: [participant(1, team, 0), participant(2, opponent, null)],
};
const final = {
  ...match,
  id: last,
  roundNumber: 2,
  matchNumber: 2,
  startAt: null,
  isBye: true,
  status: 'scheduled',
  resultStatus: 'pending',
  nextMatchId: null,
  nextSlot: null,
  entries: [participant(1, team, null)],
};
const master = {
  '/sports': [
    {
      id: sport,
      eventId,
      slug: 'football',
      name: 'Football',
      sportCategory: 'team',
      isActive: true,
      divisions: [
        { id: division, eventId, sportId: sport, name: 'Knockout', format: 'knockout' },
        { id: group, eventId, sportId: sport, name: 'League', format: 'round_robin' },
      ],
    },
  ],
  '/teams': [
    [team, 'Alpha'],
    [opponent, 'Bravo'],
  ].map(([id, name]) => ({ id, eventId, name, shortName: null, colorHex: null, logoUrl: null })),
  '/venues': [
    {
      id: venue,
      eventId,
      name: 'Court One',
      locationNote: null,
      mapLat: null,
      mapLng: null,
      mapImageUrl: null,
      googleMapsUrl: null,
    },
  ],
};
const payloads: Record<string, unknown> = {
  '': profile,
  ...master,
  '/matches': [match, final],
  [`/divisions/${division}/bracket`]: [match, final],
  [`/divisions/${division}/placements`]: [
    {
      id: id(22),
      eventId,
      divisionId: division,
      teamName: 'Alpha',
      rank: 1,
      medalType: 'gold',
      points: 5,
    },
  ],
  [`/divisions/${group}/placements`]: [],
  [`/divisions/${group}/standings`]: {
    eventId,
    divisionId: group,
    format: 'round_robin',
    calculatedAt: time,
    cached: true,
    groups: [
      {
        groupName: null,
        hasManualTieBreak: true,
        rows: [
          {
            rank: 2,
            teamName: 'Bravo',
            played: 3,
            won: 1,
            drawn: 1,
            lost: 1,
            points: 4,
            needsManualTieBreak: true,
          },
        ],
      },
    ],
  },
  '/medals': {
    eventId,
    calculatedAt: time,
    cached: false,
    standings: [
      { rank: 3, teamId: team, teamName: 'Alpha', gold: 0, silver: 0, bronze: 1, totalPoints: 0 },
    ],
  },
};

test.beforeEach(async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'int02c', value: 'synthetic', url: baseURL! }]);
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    expect(request.method()).toBe('GET');
    expect(
      Object.keys(await request.allHeaders()).filter((key) =>
        /cookie|authorization|csrf|xsrf|x-api-key/i.test(key),
      ),
    ).toEqual([]);
    const path = new URL(request.url()).pathname;
    expect(path.startsWith(api)).toBe(true);
    const json = payloads[path.slice(api.length)];
    expect(json, path).toBeDefined();
    await route.fulfill({ json });
  });
});

test('Bangkok date, combined schedule filters, scoped detail, null and zero', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(
    `${event}/schedule?sport=${sport}&division=${division}&team=${team}&venue=${venue}&date=2026-12-15&status=finished`,
  );
  await expect(page.getByText('0 : –', { exact: true })).toBeVisible();
  await expect(page.getByText('ตรวจรับรองแล้ว', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /เปิดแมตช์/ })).toHaveCount(1);
  await page.getByRole('button', { name: 'ตัวกรองเพิ่มเติม' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'ตัวกรองการแข่งขัน' })).toBeFocused();
  await page.getByRole('button', { name: 'กลับตารางการแข่งขัน' }).click();
  await page.getByRole('link', { name: /เปิดแมตช์/ }).click();
  await expect(page).toHaveURL(new RegExp(`/matches/${first}\\?`));
  await expect(page.getByText(/15 ธันวาคม 2569/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Court One/ })).toBeVisible();
  await expect(page.locator('main')).not.toContainText(/private-.*-marker|ผลทางการ/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.goto(`${event}/matches/${id(23)}`);
  await expect(page.getByText('ไม่พบการแข่งขัน', { exact: true })).toBeVisible();
});

test('server bracket links, bye, standings, placements and authoritative medal rank', async ({
  page,
}) => {
  await page.goto(`${event}/bracket/${division}`);
  await expect(page.getByRole('link', { name: 'ผู้ชนะ → แมตช์ 2' })).toHaveAttribute(
    'href',
    `${event}/matches/${last}`,
  );
  await expect(page.getByText('Bye · บาย')).toBeVisible();
  await expect(page.getByRole('row', { name: '1 Alpha ทอง 5' })).toBeVisible();
  await page.goto(`${event}/bracket/${group}`);
  await expect(page.getByRole('row', { name: /2 Bravo.*รอตัดสินอันดับ/ })).toBeVisible();
  await expect(page.locator(`time[datetime="${time}"]`)).toBeVisible();
  await page.goto(`${event}/medals`);
  await expect(page.getByRole('row', { name: /03 Alpha 0 0 1 0/ })).toBeVisible();
});

test('malformed and foreign match payloads fail closed and explicit retry accepts an empty list', async ({
  page,
}) => {
  const responses: unknown[] = [[{ ...match, eventId: id(55) }], { items: [] }, []];
  let responseIndex = 0;
  await page.route(`**${api}/matches`, (route) =>
    route.fulfill({ json: responses[responseIndex] }),
  );
  await page.goto(`${event}/schedule`);
  for (let attempt = 0; attempt < 2; attempt++) {
    await expect(page.getByText('ข้อมูลที่ได้รับไม่ถูกต้อง')).toBeVisible();
    await expect(page.getByText('Alpha', { exact: true })).toHaveCount(0);
    responseIndex++;
    await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  }
  await expect(page.getByText('ยังไม่มีรายการแข่งขัน')).toBeVisible();
});

test('keeps formatted scores and lifecycle states separate and rejects a foreign bracket division', async ({
  page,
}) => {
  await page.route(`**${api}/matches`, (route) =>
    route.fulfill({
      json: [
        {
          ...match,
          entries: [participant(1, team, 2, '25-18, 25-22'), participant(2, opponent, 0)],
          status: 'postponed',
          resultStatus: 'submitted',
        },
        { ...final, isBye: false, status: 'cancelled', resultStatus: 'live_provisional' },
        {
          ...match,
          id: id(50),
          entries: [
            participant(1, team, 9, '00:09.120'),
            participant(2, opponent, 10, '00:10.010'),
          ],
          resultStatus: 'official',
        },
        {
          ...match,
          id: id(51),
          entries: [participant(1, team, 13, '13 (Map 1)'), participant(2, opponent, 0)],
          resultStatus: 'official',
        },
      ],
    }),
  );
  await page.goto(`${event}/schedule`);
  for (const label of [
    '25-18, 25-22 : 0',
    '00:09.120 : 00:10.010',
    '13 (Map 1) : 0',
    'เลื่อนการแข่งขัน',
    'ส่งผลแล้ว',
    'ยกเลิก',
    'รอคู่แข่งขัน',
    'คะแนนระหว่างแข่งขัน',
  ]) {
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }
  await page.route(`**${api}/divisions/${division}/bracket`, (route) =>
    route.fulfill({ json: [{ ...match, divisionId: group }] }),
  );
  await page.goto(`${event}/bracket/${division}`);
  await expect(page.getByText('ข้อมูลที่ได้รับไม่ถูกต้อง')).toBeVisible();
  await expect(page.getByRole('link', { name: /ผู้ชนะ/ })).toHaveCount(0);
});

test('a late bracket response cannot replace the selected division', async ({ page }) => {
  let release = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(`**${api}/divisions/${division}/bracket`, async (route) => {
    await pending;
    await route.fulfill({ json: [match, final] }).catch(() => {});
  });
  const requested = page.waitForRequest(`**${api}/divisions/${division}/bracket`);
  await page.goto(`${event}/bracket/${division}`);
  await requested;
  await page.evaluate((next) => {
    (window as unknown as { next: { router: { push: (path: string) => void } } }).next.router.push(
      next,
    );
  }, `${event}/bracket/${group}`);
  await expect(page.getByRole('heading', { name: 'ตารางคะแนน' })).toBeVisible();
  release();
  await expect(page.getByRole('row', { name: /Bravo/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /ผู้ชนะ/ })).toHaveCount(0);
});

test('team competition preview dispatches only the matching event and team query', async ({
  page,
}) => {
  await page.route(`**${api}/matches?teamId=${team}`, async (route) => {
    expect(
      Object.keys(await route.request().allHeaders()).filter((key) =>
        /cookie|authorization|csrf|xsrf|x-api-key/i.test(key),
      ),
    ).toEqual([]);
    await route.fulfill({ json: [match, final] });
  });
  await page.goto(`${event}/teams/${team}`);
  await page.getByRole('button', { name: 'ดูรายการแข่งขัน' }).click();
  await expect(page.getByRole('link', { name: /เปิดแมตช์/ })).toHaveCount(2);
});
