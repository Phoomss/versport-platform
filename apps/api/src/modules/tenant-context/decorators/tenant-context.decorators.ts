import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { EventRole } from '@versport/shared';
import type {
  EventMembershipContext,
  ResolvedEventContext,
  TenantAuthenticatedRequest,
} from '../interfaces/tenant-context.interfaces';

export const EVENT_ROLES_KEY = 'eventRoles';
export const ALLOW_SUPER_ADMIN_KEY = 'allowSuperAdmin';
export const ALLOW_ARCHIVED_WRITE_KEY = 'allowArchivedWrite';

/**
 * Layer 3 Guard Metadata: Required active `event_memberships.role` for the current `:slug` event.
 */
export const EventRoles = (...roles: EventRole[]) => SetMetadata(EVENT_ROLES_KEY, roles);

/**
 * Layer 3 Guard Metadata: Permits Platform Super Admins (`isSuperAdmin = true`) on an event-scoped
 * route (e.g. appointing `event_admin` or viewing event memberships).
 */
export const AllowSuperAdmin = () => SetMetadata(ALLOW_SUPER_ADMIN_KEY, true);

/**
 * Layer 2 Guard Metadata: Permits mutating requests even when `event.status === 'archived'`.
 */
export const AllowArchivedWrite = () => SetMetadata(ALLOW_ARCHIVED_WRITE_KEY, true);

/**
 * Extracts the Layer 2 resolved `Event` context attached by `EventSlugGuard`.
 */
export const CurrentEvent = createParamDecorator(
  (property: keyof ResolvedEventContext | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<TenantAuthenticatedRequest>();
    const event = request.event;
    if (!event) return undefined;
    return property ? event[property] : event;
  },
);

/**
 * Extracts the Layer 3 active event memberships attached by `EventRoleGuard`.
 */
export const CurrentEventMemberships = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): EventMembershipContext[] => {
    const request = ctx.switchToHttp().getRequest<TenantAuthenticatedRequest>();
    return request.eventMemberships ?? [];
  },
);
