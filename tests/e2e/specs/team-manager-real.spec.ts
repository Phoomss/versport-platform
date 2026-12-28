import { expect, test } from '@playwright/test';

const baseURL = process.env.TEAM_MANAGER_REAL_BASE_URL;
const slug = process.env.TEAM_MANAGER_EVENT_SLUG;
const username = process.env.TEAM_MANAGER_USERNAME;
const password = process.env.TEAM_MANAGER_PASSWORD;

test.use({ baseURL });
test.skip(
  !baseURL || !slug || !username || !password,
  'Requires the seeded Real Mode stack and Team Manager credentials',
);

test('seeded Team Manager workspace uses real competition data and enforces scope', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const path = `/e/${slug}/team-manager`;
  const eventApi = `/api/v1/e/${slug}`;
  const publicApi = `/api/v1/public/e/${slug}`;
  await page.clock.install();
  const protectedMatchReads: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith(`${eventApi}/matches`)) {
      protectedMatchReads.push(request.url());
    }
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await expect(page.getByRole('heading', { name: 'กรุณาเข้าสู่ระบบ' })).toBeVisible();
  await page.getByRole('link', { name: 'เข้าสู่ระบบ', exact: true }).click();
  await page.getByLabel('บัญชีผู้ใช้').fill(username!);
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill(password!);
  const membershipResponse = page.waitForResponse(
    (response) => response.url().endsWith('/api/v1/users/me/memberships') && response.ok(),
  );
  await page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true }).click();
  const membership = await membershipResponse;
  const authHeader = await membership.request().headerValue('authorization');
  expect(authHeader).toBeTruthy();
  const headers = { authorization: authHeader! };
  const { items } = await membership.json();
  const assignments: { id: string; name: string }[] = items
    .filter(
      (item: { eventSlug: string; isActive: boolean; role: string }) =>
        item.eventSlug === slug && item.isActive && item.role === 'team_manager',
    )
    .map((item: { team: { id: string; name: string } }) => item.team);
  expect(assignments.length).toBeGreaterThan(0);

  await expect(page).toHaveURL(path);
  const dashboard = page.getByRole('heading', { name: 'พื้นที่ผู้จัดการทีม' });
  const sports = page.getByRole('region', { name: 'กีฬาและรุ่นที่เข้าร่วม' });
  const overview = page.getByRole('group', { name: 'สรุปการแข่งขันของทีม' });
  await expect(dashboard).toBeVisible();
  await expect(overview).toBeVisible();
  const selector = page.getByLabel('ทีมที่ได้รับมอบหมาย');
  const teamId = assignments.length > 1 ? await selector.inputValue() : assignments[0].id;
  const team = assignments.find(({ id }) => id === teamId)!;
  await expect(page.getByRole('heading', { name: team.name, exact: true })).toBeVisible();
  const matchResponse = await page.request.get(`${publicApi}/matches?teamId=${team.id}`);
  expect(matchResponse.ok()).toBeTruthy();
  const matches = await matchResponse.json();
  expect(matches.length).toBeGreaterThan(0);
  await expect(overview.getByText(`ทั้งหมด ${matches.length} แมตช์`)).toBeVisible();
  await expect(sports.getByText('มีรายการสมัคร', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('table', { name: 'สรุปเหรียญตามทีม' })).toContainText(team.name);
  await expect(page.getByRole('heading', { name: 'ตารางคะแนนของทีม' })).toBeVisible();

  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.getByRole('button', { name: 'ดูการแข่งขันของทีม' }).click();
  type MatchEntry = { teamId: string; teamName: string; scoreNumeric: number | null };
  const completed = matches.find(
    (match: { status: string; entries: MatchEntry[] }) =>
      match.status === 'finished' &&
      match.entries.length === 2 &&
      match.entries.every((entry) => entry.scoreNumeric !== null),
  );
  expect(completed).toBeTruthy();
  const score = completed.entries.map(({ scoreNumeric }: MatchEntry) => scoreNumeric).join(' : ');
  const opponent = completed.entries.find((entry: MatchEntry) => entry.teamId !== teamId);
  const venues = await (await page.request.get(`${publicApi}/venues`)).json();
  const venue = venues.find(({ id }: { id: string }) => id === completed.venueId);
  const resultCard = page
    .getByRole('region', { name: 'ผลการแข่งขันของทีม' })
    .getByRole('article')
    .filter({ hasText: score })
    .filter({ hasText: opponent.teamName })
    .filter({ hasText: venue.name })
    .first();
  await resultCard.getByRole('button', { name: /^ดูรายละเอียด แมตช์/ }).click();
  await expect(page.getByRole('heading', { name: 'รายละเอียดแมตช์ของทีม' })).toBeFocused();
  await expect(page.getByText(/สถานะผล /)).toBeVisible();
  await expect(page.getByRole('article')).toContainText(score);
  await expect(page.getByRole('article')).toContainText(opponent.teamName);
  await expect(page.getByRole('article')).toContainText(venue.name);
  await page.getByRole('button', { name: 'ดูตัวอย่างธีม (อ่านอย่างเดียว)' }).click();
  await expect(page.getByRole('heading', { name: 'ตัวอย่างธีมงาน' })).toBeVisible();
  const preview = page.getByRole('group', { name: 'ขนาดหน้าจอตัวอย่าง' });
  await preview.getByRole('button', { name: 'มือถือ' }).click();
  await expect(preview.getByRole('button', { name: 'มือถือ' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('button', { name: /บันทึก/ })).toHaveCount(0);

  if (assignments.length > 1) {
    const next = assignments.find(({ id }) => id !== teamId)!;
    await page
      .getByRole('navigation', { name: 'เมนูผู้จัดการทีม' })
      .getByRole('button', { name: 'ภาพรวมทีม' })
      .click();
    await selector.selectOption(next.id);
    await expect(page).toHaveURL(`${path}?team=${next.id}`);
    await page.reload();
    await expect(page.getByRole('heading', { name: next.name, exact: true })).toBeVisible();
  }

  const teams = await (await page.request.get(`${publicApi}/teams`)).json();
  const otherTeam = teams.find(
    ({ id }: { id: string }) => !assignments.some((item) => item.id === id),
  );
  expect(otherTeam).toBeTruthy();
  const ownAthletes = await page.request.get(`${eventApi}/teams/${team.id}/athletes`, { headers });
  expect(ownAthletes.ok()).toBeTruthy();
  await page
    .getByRole('navigation', { name: 'เมนูผู้จัดการทีม' })
    .getByRole('button', { name: 'ภาพรวมทีม', exact: true })
    .click();
  if (assignments.length > 1) {
    await selector.selectOption(team.id);
    await expect(page.getByRole('heading', { name: team.name, exact: true })).toBeVisible();
  }
  const athleteResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === `${eventApi}/teams/${team.id}/athletes`,
  );
  await page.getByRole('button', { name: 'จัดการทีม', exact: true }).first().click();
  expect((await athleteResponse).status()).toBe(200);
  const operations = page.getByRole('region', { name: 'จัดการข้อมูลทีม' });
  const tasks = operations.getByRole('group', { name: 'งานผู้จัดการทีม' });
  const athletes = (await ownAthletes.json()).items;
  if (athletes.length) {
    await expect(operations.getByRole('list', { name: 'นักกีฬาของทีม' })).toContainText(
      athletes[0].fullName,
    );
    await operations.getByRole('button', { name: 'รายละเอียด', exact: true }).first().click();
    const detail = page.getByRole('dialog', { name: 'ข้อมูลนักกีฬา' });
    await expect(detail).toContainText(athletes[0].fullName);
    await detail.getByRole('button', { name: 'ปิด', exact: true }).click();

    const activeCard = athletes.find((item: { hasActiveEid: boolean }) => item.hasActiveEid);
    if (activeCard) {
      await operations
        .getByRole('searchbox', { name: 'ค้นหานักกีฬาของทีม' })
        .fill(activeCard.studentCode);
      await operations.getByRole('button', { name: 'ค้นหา', exact: true }).click();
      const athleteRow = operations
        .getByRole('listitem')
        .filter({ hasText: activeCard.studentCode });
      await athleteRow.getByRole('button', { name: 'รายละเอียด', exact: true }).click();
      await detail.getByRole('button', { name: 'เปิดบัตร E-ID', exact: true }).click();
      const card = page.getByRole('dialog', { name: 'บัตรนักกีฬาดิจิทัล (E-ID)' });
      await expect(card.getByRole('img', { name: 'QR บัตรนักกีฬา' })).toBeVisible();
      await card.getByRole('button', { name: 'ปิด', exact: true }).click();
      await detail.getByRole('button', { name: 'ปิด', exact: true }).click();
    }
  }
  const rosterResponse = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname.startsWith(`${eventApi}/entries/`) &&
      new URL(response.url()).pathname.endsWith('/athletes'),
  );
  await tasks.getByRole('button', { name: /^รายชื่อตามรุ่น/ }).click();
  expect((await rosterResponse).status()).toBe(200);
  await expect(operations.getByRole('heading', { name: 'บัญชีรายชื่อผู้ลงแข่งขัน' })).toBeVisible();
  for (const [label, endpoint] of [
    ['คำร้องคัดค้าน', 'disputes'],
    ['เกียรติบัตร', 'certificates'],
  ]) {
    const listed = page.waitForResponse(
      (response) => new URL(response.url()).pathname === `${eventApi}/${endpoint}`,
    );
    await tasks.getByRole('button', { name: new RegExp('^' + label) }).click();
    const response = await listed;
    expect(response.status()).toBe(200);
    expect(new URL(response.url()).searchParams.get('teamId')).toBe(team.id);
    const { items: records } = await response.json();
    expect(records.every((item: { teamId: string }) => item.teamId === team.id)).toBe(true);
    const otherTeamRecords = await page.request.get(
      `${eventApi}/${endpoint}?teamId=${otherTeam.id}`,
      { headers },
    );
    expect(otherTeamRecords.status()).toBe(403);
    await expect(
      operations.getByRole('button', { name: /^(รับรองนักกีฬา|ออกเกียรติบัตร|เพิกถอน)/ }),
    ).toHaveCount(0);
  }
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  const otherAthletes = await page.request.get(`${eventApi}/teams/${otherTeam.id}/athletes`, {
    headers,
  });
  expect(otherAthletes.status()).toBe(403);
  await page.goto(`${path}?team=${otherTeam.id}`);
  await expect(page.getByText('คุณไม่ได้รับมอบหมายให้จัดการทีมนี้')).toBeVisible();

  const otherSlug = process.env.TEAM_MANAGER_OTHER_EVENT_SLUG ?? 'unassigned-test-event';
  const otherEvent = await page.request.get(`/api/v1/e/${otherSlug}/settings`, { headers });
  expect([403, 404]).toContain(otherEvent.status());
  await page.goto(`/e/${otherSlug}/team-manager`);
  await expect(page.getByRole('heading', { name: 'ไม่สามารถเปิดพื้นที่นี้' })).toBeVisible();

  const competitionRead = `**${eventApi}/competition/teams/*`;
  await page.route(competitionRead, (route) => route.fulfill({ status: 503, json: {} }));
  await page.goto(path);
  await expect(page.getByRole('button', { name: 'ลองอีกครั้ง' })).toBeVisible();
  await expect(overview).toHaveCount(0);
  await page.unroute(competitionRead);
  await page.getByRole('button', { name: 'ลองอีกครั้ง' }).click();
  await expect(overview).toBeVisible();
  await page.reload();
  await expect(overview).toBeVisible();
  expect(protectedMatchReads).toEqual([]);

  await page.route('**/api/v1/auth/refresh', (route) =>
    route.fulfill({
      status: 401,
      json: {
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Expired',
          details: [],
          request_id: 'test-session-expired',
          timestamp: new Date().toISOString(),
        },
      },
    }),
  );
  await page.clock.fastForward('01:00:00');
  await expect(page.getByRole('heading', { name: 'เซสชันหมดอายุ' })).toBeVisible();
  await expect(overview).toHaveCount(0);
});
