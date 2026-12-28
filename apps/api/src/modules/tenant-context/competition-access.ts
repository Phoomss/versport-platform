import type { Prisma } from '@versport/database';
import { EVENT_ROLES } from '@versport/shared';
import type { AuthenticatedUser } from '../auth/interfaces/auth.interfaces';
import type {
  EventMembershipContext,
  ResolvedEventContext,
} from './interfaces/tenant-context.interfaces';

export function competitionAccess(
  eventId: string,
  actor: Pick<AuthenticatedUser, 'id' | 'isSuperAdmin'>,
  memberships: EventMembershipContext[],
) {
  const active = memberships.filter(
    (m) => m.isActive && m.eventId === eventId && m.userId === actor.id,
  );
  const admin = actor.isSuperAdmin || active.some((m) => m.role === EVENT_ROLES.EVENT_ADMIN);
  const sportIds = active.flatMap((m) =>
    m.role === EVENT_ROLES.SCOREKEEPER ? m.assignedSportIds : [],
  );
  const teamIds = active.flatMap((m) =>
    m.role === EVENT_ROLES.TEAM_MANAGER && m.teamId ? [m.teamId] : [],
  );
  // Prisma ANDs this condition with every caller-supplied filter. Empty grants match no rows.
  const where: Prisma.MatchWhereInput = admin
    ? {}
    : {
        OR: [
          { division: { sportId: { in: sportIds } } },
          { matchEntries: { some: { entry: { teamId: { in: teamIds } } } } },
        ],
      };
  return { admin, sportIds, teamIds, where };
}

export function resultAccess(
  event: ResolvedEventContext,
  actor: Pick<AuthenticatedUser, 'id' | 'isSuperAdmin'>,
  memberships: EventMembershipContext[],
) {
  const access = competitionAccess(event.id, actor, memberships);
  const published = event.isPublic && (event.status === 'active' || event.status === 'archived');
  return { ...access, fullResults: published || access.admin };
}
