export type EventStatus = 'draft' | 'active' | 'archived';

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
}

export interface PlatformUser extends Omit<CreateUserInput, 'sendActivationEmail'> {
  id: string;
  isSuperAdmin: boolean;
  isActive: boolean;
  mustChangePassword: boolean;
  passwordChangedAt: string | null;
}

export interface Membership {
  membershipId: string;
  eventId: string;
  role: 'event_admin' | 'scorekeeper' | 'team_manager';
  isActive: boolean;
}

// The mock joins event, account and membership projections for the two workspaces.
export interface PlatformSnapshot {
  events: PlatformEvent[];
  users: (PlatformUser & { memberships: Membership[] })[];
  cloneSummaries: Record<string, CloneSummary>;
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
  createUser(
    input: CreateUserInput,
  ): Promise<{ user: PlatformUser; activationEmailQueued: boolean }>;
  updateUserStatus(
    userId: string,
    input: { isActive: boolean; reason?: string },
  ): Promise<PlatformUser>;
  appointMember(eventId: string, input: { userId: string; role: 'event_admin' }): Promise<void>;
  simulateActivation(userId: string): Promise<void>;
}

export class PlatformError extends Error {
  constructor(
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}
