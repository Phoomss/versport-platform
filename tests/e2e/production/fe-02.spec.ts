import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const event = '/e/npru-games';
let server: ChildProcess | undefined;

test.beforeAll(async ({ baseURL }) => {
  const { hostname, port } = new URL(baseURL!);
  const app = resolve(__dirname, '../../../apps/web');
  const reachable = () =>
    fetch(baseURL!).then(
      () => true,
      () => false,
    );
  expect(await reachable(), 'Production test requires a free local port').toBe(false);
  // Serve the real .next build with the workspace dependencies on development machines.
  server = spawn(
    process.execPath,
    [resolve(app, 'node_modules/next/dist/bin/next'), 'start', '-H', hostname, '-p', port],
    { cwd: app, stdio: 'inherit' },
  );
  await expect.poll(reachable, { timeout: 15_000 }).toBe(true);
});

test.afterAll(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
});

test('FE-02–08 production isolates development data and mock mutations', async ({
  page,
  request,
}) => {
  const competitionPaths = [
    event + '/manage/schedule',
    event + '/manage/bracket',
    event + '/manage/bracket/football-open',
    event + '/manage/results',
    event + '/manage/results/M01',
    event + '/manage/placements',
    '/e/npru-games-2568/manage/placements',
  ];
  const staffPaths = [
    event + '/scorekeeper',
    event + '/scorekeeper/matches/M01',
    event + '/scorekeeper/matches/M07',
    event + '/team-manager',
    event + '/team-manager?team=sci',
    event + '/team-manager?team=edu',
    '/e/university-cup/scorekeeper/matches/M01',
    '/e/university-cup/team-manager',
  ];
  const paths = [
    '/',
    event,
    event + '/schedule?sport=football',
    event + '/matches/M01',
    event + '/results?status=official',
    event + '/bracket/football-open',
    event + '/medals',
    event + '/more',
    event + '/news?category=ประกาศ',
    event + '/news/daily-schedule',
    event + '/sports',
    event + '/sports/football',
    event + '/teams',
    event + '/teams/sci',
    event + '/venues',
    event + '/venues/venue-01',
    event + '/about',
    '/e/npru-games-2568',
    '/e/bracket-32-demo/bracket/cup-open',
    ...staffPaths,
    '/login',
    '/login?returnTo=%2Fme%2Faccount',
    '/activate',
    '/forgot-password',
    '/reset-password',
    '/me/account',
    '/me/account?change=1',
    '/me/workspaces',
    '/admin',
    '/super-admin/events',
    '/super-admin/events/new',
    '/super-admin/events/10000000-0000-4000-8000-000000000001',
    '/super-admin/accounts',
    event + '/manage',
    event + '/admin',
    event + '/manage/theme',
    event + '/manage/news',
    event + '/manage/news/new',
    event + '/manage/news/daily-schedule/edit',
    event + '/manage/sports',
    event + '/manage/sports/football/divisions',
    event + '/manage/teams',
    event + '/manage/venues',
    event + '/manage/members',
    '/e/npru-games-2568/manage/members',
    ...competitionPaths,
  ];
  const fixtureText =
    /NPRU Sport Games|NPRU Games 2568|กำหนดการแข่งขันประจำวัน|ผลทางการ|ผลไม่เป็นทางการ|ทีมมหาวิทยาลัย 01|ข้อมูลจำลอง|2\s*:\s*1|demo@example\.test/;
  // Real adapters share method names with the mock adapters. The full static
  // directory can contain real chunks that are unreachable in disabled mode.
  const privateFixtures =
    /demo@example\.test|versport-demo|bracket-32-demo|demo-activate-link|demo-reset-link-01|official\.demo|10000000-0000-4000-8000|delivery-failure\.example\.test|limited@example\.test|team-manager@example\.test|football-sci|placement-1|โหมดตัวอย่าง · ข้อมูลจำลอง|logoBranchFaculty\/(?:education\.png|Humanities\.jpg|Management%20Science\.jpg|Science%20and%20Technology\.jpg)/;
  const privateClientData = new RegExp(
    `${privateFixtures.source}|takeNewsReceipt|lookupMember|changeMemberSports|replacePlacements|previewUnlock|saveProvisional|saveAssignedScore|submitAssignedResult|expectedImpactHash`,
  );
  const routeParameterControls = [
    ['bracket-32-demo', 'production-isolation-event'],
    ['10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002'],
  ] as const;
  const scripts = new Set<string>();
  for (const path of paths) {
    const response = await page.goto(path);
    expect(response?.ok(), path).toBe(true);
    const html = await response!.text();
    expect(html, path).not.toMatch(fixtureText);
    const routeParameter = routeParameterControls.find(([fixture]) => path.includes(fixture));
    if (routeParameter) {
      // Next embeds the requested params in its routing payload. Require the entire
      // response to match the neutral route after restoring that parameter alone.
      const [fixture, neutral] = routeParameter;
      const control = await request.get(path.replace(fixture, neutral));
      expect(control.ok(), path).toBe(true);
      const controlHtml = await control.text();
      expect(controlHtml, path).not.toMatch(privateClientData);
      expect(html, path).toBe(controlHtml.replaceAll(neutral, fixture));
    } else {
      expect(html, path).not.toMatch(privateClientData);
    }
    await expect(page.getByRole('status')).toHaveText('ส่วนนี้ยังไม่เปิดใช้งาน');
    await expect(page.locator('main'), path).not.toContainText(fixtureText);
    await expect(page.locator('main'), path).not.toContainText(privateClientData);
    await expect(page.locator('main').getByRole('button')).toHaveCount(0);
    await expect(page.locator('main').getByRole('table')).toHaveCount(0);
    await expect(page.locator('main form, main input')).toHaveCount(0);
    for (const src of await page
      .locator('script[src^="/_next/"]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('src')!))) {
      scripts.add(src);
    }
  }

  for (const path of [...competitionPaths, ...staffPaths, '/me/workspaces', '/login']) {
    const response = await request.get(path, { headers: { RSC: '1' } });
    expect(response.ok(), path).toBe(true);
    expect(response.headers()['content-type']).toContain('text/x-component');
    const payload = await response.text();
    expect(payload, path).not.toMatch(fixtureText);
    expect(payload, path).not.toMatch(privateClientData);
  }

  expect(scripts.size).toBeGreaterThan(0);
  for (const src of scripts) {
    const response = await request.get(src);
    expect(response.ok()).toBe(true);
    expect(await response.text()).not.toMatch(privateClientData);
  }

  const staticRoot = resolve(
    __dirname,
    '../../../apps/web',
    process.env.VERSPORT_NEXT_DIST_DIR ?? '.next',
    'static',
  );
  const clientFiles = await readdir(staticRoot, { recursive: true, withFileTypes: true });
  for (const file of clientFiles.filter((entry) => entry.isFile() && entry.name.endsWith('.js'))) {
    const code = await readFile(resolve(file.parentPath, file.name), 'utf8');
    expect(code, file.name).not.toMatch(privateFixtures);
  }

  for (const path of [
    '/sports',
    '/sports/football/divisions',
    '/teams',
    '/divisions/football-open/entries',
    '/venues',
    '/memberships',
  ]) {
    const response = await request.post(`/api/v1${event}${path}`, { data: {} });
    expect([404, 405], path).toContain(response.status());
    expect(await response.text(), path).not.toMatch(privateClientData);
  }
  const mutations = [
    ['POST', '/api/v1/auth/login'],
    ['POST', `/api/v1${event}/matches`],
    ['PATCH', `/api/v1${event}/matches/M01`],
    ['PATCH', `/api/v1${event}/matches/M01/score`],
    ...['submit', 'verify', 'officialize', 'unlock'].map((action) => [
      'POST',
      `/api/v1${event}/matches/M01/${action}`,
    ]),
    ['PUT', `/api/v1${event}/divisions/football-open/placements`],
    ['PATCH', `/api/v1${event}/settings`],
    ['PATCH', `/api/v1${event}/teams/sci`],
    ['PATCH', `/api/v1${event}/memberships/scorekeeper`],
    ['POST', `/api/v1${event}/matches/M01/exception`],
  ];
  for (const [method, path] of mutations) {
    const response = await request.fetch(path, { method, data: { version: 4 } });
    expect([404, 405], `${method} ${path}`).toContain(response.status());
    expect(await response.text(), path).not.toMatch(privateClientData);
  }
  for (const path of [
    '/api/v1/public/e/int01-synthetic',
    `/api/v1${event}/matches/M01`,
    `/api/v1${event}/teams/sci`,
    `/api/v1${event}/settings`,
  ]) {
    const response = await request.get(path);
    expect([404, 405], path).toContain(response.status());
    expect(await response.text(), path).not.toMatch(privateClientData);
  }
  for (const path of [event + '/manager', '/verify/sample-code', '/obs/overlay/sample-token']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
    const body = await response.text();
    expect(body, path).not.toContain('Team Manager Portal');
    expect(body, path).not.toMatch(privateClientData);
  }
});
