import { expect, test, type Page } from '@playwright/test';
import { auditAccessiblePage } from '../support/accessibility';
import { photoFixture } from '../support/image-fixtures';

// Synthetic HTTP fixtures exercise the real client and its response decoders.
const id = (n: number) => `10000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ts = '2026-12-16T09:00:00.000Z';
async function installService(
  page: Page,
  archived = false,
  withMatches = false,
  cancelled = false,
  withResults = false,
  withDisputes = false,
  withCertificates = false,
  withExports = false,
  withMedia = false,
  withAudit = false,
) {
  const writes: { path: string; body: Record<string, unknown> }[] = [];
  const unexpected: string[] = [];
  const uploadBodies: string[] = [];
  const auditRequests: URL[] = [];
  const mediaItems = [
    {
      id: id(800),
      eventId: id(20),
      matchId: null as string | null,
      newsId: null as string | null,
      fileUrl: 'https://files.example.test/gallery.png',
      caption: 'Opening ceremony',
      category: null as string | null,
      mimeType: 'image/png',
      fileSizeBytes: 100,
      uploadedBy: id(10),
      createdAt: ts,
    },
  ];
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
  const checked = new Set<string>();
  let obsToken = 'fixture-obs-token';
  let exportChecks = 0;
  let exportFailure = false;
  let exportFormat = 'xlsx';
  let exportSportId: string | null = null;
  const exportJob = () => ({
    jobId: id(700),
    eventId: id(20),
    format: exportFormat,
    sportId: exportSportId,
    status: exportChecks === 0 ? 'queued' : exportChecks === 1 ? 'processing' : 'completed',
    isDraft: true,
    fileKey: null,
    requestedByUserId: id(10),
    createdAt: ts,
    completedAt: exportChecks >= 2 ? ts : null,
    error: null,
    downloadUrl:
      exportChecks >= 2 ? `https://files.example.test/report.pdf?version=${exportChecks}` : null,
    expiresInSeconds: exportChecks === 2 ? 1 : 300,
  });
  const certificate = {
    id: id(600),
    eventId: id(20),
    placementId: id(610),
    divisionId: id(50),
    teamId: id(60),
    teamName: 'ทีมสีแดง',
    athleteId: id(203),
    athleteName: 'Athlete 203',
    rank: 1,
    medalType: 'gold',
    verifyCode: 'TESTCERT203',
    pdfReady: false,
    status: 'active',
    issuedAt: ts,
    revokedAt: null as string | null,
    revokedReason: null as string | null,
  };
  const dispute = {
    id: id(500),
    eventId: id(20),
    matchId: id(100),
    teamId: id(60),
    teamName: 'ทีมสีแดง',
    submittedBy: id(10),
    reason: 'Please review the final score',
    status: 'open',
    reviewedBy: null,
    decisionNote: null as string | null,
    submittedAt: ts,
    resolvedAt: null as string | null,
    attachments: [],
    createdAt: ts,
    updatedAt: ts,
  };
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace('/api/v1', '');
    const body =
      req.postData() && req.headers()['content-type']?.includes('application/json')
        ? req.postDataJSON()
        : {};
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
      if (endpoint === '/media' && req.method() === 'POST') {
        const raw = req.postData() ?? '';
        uploadBodies.push(raw);
        const field = (name: string) =>
          new RegExp('name="' + name + '"\\r\\n\\r\\n([^\\r]*)').exec(raw)?.[1] ?? null;
        const item = {
          ...mediaItems[0],
          id: id(801),
          caption: field('caption') ?? '',
          category: field('category'),
          matchId: field('matchId'),
          newsId: field('newsId'),
        };
        mediaItems.push(item);
        return send(item, 201);
      }
      if (
        endpoint.startsWith('/media/') &&
        endpoint.endsWith('/category') &&
        req.method() === 'PATCH'
      ) {
        const item = mediaItems.find((media) => media.id === endpoint.split('/')[2])!;
        item.category = body.category;
        return send(item);
      }
      if (endpoint.startsWith('/media/') && req.method() === 'DELETE') {
        const itemId = endpoint.split('/')[2];
        const index = mediaItems.findIndex((item) => item.id === itemId);
        if (index >= 0) mediaItems.splice(index, 1);
        return send({ softDeleted: true, mediaId: itemId });
      }
      if (endpoint === '/exports') {
        exportFormat = body.format;
        exportSportId = body.sportId ?? null;
        exportChecks = 0;
        return send(exportJob(), 202);
      }
      if (endpoint.endsWith('/certificates/issue'))
        return send({
          divisionId: id(50),
          issuedCount: 0,
          skippedExistingCount: 1,
          certificates: [],
        });
      if (endpoint.endsWith('/certificates/' + id(600) + '/revoke')) {
        certificate.status = 'revoked';
        certificate.revokedAt = ts;
        certificate.revokedReason = body.reason;
        return send(certificate);
      }
      if (endpoint.endsWith('/disputes/' + id(500) + '/review')) {
        dispute.status = body.status;
        dispute.decisionNote = body.decisionNote ?? null;
        if (['upheld', 'dismissed'].includes(body.status)) dispute.resolvedAt = ts;
        return send(dispute);
      }
      if (endpoint.endsWith('/obs-token/rotate')) {
        obsToken = 'fixture-obs-replaced';
        return send({ matchId: id(100), obsOverlayToken: obsToken });
      }
      if (endpoint.endsWith('/check-in/confirm')) {
        const athlete = athletes.find((a) => a.id === body.athleteId) ?? athletes[2]!;
        checked.add(`${endpoint.split('/')[2]}:${athlete.id}`);
        return send({
          rosterId: id(400),
          matchId: endpoint.split('/')[2],
          entryId: id(70),
          slot: 1,
          method: body.method,
          checkedInAt: ts,
          checkedInBy: id(10),
          athlete: {
            id: athlete.id,
            teamId: athlete.teamId,
            teamName: athlete.teamName,
            studentCode: athlete.studentCode,
            fullName: athlete.fullName,
            photoSignedUrl: null,
          },
        });
      }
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
    if (endpoint === '/disputes')
      return send(
        paginate(
          !url.searchParams.get('status') || url.searchParams.get('status') === dispute.status
            ? [dispute]
            : [],
          20,
        ),
      );
    if (endpoint === '/disputes/' + id(500)) return send(dispute);
    if (endpoint === '/teams') return send(paginate(teams));
    if (endpoint === '/audit-logs') {
      auditRequests.push(url);
      const item = {
        id: id(900),
        eventId: id(20),
        userId: id(10),
        actor: { id: id(10), username: 'event-admin', fullName: 'Event Admin' },
        action: 'MATCH_RESULT_VERIFIED',
        targetTable: 'matches',
        targetId: id(100),
        oldValue: { score: 2, detail: 'x'.repeat(500) },
        newValue: { score: 3, break_glass: true },
        reason: 'Reviewed the final score',
        disputeNote: null,
        ipAddress: '127.0.0.1',
        userAgent: 'fixture',
        createdAt: ts,
      };
      return send(
        paginate(
          !url.searchParams.get('action') || url.searchParams.get('action') === item.action
            ? [item]
            : [],
          20,
        ),
      );
    }
    if (endpoint === '/media/categories')
      return send([...new Set(mediaItems.flatMap(({ category }) => (category ? [category] : [])))]);
    if (endpoint === '/media')
      return send(
        paginate(
          mediaItems.filter(
            (item) =>
              (!url.searchParams.get('matchId') ||
                item.matchId === url.searchParams.get('matchId')) &&
              (!url.searchParams.get('category') ||
                item.category === url.searchParams.get('category')) &&
              (!url.searchParams.get('uncategorized') || item.category === null),
          ),
          24,
        ),
      );
    if (endpoint === '/exports/' + id(700)) {
      if (exportFailure)
        return send(
          {
            error: {
              code: 'TEMPORARY_FAILURE',
              message: 'Status temporarily unavailable',
              details: [],
              request_id: 'export-test',
              timestamp: ts,
            },
          },
          503,
        );
      exportChecks++;
      return send(exportJob());
    }
    if (endpoint === '/certificates')
      return send(
        paginate(
          !url.searchParams.get('status') || url.searchParams.get('status') === certificate.status
            ? [certificate]
            : [],
          20,
        ),
      );
    if (endpoint === '/certificates/' + id(600) + '/download')
      return send({
        certificateId: id(600),
        verifyCode: certificate.verifyCode,
        downloadUrl: 'https://files.example.test/certificate.pdf?signed=fixture',
        expiresInSeconds: 300,
      });
    if ((withCertificates || withExports) && endpoint === '/sports')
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
            divisions: [
              {
                id: id(50),
                eventId: id(20),
                sportId: id(40),
                name: 'Open',
                format: 'knockout',
                thirdPlaceRule: 'single',
                scoreType: 'points',
                tieBreakerRules: { schema_version: 1, criteria: ['points'] },
                scoringConfig: null,
                qualificationConfig: null,
                createdAt: ts,
                updatedAt: ts,
              },
            ],
          },
        ]),
      );
    if (
      (withCertificates || withExports) &&
      (endpoint.endsWith('/entries') || endpoint.endsWith('/placements'))
    )
      return send([]);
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
              status: cancelled ? 'cancelled' : 'scheduled',
              isBye: false,
              nextMatchId: null,
              nextSlot: null,
              loserNextMatchId: null,
              loserNextSlot: null,
              resultStatus: 'pending',
              isProvisional: false,
              obsOverlayToken: withResults ? obsToken : undefined,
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
        entries: [
          {
            entryId: id(70),
            slot: 1,
            teamId: id(60),
            teamName: 'ทีมสีแดง',
            checkedInCount: athletes.filter((a) => checked.has(`${endpoint.split('/')[2]}:${a.id}`))
              .length,
            eligibleCount: athletes.length,
            athletes: athletes.map((a) => ({
              athleteId: a.id,
              studentCode: a.studentCode,
              fullName: a.fullName,
              isVerified: a.isVerified,
              roleInEntry: null,
              checkedIn: checked.has(`${endpoint.split('/')[2]}:${a.id}`),
              checkedInAt: checked.has(`${endpoint.split('/')[2]}:${a.id}`) ? ts : null,
              checkedInBy: null,
            })),
          },
        ],
      });
    if (endpoint.endsWith('/check-in/verify-qr')) {
      const token = req.postDataJSON()?.token;
      if (token === 'fixture-invalid-card' || token === 'fixture-not-on-roster') {
        const invalid = token === 'fixture-invalid-card';
        return send(
          {
            error: {
              code: invalid ? 'VALIDATION_FAILED' : 'ATHLETE_NOT_IN_MATCH_ROSTER',
              message: invalid
                ? 'Athlete E-ID QR token signature is invalid or expired'
                : 'Athlete is not registered on the match roster',
              details: [],
              request_id: 'checkin-test',
              timestamp: ts,
            },
          },
          invalid ? 422 : 403,
        );
      }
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
    }
    if (endpoint === '/medals')
      return send({ eventId: id(20), cached: false, calculatedAt: ts, standings: [] });
    if (endpoint === '/memberships')
      return send({ items: [], meta: { page: 1, limit: 100, total: 0, totalPages: 1 } });
    unexpected.push(`${req.method()} ${path}`);
    return send({ error: { code: 'NOT_FOUND', message: path } }, 404);
  });
  await page.goto(
    `/login?returnTo=%2Fe%2Fversport-demo%2Fmanage%2F${withAudit ? 'audit-logs' : withMedia ? 'media' : withExports ? 'exports' : withCertificates ? 'certificates' : withDisputes ? 'disputes' : withResults ? `results%2F${id(100)}` : withMatches ? 'checkin' : 'athletes'}`,
  );
  await expect(page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true })).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('event-admin');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('test-password');
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await expect(
    withAudit
      ? page.getByText('Reviewed the final score', { exact: false })
      : withMedia
        ? page.getByText('Opening ceremony', { exact: true })
        : withExports
          ? page.getByRole('heading', { name: 'ส่งออกผลการแข่งขันและเหรียญ' })
          : withCertificates
            ? page.getByText('TESTCERT203', { exact: true })
            : withDisputes
              ? page.getByText('Please review the final score', { exact: true })
              : withResults
                ? page.getByLabel('ลิงก์สำหรับ OBS')
                : withMatches
                  ? page.getByLabel('เลือกแมตช์ที่ต้องการเช็กชื่อ')
                  : page.getByText('Athlete 201', { exact: true }),
  ).toBeVisible({ timeout: 20000 });
  return {
    writes,
    unexpected,
    auditRequests,
    uploadBodies,
    failExportStatus: (value: boolean) => {
      exportFailure = value;
    },
    readyCertificate: () => {
      certificate.pdfReady = true;
    },
    failCreate: (value: boolean) => {
      failCreate = value;
    },
  };
}

test('Athlete review clears selection on filters, confirms writes, and protects E-ID replacement', async ({
  page,
}, info) => {
  const service = await installService(page);
  await page.setViewportSize({ width: 320, height: 780 });
  const filters = page.getByRole('group', { name: 'สถานะการรับรอง' });
  const roster = page.getByRole('list', { name: 'รายชื่อนักกีฬา' });
  await filters.getByRole('button', { name: 'รับรองแล้ว', exact: true }).click();
  await expect(roster.getByRole('listitem')).toHaveCount(1);
  await expect(roster).toContainText('Athlete 203');
  await filters.getByRole('button', { name: 'ยังไม่รับรอง', exact: true }).click();
  await expect(roster.getByRole('listitem')).toHaveCount(2);
  await expect(roster.getByText('Athlete 203', { exact: true })).toHaveCount(0);
  await filters.getByRole('button', { name: 'ทั้งหมด', exact: true }).click();
  await page.getByLabel('เลือก Athlete 201', { exact: true }).check();
  await page.getByLabel('กรองทีม', { exact: true }).selectOption(id(61));
  await expect(page.getByText('Athlete 201', { exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: /ตรวจรับรองที่เลือก/ })).toBeHidden();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await page.getByLabel('เลือกผู้ที่ยังไม่รับรองในหน้านี้').check();
  const bulkAction = page.getByRole('button', { name: 'ตรวจรับรองที่เลือก (2)' });
  await expect(bulkAction).toBeInViewport();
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
  for (const width of [320, 360, 390, 768, 901, 1280, 1440]) {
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
  await page.setViewportSize({ width: 320, height: 720 });
  const service = await installService(page);
  await page.getByRole('button', { name: 'เพิ่มนักกีฬา', exact: true }).click();
  const form = page.getByRole('dialog', { name: 'เพิ่มนักกีฬาเข้าทีม' });
  await expect(form).toBeVisible();
  expect(await form.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    (await form.boundingBox())!.width + 1,
  );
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

test('Check-in explains invalid cards and missing roster entries separately', async ({ page }) => {
  const service = await installService(page, false, true);
  const token = page.getByLabel('วางโทเคนจาก QR Digital E-ID');
  const verify = page.getByRole('button', { name: 'ตรวจสิทธิ์ E-ID' });
  const error = page.getByRole('main').getByRole('alert');
  await token.fill('fixture-invalid-card');
  await verify.click();
  await expect(error).toContainText('ใช้ QR จากบัตร E-ID ใบล่าสุด');
  await token.fill('fixture-not-on-roster');
  await verify.click();
  await expect(error).toContainText('ไม่พบนักกีฬาในรายชื่อแมตช์นี้');
  await expect(page.getByRole('button', { name: 'ยืนยันเช็กชื่อด้วย QR' })).toBeHidden();
  expect(service.writes).toHaveLength(2);
  expect(service.unexpected).toEqual([]);
});

test('Check-in searches rosters and confirms manual check-in without changing the match', async ({
  page,
}, info) => {
  const service = await installService(page, false, true);
  await expect(page.getByRole('group', { name: 'ภาพรวมการเช็กชื่อแมตช์นี้' })).toBeVisible();
  const search = page.getByRole('searchbox', { name: 'ค้นหานักกีฬาในแมตช์' });
  await search.fill('unknown athlete');
  await expect(page.getByText('ไม่พบนักกีฬาตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await search.fill('ST201');
  await expect(page.getByRole('button', { name: 'เช็กชื่อด้วยมือ', exact: true })).toBeHidden();
  await search.fill('ST203');
  await page.getByRole('button', { name: 'เช็กชื่อด้วยมือ', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'ยืนยันเช็กชื่อด้วยมือ' });
  await expect(dialog).toContainText('Athlete 203');
  expect(service.writes).toHaveLength(0);
  await dialog.getByRole('button', { name: 'กลับไปตรวจรายชื่อ' }).click();
  await page.getByRole('button', { name: 'เช็กชื่อด้วยมือ', exact: true }).click();
  await dialog.getByRole('button', { name: 'ยืนยันเช็กชื่อ', exact: true }).click();
  await expect(dialog).toBeHidden();
  expect(service.writes).toEqual([
    {
      path: `/matches/${id(100)}/check-in/confirm`,
      body: { method: 'manual', athleteId: id(203) },
    },
  ]);
  await expect(page.getByRole('button', { name: 'เช็กชื่อด้วยมือ', exact: true })).toBeHidden();
  await page.getByLabel('กรองสถานะเช็กชื่อ').selectOption('pending');
  await expect(page.getByText('ไม่พบนักกีฬาตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  const token = page.getByLabel('วางโทเคนจาก QR Digital E-ID');
  await token.fill('short');
  await expect(page.getByRole('button', { name: 'ตรวจสิทธิ์ E-ID' })).toBeDisabled();
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('checkin.png'), fullPage: true, scale: 'css' });
  expect(service.unexpected).toEqual([]);
});

test('Check-in confirms a verified QR with the trimmed token and clears the identity', async ({
  page,
}) => {
  const service = await installService(page, false, true);
  await page.getByLabel('วางโทเคนจาก QR Digital E-ID').fill('  fixture-eid-token  ');
  await page.getByRole('button', { name: 'ตรวจสิทธิ์ E-ID' }).click();
  await page.getByRole('button', { name: 'ยืนยันเช็กชื่อด้วย QR' }).click();
  await expect(page.getByText('เช็กชื่อ Athlete 203 (ทีมสีแดง) สำเร็จแล้ว')).toBeVisible();
  await expect(page.getByLabel('วางโทเคนจาก QR Digital E-ID')).toHaveValue('');
  expect(service.writes.at(-1)).toEqual({
    path: `/matches/${id(100)}/check-in/confirm`,
    body: { method: 'qr', token: 'fixture-eid-token' },
  });
  expect(service.writes).toHaveLength(2);
});

test('Check-in keeps cancelled matches and archived events readonly', async ({ page }) => {
  const cancelled = await installService(page, false, true, true);
  await expect(page.getByText('แมตช์นี้ยกเลิกแล้ว ไม่สามารถเช็กชื่อได้')).toBeVisible();
  await expect(page.getByRole('button', { name: 'เช็กชื่อด้วยมือ', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'ตรวจสิทธิ์ E-ID' })).toBeHidden();
  expect(cancelled.writes).toEqual([]);
  await page.unroute('**/api/v1/**');
  const archived = await installService(page, true, true);
  await expect(page.getByRole('button', { name: 'เช็กชื่อด้วยมือ', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'ตรวจสิทธิ์ E-ID' })).toBeHidden();
  expect(archived.writes).toEqual([]);
});

test('Results OBS copy failures remain visible and token replacement requires confirmation', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error('Denied')) },
    }),
  );
  const service = await installService(page, false, true, false, true);
  await page.getByRole('button', { name: 'คัดลอกลิงก์ OBS', exact: true }).click();
  await expect(page.getByText('คัดลอกไม่สำเร็จ กรุณาคัดลอกจากช่องลิงก์ด้วยตนเอง')).toBeVisible();
  await expect(page.getByText('คัดลอกลิงก์ OBS Overlay แล้ว', { exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'เปลี่ยนลิงก์ OBS', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'ยืนยันเปลี่ยนลิงก์ OBS' });
  await dialog.getByRole('button', { name: 'ยกเลิก', exact: true }).click();
  expect(service.writes).toEqual([]);
  await page.getByRole('button', { name: 'เปลี่ยนลิงก์ OBS', exact: true }).click();
  await dialog.getByRole('button', { name: 'ยืนยันเปลี่ยนลิงก์', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByLabel('ลิงก์สำหรับ OBS')).toHaveValue(/fixture-obs-replaced$/);
  expect(service.writes).toHaveLength(1);
  expect(service.unexpected).toEqual([]);
});

test('Disputes validate evidence, filter status and require confirmation for a final decision', async ({
  page,
}, info) => {
  const service = await installService(page, false, true, false, false, true);
  await Promise.all([
    page.waitForRequest(
      (req) => req.method() === 'GET' && new URL(req.url()).searchParams.get('teamId') === id(60),
    ),
    page.getByLabel('กรองทีมผู้ยื่นคำร้อง').selectOption(id(60)),
  ]);
  await page.getByLabel('กรองตามสถานะคำประท้วง').selectOption('dismissed');
  await expect(page.getByText('ไม่พบคำร้องตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  await page.getByRole('button', { name: 'ตรวจสอบและพิจารณา' }).click();
  const detail = page.getByRole('dialog', { name: 'รายละเอียดและพิจารณาคำประท้วง' });
  await expect(detail.getByLabel('ผลการพิจารณา')).toHaveValue('under_review');
  await detail.getByLabel('แนบไฟล์หลักฐานเพิ่มเติม').setInputFiles({
    name: 'oversized.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await expect(detail.getByText('หลักฐานต้องมีข้อมูลและมีขนาดไม่เกิน 5 MB')).toBeVisible();
  expect(service.writes).toEqual([]);
  await detail.getByLabel('ผลการพิจารณา').selectOption('dismissed');
  const note = detail.getByRole('textbox', { name: 'หมายเหตุคำตัดสิน (บังคับอย่างน้อย 5 ตัวอักษร)' });
  await note.fill('   ');
  await expect(detail.getByRole('button', { name: 'บันทึกคำพิจารณา' })).toBeDisabled();
  await note.fill('  Reviewed evidence and dismissed  ');
  await detail.locator('form').getByRole('button', { name: 'ปิด', exact: true }).click();
  await page
    .getByRole('dialog', { name: 'ยังไม่ได้บันทึกหมายเหตุ' })
    .getByRole('button', { name: 'แก้ไขต่อ' })
    .click();
  await expect(note).toHaveValue('  Reviewed evidence and dismissed  ');
  await detail.getByRole('button', { name: 'บันทึกคำพิจารณา' }).click();
  const confirm = page.getByRole('dialog', { name: 'ยืนยันปิดคำร้อง' });
  expect(service.writes).toEqual([]);
  await confirm.getByRole('button', { name: 'กลับไปตรวจคำร้อง' }).click();
  await expect(note).toHaveValue('  Reviewed evidence and dismissed  ');
  await detail.getByRole('button', { name: 'บันทึกคำพิจารณา' }).click();
  await confirm.getByRole('button', { name: 'ยืนยันคำตัดสิน' }).click();
  await expect(detail.getByLabel('ผลการพิจารณา')).toBeHidden();
  expect(service.writes).toEqual([
    {
      path: `/disputes/${id(500)}/review`,
      body: { status: 'dismissed', decisionNote: 'Reviewed evidence and dismissed' },
    },
  ]);
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('dispute-detail.png'), scale: 'css' });
  expect(service.unexpected).toEqual([]);
});

test('Disputes in archived events expose details without review or upload actions', async ({
  page,
}) => {
  const service = await installService(page, true, true, false, false, true);
  await page.getByRole('button', { name: 'ดูรายละเอียดคำร้อง' }).click();
  const detail = page.getByRole('dialog', { name: 'รายละเอียดและพิจารณาคำประท้วง' });
  await expect(detail.getByText('Please review the final score')).toBeVisible();
  await expect(detail.getByLabel('แนบไฟล์หลักฐานเพิ่มเติม')).toBeHidden();
  await expect(detail.getByLabel('ผลการพิจารณา')).toBeHidden();
  expect(service.writes).toEqual([]);
});

test('Certificates confirm issuance, refresh PDF readiness, download explicitly and revoke with a reason', async ({
  page,
}, info) => {
  const service = await installService(page, false, false, false, false, false, true);
  const issue = page.getByRole('button', { name: 'ออกเกียรติบัตรทั้งรุ่น', exact: true });
  await expect(issue).toBeDisabled();
  await page.getByLabel('เลือกรุ่นการแข่งขัน', { exact: true }).selectOption(id(50));
  await issue.click();
  const issueDialog = page.getByRole('dialog', { name: 'ยืนยันออกเกียรติบัตรทั้งรุ่น' });
  await expect(issueDialog).toContainText('Football · Open');
  expect(service.writes).toEqual([]);
  await issueDialog.getByRole('button', { name: 'ยืนยันออกเกียรติบัตร', exact: true }).click();
  await expect(issueDialog).toBeHidden();
  expect(service.writes[0].path).toBe(`/divisions/${id(50)}/certificates/issue`);
  await expect(page.getByRole('button', { name: 'ดาวน์โหลด PDF', exact: true })).toBeDisabled();
  service.readyCertificate();
  await page.getByRole('button', { name: 'อัปเดตรายการและสถานะ PDF' }).click();
  await page.getByRole('button', { name: 'ดาวน์โหลด PDF', exact: true }).click();
  const download = page.getByRole('dialog', { name: 'ดาวน์โหลดเกียรติบัตร PDF' });
  await expect(download.getByRole('link', { name: 'เปิด PDF เพื่อดาวน์โหลด' })).toHaveAttribute(
    'href',
    'https://files.example.test/certificate.pdf?signed=fixture',
  );
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'เพิกถอน', exact: true }).click();
  const revoke = page.getByRole('dialog', { name: 'ยืนยันเพิกถอนเกียรติบัตร' });
  const reason = revoke.getByRole('textbox');
  await reason.fill('   ');
  await expect(revoke.getByRole('button', { name: 'ยืนยันเพิกถอน', exact: true })).toBeDisabled();
  await reason.fill('  Certificate withdrawn  ');
  await revoke.getByRole('button', { name: 'ยืนยันเพิกถอน', exact: true }).click();
  await expect(revoke).toBeHidden();
  expect(service.writes.at(-1)).toEqual({
    path: `/certificates/${id(600)}/revoke`,
    body: { reason: 'Certificate withdrawn' },
  });
  await expect(page.getByRole('button', { name: 'ดาวน์โหลด PDF', exact: true })).toBeHidden();
  await page.getByLabel('สถานะเกียรติบัตร', { exact: true }).selectOption('active');
  await expect(page.getByText('ไม่พบเกียรติบัตรตามตัวกรอง')).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({
    path: info.outputPath('certificates.png'),
    fullPage: true,
    scale: 'css',
  });
  expect(service.unexpected).toEqual([]);
});

test('Certificates in archived events allow viewing without issuing or revoking', async ({
  page,
}) => {
  const service = await installService(page, true, false, false, false, false, true);
  await expect(page.getByRole('button', { name: 'ออกเกียรติบัตรทั้งรุ่น', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'เพิกถอน', exact: true })).toBeHidden();
  await expect(
    page.getByText('หน้าตรวจสอบเกียรติบัตรสาธารณะยังไม่เปิดให้บริการ', { exact: false }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'หน้าตรวจสอบ', exact: true })).toBeHidden();
  expect(service.writes).toEqual([]);
});

test('Exports track jobs, recover status errors and renew expired download links without submitting again', async ({
  page,
}, info) => {
  const service = await installService(page, false, false, false, false, false, false, true);
  await page.getByLabel('รูปแบบไฟล์', { exact: true }).selectOption('pdf');
  await page.getByLabel('ขอบเขตชนิดกีฬา', { exact: true }).selectOption(id(40));
  await page.getByRole('button', { name: 'สั่งสร้างรายงาน PDF' }).click();
  await expect(page.getByText('อยู่ในคิว', { exact: true })).toBeVisible();
  expect(service.writes).toEqual([{ path: '/exports', body: { format: 'pdf', sportId: id(40) } }]);
  await expect(page.getByText('กำลังสร้างไฟล์', { exact: true })).toBeVisible({ timeout: 10000 });
  service.failExportStatus(true);
  await page.getByRole('button', { name: 'ตรวจสอบสถานะ', exact: true }).click();
  await expect(page.getByText('หยุดติดตามอัตโนมัติชั่วคราว', { exact: false })).toBeVisible();
  service.failExportStatus(false);
  await page.getByRole('button', { name: 'ตรวจสอบสถานะ', exact: true }).click();
  await expect(page.getByRole('link', { name: 'ดาวน์โหลดไฟล์', exact: true })).toBeVisible();
  await expect(page.getByText('ลิงก์ดาวน์โหลดหมดอายุแล้ว กดขอลิงก์ดาวน์โหลดใหม่')).toBeVisible({
    timeout: 5000,
  });
  await expect(page.getByRole('link', { name: 'ดาวน์โหลดไฟล์', exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'ขอลิงก์ดาวน์โหลดใหม่' }).click();
  await expect(page.getByRole('link', { name: 'ดาวน์โหลดไฟล์', exact: true })).toHaveAttribute(
    'href',
    'https://files.example.test/report.pdf?version=3',
  );
  await expect(page.getByText('ฉบับร่าง · DRAFT', { exact: true })).toBeVisible();
  expect(service.writes).toHaveLength(1);
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('exports.png'), fullPage: true, scale: 'css' });
  expect(service.unexpected).toEqual([]);
});

test('Exports do not create reports in archived events', async ({ page }) => {
  const service = await installService(page, true, false, false, false, false, false, true);
  await expect(page.getByRole('button', { name: 'สั่งสร้างรายงาน XLSX' })).toBeDisabled();
  await expect(page.getByLabel('ขอบเขตชนิดกีฬา')).toBeDisabled();
  expect(service.writes).toEqual([]);
});

test('Media validates files, previews an upload, filters server data and confirms deletion', async ({
  page,
}, info) => {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+8jQAAAAASUVORK5CYII=',
    'base64',
  );
  await page.route('https://files.example.test/**', (route) =>
    route.fulfill({ contentType: 'image/png', body: png }),
  );
  const service = await installService(page, false, true, false, false, false, false, false, true);
  const file = page.getByLabel('เลือกไฟล์รูปภาพ (PNG / JPEG / WebP)');
  await file.setInputFiles({
    name: 'fake.png',
    mimeType: 'image/png',
    buffer: Buffer.from('<svg>fake</svg>'),
  });
  await expect(page.getByText('เนื้อหาไฟล์ไม่ตรงกับชนิดที่เลือก')).toBeVisible();
  await expect(page.getByRole('button', { name: 'อัปโหลดภาพ', exact: true })).toBeDisabled();
  await file.setInputFiles({
    name: 'large.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
  });
  await expect(page.getByText('ภาพต้องมีข้อมูลและมีขนาดไม่เกิน 2 MB')).toBeVisible();
  expect(service.writes).toEqual([]);
  await file.setInputFiles({ name: 'activity.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByRole('img', { name: 'ภาพตัวอย่างก่อนอัปโหลด' })).toBeVisible();
  await page.getByLabel('คำบรรยายภาพ (ไม่บังคับ)').fill('  Final match photo  ');
  await page.getByLabel('หมวดภาพ', { exact: true }).selectOption('new');
  await page.getByLabel('ชื่อหมวดใหม่').fill('ฟุตบอล');
  await page.getByLabel('ผูกกับแมตช์ (ไม่บังคับ)').selectOption(id(100));
  await page.getByRole('button', { name: 'อัปโหลดภาพ', exact: true }).click();
  await expect(page.getByText('Final match photo', { exact: true })).toBeVisible();
  expect(service.uploadBodies).toHaveLength(1);
  expect(service.uploadBodies[0]).toContain('filename="activity.png"');
  expect(service.uploadBodies[0]).toContain('name="caption"\r\n\r\nFinal match photo');
  expect(service.uploadBodies[0]).toContain(`name="matchId"\r\n\r\n${id(100)}`);
  expect(service.uploadBodies[0]).toContain('name="category"\r\n\r\nฟุตบอล');
  await page.getByLabel('กรองภาพตามหมวด').selectOption('category:ฟุตบอล');
  await expect(page.getByText('Opening ceremony', { exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'เปลี่ยนหมวด', exact: true }).click();
  const categoryDialog = page.getByRole('dialog', { name: 'เปลี่ยนหมวดภาพ' });
  await categoryDialog.getByLabel('หมวดภาพ', { exact: true }).selectOption('new');
  await categoryDialog.getByLabel('ชื่อหมวดใหม่').fill('รอบชิงชนะเลิศ');
  await categoryDialog.getByRole('button', { name: 'บันทึกหมวดภาพ' }).click();
  await expect(page.getByText('บันทึกหมวดภาพแล้ว')).toBeVisible();
  await expect(page.getByText('ไม่พบภาพตามตัวกรอง')).toBeVisible();
  expect(service.writes.at(-1)).toEqual({
    path: `/media/${id(801)}/category`,
    body: { category: 'รอบชิงชนะเลิศ' },
  });
  await page.getByLabel('กรองภาพตามหมวด').selectOption('category:รอบชิงชนะเลิศ');
  await expect(page.getByText('Final match photo', { exact: true })).toBeVisible();
  await expect(file).toHaveValue('');
  await page.getByLabel('กรองภาพตามแมตช์').selectOption(id(100));
  await expect(page.getByText('Opening ceremony', { exact: true })).toBeHidden();
  await page.getByRole('button', { name: 'ลบภาพ', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'ยืนยันลบภาพจากคลังสื่อ' });
  await expect(dialog).toContainText('Final match photo');
  expect(service.writes).toHaveLength(2);
  await dialog.getByRole('button', { name: 'เก็บภาพไว้' }).click();
  await page.getByRole('button', { name: 'ลบภาพ', exact: true }).click();
  await dialog.getByRole('button', { name: 'ยืนยันลบภาพ', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('ไม่พบภาพตามตัวกรอง')).toBeVisible();
  expect(service.writes.at(-1)?.path).toBe(`/media/${id(801)}`);
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('media.png'), fullPage: true, scale: 'css' });
  expect(service.unexpected).toEqual([]);
});

test('Media compresses a large photo before sending the multipart upload', async ({ page }) => {
  const service = await installService(page, false, true, false, false, false, false, false, true);
  const file = page.getByLabel('เลือกไฟล์รูปภาพ (PNG / JPEG / WebP)');
  // Correct magic bytes alone do not make an image decodable.
  await file.setInputFiles({
    name: 'broken.png',
    mimeType: 'image/png',
    buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]),
  });
  await expect(page.getByText('เปิดภาพไม่ได้ กรุณาเลือกไฟล์ภาพที่สมบูรณ์')).toBeVisible();
  await expect(page.getByRole('button', { name: 'อัปโหลดภาพ', exact: true })).toBeDisabled();
  const photo = await photoFixture(page);
  expect(photo.buffer.length).toBeGreaterThan(300_000);
  expect(photo.buffer.length).toBeLessThan(2 * 1024 * 1024);
  await file.setInputFiles(photo);
  const preview = page.getByRole('img', { name: 'ภาพตัวอย่างก่อนอัปโหลด' });
  await expect(preview).toBeVisible();
  const optimized = await preview.evaluate(async (element: HTMLImageElement) => {
    await element.decode();
    const blob = await (await fetch(element.src)).blob();
    return {
      bytes: blob.size,
      type: blob.type,
      width: element.naturalWidth,
      height: element.naturalHeight,
    };
  });
  expect(optimized.bytes).toBeLessThanOrEqual(300_000);
  expect(optimized.bytes).toBeLessThan(photo.buffer.length);
  expect(optimized.type).toBe('image/webp');
  expect(optimized.width).toBeLessThanOrEqual(1920);
  expect(optimized.width / optimized.height).toBeCloseTo(2);
  await expect(page.getByText(/ลดลง \d+%/)).toBeVisible();
  await page.getByRole('button', { name: 'อัปโหลดภาพ', exact: true }).click();
  await expect(file).toHaveValue('');
  expect(service.uploadBodies).toHaveLength(1);
  expect(service.uploadBodies[0]).toContain('filename="event-photo.webp"');
  expect(service.uploadBodies[0]).toContain('Content-Type: image/webp');
  expect(service.unexpected).toEqual([]);
});

test('Media in archived events exposes images without upload or delete', async ({ page }) => {
  const service = await installService(page, true, false, false, false, false, false, false, true);
  await expect(page.getByRole('button', { name: 'อัปโหลดภาพ', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'ลบภาพ', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: 'เปลี่ยนหมวด', exact: true })).toBeHidden();
  expect(service.writes).toEqual([]);
});

test('Audit logs send exact action codes, preserve Thai end dates and block invalid filters', async ({
  page,
}, info) => {
  const service = await installService(
    page,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
  );
  const action = page.getByLabel('เลือก Action ด่วน', { exact: true });
  await Promise.all([
    page.waitForRequest(
      (req) => new URL(req.url()).searchParams.get('action') === 'MATCH_RESULT_VERIFIED',
    ),
    action.selectOption('MATCH_RESULT_VERIFIED'),
  ]);
  await page.getByLabel('ตั้งแต่วันที่', { exact: true }).fill('2026-12-16');
  await Promise.all([
    page.waitForRequest(
      (req) => new URL(req.url()).searchParams.get('to') === '2026-12-16T23:59:59.999+07:00',
    ),
    page.getByLabel('ถึงวันที่', { exact: true }).fill('2026-12-16'),
  ]);
  expect(service.auditRequests.at(-1)?.searchParams.get('from')).toBe('2026-12-16T00:00:00+07:00');
  await page.getByLabel('ถึงวันที่', { exact: true }).fill('2026-12-15');
  await expect(page.getByRole('button', { name: 'รีเฟรช', exact: true })).toBeDisabled();
  await expect(page.getByText('วันที่เริ่มต้นต้องไม่เกินวันที่สิ้นสุด', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'ล้างตัวกรอง', exact: true }).click();
  const target = page.getByLabel('รหัสรายการที่เปลี่ยนแปลง', { exact: true });
  await target.fill('invalid-uuid');
  await expect(target).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('button', { name: 'รีเฟรช', exact: true })).toBeDisabled();
  await target.clear();
  await page.getByRole('button', { name: id(100), exact: true }).click();
  await expect(target).toHaveValue(id(100));
  await page.getByLabel('กรองตามผู้ดำเนินการ').selectOption(id(10));
  await page.getByText('ดูรายละเอียดข้อมูลก่อน / หลัง', { exact: true }).click();
  await expect(page.getByText('ค่าเดิม (Old Value)')).toBeVisible();
  await expect(page.getByText('ค่าใหม่ (New Value)')).toBeVisible();
  for (const width of [360, 390, 768, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  expect((await auditAccessiblePage(page)).violations).toEqual([]);
  await page.screenshot({ path: info.outputPath('audit-logs.png'), fullPage: true, scale: 'css' });
  expect(service.writes).toEqual([]);
  expect(service.unexpected).toEqual([]);
});

test('Audit logs retain read access in archived events', async ({ page }) => {
  const service = await installService(
    page,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
  );
  await expect(page.getByText('Reviewed the final score', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'รีเฟรช', exact: true })).toBeEnabled();
  expect(service.writes).toEqual([]);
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

test('Check-in decodes a camera frame, releases the track and waits for confirmation', async ({
  page,
}) => {
  const qr = require(
    require.resolve('qrcode', { paths: [require.resolve('../../../apps/web/package.json')] }),
  );
  const source = await qr.toDataURL('fixture-eid-token', { width: 360, margin: 4 });
  await page.addInitScript((url: string) => {
    Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
      value: async () => {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 480;
        const ctx = canvas.getContext('2d')!;
        const stream = canvas.captureStream(10);
        const track = stream.getVideoTracks()[0]!;
        const draw = () => {
          if (track.readyState === 'ended') {
            document.documentElement.dataset.cameraStopped = 'yes';
            return;
          }
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, 480, 480);
          ctx.drawImage(image, 60, 60);
          setTimeout(draw, 100);
        };
        draw();
        return stream;
      },
    });
  }, source);
  const service = await installService(page, false, true);
  await page.getByRole('button', { name: 'เปิดกล้องสแกน QR' }).click();
  await expect(page.getByRole('button', { name: 'ยืนยันเช็กชื่อด้วย QR' })).toBeVisible({
    timeout: 10000,
  });
  await expect(page.locator('html')).toHaveAttribute('data-camera-stopped', 'yes');
  expect(service.writes).toEqual([
    { path: `/matches/${id(100)}/check-in/verify-qr`, body: { token: 'fixture-eid-token' } },
  ]);
});
