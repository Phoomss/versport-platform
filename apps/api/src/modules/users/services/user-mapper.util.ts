import type { EventRole, User } from '@versport/database';
import type {
  AssignedSportSummary,
  EventMembershipItem,
  SafeUserSummary,
} from '../interfaces/users.interfaces';

export function toSafeUserSummary(user: User, nowMs = Date.now()): SafeUserSummary {
  const isLocked = Boolean(user.lockedUntil && user.lockedUntil.getTime() > nowMs);

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    isSuperAdmin: user.isSuperAdmin,
    isActive: user.isActive,
    mustChangePassword: user.mustChangePassword,
    mfaEnabled: user.mfaEnabled,
    isLocked,
    lockedUntil: isLocked && user.lockedUntil ? user.lockedUntil.toISOString() : null,
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    passwordChangedAt: user.passwordChangedAt ? user.passwordChangedAt.toISOString() : null,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export interface RawMembershipWithRelations {
  id: string;
  eventId: string;
  userId: string;
  role: EventRole;
  teamId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    isActive: boolean;
    mustChangePassword: boolean;
  };
  team: {
    id: string;
    name: string;
    shortName: string | null;
  } | null;
  scorekeeperAssignments: Array<{
    id: string;
    sportId: string;
    createdAt: Date;
    sport: {
      id: string;
      name: string;
      slug: string;
    };
  }>;
}

export function toEventMembershipItem(row: RawMembershipWithRelations): EventMembershipItem {
  const assignedSports: AssignedSportSummary[] = row.scorekeeperAssignments.map((assignment) => ({
    assignmentId: assignment.id,
    sportId: assignment.sportId,
    sportName: assignment.sport.name,
    sportSlug: assignment.sport.slug,
    assignedAt: assignment.createdAt.toISOString(),
  }));

  return {
    id: row.id,
    eventId: row.eventId,
    userId: row.userId,
    role: row.role,
    teamId: row.teamId,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    user: {
      id: row.user.id,
      username: row.user.username,
      email: row.user.email,
      fullName: row.user.fullName,
      isActive: row.user.isActive,
      mustChangePassword: row.user.mustChangePassword,
    },
    team: row.team
      ? {
          id: row.team.id,
          name: row.team.name,
          shortName: row.team.shortName,
        }
      : null,
    assignedSports,
  };
}
