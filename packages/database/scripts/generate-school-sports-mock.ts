import { readFile, writeFile } from 'node:fs/promises';
import { computeDivisionStandings } from '../../../apps/api/src/modules/matches-scoring/domain/standings.domain.js';
import type {
  EventData,
  Match,
  SetupRecords,
} from '../../../apps/web/src/features/versport/contracts.js';
import { scoringConfigV1Schema } from '../../shared/src/schemas/jsonb.schema.js';
import {
  school,
  schoolAnnouncements,
  schoolAssets,
  schoolAthletes,
  schoolDivisions,
  schoolEntries,
  schoolId,
  schoolMatches,
  schoolMemberships,
  schoolPlacements,
  schoolSports,
  schoolTeams,
  schoolVenues,
} from '../prisma/school-sports-data.js';

async function generate() {
  const teams = await Promise.all(
    schoolTeams.map(async ({ id, name, shortName, colorHex }, i) => {
      const asset = schoolAssets.teams[i]!;
      const bytes = await readFile(
        new URL(`../../../apps/web/public/${asset.path}`, import.meta.url),
      );
      return {
        id,
        name,
        abbreviation: shortName,
        color: colorHex,
        description: '',
        logoUrl: `data:image/png;base64,${bytes.toString('base64')}`,
      };
    }),
  );
  const byTeam = new Map(teams.map((team) => [team.id, team]));
  const byEntry = new Map(schoolEntries.map((entry) => [entry.id, entry]));

  const records: { [K in keyof SetupRecords]: SetupRecords[K][] } = {
    teams,
    venues: schoolVenues.map((venue) => ({ ...venue, mapUrl: '' })),
    sports: schoolSports.map(({ id, slug, name, category, venueId, duration, roster }) => ({
      id,
      slug,
      name,
      sportCategory: category === 'individual' ? 'individual' : 'team',
      venueId,
      active: true,
      description: '',
      ruleUrl: '',
      minAthletesPerTeam: roster,
      maxAthletesPerTeam: 16,
      defaultMatchDurationMin: duration,
    })),
    divisions: schoolDivisions.map(({ id, sport, name, format, scoreType, scoringConfig }) => ({
      id,
      sportId: schoolSports[sport]!.id,
      name,
      format,
      scoreType,
      thirdPlace: 'single',
      scoringConfig: scoringConfig ? scoringConfigV1Schema.parse(scoringConfig) : null,
    })),
    entries: schoolEntries.map(
      ({ id, teamId, divisionId, seedNumber, individual, athleteIds }) => ({
        id,
        teamId,
        divisionId,
        seedNumber,
        name: byTeam.get(teamId)!.name,
        status: 'active',
        athleteId: individual ? athleteIds[0] : null,
      }),
    ),
    placements: schoolPlacements.map((placement) => ({
      ...placement,
      name: byTeam.get(byEntry.get(placement.entryId)!.teamId)!.name,
      teamId: byEntry.get(placement.entryId)!.teamId,
    })),
    news: schoolAnnouncements.map(
      ({ id, slug, title, category, content, publishedAt, isPinned }) => ({
        id,
        slug,
        name: title,
        category,
        summary: content.replace(/<\/?p>/g, ''),
        body: content,
        status: 'published',
        publishedAt,
        pinned: isPinned,
      }),
    ),
    members: schoolMemberships.map(({ mock, role, teamId }, i) => ({
      id: schoolId(12, i),
      userId: schoolId(
        13,
        schoolMemberships.findIndex((member) => member.mock === mock),
      ),
      username: mock,
      name: mock,
      email: `${mock}@example.test`,
      role,
      teamId: teamId ?? undefined,
      active: true,
      sportIds: role === 'scorekeeper' ? schoolSports.map(({ id }) => id) : [],
    })),
  };
  const matches: Match[] = schoolMatches.map((match) => {
    const ranking = schoolDivisions[match.division]!.format === 'ranking';
    const [home, away] = match.participants;
    const score =
      !match.scores || ranking
        ? null
        : match.sets
          ? { type: 'sets' as const, sets: match.sets.map(([home, away]) => ({ home, away })) }
          : { type: 'points' as const, home: match.scores[0]!, away: match.scores[1]! };
    return {
      id: match.id,
      divisionId: match.divisionId,
      venueId: match.venueId,
      homeId: home!.teamId,
      awayId: away!.teamId,
      startsAt: match.startAt,
      duration: match.duration,
      stage: match.stage,
      round: match.stage ?? `รอบที่ ${match.round}`,
      roundNumber: match.round,
      matchNumber: match.number,
      matchStatus: match.status,
      resultStatus: match.result,
      entries: match.participants.map(({ entryId, slot }) => ({ entryId, slot })),
      nextMatchId: match.nextMatchId,
      nextSlot: match.nextMatchId ? match.number : null,
      loserNextMatchId: match.loserNextMatchId,
      loserNextSlot: match.loserNextMatchId ? match.number : null,
      bracketConfigured: schoolDivisions[match.division]!.format === 'knockout',
      score,
      scoreDisplay: score ? match.scores!.join(' : ') : null,
      rankedEntries: ranking
        ? match.participants.map(({ entryId, teamId, slot, score, rank }) => ({
            entryId,
            teamId,
            teamName: byTeam.get(teamId)!.name,
            slot,
            scoreNumeric: score ?? null,
            rankPosition: rank ?? null,
          }))
        : undefined,
      winnerEntryId: match.participants.find(({ rank }) => rank === 1)?.entryId,
      locked: match.result === 'official',
      version: 1,
    };
  });
  const standings = Object.fromEntries(
    schoolDivisions
      .filter(({ format }) => format === 'round_robin')
      .map(({ id }) => [
        id,
        computeDivisionStandings({
          scoreType: 'points',
          entries: schoolEntries
            .filter(({ divisionId }) => divisionId === id)
            .map((entry) => {
              const team = byTeam.get(entry.teamId)!;
              return {
                entryId: entry.id,
                teamId: team.id,
                teamName: team.name,
                shortName: team.abbreviation,
                colorHex: team.color,
                logoUrl: null,
                groupName: null,
              };
            }),
          matches: schoolMatches
            .filter(({ divisionId }) => divisionId === id)
            .map((match) => ({
              id: match.id,
              groupName: null,
              isBye: false,
              status: match.status,
              resultStatus: match.result,
              entries: match.participants.map(({ entryId, score, rank }) => ({
                entryId,
                scoreNumeric: score ?? null,
                scoreDetail: null,
                outcome: rank === undefined ? null : rank === 1 ? 'win' : 'loss',
              })),
            })),
        }).flatMap(({ rows }) =>
          rows.map(({ rank, teamName, played, won, drawn, lost, points, needsManualTieBreak }) => ({
            rank,
            teamName,
            played,
            won,
            drawn,
            lost,
            points,
            needsManualTieBreak,
          })),
        ),
      ]),
  );
  const event: EventData['event'] = {
    slug: school.slug,
    title: school.name,
    institution: school.institutionName,
    description: school.description,
    teamLabel: school.teamLabel,
    status: 'active',
    visibility: 'public',
    startsAt: school.startDate,
    endsAt: school.endDate,
    theme: {
      preset: 'Athletic',
      mode: 'light',
      brand: school.theme.primary_color,
      font: 'Noto Sans Thai',
      publishedColors: {
        secondary_color: school.theme.secondary_color,
        accent_color: school.theme.accent_color,
        background_color: school.theme.background_color,
        surface_color: school.theme.surface_color,
      },
      assets: { banner: { name: 'สนามกีฬา', src: `/${schoolAssets.banner.path}` } },
    },
  };
  const fixture = {
    event,
    records,
    matches,
    standings,
    athleteTeamIds: [...new Set(schoolAthletes.map(({ teamId }) => teamId))],
    rosterEntryIds: schoolEntries.map(({ id }) => id),
  };
  await writeFile(
    new URL(
      '../../../apps/web/src/features/versport/fixtures/school-sports.generated.ts',
      import.meta.url,
    ),
    '// Generated by packages/database/scripts/generate-school-sports-mock.ts.\n' +
      "import type { Match, SetupRecords, SportEvent, StandingRow } from '../contracts';\n\n" +
      `export const schoolSportsFixture = ${JSON.stringify(fixture, null, 2)} satisfies {\n` +
      '  event: SportEvent;\n  records: { [K in keyof SetupRecords]: SetupRecords[K][] };\n' +
      '  matches: Match[];\n  standings: Record<string, StandingRow[]>;\n' +
      '  athleteTeamIds: string[];\n  rosterEntryIds: string[];\n};\n',
  );
}

void generate();
