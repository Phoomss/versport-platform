import { usersMyMembershipsApi } from '../../../lib/api-auth';
import { tenantGetSettingsApi } from '../../../lib/api-event-admin';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import { AdapterError, type TeamWorkspaceData } from '../contracts';
import {
  mapAdapterError,
  toDivisionRecord,
  toMatchRecord,
  toMedalRow,
  toSportRecord,
  toTeamRecord,
  toVenueRecord,
} from '../event-admin/real-adapter';
import { readStandings } from '../public-competition/published-api';
import {
  getPublicDivisionEntries,
  getPublicDivisionPlacements,
  getPublicMatches,
  getPublicMedals,
  getPublicSports,
  getPublicTeams,
  getPublicVenues,
} from '../public-event-api';
import { eventFromThemeDto } from '../theme';

export async function loadTeamContext(
  request: AuthorizedRequestFn,
  slug: string,
  signal: AbortSignal,
) {
  try {
    const { items } = await request((token) => usersMyMembershipsApi(token, signal));
    const members = items.filter(
      (item) => item.eventSlug === slug && item.isActive && item.role === 'team_manager',
    );
    const member = members[0];
    if (!member) throw new AdapterError('FORBIDDEN', 'คุณไม่ได้รับมอบหมายให้จัดการทีมในงานนี้');

    const settings = await request((token) => tenantGetSettingsApi(token, slug, signal));
    if (settings.id !== member.eventId || settings.slug !== slug) {
      throw new AdapterError('FORBIDDEN', 'ข้อมูลไม่ตรงกับงานที่ได้รับมอบหมาย');
    }
    const teams = new Map(
      members.flatMap(({ team, eventId }) =>
        team && eventId === settings.id ? [[team.id, team]] : [],
      ),
    );
    return { event: eventFromThemeDto(settings), scope: { id: settings.id, slug }, teams };
  } catch (cause) {
    throw mapAdapterError(cause, 'ไม่สามารถโหลดข้อมูลพื้นที่ผู้จัดการทีมได้');
  }
}

export async function loadPublishedTeamCompetition(
  scope: { slug: string; id: string },
  teamId: string,
  signal: AbortSignal,
) {
  const { slug, id } = scope;
  try {
    // Tenant match reads do not enforce team scope and include OBS tokens.
    // Request only published competition data, using the verified team ID.
    const [sports, teams, venues, matchDtos, medalTally] = await Promise.all([
      getPublicSports(slug, id, undefined, signal),
      getPublicTeams(slug, id, signal),
      getPublicVenues(slug, id, signal),
      getPublicMatches(slug, id, signal, teamId),
      getPublicMedals(slug, id, signal),
    ]);

    const allDivisions = sports.flatMap((sport) =>
      (sport.divisions ?? []).filter(
        (division) => division.eventId === id && division.sportId === sport.id,
      ),
    );
    const entryGroups = await Promise.all(
      allDivisions.map((division) => getPublicDivisionEntries(slug, id, division.id, signal)),
    );
    const ownEntries = entryGroups.flat().filter((entry) => entry.teamId === teamId);
    const divisionIds = new Set([...ownEntries, ...matchDtos].map(({ divisionId }) => divisionId));
    const ownDivisions = allDivisions.filter((division) => divisionIds.has(division.id));
    const divisions = ownDivisions.map(toDivisionRecord);
    const divisionsById = new Map(divisions.map((division) => [division.id, division]));
    const sportIds = new Set(divisions.map(({ sportId }) => sportId));

    const [placementGroups, standings] = await Promise.all([
      Promise.all(
        ownDivisions.map((division) => getPublicDivisionPlacements(slug, id, division.id, signal)),
      ),
      Promise.all(
        ownDivisions
          .filter(({ format }) => format === 'round_robin' || format === 'group_knockout')
          .map(({ id: divisionId }) => readStandings(scope, divisionId, signal)),
      ),
    ]);
    const matches: TeamWorkspaceData['matches'] = matchDtos.map((dto) => {
      const {
        id,
        divisionId,
        homeId,
        awayId,
        venueId,
        round,
        matchNumber,
        startsAt,
        matchStatus,
        resultStatus,
        scoreDisplay,
        rankedEntries,
      } = toMatchRecord(dto, divisionsById, new Map());
      return {
        id,
        divisionId,
        homeId,
        awayId,
        venueId,
        round,
        matchNumber,
        startsAt,
        matchStatus,
        resultStatus,
        scoreDisplay,
        rankedEntries,
      };
    });
    const opponentIds = new Set(
      matchDtos.flatMap(({ entries }) => entries.map(({ teamId }) => teamId)),
    );
    const ownTeam = teams.find((team) => team.id === teamId);

    return {
      team: ownTeam && toTeamRecord(ownTeam),
      entries: ownEntries
        .filter(({ status }) => status === 'active')
        .map(({ id, divisionId }) => ({ id, divisionId })),
      divisions,
      sports: sports.filter((sport) => sportIds.has(sport.id)).map(toSportRecord),
      venues: venues.map(toVenueRecord),
      opponents: Object.fromEntries(
        teams
          .filter((team) => team.id !== teamId && opponentIds.has(team.id))
          .map(({ id, name, logoUrl }) => [id, { name, logoUrl: logoUrl ?? undefined }]),
      ),
      matches,
      placements: placementGroups
        .flat()
        .filter((row) => row.teamId === teamId)
        .map(({ id, divisionId, rank, medalType }) => ({ id, divisionId, rank, medalType })),
      medals: medalTally.standings.filter((row) => row.teamId === teamId).map(toMedalRow),
      standings: standings.flatMap(({ divisionId, groups }) =>
        groups.flatMap(({ groupName, rows }) =>
          rows.flatMap(({ teamId: rowTeamId, entryId, rank, points, needsManualTieBreak }) =>
            rowTeamId === teamId && entryId
              ? [{ entryId, divisionId, groupName, rank, points, needsManualTieBreak }]
              : [],
          ),
        ),
      ),
    };
  } catch (cause) {
    throw mapAdapterError(cause, 'ไม่สามารถโหลดข้อมูลการแข่งขันของทีมได้');
  }
}
