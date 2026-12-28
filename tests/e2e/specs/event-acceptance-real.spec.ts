import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

// Creates new events and exercises four real accounts. Use a disposable local seed only.
const baseURL = process.env.ACCEPTANCE_WEB_URL;
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const staffPassword = process.env.SEED_STAFF_PASSWORD;
test.skip(
  process.env.ALLOW_LOCAL_COMPETITION_TEST !== '1' || !baseURL || !adminPassword || !staffPassword,
  'Requires a disposable local web/API/worker stack',
);
test.use({ baseURL, trace: 'off', video: 'off', screenshot: 'off' });

test('real event from private setup through scoring, dispute, standings and reports', async ({
  request,
  page,
  browser,
}) => {
  test.setTimeout(120_000);
  expect(new URL(baseURL!).hostname).toMatch(/^(localhost|127\.0\.0\.1)$/);
  const slug = 'accept-' + randomUUID().slice(0, 8);
  const tenant = '/e/' + slug;
  const publicPath = '/public' + tenant;
  function client(token?: string) {
    return async (path: string, method = 'GET', data?: object, denied?: number) => {
      const response = await request.fetch('/api/v1' + path, {
        method,
        data,
        maxRedirects: 0,
        headers: token ? { authorization: 'Bearer ' + token } : {},
      });
      const json = response.headers()['content-type']?.includes('json')
        ? await response.json()
        : undefined;
      const label =
        method +
        ' ' +
        path +
        ' ' +
        response.status() +
        ' ' +
        (json?.error?.code ?? '') +
        ' ' +
        (json?.error?.message ?? '');
      if (denied) expect(response.status(), label).toBe(denied);
      else expect(response.ok(), label).toBe(true);
      return json ?? (await response.text());
    };
  }
  const anonymous = client();
  const login = (identifier: string) =>
    anonymous('/auth/login', 'POST', {
      identifier,
      password: identifier === 'superadmin' ? adminPassword : staffPassword,
    });
  const [rootGrant, adminGrant, managerGrant, scorerGrant] = await Promise.all(
    ['superadmin', 'eventadmin', 'teammanager', 'scorekeeper'].map(login),
  );
  const root = client(rootGrant.accessToken);
  const admin = client(adminGrant.accessToken);
  const manager = client(managerGrant.accessToken);
  const scorer = client(scorerGrant.accessToken);
  const create = (path: string, body: object) => admin(tenant + path, 'POST', body);
  const event =
    await test.step('Account update, private event approval and role boundaries', async () => {
      const previous = await admin('/users/me');
      try {
        await admin('/users/me', 'PATCH', { fullName: 'เจ้าหน้าที่ตรวจรับ ' + slug });
        expect((await admin('/users/me')).fullName).toBe('เจ้าหน้าที่ตรวจรับ ' + slug);
      } finally {
        await admin('/users/me', 'PATCH', { fullName: previous.fullName });
      }
      const created = await root('/admin/events', 'POST', {
        slug,
        name: 'ทดสอบ ' + slug,
        institutionName: 'สนามทดสอบ',
        isPublic: false,
        initialEventAdminUserId: previous.id,
      });
      await root('/admin/events/' + created.id + '/status', 'PATCH', { status: 'active' });
      await anonymous(publicPath, 'GET', undefined, 404);
      await admin('/admin/reports/overview', 'GET', undefined, 403);
      return created;
    });
  const venue = await create('/venues', { name: 'สนามตรวจรับ' });
  const sport = await create('/sports', {
    name: 'ฟุตบอล',
    slug: 'football',
    defaultVenueId: venue.id,
  });
  const teams: { id: string }[] = [];
  for (const name of ['Blue', 'Red', 'Gold', 'Green']) teams.push(await create('/teams', { name }));
  const own = teams[0]!.id;
  await create('/memberships', { role: 'team_manager', username: 'teammanager', teamId: own });
  await create('/memberships', {
    role: 'scorekeeper',
    username: 'scorekeeper',
    sportIds: [sport.id],
  });
  const athlete = await manager(tenant + '/teams/' + own + '/athletes', 'POST', {
    studentCode: 'TEST001',
    fullName: 'นักกีฬาทดสอบ',
    consentAccepted: true,
  });
  await admin(tenant + '/athletes/' + athlete.id + '/verify', 'PATCH');
  const quiz =
    await test.step('Individual academic registration with a verified athlete', async () => {
      const academic = await create('/sports', {
        name: 'ตอบปัญหาวิชาการ',
        slug: 'quiz',
        competitionTrack: 'academic',
        sportCategory: 'individual',
      });
      expect(academic.competitionTrack).toBe('academic');
      const division = await create('/sports/' + academic.id + '/divisions', {
        name: 'ทักษะวิชาการ',
        format: 'ranking',
        scoreType: 'points',
      });
      const entry = await create('/divisions/' + division.id + '/entries', {
        teamId: own,
        athleteId: athlete.id,
      });
      expect(entry.teamId).toBe(own);
      return { division, entry };
    });
  async function schedule(format: string, count: number, offset: number) {
    const division = await create('/sports/' + sport.id + '/divisions', {
      name: 'รุ่น ' + format,
      format,
      scoreType: 'points',
      thirdPlaceRule: 'shared',
    });
    const path = '/divisions/' + division.id;
    const entries: { id: string }[] = [];
    for (let i = 0; i < count; i++)
      entries.push(await create(path + '/entries', { teamId: teams[i]!.id, seedNumber: i + 1 }));
    const start = Date.now() + offset * 86400000;
    const body = {
      durationMinutes: 20,
      minRestMinutes: 5,
      venueWindows: [
        {
          venueId: venue.id,
          startAt: new Date(start).toISOString(),
          endAt: new Date(start + 8 * 3600000).toISOString(),
        },
      ],
    };
    const preview = await create(path + '/auto-schedule/preview', body);
    expect(preview.totalMatches).toBe(
      format === 'round_robin' ? (count * (count - 1)) / 2 : count - 1,
    );
    const committed = await create(path + '/auto-schedule/commit', body);
    expect(committed.createdMatchIds).toHaveLength(preview.totalMatches);
    for (const row of committed.matches) {
      expect(row.venueId).toBe(venue.id);
      expect(Date.parse(row.startAt)).toBeGreaterThanOrEqual(start);
    }
    return { path, division, entries, ids: committed.createdMatchIds as string[] };
  }
  const league = await test.step('Preview and commit a round robin schedule', () =>
    schedule('round_robin', 2, 1));
  const cup = await test.step('Create two semi-finals and a final', () =>
    schedule('knockout', 4, 2));
  const target = tenant + '/matches/' + league.ids[0];
  const roster = tenant + '/entries/' + league.entries[0].id + '/athletes';
  const opponentId =
    await test.step('Private roster, Digital E-ID and duplicate check-in', async () => {
      await manager(roster, 'POST', { athleteId: athlete.id });
      const opponent = await create('/teams/' + teams[1]!.id + '/athletes', {
        studentCode: 'TEST002',
        fullName: 'นักกีฬาทดสอบทีมแดง',
        consentAccepted: true,
      });
      await admin(tenant + '/athletes/' + opponent.id + '/verify', 'PATCH');
      await create('/entries/' + league.entries[1].id + '/athletes', { athleteId: opponent.id });
      const card = await manager(tenant + '/teams/' + own + '/athletes/' + athlete.id + '/e-id');
      const qr = { token: card.eIdQrToken };
      const eligible = await admin(target + '/check-in/verify-qr', 'POST', qr);
      expect(eligible.eligible).toBe(true);
      const confirmation = await admin(target + '/check-in/confirm', 'POST', {
        ...qr,
        method: 'qr',
      });
      expect(confirmation.athlete.id).toBe(athlete.id);
      await admin(target + '/check-in/confirm', 'POST', { ...qr, method: 'qr' }, 409);
      const status = await admin(target + '/roster');
      expect(
        status.entries.find((row: { teamId: string }) => row.teamId === own).checkedInCount,
      ).toBe(1);
      return opponent.id as string;
    });
  await test.step('Event Admin signs in and persists a Theme Studio change', async () => {
    const theme = tenant + '/manage/theme';
    await page.goto('/login?returnTo=' + encodeURIComponent(theme));
    await page.getByLabel('บัญชีผู้ใช้').fill('eventadmin');
    await page.getByLabel('รหัสผ่าน', { exact: true }).fill(staffPassword!);
    await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
    await expect(page).toHaveURL(theme);
    await page.locator('#theme-brand').fill('#265A82');
    await page.getByRole('button', { name: 'บันทึกการเปลี่ยนแปลง', exact: true }).click();
    await expect(page.getByText('บันทึกอัตลักษณ์และธีมเรียบร้อยแล้ว')).toBeVisible();
    expect((await admin(tenant + '/settings')).themeConfig.primary_color.toUpperCase()).toBe(
      '#265A82',
    );
  });
  await test.step('Publish news and bracket, confirm public visibility and team scope', async () => {
    const article = await create('/news', {
      slug: 'opening',
      title: 'ข่าวเปิดงาน ' + slug,
      content: 'เปิดการแข่งขันแล้ว',
      status: 'draft',
    });
    await admin(tenant + '/settings', 'PATCH', { isPublic: true });
    expect((await anonymous(publicPath)).themeConfig.primary_color.toUpperCase()).toBe('#265A82');
    await anonymous(publicPath + '/news/opening', 'GET', undefined, 404);
    await admin(tenant + '/news/' + article.id, 'PATCH', { status: 'published' });
    expect((await anonymous(publicPath + '/news/opening')).id).toBe(article.id);
    await page.goto(tenant + '/news/opening');
    await expect(page.getByRole('main')).toContainText(article.title);
    const tree = await anonymous(publicPath + cup.path + '/bracket');
    expect(tree).toHaveLength(3);
    expect(
      tree.filter((row: { nextMatchId: string }) => cup.ids.includes(row.nextMatchId)),
    ).toHaveLength(2);
    expect(JSON.stringify(tree)).not.toContain('obsOverlayToken');
    await manager(tenant + '/competition/teams/' + teams[1]!.id, 'GET', undefined, 403);
  });
  const command = (version: number) => ({ version, client_request_id: randomUUID() });
  await test.step('Scorekeeper, verification, dispute lock, review and official result', async () => {
    const match = await scorer(target);
    const entries = league.entries.map(({ id }, i) => ({ entryId: id, scoreNumeric: i ? 1 : 3 }));
    const body = { ...command(match.version), entries };
    const saved = await scorer(target + '/score', 'PATCH', body);
    expect(saved.resultStatus).toBe('live_provisional');
    expect((await scorer(target + '/score', 'PATCH', body)).version).toBe(saved.version);
    const submitted = await scorer(target + '/submit', 'POST', {
      ...command(saved.version),
      entries,
    });
    expect(submitted.resultStatus).toBe('submitted');
    const verified = await admin(target + '/verify', 'POST', command(submitted.version));
    expect(verified.resultStatus).toBe('verified');
    const claim = await manager(target + '/disputes', 'POST', {
      teamId: own,
      reason: 'ตรวจสอบคะแนนจากใบบันทึกการแข่งขัน',
    });
    const locked = await admin(target);
    expect(locked.resultStatus).toBe('disputed');
    await admin(target + '/officialize', 'POST', command(locked.version), 409);
    const review = tenant + '/disputes/' + claim.id + '/review';
    await admin(review, 'PATCH', { status: 'under_review' });
    await admin(review, 'PATCH', { status: 'dismissed', decisionNote: 'ตรวจสอบแล้วคะแนนถูกต้อง' });
    expect((await manager(tenant + '/disputes/' + claim.id)).status).toBe('dismissed');
    const restored = await admin(target);
    expect(restored.resultStatus).toBe('verified');
    expect(
      (await admin(target + '/officialize', 'POST', command(restored.version))).resultStatus,
    ).toBe('official');
  });
  await test.step('Public standings and medals match the approved result', async () => {
    const standings = await anonymous(publicPath + league.path + '/standings');
    expect(standings.groups[0].rows[0]).toMatchObject({ rank: 1, won: 1, teamId: own });
    await admin(tenant + league.path + '/placements', 'PUT', {
      placements: league.entries.map(({ id }, index) => ({
        entryId: id,
        rank: index + 1,
        medalType: index ? 'silver' : 'gold',
      })),
    });
    const medals = await anonymous(publicPath + '/medals');
    expect(medals.standings[0]).toMatchObject({ teamId: own, gold: 1 });
    await page.goto(tenant + '/medals');
    await expect(page.getByRole('main')).toContainText('Blue');
  });
  await test.step('Issue once, download via Team Manager, verify publicly and revoke', async () => {
    const issue = () => admin(tenant + league.path + '/certificates/issue', 'POST');
    const batch = await issue();
    const cert = batch.certificates.find(
      (row: { athleteId: string }) => row.athleteId === athlete.id,
    );
    expect(cert?.id).toBeTruthy();
    expect((await issue()).issuedCount).toBe(0);
    const list = async () =>
      manager(tenant + '/certificates?teamId=' + own + '&divisionId=' + league.division.id);
    await expect
      .poll(
        async () =>
          (await list()).items.find((row: { id: string }) => row.id === cert.id)?.pdfReady,
        { timeout: 25000 },
      )
      .toBe(true);
    const path = tenant + '/certificates/' + cert.id;
    const meta = await manager(path + '/download');
    expect(new URL(meta.downloadUrl).hostname).toMatch(/^(127\.0\.0\.1|localhost)$/);
    const pdf = await request.get(meta.downloadUrl, { maxRedirects: 0 });
    expect((await pdf.body()).toString('ascii', 0, 5)).toBe('%PDF-');
    await page.goto('/verify/' + cert.verifyCode);
    await expect(page.getByRole('status')).toContainText('VALID');
    await expect(page.getByRole('main')).toContainText('นักกีฬาทดสอบ');
    expect((await page.content()).includes('TEST001')).toBe(false);
    await admin(path + '/revoke', 'POST', { reason: 'ตรวจรับการเพิกถอนเอกสารทดสอบ' });
    await page.reload();
    await expect(page.getByRole('status')).toContainText('REVOKED');
    await manager(path + '/download', 'GET', undefined, 410);
  });
  await test.step('Tenant and platform audit trails', async () => {
    const logs = await admin(tenant + '/audit-logs?limit=100');
    expect(logs.items.length).toBeGreaterThan(0);
    expect(logs.items.every((row: { eventId: string }) => row.eventId === event.id)).toBe(true);
    expect(logs.items.some((row: { targetTable: string }) => row.targetTable === 'disputes')).toBe(
      true,
    );
    expect((await root('/admin/audit-logs')).items.length).toBeGreaterThan(0);
  });
  await test.step('Platform overview and CSV agree with the event records', async () => {
    const report = await root('/admin/reports/overview');
    expect
      .soft(report.events.find((row: { eventId: string }) => row.eventId === event.id))
      .toMatchObject({
        teamsCount: 4,
        athletesCount: 2,
        matchesCount: 4,
        officialMatchesCount: 1,
        progressPercent: 25,
      });
    const csv = await root('/admin/reports/export', 'POST', { format: 'csv' });
    expect(csv).toContain(slug);
    expect(csv).not.toContain('TEST001');
    expect
      .soft(
        csv
          .split('\n')
          .find((row: string) => row.startsWith(event.id + ','))
          ?.split(',')
          .slice(-5),
      )
      .toEqual(['4', '2', '4', '1', '25']);
  });
  for (const format of ['xlsx', 'pdf']) {
    await test.step('Worker creates downloadable ' + format, async () => {
      const job = await create('/exports', { format });
      const read = () => admin(tenant + '/exports/' + job.jobId);
      await expect.poll(async () => (await read()).status, { timeout: 25000 }).toBe('completed');
      const file = await read();
      expect(file.isDraft).toBe(true);
      expect(new URL(file.downloadUrl).hostname).toMatch(/^(127\.0\.0\.1|localhost)$/);
      const response = await request.get(file.downloadUrl, { maxRedirects: 0 });
      expect(response.ok()).toBeTruthy();
      const bytes = await response.body();
      const loadWorkerPackage = (name: string) =>
        require(
          require.resolve(name, { paths: [require.resolve('../../../apps/worker/package.json')] }),
        );
      if (format === 'xlsx') {
        const workbook = new (loadWorkerPackage('exceljs').Workbook)();
        await workbook.xlsx.load(bytes);
        expect(workbook.getWorksheet('Medal Tally').getCell('A1').text).toContain('DRAFT');
        expect(workbook.getWorksheet('Matches').rowCount).toBeGreaterThanOrEqual(5);
      } else {
        const document = await loadWorkerPackage('pdf-lib').PDFDocument.load(bytes);
        expect(document.getPageCount()).toBeGreaterThan(0);
      }
      expect(bytes.length).toBeGreaterThan(1000);
      expect(bytes.toString('ascii', 0, format === 'pdf' ? 5 : 2)).toBe(
        format === 'pdf' ? '%PDF-' : 'PK',
      );
    });
  }
  await test.step('Super Admin sees the same totals on the report page', async () => {
    const screen = await browser.newPage({ baseURL });
    try {
      await screen.goto('/login?returnTo=%2Fsuper-admin%2Freports');
      await screen.getByLabel('บัญชีผู้ใช้').fill('superadmin');
      await screen.getByLabel('รหัสผ่าน', { exact: true }).fill(adminPassword!);
      await screen.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
      await expect(screen).toHaveURL('/super-admin/reports');
      await screen.getByPlaceholder(/ค้นหางานกีฬา/).fill(slug);
      const row = screen.getByRole('listitem').filter({ hasText: slug });
      await expect(row).toBeVisible();
      expect.soft(await row.innerText()).toMatch(/ทีม 4\s+นักกีฬา 2\s+ผลทางการ 1\/4[\s\S]*25%/);
    } finally {
      await screen.close();
    }
  });
  async function approve(
    id: string,
    scores: { entryId: string; scoreNumeric: number }[],
    record = admin,
  ) {
    const path = tenant + '/matches/' + id;
    const initial = await record(path);
    const submitted = await record(path + '/submit', 'POST', {
      ...command(initial.version),
      entries: scores,
    });
    const verified = await admin(path + '/verify', 'POST', command(submitted.version));
    const official = await admin(path + '/officialize', 'POST', command(verified.version));
    expect(official.resultStatus).toBe('official');
    return official;
  }
  await test.step('Academic ranking publishes decimal scores in rank order', async () => {
    const second = await create('/divisions/' + quiz.division.id + '/entries', {
      athleteId: opponentId,
      teamId: teams[1]!.id,
    });
    const match = await create('/matches', {
      divisionId: quiz.division.id,
      roundNumber: 1,
      matchNumber: 1,
      entries: [
        { entryId: quiz.entry.id, slot: 1 },
        { entryId: second.id, slot: 2 },
      ],
    });
    await scorer(tenant + '/matches/' + match.id, 'GET', undefined, 404);
    const official = await approve(match.id, [
      { entryId: quiz.entry.id, scoreNumeric: 81.25 },
      { entryId: second.id, scoreNumeric: 98.125 },
    ]);
    expect(official.entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ entryId: second.id, scoreNumeric: 98.125, rankPosition: 1 }),
        expect.objectContaining({ entryId: quiz.entry.id, scoreNumeric: 81.25, rankPosition: 2 }),
      ]),
    );
  });
  await test.step('Both semifinal winners advance to the final', async () => {
    const matches = await Promise.all(cup.ids.map((id) => scorer(tenant + '/matches/' + id)));
    const final = matches.find((match) => !match.nextMatchId);
    const winners: string[] = [];
    for (const semi of matches.filter((match) => match.nextMatchId === final.id)) {
      const [first, second] = semi.entries;
      await approve(
        semi.id,
        [
          { entryId: first.entryId, scoreNumeric: 2 },
          { entryId: second.entryId, scoreNumeric: 1 },
        ],
        scorer,
      );
      winners.push(first.entryId);
    }
    expect(winners).toHaveLength(2);
    const advanced = await scorer(tenant + '/matches/' + final.id);
    expect(advanced.entries.map((row: { entryId: string }) => row.entryId).sort()).toEqual(
      winners.sort(),
    );
  });
});
