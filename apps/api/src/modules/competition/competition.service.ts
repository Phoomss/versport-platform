import { ForbiddenException, Injectable } from '@nestjs/common';
import { ERROR_CODES } from '@versport/shared';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import type { AuthenticatedUser } from '../auth/interfaces/auth.interfaces';
import { EventsService } from '../events/services/events.service';
import { competitionAccess } from '../tenant-context/competition-access';
import { MatchesScoringService } from '../matches-scoring/services/matches-scoring.service';
import { StandingsService } from '../matches-scoring/services/standings.service';
import { PlacementsService } from '../placements-certificates/services/placements.service';
import { SportsDivisionsService } from '../sports-divisions/services/sports-divisions.service';
import type { EventMembershipContext } from '../tenant-context/interfaces/tenant-context.interfaces';
import { VenuesService } from '../venues/services/venues.service';

@Injectable()
export class CompetitionService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly events: EventsService,
    private readonly sports: SportsDivisionsService,
    private readonly venues: VenuesService,
    private readonly matches: MatchesScoringService,
    private readonly standings: StandingsService,
    private readonly placements: PlacementsService,
  ) {}

  async scorekeeper(
    eventId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ) {
    const { sportIds } = competitionAccess(eventId, actor, memberships);
    const [profile, sports, venues] = await Promise.all([
      this.events.getCompetitionProfile(eventId),
      this.sports.listCompetitionSports(eventId, { sportIds }),
      this.venues.listCompetitionVenues(eventId, { sportIds }),
    ]);
    return { profile, sports, venues };
  }

  async team(
    eventId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    teamId: string,
  ) {
    // A second role (including administrator) must not expand the selected team's workspace.
    if (!competitionAccess(eventId, actor, memberships).teamIds.includes(teamId)) {
      throw new ForbiddenException({ code: ERROR_CODES.FORBIDDEN, message: 'Team not assigned' });
    }
    const [entries, matches, venues, tally] = await Promise.all([
      this.prisma.withTenant(eventId, (tx) =>
        tx.entry.findMany({
          where: { eventId, teamId },
          select: { id: true, divisionId: true, status: true },
        }),
      ),
      this.matches.listTeamMatches(eventId, teamId),
      this.venues.listCompetitionVenues(eventId, { teamId }),
      this.placements.getEventMedalTally(eventId),
    ]);
    const divisionIds = [...new Set(entries.map((e) => e.divisionId))];
    const teamIds = new Set([teamId]);
    for (const match of matches) {
      for (const entry of match.entries) if (entry.teamId) teamIds.add(entry.teamId);
    }
    const [sports, teams, placements] = await Promise.all([
      this.sports.listCompetitionSports(eventId, { divisionIds }),
      this.prisma.withTenant(eventId, (tx) =>
        tx.team.findMany({
          where: { eventId, id: { in: [...teamIds] } },
          select: {
            id: true,
            eventId: true,
            name: true,
            shortName: true,
            colorHex: true,
            logoUrl: true,
            createdAt: true,
            updatedAt: true,
          },
        }),
      ),
      this.prisma.withTenant(eventId, (tx) =>
        tx.placement.findMany({
          where: { eventId, entry: { teamId } },
          select: { id: true, divisionId: true, rank: true, medalType: true },
          orderBy: { rank: 'asc' },
        }),
      ),
    ]);
    const tables = await Promise.all(
      sports
        .flatMap((s) => s.divisions ?? [])
        .filter((d) => d.format === 'round_robin' || d.format === 'group_knockout')
        .map((d) => this.standings.getDivisionStandings(eventId, d.id)),
    );
    const standings = tables.flatMap(({ divisionId, groups }) =>
      groups.flatMap(({ groupName, rows }) =>
        rows
          .filter((row) => row.teamId === teamId)
          .map(({ entryId, rank, points, needsManualTieBreak }) => ({
            entryId,
            divisionId,
            groupName,
            rank,
            points,
            needsManualTieBreak,
          })),
      ),
    );
    return {
      eventId,
      teamId,
      teams,
      sports,
      venues,
      matches,
      entries,
      placements,
      standings,
      medals: tally.standings.filter((row) => row.teamId === teamId),
    };
  }
}
