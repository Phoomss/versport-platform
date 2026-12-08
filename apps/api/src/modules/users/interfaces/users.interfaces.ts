import type { EventRole, EventStatus } from '@versport/database';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface SafeUserSummary {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isSuperAdmin: boolean;
  isActive: boolean;
  mustChangePassword: boolean;
  mfaEnabled: boolean;
  isLocked: boolean;
  lockedUntil: string | null;
  lastLoginAt: string | null;
  passwordChangedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AssignedSportSummary {
  assignmentId: string;
  sportId: string;
  sportName: string;
  sportSlug: string;
  assignedAt: string;
}

export interface TeamSummary {
  id: string;
  name: string;
  shortName: string | null;
}

export interface UserEventMembershipSummary {
  membershipId: string;
  eventId: string;
  eventSlug: string;
  eventName: string;
  institutionName: string;
  eventStatus: EventStatus;
  role: EventRole;
  isActive: boolean;
  team: TeamSummary | null;
  assignedSports: AssignedSportSummary[];
  createdAt: string;
  updatedAt: string;
}

export interface PlatformUserDetail extends SafeUserSummary {
  memberships: UserEventMembershipSummary[];
}

export interface CreatePlatformUserResult {
  user: SafeUserSummary;
  activationEmailQueued: boolean;
}

export interface EventMemberUserSummary {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isActive: boolean;
  mustChangePassword: boolean;
}

export interface EventMembershipItem {
  id: string;
  eventId: string;
  userId: string;
  role: EventRole;
  teamId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  user: EventMemberUserSummary;
  team: TeamSummary | null;
  assignedSports: AssignedSportSummary[];
}

export interface CreateEventMembershipResult {
  membership: EventMembershipItem;
  userCreated: boolean;
  activationEmailQueued: boolean;
}

export interface EventUserLookupResponse {
  found: boolean;
  user?: {
    id: string;
    username: string;
    email: string;
    fullName: string;
    isActive: boolean;
    existingMembershipsInEvent: Array<{
      membershipId: string;
      role: EventRole;
      teamId: string | null;
      isActive: boolean;
    }>;
  };
}
