import { test, expect } from '@playwright/test';
import { auditAccessiblePage } from '../support/accessibility';

const id = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ts = '2026-12-18T09:00:00.000Z';

test('Automatic schedule preserves zero rest, invalidates changed previews and confirms one commit', async ({
  page,
}, info) => {
  const writes: { path: string; body: unknown }[] = [];
  let rejectNextPreview = false;
  const division = {
    id: id(50),
    eventId: id(20),
    sportId: id(40),
    name: 'Open',
    format: 'round_robin',
    thirdPlaceRule: 'single',
    scoreType: 'points',
    tieBreakerRules: { schema_version: 1, criteria: ['points'] },
    scoringConfig: null,
    qualificationConfig: null,
    createdAt: ts,
    updatedAt: ts,
  };
  const paginate = (items: unknown[]) => ({
    items,
    pagination: { page: 1, limit: 100, total: items.length, totalPages: 1 },
  });
  await page.route('**/api/v1/**', async (route) => {
    const path = new URL(route.request().url()).pathname.replace('/api/v1', '');
    const endpoint = path.replace('/e/versport-demo', '');
    const send = (json: unknown) => route.fulfill({ json });
    if (path === '/auth/login')
      return send({
        accessToken: 'test-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        csrfToken: 'fixture-csrf-token-1234567890',
        user: {
          id: id(10),
          username: 'admin',
          email: 'admin@example.test',
          fullName: 'Event Admin',
          isSuperAdmin: false,
          isActive: true,
          mfaEnabled: false,
          mustChangePassword: false,
          lastLoginAt: ts,
          passwordChangedAt: ts,
        },
      });
    if (path === '/users/me/memberships')
      return send({
        items: [
          {
            membershipId: id(30),
            eventId: id(20),
            eventSlug: 'versport-demo',
            eventName: 'Demo',
            institutionName: 'University',
            eventStatus: 'active',
            role: 'event_admin',
            isActive: true,
            team: null,
            assignedSports: [],
            createdAt: ts,
            updatedAt: ts,
          },
        ],
      });
    if (endpoint === '/settings')
      return send({
        id: id(20),
        slug: 'versport-demo',
        institutionName: 'University',
        name: 'Demo',
        description: '',
        teamLabel: 'ทีม',
        logoUrl: null,
        heroBannerUrl: null,
        faviconUrl: null,
        themeConfig: { schema_version: 1, primary_color: '#1D4ED8', font_family: 'Noto Sans Thai' },
        status: 'active',
        isPublic: true,
        startDate: '2026-12-15',
        endDate: '2026-12-20',
        timezone: 'Asia/Bangkok',
        registrationOpenAt: null,
        registrationCloseAt: null,
        approvedBy: id(10),
        approvedAt: ts,
        clonedFromEventId: null,
        createdAt: ts,
        updatedAt: ts,
      });
    if (endpoint === '/sports')
      return send(
        paginate([
          {
            id: id(40),
            eventId: id(20),
            name: 'Football',
            slug: 'football',
            sportCategory: 'team',
            iconUrl: null,
            coverImage: null,
            description: '',
            rulesContent: null,
            rulebookUrl: null,
            defaultVenueId: null,
            contactInfo: null,
            minAthletesPerTeam: 1,
            maxAthletesPerTeam: 22,
            defaultMatchDurationMin: 60,
            isActive: true,
            createdAt: ts,
            updatedAt: ts,
            divisions: [division],
          },
        ]),
      );
    if (endpoint === '/venues')
      return send(
        paginate([
          {
            id: id(80),
            eventId: id(20),
            name: 'Main field',
            locationNote: null,
            mapLat: null,
            mapLng: null,
            mapImageUrl: null,
            googleMapsUrl: null,
            qrCodeToken: 'fixture-token',
            createdAt: ts,
            updatedAt: ts,
          },
        ]),
      );
    if (endpoint === '/teams' || endpoint === '/news') return send(paginate([]));
    if (
      endpoint === '/matches' ||
      endpoint.endsWith('/entries') ||
      endpoint.endsWith('/placements')
    )
      return send([]);
    if (endpoint === '/medals')
      return send({ eventId: id(20), cached: false, calculatedAt: ts, standings: [] });
    if (endpoint === '/memberships')
      return send({ items: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } });
    if (endpoint.includes('/auto-schedule/')) {
      writes.push({ path: endpoint, body: route.request().postDataJSON() });
      if (rejectNextPreview && endpoint.endsWith('/preview')) {
        rejectNextPreview = false;
        return route.fulfill({
          status: 422,
          json: {
            error: {
              code: 'INSUFFICIENT_SCHEDULE_SLOTS',
              message: 'Unable to fit all matches',
              details: [{ field: 'venueWindows', code: 'UNSCHEDULED_MATCH', message: 'R1-M1' }],
              request_id: 'test-request',
              timestamp: ts,
            },
          },
        });
      }
      const preview = {
        divisionId: id(50),
        format: 'round_robin',
        totalMatches: 1,
        playableMatches: 1,
        byeMatches: 0,
        groupAssignments: [],
        matches: [],
      };
      return send(
        endpoint.endsWith('/commit')
          ? { ...preview, committed: true, createdMatchIds: [id(100)] }
          : preview,
      );
    }
    if (endpoint.endsWith('/standings'))
      return send({
        eventId: id(20),
        divisionId: id(50),
        divisionName: 'Open',
        format: 'round_robin',
        cached: false,
        calculatedAt: ts,
        groups: [],
      });
    throw new Error(`Unexpected request: ${path}`);
  });
  await page.goto('/login?returnTo=%2Fe%2Fversport-demo%2Fmanage%2Fauto-schedule');
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('admin');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('test-password');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  const previewButton = page.getByRole('button', { name: 'ดูตัวอย่างตาราง', exact: true });
  const commit = page.getByRole('button', { name: 'ตรวจและยืนยันสร้างตาราง', exact: true });
  await expect(previewButton).toBeVisible({ timeout: 20000 });
  await page.getByLabel('เวลาพักขั้นต่ำของทีม (นาที)').fill('0');
  await previewButton.click();
  await expect(commit).toBeEnabled();
  expect(writes[0].body).toMatchObject({
    minRestMinutes: 0,
    durationMinutes: 60,
    venueWindows: [],
  });
  await page.getByLabel('ระยะเวลาต่อแมตช์ (นาที)').fill('90');
  await expect(commit).toBeDisabled();
  await page.getByLabel('สนามสำหรับจัดเวลา (ไม่บังคับ)').selectOption(id(80));
  await expect(previewButton).toBeDisabled();
  await page.getByLabel('เริ่มช่วงเวลาสนาม (เวลาไทย)').fill('2026-12-20T09:00');
  await page.getByLabel('สิ้นสุดช่วงเวลาสนาม (เวลาไทย)').fill('2026-12-20T08:00');
  await expect(previewButton).toBeDisabled();
  await page.getByLabel('สิ้นสุดช่วงเวลาสนาม (เวลาไทย)').fill('2026-12-20T18:00');
  await page.getByLabel('แทนที่ตารางเดิมที่ยังไม่เริ่มแข่ง').check();
  await previewButton.click();
  await expect(commit).toBeEnabled();
  await commit.click();
  const dialog = page.getByRole('dialog', { name: 'ยืนยันสร้างตารางแข่งขัน', exact: true });
  await expect(dialog).toContainText('นำตารางเดิม');
  expect(writes).toHaveLength(2);
  await dialog.getByRole('button', { name: 'กลับไปตรวจตัวอย่าง' }).click();
  await commit.click();
  await dialog.getByRole('button', { name: 'ยืนยันสร้างตาราง', exact: true }).click();
  await expect(page.getByText('สร้างตารางการแข่งขันสำเร็จทั้งหมด 1 แมตช์')).toBeVisible();
  expect(writes).toHaveLength(3);
  expect(writes[2].body).toEqual(writes[1].body);
  expect(writes[2].body).toMatchObject({
    venueWindows: [
      { venueId: id(80), startAt: '2026-12-20T02:00:00.000Z', endAt: '2026-12-20T11:00:00.000Z' },
    ],
  });
  await expect(commit).toBeDisabled();
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.getByRole('button', { name: 'ตารางคะแนนลีก', exact: true }).click();
  await expect(page.getByText('ยังไม่มีข้อมูลคะแนนสำหรับรุ่นนี้')).toBeVisible();
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.getByRole('button', { name: 'จัดตารางอัตโนมัติ', exact: true }).click();
  await page.getByRole('button', { name: 'เพิ่มช่วงเวลาสนาม' }).click();
  await expect(page.getByLabel('เริ่มช่วงที่ 2 (เวลาไทย)')).toHaveValue('2026-12-21T09:00');
  await expect(page.getByLabel('สิ้นสุดช่วงที่ 2 (เวลาไทย)')).toHaveValue('2026-12-21T18:00');
  await previewButton.click();
  await expect(commit).toBeEnabled();
  expect(writes.at(-1)?.body).toMatchObject({
    venueWindows: [
      { venueId: id(80), startAt: '2026-12-20T02:00:00.000Z', endAt: '2026-12-20T11:00:00.000Z' },
      { venueId: id(80), startAt: '2026-12-21T02:00:00.000Z', endAt: '2026-12-21T11:00:00.000Z' },
    ],
  });
  rejectNextPreview = true;
  await previewButton.click();
  await expect(page.getByText(/ยังจัดเวลาไม่ได้ 1 แมตช์/)).toBeVisible();
  await expect(commit).toBeDisabled();
  await page.getByRole('button', { name: 'ล้างช่วงเวลาเพื่อจัดเฉพาะคู่แข่งขัน' }).click();
  await expect(page.getByLabel('เริ่มช่วงเวลาสนาม (เวลาไทย)')).toHaveValue('');
  await previewButton.click();
  await expect(commit).toBeEnabled();
  expect(writes.at(-1)?.body).toMatchObject({ venueWindows: [] });
  await page.screenshot({
    path: info.outputPath('auto-schedule.png'),
    fullPage: true,
    scale: 'css',
  });
});
