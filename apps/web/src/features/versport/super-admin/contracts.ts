export type EventStatus = 'draft' | 'pending' | 'active' | 'suspended' | 'archived';

// Request bodies mirror the supported subset of the platform DTOs.
export interface CreateEventInput {
  institutionName: string;
  name: string;
  slug: string;
  description?: string | null;
  teamLabel: string;
  isPublic: boolean;
  startDate: string | null;
  endDate: string | null;
  initialEventAdminUserId?: string;
}

export interface CloneEventInput extends CreateEventInput {
  includeVenues: boolean;
  includeSportsAndDivisions: boolean;
  includeTheme: boolean;
}

export interface CloneSummary {
  sourceEventId: string;
  venuesCopied: number;
  sportsCopied: number;
  divisionsCopied: number;
  themeCopied: boolean;
}

export interface PlatformEvent extends Omit<CreateEventInput, 'initialEventAdminUserId'> {
  id: string;
  status: EventStatus;
  themeConfig: unknown;
  clonedFromEventId: string | null;
  counts: { venues: number; sports: number; divisions: number; teams: number; matches: number };
}

export interface CreateUserInput {
  username: string;
  email: string;
  fullName: string;
  sendActivationEmail: boolean;
  isSuperAdmin?: boolean;
  password?: string;
  mustChangePassword?: boolean;
  isActive?: boolean;
}

export interface PlatformUser extends Omit<
  CreateUserInput,
  'sendActivationEmail' | 'password' | 'isActive' | 'isSuperAdmin' | 'mustChangePassword'
> {
  id: string;
  isSuperAdmin: boolean;
  isActive: boolean;
  mustChangePassword: boolean;
  passwordChangedAt: string | null;
  isLocked?: boolean;
  lockedUntil?: string | null;
  mfaEnabled?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface Membership {
  membershipId: string;
  eventId: string;
  role: 'event_admin' | 'scorekeeper' | 'team_manager';
  isActive: boolean;
  teamId?: string | null;
  teamName?: string | null;
  assignedSports?: Array<{ sportId: string; sportName: string }>;
}

// Joins event, account and membership projections for the two platform workspaces.
export interface PlatformSnapshot {
  events: PlatformEvent[];
  users: (PlatformUser & { memberships: Membership[] })[];
  cloneSummaries: Record<string, CloneSummary>;
}

export function pendingActivation(user: PlatformUser): boolean {
  return !user.isActive && user.mustChangePassword && user.passwordChangedAt === null;
}

export function accountStatus(user: PlatformUser): 'Active' | 'Pending' | 'Suspended' {
  if (user.isActive) return 'Active';
  return pendingActivation(user) ? 'Pending' : 'Suspended';
}

export const mockEventTransitions: Record<EventStatus, readonly EventStatus[]> = {
  draft: ['active', 'archived'],
  pending: ['active', 'draft', 'archived'],
  active: ['archived'],
  suspended: ['active', 'archived'],
  archived: [],
};

export const realEventTransitions: Record<EventStatus, readonly EventStatus[]> = {
  draft: ['pending', 'active', 'archived'],
  pending: ['active', 'draft', 'archived'],
  active: ['suspended', 'archived'],
  suspended: ['active', 'archived'],
  archived: [],
};

export interface PlatformOverviewReport {
  generatedAt: string;
  filters: { year: number | null; status: EventStatus | null };
  totals: {
    totalEvents: number;
    totalInstitutions: number;
    byStatus: Record<EventStatus, number>;
    totalTeams: number;
    totalAthletes: number;
    totalMatches: number;
    officialMatches: number;
    completionRatePercent: number;
  };
  events: Array<{
    eventId: string;
    slug: string;
    name: string;
    institutionName: string;
    status: EventStatus;
    startDate: string | null;
    endDate: string | null;
    teamsCount: number;
    athletesCount: number;
    matchesCount: number;
    officialMatchesCount: number;
    progressPercent: number;
  }>;
}

export interface PlatformAuditLogItem {
  id: string;
  eventId: string | null;
  userId: string | null;
  actor: { id: string; username: string; fullName: string } | null;
  action: string;
  targetTable: string;
  targetId: string | null;
  oldValue?: unknown;
  newValue?: unknown;
  reason: string | null;
  disputeNote: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export interface PaginatedPlatformAuditLogs {
  items: PlatformAuditLogItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface SuperAdminAdapter {
  read(): Promise<PlatformSnapshot>;
  createEvent(input: CreateEventInput): Promise<PlatformEvent>;
  cloneEvent(
    eventId: string,
    input: CloneEventInput,
  ): Promise<{ event: PlatformEvent; clonedSummary: CloneSummary }>;
  updateEventStatus(
    eventId: string,
    input: { status: EventStatus; reason?: string },
  ): Promise<PlatformEvent>;
  updateEventVisibility?(
    slug: string,
    isPublic: boolean,
  ): Promise<Pick<PlatformEvent, 'id' | 'status' | 'isPublic'>>;
  createUser(
    input: CreateUserInput,
  ): Promise<{ user: PlatformUser; activationEmailQueued: boolean }>;
  updateUser?(
    userId: string,
    input: {
      username?: string;
      email?: string;
      fullName?: string;
      isSuperAdmin?: boolean;
      mustChangePassword?: boolean;
    },
  ): Promise<PlatformUser>;
  updateUserStatus(
    userId: string,
    input: { isActive: boolean; reason?: string },
  ): Promise<PlatformUser>;
  appointMember(
    eventId: string,
    input: { userId: string; role: Membership['role']; teamId?: string; sportIds?: string[] },
  ): Promise<void>;
  listMembershipScope?(
    slug: string,
    kind: 'sports' | 'teams',
  ): Promise<{ id: string; name: string }[]>;
  updateMembership?(
    eventId: string,
    membershipId: string,
    input: {
      role?: Membership['role'];
      teamId?: string;
      isActive?: boolean;
      reason?: string;
    },
  ): Promise<void>;
  simulateActivation(userId: string): Promise<void>;
  resendActivation?(userId: string): Promise<{ expiresIn: number }>;
  unlockUser?(userId: string): Promise<PlatformUser>;
  sendPasswordReset?(userId: string): Promise<{ expiresIn: number }>;
  revokeSessions?(userId: string): Promise<{ revokedSessions: number }>;
  deactivateMembership?(eventId: string, membershipId: string): Promise<void>;
  getOverviewReport?(query?: {
    year?: number;
    status?: EventStatus;
  }): Promise<PlatformOverviewReport>;
  exportOverviewReport?(input: {
    year?: number;
    status?: EventStatus;
    format: 'csv' | 'json';
  }): Promise<{ blob: Blob; filename: string }>;
  listAuditLogs?(query?: {
    scope?: 'all' | 'platform' | 'tenant';
    eventId?: string;
    action?: string;
    targetTable?: string;
    targetId?: string;
    userId?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedPlatformAuditLogs>;
}

export class PlatformError extends Error {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}
