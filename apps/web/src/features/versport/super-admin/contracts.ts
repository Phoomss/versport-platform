export type EventStatus = 'draft' | 'pending' | 'active' | 'suspended' | 'archived';

// Request bodies mirror the supported subset of the platform DTOs.
export interface CreateEventInput {
  institutionName: string;
  name: string;
  slug: string;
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
  isActive?: boolean;
}

export interface PlatformUser extends Omit<
  CreateUserInput,
  'sendActivationEmail' | 'password' | 'isActive' | 'isSuperAdmin'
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
}

export interface Membership {
  membershipId: string;
  eventId: string;
  role: 'event_admin' | 'scorekeeper' | 'team_manager';
  isActive: boolean;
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
  createUser(
    input: CreateUserInput,
  ): Promise<{ user: PlatformUser; activationEmailQueued: boolean }>;
  updateUserStatus(
    userId: string,
    input: { isActive: boolean; reason?: string },
  ): Promise<PlatformUser>;
  appointMember(
    eventId: string,
    input: { userId: string; role: 'event_admin' | 'scorekeeper' | 'team_manager' },
  ): Promise<void>;
  simulateActivation(userId: string): Promise<void>;
  resendActivation?(userId: string): Promise<{ expiresIn: number }>;
  unlockUser?(userId: string): Promise<PlatformUser>;
  sendPasswordReset?(userId: string): Promise<{ expiresIn: number }>;
  revokeSessions?(userId: string): Promise<{ revokedSessions: number }>;
  deactivateMembership?(eventId: string, membershipId: string): Promise<void>;
}

export class PlatformError extends Error {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}
