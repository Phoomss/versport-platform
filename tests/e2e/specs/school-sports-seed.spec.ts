import { expect, test, type APIRequestContext } from '@playwright/test';
import mockAdapter, { mockAuth } from '../../../apps/web/src/features/versport/mock-adapter';

const slug = 'school-sports-2569';
const eventPath = `/e/${slug}`;
const realURL = process.env.DEV02_REAL_BASE_URL;

async function read(api: APIRequestContext, path: string) {
  const response = await api.get(path);
  expect(response.status(), path).toBe(200);
  return response.json();
}

test('Mock School Sports directory, standings and team switching work without the API', async ({
  page,
}) => {
  const fixture = await mockAdapter.publicEvent(slug);
  expect(fixture.teams).toHaveLength(4);
  expect(fixture.matches).toHaveLength(28);
  let apiCalls = 0;
  await page.route('**/api/v1/**', (route) => {
    apiCalls++;
    return route.abort();
  });
  await page.goto('/');
  await expect(page.locator(`a[href="${eventPath}"]`).first()).toBeVisible();
  const division = fixture.divisions.find(({ format }) => format === 'round_robin')!;
  await page.goto(`${eventPath}/bracket/${division.id}`);
  await expect(page.getByRole('heading', { name: 'ตารางคะแนน' })).toBeVisible();
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(5);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/login?returnTo=${encodeURIComponent(eventPath + '/team-manager')}`);
  await page.locator('input[autocomplete=username]').fill('school-manager');
  await page.locator('input[autocomplete=current-password]').fill('versport-demo');
  await page.locator('button[type=submit]').click();
  const chooseTeam = page.getByLabel('ทีมที่ได้รับมอบหมาย');
  await expect(chooseTeam.locator('option')).toHaveCount(2);
  const green = fixture.teams.find(({ abbreviation }) => abbreviation === 'GRN')!;
  await chooseTeam.selectOption(green.id);
  await expect(page.getByRole('heading', { name: green.name, exact: true })).toBeVisible();
  expect(apiCalls).toBe(0);
});

test('Mock memberships preserve the university event and scope school team access', async () => {
  expect((await mockAdapter.directory()).map(({ slug }) => slug)).toEqual(
    expect.arrayContaining(['npru-games', slug]),
  );
  expect(mockAuth.workspacesFor('school-scorekeeper')).toEqual([
    expect.objectContaining({ slug, audience: 'scorekeeper' }),
  ]);
  const { event, teams } = await mockAdapter.publicEvent(slug);
  const red = teams.find(({ abbreviation }) => abbreviation === 'RED')!;
  const blue = teams.find(({ abbreviation }) => abbreviation === 'BLU')!;
  const grant = await mockAuth.adapter.login('school-manager', 'versport-demo');
  if (grant.kind !== 'authenticated') throw new Error('Expected the Mock school account');
  mockAuth.session.accept(grant.grant, mockAuth.session.getSnapshot().epoch);
  try {
    const data = await mockAdapter.ownTeam(event.slug, blue.id);
    expect(data.teamOptions).toHaveLength(2);
    expect(data.teams.map(({ id }) => id)).toEqual([blue.id]);
    await expect(mockAdapter.ownTeam(event.slug, red.id)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    await expect(mockAdapter.ownTeam('npru-games')).rejects.toMatchObject({ code: 'FORBIDDEN' });
  } finally {
    mockAuth.session.invalidate();
  }
});

test('Seeded Real public data matches the generated Mock projection', async ({ playwright }) => {
  test.skip(!realURL, 'Set DEV02_REAL_BASE_URL to the verified local Real Mode instance');
  const api = await playwright.request.newContext({ baseURL: realURL });
  try {
    const mock = await mockAdapter.publicEvent(slug);
    const url = `/api/v1/public${eventPath}`;
    const [event, teams, sports, venues, matches, medals, news, directory] = await Promise.all([
      read(api, url),
      ...['teams', 'sports', 'venues', 'matches', 'medals', 'news'].map((section) =>
        read(api, `${url}/${section}`),
      ),
      read(api, '/api/v1/public/events'),
    ]);
    expect(directory.items.map(({ slug }: { slug: string }) => slug)).toEqual(
      expect.arrayContaining([slug, 'versport-demo']),
    );
    expect(event).toMatchObject({
      slug,
      name: mock.event.title,
      institutionName: mock.event.institution,
      description: mock.event.description,
      teamLabel: mock.event.teamLabel,
    });
    expect(event.themeConfig).toMatchObject({
      primary_color: mock.event.theme.brand,
      ...mock.event.theme.publishedColors,
    });
    expect((await api.head(event.heroBannerUrl)).status()).toBe(200);
    expect(teams).toHaveLength(mock.teams.length);
    for (const team of mock.teams) {
      const actual = teams.find(({ id }: { id: string }) => id === team.id);
      expect(actual).toMatchObject({
        name: team.name,
        shortName: team.abbreviation,
        colorHex: team.color,
      });
      const logo = await api.get(actual.logoUrl);
      expect(logo.status()).toBe(200);
      expect((await logo.body()).equals(Buffer.from(team.logoUrl!.split(',')[1]!, 'base64'))).toBe(
        true,
      );
    }
    expect(sports).toHaveLength(mock.sports.length);
    for (const sport of mock.sports) {
      const actual = sports.find(({ id }: { id: string }) => id === sport.id);
      expect(actual).toMatchObject({
        name: sport.name,
        slug: sport.slug,
        defaultVenueId: sport.venueId,
      });
      const divisions = mock.divisions.filter(({ sportId }) => sportId === sport.id);
      expect(actual.divisions).toHaveLength(divisions.length);
      for (const division of divisions) {
        expect(actual.divisions).toContainEqual(
          expect.objectContaining({
            id: division.id,
            name: division.name,
            format: division.format,
            scoreType: division.scoreType,
          }),
        );
        const divisionURL = `${url}/divisions/${division.id}`;
        const [entries, placements] = await Promise.all([
          read(api, `${divisionURL}/entries`),
          read(api, `${divisionURL}/placements`),
        ]);
        expect(entries.map(({ id }: { id: string }) => id).sort()).toEqual(
          mock.entries
            .filter(({ divisionId }) => divisionId === division.id)
            .map(({ id }) => id)
            .sort(),
        );
        const mockPlacements = mock.placementsByDivision?.[division.id] ?? [];
        expect(placements).toHaveLength(mockPlacements.length);
        for (const { id, rank, medalType, points } of mockPlacements) {
          expect(placements).toContainEqual(
            expect.objectContaining({ id, rank, medalType, points }),
          );
        }
        const standings = mock.standingsByDivision?.[division.id];
        if (standings) {
          const data = await read(api, `${divisionURL}/standings`);
          expect(data.groups[0].rows).toHaveLength(standings.length);
          for (const row of standings) {
            expect(data.groups[0].rows).toContainEqual(expect.objectContaining(row));
          }
        }
      }
    }
    expect(venues).toHaveLength(mock.venues.length);
    for (const { id, name } of mock.venues) {
      expect(venues).toContainEqual(expect.objectContaining({ id, name }));
    }
    expect(matches).toHaveLength(mock.matches.length);
    for (const match of mock.matches) {
      const actual = matches.find(({ id }: { id: string }) => id === match.id);
      expect(actual).toMatchObject({
        divisionId: match.divisionId,
        venueId: match.venueId,
        startAt: match.startsAt,
        status: match.matchStatus,
        resultStatus: match.resultStatus,
      });
      expect(Object.hasOwn(actual, 'obsOverlayToken')).toBe(false);
      if (match.rankedEntries) {
        expect(actual.entries).toHaveLength(match.rankedEntries.length);
        expect(actual.entries).toEqual(
          match.rankedEntries.map((entry) =>
            expect.objectContaining({
              teamId: entry.teamId,
              scoreNumeric: entry.scoreNumeric,
              rankPosition: entry.rankPosition,
            }),
          ),
        );
      } else {
        expect(actual.entries.map((entry: { teamId: string }) => entry.teamId)).toEqual([
          match.homeId,
          match.awayId,
        ]);
        const numeric = actual.entries.map(
          (entry: { scoreNumeric: number | null }) => entry.scoreNumeric,
        );
        expect(
          numeric.every((score: number | null) => score === null) ? null : numeric.join(' : '),
        ).toBe(match.scoreDisplay);
      }
    }
    expect(medals.standings).toHaveLength(mock.medals.length);
    for (const { team, ...row } of mock.medals) {
      expect(medals.standings).toContainEqual(expect.objectContaining({ ...row, teamName: team }));
    }
    expect(news.items).toHaveLength(mock.news.length);
    for (const item of mock.news) {
      expect(news.items).toContainEqual(
        expect.objectContaining({ slug: item.slug, title: item.name }),
      );
    }
  } finally {
    await api.dispose();
  }
});
