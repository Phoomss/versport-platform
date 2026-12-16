import { expect, test, type Page } from '@playwright/test';
import { auditAccessiblePage } from '../support/accessibility';

// Synthetic HTTP fixtures exercise the real client and its response decoders.
const id = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ts = '2026-12-16T09:00:00.000Z';
async function installService(page: Page, archived = false, withMatches = false) {
  const writes: { path: string; body: Record<string, unknown> }[] = [];
  const unexpected: string[] = [];
  const teams = [60, 61].map((n) => ({
    id: id(n),
    eventId: id(20),
    name: n === 60 ? 'ทีมสีแดง' : 'ทีมสีน้ำเงิน',
    shortName: null,
    colorHex: null,
    logoUrl: null,
    createdAt: ts,
    updatedAt: ts,
  }));
  const athletes = [201, 202, 203].map((n) => ({
    id: id(n),
    eventId: id(20),
    teamId: id(n === 202 ? 61 : 60),
    teamName: n === 202 ? 'ทีมสีน้ำเงิน' : 'ทีมสีแดง',
    identifierType: 'student_code',
    studentCode: `ST${n}`,
    fullName: `Athlete ${n}`,
    photoKey: null,
    photoSignedUrl: null,
    isVerified: n === 203,
    rejectionReason: n === 202 ? 'ตรวจสอบชื่ออีกครั้ง' : null,
    consentAt: ts,
    anonymizedAt: null,
    hasActiveEid: n === 203,
    createdAt: ts,
    updatedAt: ts,
  }));
  const paginate = (items: unknown[], limit = 100) => ({
    items,
    pagination: { page: 1, limit, total: items.length, totalPages: 1 },
  });
  let failCreate = false;
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace('/api/v1', '');
    const body = req.postData() ? req.postDataJSON() : {};
    const send = (json: unknown, status = 200) => route.fulfill({ status, json });
    if (path === '/auth/login')
      return send({
        accessToken: 'fixture-access',
        tokenType: 'Bearer',
        expiresIn: 900,
        csrfToken: 'fixture-csrf-token-1234567890',
        user: {
          id: id(10),
          username: 'event-admin',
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
    if (path === '/auth/refresh')
      return send({ error: { code: 'UNAUTHORIZED', message: 'No session' } }, 401);
    if (path === '/users/me/memberships')
      return send({
        items: [
          {
            membershipId: id(30),
            eventId: id(20),
            eventSlug: 'versport-demo',
            eventName: 'Versport Demo',
            institutionName: 'Demo University',
            eventStatus: archived ? 'archived' : 'active',
            role: 'event_admin',
            isActive: true,
            team: null,
            assignedSports: [],
            createdAt: ts,
            updatedAt: ts,
          },
        ],
      });
    const endpoint = path.replace('/e/versport-demo', '');
    if (endpoint === '/settings')
      return send({
        id: id(20),
        slug: 'versport-demo',
        institutionName: 'Demo University',
        name: 'Versport Demo',
        description: '',
        teamLabel: 'ทีม',
        logoUrl: null,
        heroBannerUrl: null,
        faviconUrl: null,
        themeConfig: { schema_version: 1, primary_color: '#1D4ED8', font_family: 'Noto Sans Thai' },
        status: archived ? 'archived' : 'active',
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
    if (req.method() !== 'GET') {
      writes.push({ path: endpoint, body });
      if (/\/teams\/[^/]+\/athletes$/.test(endpoint)) {
        if (failCreate)
          return send({ error: { code: 'CONFLICT', message: 'Duplicate athlete' } }, 409);
        const athlete = {
          ...athletes[0],
          ...body,
          id: id(204),
          teamId: endpoint.split('/')[2],
          isVerified: false,
          hasActiveEid: false,
        };
        athletes.push(athlete);
        return send(athlete, 201);
      }
      const athlete = athletes.find((a) => endpoint.includes(a.id));
      if (endpoint.endsWith('/e-id/reissue') && athlete)
        return send({
          athleteId: athlete.id,
          eventId: id(20),
          teamId: athlete.teamId,
          teamName: athlete.teamName,
          fullName: athlete.fullName,
          studentCode: athlete.studentCode,
          photoSignedUrl: null,
          eIdQrToken: 'fixture-private-eid-token',
        });
      if (endpoint.endsWith('/verify') && athlete) {
        athlete.isVerified = true;
        athlete.hasActiveEid = true;
        return send(athlete);
      }
      if (endpoint.endsWith('/reject') && athlete) {
        athlete.isVerified = false;
        athlete.hasActiveEid = false;
        athlete.rejectionReason = body.reason;
        return send(athlete);
      }
      if (endpoint === '/athletes/bulk-verify') {
        const ids = body.athleteIds as string[];
        athletes
          .filter((a) => ids.includes(a.id))
          .forEach((a) => {
            a.isVerified = true;
            a.hasActiveEid = true;
          });
        return send({ verifiedCount: ids.length, athleteIds: ids });
      }
    }
    if (endpoint === '/athletes')
      return send(
        paginate(
          athletes.filter(
            (a) =>
              (!url.searchParams.get('teamId') || a.teamId === url.searchParams.get('teamId')) &&
              (!url.searchParams.get('isVerified') ||
                String(a.isVerified) === url.searchParams.get('isVerified')) &&
              (!url.searchParams.get('search') ||
                a.fullName.includes(url.searchParams.get('search')!)),
          ),
          20,
        ),
      );
    if (endpoint === '/teams') return send(paginate(teams));
    if (['/news', '/sports', '/venues'].includes(endpoint)) return send(paginate([]));
    if (endpoint === '/matches')
      return send(
        withMatches
          ? [100, 101].map((n) => ({
              id: id(n),
              eventId: id(20),
              divisionId: id(50),
              venueId: null,
              roundNumber: n - 99,
              matchNumber: n - 99,
              stage: null,
              groupName: null,
              startAt: ts,
              durationMinutes: 60,
              scheduledEndAt: null,
              status: 'scheduled',
              isBye: false,
              nextMatchId: null,
              nextSlot: null,
              loserNextMatchId: null,
              loserNextSlot: null,
              resultStatus: 'pending',
              isProvisional: false,
              reportedBy: null,
              verifiedBy: null,
              verifiedAt: null,
              officializedAt: null,
              isUnlocked: false,
              unlockedBy: null,
              unlockedAt: null,
              version: 1,
              entries: [],
              createdAt: ts,
              updatedAt: ts,
            }))
          : [],
      );
    if (/\/matches\/[^/]+\/roster$/.test(endpoint))
      return send({
        matchId: endpoint.split('/')[2],
        eventId: id(20),
        divisionId: id(50),
        sportId: id(40),
        entries: [],
      });
    if (endpoint.endsWith('/check-in/verify-qr'))
      return send({
        eligible: true,
        alreadyCheckedIn: false,
        checkedInAt: null,
        matchId: endpoint.split('/')[2],
        entryId: id(70),
        slot: 1,
        athlete: {
          id: id(203),
          teamId: id(60),
          teamName: 'ทีมสีแดง',
          studentCode: 'ST203',
          fullName: 'Athlete 203',
          isVerified: true,
          photoSignedUrl: null,
        },
      });
    if (endpoint === '/medals')
      return send({ eventId: id(20), cached: false, calculatedAt: ts, standings: [] });
    if (endpoint === '/memberships')
      return send({ items: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } });
    unexpected.push(`${req.method()} ${path}`);
    return send({ error: { code: 'NOT_FOUND', message: path } }, 404);
  });
  await page.goto(
    `/login?returnTo=%2Fe%2Fversport-demo%2Fmanage%2F${withMatches ? 'checkin' : 'athletes'}`,
  );
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('event-admin');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('test-password');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(
    withMatches
      ? page.getByLabel('วางโทเคนจาก QR Digital E-ID')
      : page.getByText('Athlete 201', { exact: true }),
  ).toBeVisible({ timeout: 20000 });
  return {
    writes,
    unexpected,
    failCreate: (value: boolean) => {
      failCreate = value;
    },
  };
}

test('Athlete review clears selection on filters, confirms writes, and protects E-ID replacement', async ({
  page,
}, info) => {
  const service = await installService(page);
  await page.getByLabel('เลือก Athlete 201', { exact: true }).check();
  await page.getByLabel('กรองทีม', { exact: true }).selectOption(id(61));
  await expect(page.getByText('Athlete 201', { exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: /ตรวจรับรองที่เลือก/ })).toBeHidden();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await page.getByLabel('เลือกผู้ที่ยังไม่รับรองในหน้านี้').check();
  await page.getByRole('button', { name: 'ตรวจรับรองที่เลือก (2)' }).click();
  const review = page.getByRole('dialog', { name: 'ตรวจรับรองนักกีฬา', exact: true });
  await expect(review).toContainText('Athlete 201');
  await expect(review).toContainText('Athlete 202');
  expect(service.writes).toHaveLength(0);
  await review.getByRole('button', { name: 'ยืนยันรับรองและออก E-ID' }).click();
  await expect(review).toBeHidden();
  expect(service.writes[0]).toEqual({
    path: '/athletes/bulk-verify',
    body: { athleteIds: [id(201), id(202)] },
  });
  const row = page
    .getByRole('listitem')
    .filter({ has: page.getByText('Athlete 203', { exact: true }) });
  await row.getByRole('button', { name: 'ออก E-ID ใหม่', exact: true }).click();
  const reissue = page.getByRole('dialog', { name: 'ยืนยันออก E-ID ใหม่' });
  await expect(reissue).toContainText('QR เดิมจะใช้เช็กชื่อไม่ได้');
  await reissue.getByRole('button', { name: 'ยกเลิก', exact: true }).click();
  expect(service.writes).toHaveLength(1);
  await row.getByRole('button', { name: 'ออก E-ID ใหม่', exact: true }).click();
  await reissue.getByRole('button', { name: 'ยืนยันออกบัตรใหม่' }).click();
  const card = page.getByRole('dialog', { name: 'บัตรนักกีฬาดิจิทัล (E-ID)' });
  await expect(card.getByRole('link', { name: 'ดาวน์โหลด QR' })).toBeVisible();
  await expect(card.getByLabel('รหัส E-ID')).toBeHidden();
  expect(service.writes.filter((w) => w.path.endsWith('/reissue'))).toHaveLength(1);
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await card.getByRole('button', { name: 'ปิดบัตร', exact: true }).click();
  for (const width of [360, 390, 768, 901, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  expect(service.unexpected).toEqual([]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: info.outputPath('athletes-desktop.png'), fullPage: true });
});

test('Athlete registration requires consent, keeps failed forms, and warns before discarding', async ({
  page,
}) => {
  const service = await installService(page);
  await page.getByRole('button', { name: 'เพิ่มนักกีฬา', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'เพิ่มนักกีฬาเข้าทีม' });
  await form.getByLabel('ทีม', { exact: true }).selectOption(id(60));
  await form.getByLabel('ชื่อ-นามสกุล', { exact: true }).fill('  New Athlete  ');
  await form.getByLabel('รหัสประจำตัว', { exact: true }).fill('  ST204  ');
  const consent = form.getByRole('checkbox');
  await expect(consent).not.toBeChecked();
  await form.getByRole('button', { name: 'บันทึกนักกีฬา' }).click();
  expect(service.writes).toHaveLength(0);
  await consent.check();
  service.failCreate(true);
  await form.getByRole('button', { name: 'บันทึกนักกีฬา' }).click();
  await expect(form.getByRole('button', { name: 'บันทึกนักกีฬา' })).toBeEnabled();
  await expect(form.getByLabel('ชื่อ-นามสกุล', { exact: true })).toHaveValue('  New Athlete  ');
  await form.getByRole('button', { name: 'ยกเลิก', exact: true }).click();
  const discard = page.getByRole('dialog', { name: 'ยังไม่ได้บันทึกนักกีฬา' });
  await expect(discard).toBeVisible();
  await discard.getByRole('button', { name: 'กรอกข้อมูลต่อ' }).click();
  service.failCreate(false);
  await form.getByRole('button', { name: 'บันทึกนักกีฬา' }).click();
  await expect(form).toBeHidden();
  expect(service.writes).toHaveLength(2);
  expect(service.writes[1]).toEqual({
    path: `/teams/${id(60)}/athletes`,
    body: {
      fullName: 'New Athlete',
      studentCode: 'ST204',
      identifierType: 'student_code',
      consentAccepted: true,
    },
  });
  await expect(page.getByText('New Athlete', { exact: true })).toBeVisible();
});

test('Check-in clears verified identity when token or match changes', async ({ page }) => {
  const service = await installService(page, false, true);
  const token = page.getByLabel('วางโทเคนจาก QR Digital E-ID');
  await token.fill('  fixture-first-token  ');
  await page.getByRole('button', { name: 'ตรวจสิทธิ์ E-ID' }).click();
  const confirm = page.getByRole('button', { name: 'ยืนยันเช็กชื่อด้วย QR' });
  await expect(confirm).toBeVisible();
  expect(service.writes.at(-1)).toEqual({
    path: `/matches/${id(100)}/check-in/verify-qr`,
    body: { token: 'fixture-first-token' },
  });
  await token.fill('fixture-second-token');
  await expect(confirm).toBeHidden();
  await page.getByRole('button', { name: 'ตรวจสิทธิ์ E-ID' }).click();
  await expect(confirm).toBeVisible();
  await page.getByLabel('เลือกแมตช์ที่ต้องการเช็กชื่อ').selectOption(id(101));
  await expect(token).toHaveValue('');
  await expect(confirm).toBeHidden();
  expect(service.writes).toHaveLength(2);
  expect(service.unexpected).toEqual([]);
});

test('Archived event allows reading athletes without mutation actions', async ({ page }) => {
  const service = await installService(page, true);
  await expect(page.getByRole('button', { name: 'เพิ่มนักกีฬา', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'ตรวจและรับรอง', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'ออก E-ID ใหม่', exact: true })).toBeHidden();
  expect(service.writes).toEqual([]);
});

test('Athlete single review and correction use exact service payloads and searchable empty state', async ({
  page,
}) => {
  const service = await installService(page);
  const row = page
    .getByRole('listitem')
    .filter({ has: page.getByText('Athlete 201', { exact: true }) });
  await row.getByRole('button', { name: 'ส่งกลับแก้ไข', exact: true }).click();
  const reject = page.getByRole('dialog', { name: 'ส่งข้อมูลกลับแก้ไข' });
  await reject.getByLabel('เหตุผลที่ต้องแก้ไข').fill('  ');
  await expect(reject.getByRole('button', { name: 'ยืนยันส่งกลับแก้ไข' })).toBeDisabled();
  await reject.getByLabel('เหตุผลที่ต้องแก้ไข').fill('  Please correct name  ');
  await reject.getByRole('button', { name: 'ยืนยันส่งกลับแก้ไข' }).click();
  await expect(reject).toBeHidden();
  expect(service.writes[0]).toEqual({
    path: `/athletes/${id(201)}/reject`,
    body: { reason: 'Please correct name' },
  });
  await row.getByRole('button', { name: 'ตรวจและรับรอง' }).click();
  const review = page.getByRole('dialog', { name: 'ตรวจรับรองนักกีฬา', exact: true });
  await expect(review).toContainText('ST201');
  await expect(review).toContainText('บันทึกความยินยอม');
  await review.getByRole('button', { name: 'ยืนยันรับรองและออก E-ID' }).click();
  await expect(review).toBeHidden();
  expect(service.writes[1].path).toBe(`/athletes/${id(201)}/verify`);
  const search = page.getByRole('searchbox', { name: 'ค้นหานักกีฬา' });
  await expect(search).toHaveAttribute('maxlength', '100');
  await search.fill('Not registered');
  await expect(page.getByText('ไม่พบนักกีฬาตามตัวกรอง', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await expect(row).toBeVisible();
  expect(service.unexpected).toEqual([]);
});
