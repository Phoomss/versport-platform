import { usersMyMembershipsApi } from '../../../lib/api-auth';
import { teamCompetitionApi, tenantGetSettingsApi } from '../../../lib/api-event-admin';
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

export async function loadTeamCompetition(
  request: AuthorizedRequestFn,
  scope: { slug: string; id: string },
  teamId: string,
  signal: AbortSignal,
) {
  const { slug, id } = scope;
  try {
    const {
      teams,
      sports,
      venues,
      matches: matchDtos,
      entries: ownEntries,
      placements,
      medals,
      standings,
    } = await request((token) => teamCompetitionApi(token, slug, id, teamId, signal));

    const allDivisions = sports.flatMap((sport) =>
      (sport.divisions ?? []).filter(
        (division) => division.eventId === id && division.sportId === sport.id,
      ),
    );
    const divisionIds = new Set([...ownEntries, ...matchDtos].map(({ divisionId }) => divisionId));
    const ownDivisions = allDivisions.filter((division) => divisionIds.has(division.id));
    const divisions = ownDivisions.map(toDivisionRecord);
    const divisionsById = new Map(divisions.map((division) => [division.id, division]));
    const sportIds = new Set(divisions.map(({ sportId }) => sportId));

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
      placements,
      medals: medals.map(toMedalRow),
      standings,
    };
  } catch (cause) {
    throw mapAdapterError(cause, 'ไม่สามารถโหลดข้อมูลการแข่งขันของทีมได้');
  }
}
