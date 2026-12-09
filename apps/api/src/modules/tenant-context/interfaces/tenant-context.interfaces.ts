import type { EventRole, EventStatus } from '@versport/database';
import type { Request } from 'express';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';

export interface ResolvedEventContext {
  id: string;
  slug: string;
  name: string;
  institutionName: string;
  status: EventStatus;
  isPublic: boolean;
}

export interface EventMembershipContext {
  id: string;
  eventId: string;
  userId: string;
  role: EventRole;
  teamId: string | null;
  isActive: boolean;
  assignedSportIds: string[];
}

export type TenantAuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
  event?: ResolvedEventContext;
  eventMemberships?: EventMembershipContext[];
};
