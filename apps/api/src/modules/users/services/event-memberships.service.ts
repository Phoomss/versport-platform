import {
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { EventRole, Prisma } from '@versport/database';
import { ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AUTH_ERROR_CODES } from '../../auth/constants/auth.constants';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { OneTimeTokenService } from '../../auth/services/one-time-token.service';
import { PasswordService } from '../../auth/services/password.service';
import { TenantContextService } from '../../tenant-context/services/tenant-context.service';
import {
  FORBIDDEN_EVENT_ADMIN_USER_FIELDS,
  USER_AUDIT_ACTIONS,
  USER_LIMITS,
  USER_REDIS_KEYS,
} from '../constants/users.constants';
import type {
  CreateEventMembershipInput,
  ListEventMembershipsQuery,
  LookupEventUserInput,
  UpdateEventMembershipInput,
} from '../dto/users.schemas';
import type {
  AssignedSportSummary,
  CreateEventMembershipResult,
  EventMembershipItem,
  EventUserLookupResponse,
  PaginatedResponse,
} from '../interfaces/users.interfaces';
import { UserAuditService } from './user-audit.service';
import { type RawMembershipWithRelations, toEventMembershipItem } from './user-mapper.util';

const MEMBERSHIP_RELATIONS_INCLUDE = (eventId: string) => ({
  user: {
    select: {
      id: true,
      username: true,
      email: true,
      fullName: true,
      isActive: true,
      mustChangePassword: true,
    },
  },
  team: {
    select: {
      id: true,
      name: true,
      shortName: true,
    },
  },
  scorekeeperAssignments: {
    where: { eventId },
    include: {
      sport: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' as const },
  },
});

/**
 * Event Membership & Scorekeeper Sport Assignment Service
 * (SRS v1.1.0 FR-13.1, FR-13.3, PERM-ACC-02, PERM-ACC-03, DEC-SEC-001 Option A,
 *  AC-FR-33, AC-FR-35, AC-SEC-02, AC-SEC-05).
 */
@Injectable()
export class EventMembershipsService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
    private readonly passwordService: PasswordService,
    private readonly oneTimeTokenService: OneTimeTokenService,
    private readonly tenantContextService: TenantContextService,
    private readonly auditService: UserAuditService,
  ) {}

  /**
   * Explicitly intercepts and logs any attempt by an Event Admin to mutate global `users`
   * credentials or `users.is_active` through event-scoped routes (`AC-FR-33`, `AC-SEC-05`).
   */
  async assertNoForbiddenGlobalUserFields(
    rawBody: unknown,
    eventId: string,
    actor: AuthenticatedUser,
    metadata: RequestMetadata,
    targetId?: string,
  ): Promise<void> {
    if (actor.isSuperAdmin || !rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
      return;
    }

    const bodyRecord = rawBody as Record<string, unknown>;
    const forbiddenFields = Object.keys(bodyRecord).filter((key) =>
      FORBIDDEN_EVENT_ADMIN_USER_FIELDS.has(key),
    );

    if (forbiddenFields.length > 0) {
      await this.auditService.logTenantSecurityEvent(eventId, {
        action: USER_AUDIT_ACTIONS.SECURITY_ESCALATION_DENIED,
        actorUserId: actor.id,
        targetTable: 'event_memberships',
        targetId: targetId ?? null,
        newValue: { forbiddenFields },
        reason: 'Event Admin attempted to mutate global user credentials/status (DEC-SEC-001)',
        metadata,
      });

      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message:
          'Event admins cannot modify global user credentials or account status; manage event_memberships.is_active instead',
      });
    }
  }

  async listMemberships(
    eventId: string,
    query: ListEventMembershipsQuery,
  ): Promise<PaginatedResponse<EventMembershipItem>> {
    const where: Prisma.EventMembershipWhereInput = {
      eventId,
      ...(query.role !== undefined ? { role: query.role } : {}),
      ...(query.isActive !== undefined ? { isActive: query.isActive } : {}),
      ...(query.teamId !== undefined ? { teamId: query.teamId } : {}),
      ...(query.search
        ? {
            user: {
              OR: [
                { username: { contains: query.search, mode: 'insensitive' } },
                { email: { contains: query.search, mode: 'insensitive' } },
                { fullName: { contains: query.search, mode: 'insensitive' } },
              ],
            },
          }
        : {}),
    };

    const skip = (query.page - 1) * query.limit;

    const { rows, total } = await this.prisma.withTenant(eventId, async (tx) => {
      const [items, count] = await Promise.all([
        tx.eventMembership.findMany({
          where,
          include: MEMBERSHIP_RELATIONS_INCLUDE(eventId),
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
        }),
        tx.eventMembership.count({ where }),
      ]);
      return { rows: items, total: count };
    });

    const filtered = rows.filter((row) => row.eventId === eventId);

    return {
      items: filtered.map((row) => toEventMembershipItem(row as RawMembershipWithRelations)),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async getMembershipById(eventId: string, membershipId: string): Promise<EventMembershipItem> {
    const row = await this.prisma.withTenant(eventId, async (tx) => {
      return tx.eventMembership.findFirst({
        where: { id: membershipId, eventId },
        include: MEMBERSHIP_RELATIONS_INCLUDE(eventId),
      });
    });

    if (!row || row.eventId !== eventId) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event membership not found in this event',
      });
    }

    return toEventMembershipItem(row as RawMembershipWithRelations);
  }

  /**
   * Exact-match user lookup for Event Admins with Redis rate limiting to prevent
   * global account enumeration (`DEC-SEC-001 Option A`).
   */
  async lookupUserByExactIdentifier(
    eventId: string,
    actor: AuthenticatedUser,
    input: LookupEventUserInput,
  ): Promise<EventUserLookupResponse> {
    const rlKey = USER_REDIS_KEYS.LOOKUP_RL(eventId, actor.id);
    const { count, ttlSeconds } = await this.redis.incrementWithWindow(
      rlKey,
      USER_LIMITS.LOOKUP_WINDOW_SECONDS,
    );

    if (count > USER_LIMITS.LOOKUP_MAX_ATTEMPTS) {
      throw new HttpException(
        {
          code: AUTH_ERROR_CODES.RATE_LIMIT_EXCEEDED,
          message: 'Too many user lookup requests. Please try again later.',
          retryAfterSeconds: ttlSeconds,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    const user = input.email
      ? await this.prisma.platform.user.findUnique({ where: { email: input.email } })
      : await this.prisma.platform.user.findUnique({ where: { username: input.username! } });

    if (!user) {
      return { found: false };
    }

    const existingInEvent = await this.prisma.withTenant(eventId, async (tx) => {
      return tx.eventMembership.findMany({
        where: { eventId, userId: user.id },
        select: { id: true, role: true, teamId: true, isActive: true },
        orderBy: { createdAt: 'asc' },
      });
    });

    return {
      found: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        isActive: user.isActive,
        existingMembershipsInEvent: existingInEvent.map((m) => ({
          membershipId: m.id,
          role: m.role,
          teamId: m.teamId,
          isActive: m.isActive,
        })),
      },
    };
  }

  async createMembership(
    eventId: string,
    actor: AuthenticatedUser,
    input: CreateEventMembershipInput,
    metadata: RequestMetadata,
  ): Promise<CreateEventMembershipResult> {
    // DEC-SEC-001 / FR-13.1: Event Admins cannot appoint event_admin; only Super Admin can
    if (!actor.isSuperAdmin && input.role === EVENT_ROLES.EVENT_ADMIN) {
      await this.auditService.logTenantSecurityEvent(eventId, {
        action: USER_AUDIT_ACTIONS.SECURITY_ESCALATION_DENIED,
        actorUserId: actor.id,
        targetTable: 'event_memberships',
        newValue: { attemptedRole: input.role },
        reason: 'Event Admin attempted to assign event_admin role',
        metadata,
      });

      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Only platform super admins can appoint event_admin memberships',
      });
    }

    const dedupedSportIds = input.sportIds ? Array.from(new Set(input.sportIds)) : [];

    // Pre-validate tenant-owned references (`teamId`, `sportIds`) BEFORE any global user creation
    // so an invalid/cross-tenant reference never leaves behind an orphaned user row.
    await this.validateTenantReferencesOrThrow(
      eventId,
      actor,
      input.role === EVENT_ROLES.TEAM_MANAGER ? (input.teamId ?? null) : null,
      dedupedSportIds,
      metadata,
    );

    let targetUserId: string;
    let targetEmail: string;
    let targetFullName: string;
    let userCreated = false;
    let activationEmailQueued = false;

    if (input.createUser) {
      const [existingByUsername, existingByEmail] = await Promise.all([
        this.prisma.platform.user.findUnique({ where: { username: input.createUser.username } }),
        this.prisma.platform.user.findUnique({ where: { email: input.createUser.email } }),
      ]);

      if (existingByUsername) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message:
            'Username already exists; link the existing user instead of creating a duplicate',
          details: [
            { field: 'createUser.username', code: 'DUPLICATE', message: 'Username exists' },
          ],
        });
      }
      if (existingByEmail) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: 'Email already exists; link the existing user instead of creating a duplicate',
          details: [{ field: 'createUser.email', code: 'DUPLICATE', message: 'Email exists' }],
        });
      }

      // DEC-SEC-001 Option A: New invited user is inactive until activated via 24h One-Time Token
      const placeholderHash = await this.passwordService.hashPassword(
        this.passwordService.generateSecureToken(32),
      );

      const newUser = await this.prisma.platform.user.create({
        data: {
          username: input.createUser.username,
          email: input.createUser.email,
          fullName: input.createUser.fullName,
          passwordHash: placeholderHash,
          isSuperAdmin: false,
          isActive: false,
          mustChangePassword: true,
          passwordChangedAt: null,
        },
      });

      targetUserId = newUser.id;
      targetEmail = newUser.email;
      targetFullName = newUser.fullName;
      userCreated = true;
    } else {
      const existingUser = input.userId
        ? await this.prisma.platform.user.findUnique({ where: { id: input.userId } })
        : input.email
          ? await this.prisma.platform.user.findUnique({ where: { email: input.email } })
          : await this.prisma.platform.user.findUnique({ where: { username: input.username! } });

      if (!existingUser) {
        throw new NotFoundException({
          code: 'USER_NOT_FOUND',
          message: 'Target user account not found',
        });
      }

      targetUserId = existingUser.id;
      targetEmail = existingUser.email;
      targetFullName = existingUser.fullName;
    }

    const createdMembership = await this.prisma.withTenant(eventId, async (tx) => {
      // Prevent duplicate membership of the same (user, role, team) within this event
      const duplicateWhere: Prisma.EventMembershipWhereInput = {
        eventId,
        userId: targetUserId,
        role: input.role,
        ...(input.role === EVENT_ROLES.TEAM_MANAGER ? { teamId: input.teamId ?? null } : {}),
      };

      const duplicate = await tx.eventMembership.findFirst({
        where: duplicateWhere,
      });

      if (duplicate) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: 'User already has this membership in the event',
          details: [
            {
              field: 'role',
              code: 'DUPLICATE',
              message: duplicate.isActive
                ? 'Active membership already exists'
                : 'Inactive membership already exists; reactivate it instead',
            },
          ],
        });
      }

      const membership = await tx.eventMembership.create({
        data: {
          eventId,
          userId: targetUserId,
          role: input.role,
          teamId: input.role === EVENT_ROLES.TEAM_MANAGER ? (input.teamId ?? null) : null,
          isActive: true,
        },
      });

      if (input.role === EVENT_ROLES.SCOREKEEPER && dedupedSportIds.length > 0) {
        for (const sportId of dedupedSportIds) {
          await tx.scorekeeperAssignment.create({
            data: {
              eventId,
              membershipId: membership.id,
              sportId,
            },
          });
        }
      }

      await this.auditService.logTenantTx(tx, eventId, {
        action: userCreated
          ? USER_AUDIT_ACTIONS.EVENT_USER_INVITED_AND_CREATED
          : USER_AUDIT_ACTIONS.MEMBERSHIP_CREATED,
        actorUserId: actor.id,
        targetTable: 'event_memberships',
        targetId: membership.id,
        newValue: {
          userId: targetUserId,
          role: membership.role,
          teamId: membership.teamId,
          isActive: membership.isActive,
          assignedSportIds: dedupedSportIds,
          userCreated,
        },
        metadata,
      });

      const hydrated = await tx.eventMembership.findFirst({
        where: { id: membership.id, eventId },
        include: MEMBERSHIP_RELATIONS_INCLUDE(eventId),
      });

      return hydrated as RawMembershipWithRelations;
    });

    if (userCreated) {
      await this.oneTimeTokenService.createActivationToken(
        targetUserId,
        targetEmail,
        targetFullName,
      );
      activationEmailQueued = true;
    }

    await this.tenantContextService.invalidateMembershipCache(eventId, targetUserId);

    return {
      membership: toEventMembershipItem(createdMembership),
      userCreated,
      activationEmailQueued,
    };
  }

  async updateMembership(
    eventId: string,
    actor: AuthenticatedUser,
    membershipId: string,
    input: UpdateEventMembershipInput,
    metadata: RequestMetadata,
  ): Promise<EventMembershipItem> {
    // Load existing membership inside tenant RLS scope first to enforce DEC-SEC-001 boundaries
    const existingSnapshot = await this.prisma.withTenant(eventId, async (tx) => {
      return tx.eventMembership.findFirst({
        where: { id: membershipId, eventId },
        include: {
          user: {
            select: { id: true, isSuperAdmin: true },
          },
        },
      });
    });

    if (!existingSnapshot || existingSnapshot.eventId !== eventId) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event membership not found in this event',
      });
    }

    // DEC-SEC-001: Event Admin cannot modify event_admin or Super Admin memberships, nor promote to event_admin
    if (!actor.isSuperAdmin) {
      if (existingSnapshot.role === EVENT_ROLES.EVENT_ADMIN) {
        await this.auditService.logTenantSecurityEvent(eventId, {
          action: USER_AUDIT_ACTIONS.SECURITY_ESCALATION_DENIED,
          actorUserId: actor.id,
          targetTable: 'event_memberships',
          targetId: membershipId,
          reason: 'Event Admin attempted to modify an event_admin membership',
          metadata,
        });
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Only platform super admins can modify event_admin memberships',
        });
      }

      if (existingSnapshot.user.isSuperAdmin) {
        await this.auditService.logTenantSecurityEvent(eventId, {
          action: USER_AUDIT_ACTIONS.SECURITY_ESCALATION_DENIED,
          actorUserId: actor.id,
          targetTable: 'event_memberships',
          targetId: membershipId,
          reason: 'Event Admin attempted to modify a Super Admin membership',
          metadata,
        });
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Event admins cannot modify memberships belonging to platform super admins',
        });
      }

      if (input.role === EVENT_ROLES.EVENT_ADMIN) {
        await this.auditService.logTenantSecurityEvent(eventId, {
          action: USER_AUDIT_ACTIONS.SECURITY_ESCALATION_DENIED,
          actorUserId: actor.id,
          targetTable: 'event_memberships',
          targetId: membershipId,
          newValue: { attemptedRole: input.role },
          reason: 'Event Admin attempted to promote a membership to event_admin',
          metadata,
        });
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Only platform super admins can assign the event_admin role',
        });
      }
    }

    const nextRole: EventRole = input.role ?? existingSnapshot.role;
    const nextIsActive: boolean = input.isActive ?? existingSnapshot.isActive;
    let nextTeamId: string | null;

    if (nextRole === EVENT_ROLES.TEAM_MANAGER) {
      nextTeamId = input.teamId !== undefined ? input.teamId : existingSnapshot.teamId;
      if (!nextTeamId) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: 'Validation failed',
          details: [
            {
              field: 'teamId',
              code: 'REQUIRED',
              message: 'teamId is required when role is team_manager',
            },
          ],
        });
      }
    } else {
      if (input.teamId !== undefined && input.teamId !== null) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: 'Validation failed',
          details: [
            {
              field: 'teamId',
              code: 'INVALID',
              message: 'teamId is only allowed when role is team_manager',
            },
          ],
        });
      }
      nextTeamId = null;
    }

    if (nextTeamId) {
      await this.validateTenantReferencesOrThrow(eventId, actor, nextTeamId, [], metadata);
    }

    const updatedMembership = await this.prisma.withTenant(eventId, async (tx) => {
      if (nextRole !== existingSnapshot.role || nextTeamId !== existingSnapshot.teamId) {
        const duplicate = await tx.eventMembership.findFirst({
          where: {
            eventId,
            userId: existingSnapshot.userId,
            role: nextRole,
            ...(nextRole === EVENT_ROLES.TEAM_MANAGER ? { teamId: nextTeamId } : {}),
            NOT: { id: membershipId },
          },
        });

        if (duplicate) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: 'Another membership with the same role/team already exists for this user',
          });
        }
      }

      // Leaving scorekeeper role removes stale scorekeeper sport assignments atomically
      if (
        existingSnapshot.role === EVENT_ROLES.SCOREKEEPER &&
        nextRole !== EVENT_ROLES.SCOREKEEPER
      ) {
        await tx.scorekeeperAssignment.deleteMany({
          where: { eventId, membershipId },
        });
      }

      await tx.eventMembership.update({
        where: { id: membershipId },
        data: {
          role: nextRole,
          teamId: nextTeamId,
          isActive: nextIsActive,
        },
      });

      const action =
        existingSnapshot.isActive && !nextIsActive
          ? USER_AUDIT_ACTIONS.MEMBERSHIP_DEACTIVATED
          : !existingSnapshot.isActive && nextIsActive
            ? USER_AUDIT_ACTIONS.MEMBERSHIP_REACTIVATED
            : USER_AUDIT_ACTIONS.MEMBERSHIP_UPDATED;

      await this.auditService.logTenantTx(tx, eventId, {
        action,
        actorUserId: actor.id,
        targetTable: 'event_memberships',
        targetId: membershipId,
        oldValue: {
          role: existingSnapshot.role,
          teamId: existingSnapshot.teamId,
          isActive: existingSnapshot.isActive,
        },
        newValue: {
          role: nextRole,
          teamId: nextTeamId,
          isActive: nextIsActive,
        },
        reason: input.reason ?? null,
        metadata,
      });

      const hydrated = await tx.eventMembership.findFirst({
        where: { id: membershipId, eventId },
        include: MEMBERSHIP_RELATIONS_INCLUDE(eventId),
      });

      return hydrated as RawMembershipWithRelations;
    });

    // AC-SEC-02: Evict cached event memberships immediately so deactivation takes effect at once
    await this.tenantContextService.invalidateMembershipCache(eventId, existingSnapshot.userId);

    return toEventMembershipItem(updatedMembership);
  }

  async deactivateMembership(
    eventId: string,
    actor: AuthenticatedUser,
    membershipId: string,
    metadata: RequestMetadata,
    reason?: string,
  ): Promise<EventMembershipItem> {
    return this.updateMembership(
      eventId,
      actor,
      membershipId,
      { isActive: false, ...(reason ? { reason } : {}) },
      metadata,
    );
  }

  // ===========================================================================
  // Scorekeeper Sport Assignments (FR-13.3, PERM-ACC-02, AC-FR-35)
  // ===========================================================================

  async listScorekeeperSports(
    eventId: string,
    membershipId: string,
  ): Promise<{ membershipId: string; items: AssignedSportSummary[] }> {
    const membership = await this.prisma.withTenant(eventId, async (tx) => {
      return tx.eventMembership.findFirst({
        where: { id: membershipId, eventId },
        include: {
          scorekeeperAssignments: {
            where: { eventId },
            include: {
              sport: { select: { id: true, name: true, slug: true } },
            },
            orderBy: { createdAt: 'asc' },
          },
        },
      });
    });

    if (!membership || membership.eventId !== eventId) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event membership not found in this event',
      });
    }

    if (membership.role !== EVENT_ROLES.SCOREKEEPER) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Sport assignments are only valid for scorekeeper memberships',
      });
    }

    return {
      membershipId: membership.id,
      items: membership.scorekeeperAssignments.map((a) => ({
        assignmentId: a.id,
        sportId: a.sportId,
        sportName: a.sport.name,
        sportSlug: a.sport.slug,
        assignedAt: a.createdAt.toISOString(),
      })),
    };
  }

  async assignScorekeeperSports(
    eventId: string,
    actor: AuthenticatedUser,
    membershipId: string,
    sportIds: string[],
    metadata: RequestMetadata,
  ): Promise<{ membershipId: string; items: AssignedSportSummary[] }> {
    const dedupedSportIds = Array.from(new Set(sportIds));
    await this.validateTenantReferencesOrThrow(eventId, actor, null, dedupedSportIds, metadata);

    const { userId, assignments } = await this.prisma.withTenant(eventId, async (tx) => {
      const membership = await tx.eventMembership.findFirst({
        where: { id: membershipId, eventId },
      });

      if (!membership || membership.eventId !== eventId) {
        throw new NotFoundException({
          code: ERROR_CODES.TENANT_ACCESS_DENIED,
          message: 'Event membership not found in this event',
        });
      }

      if (membership.role !== EVENT_ROLES.SCOREKEEPER) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: 'Sports can only be assigned to memberships with role=scorekeeper',
          details: [
            {
              field: 'membershipId',
              code: 'INVALID_ROLE',
              message: `Membership role is ${membership.role}, expected scorekeeper`,
            },
          ],
        });
      }

      const existing = await tx.scorekeeperAssignment.findMany({
        where: {
          eventId,
          membershipId,
          sportId: { in: dedupedSportIds },
        },
        select: { sportId: true },
      });

      if (existing.length > 0) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: 'One or more sports are already assigned to this scorekeeper',
          details: existing.map((e) => ({
            field: 'sportIds',
            code: 'DUPLICATE',
            message: `Sport ${e.sportId} is already assigned`,
          })),
        });
      }

      for (const sportId of dedupedSportIds) {
        await tx.scorekeeperAssignment.create({
          data: {
            eventId,
            membershipId,
            sportId,
          },
        });
      }

      await this.auditService.logTenantTx(tx, eventId, {
        action: USER_AUDIT_ACTIONS.SCOREKEEPER_SPORT_ASSIGNED,
        actorUserId: actor.id,
        targetTable: 'scorekeeper_assignments',
        targetId: membershipId,
        newValue: { membershipId, addedSportIds: dedupedSportIds },
        metadata,
      });

      const allAssignments = await tx.scorekeeperAssignment.findMany({
        where: { eventId, membershipId },
        include: { sport: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: 'asc' },
      });

      return { userId: membership.userId, assignments: allAssignments };
    });

    await this.tenantContextService.invalidateMembershipCache(eventId, userId);

    return {
      membershipId,
      items: assignments.map((a) => ({
        assignmentId: a.id,
        sportId: a.sportId,
        sportName: a.sport.name,
        sportSlug: a.sport.slug,
        assignedAt: a.createdAt.toISOString(),
      })),
    };
  }

  async replaceScorekeeperSports(
    eventId: string,
    actor: AuthenticatedUser,
    membershipId: string,
    sportIds: string[],
    metadata: RequestMetadata,
  ): Promise<{ membershipId: string; items: AssignedSportSummary[] }> {
    const dedupedSportIds = Array.from(new Set(sportIds));
    if (dedupedSportIds.length > 0) {
      await this.validateTenantReferencesOrThrow(eventId, actor, null, dedupedSportIds, metadata);
    }

    const { userId, assignments } = await this.prisma.withTenant(eventId, async (tx) => {
      const membership = await tx.eventMembership.findFirst({
        where: { id: membershipId, eventId },
      });

      if (!membership || membership.eventId !== eventId) {
        throw new NotFoundException({
          code: ERROR_CODES.TENANT_ACCESS_DENIED,
          message: 'Event membership not found in this event',
        });
      }

      if (membership.role !== EVENT_ROLES.SCOREKEEPER) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: 'Sports can only be assigned to memberships with role=scorekeeper',
        });
      }

      const previous = await tx.scorekeeperAssignment.findMany({
        where: { eventId, membershipId },
        select: { sportId: true },
      });
      const previousSportIds = previous.map((p) => p.sportId);

      const nextSet = new Set(dedupedSportIds);
      const prevSet = new Set(previousSportIds);

      const toRemove = previousSportIds.filter((id) => !nextSet.has(id));
      const toAdd = dedupedSportIds.filter((id) => !prevSet.has(id));

      if (toRemove.length > 0) {
        await tx.scorekeeperAssignment.deleteMany({
          where: {
            eventId,
            membershipId,
            sportId: { in: toRemove },
          },
        });
      }

      for (const sportId of toAdd) {
        await tx.scorekeeperAssignment.create({
          data: {
            eventId,
            membershipId,
            sportId,
          },
        });
      }

      await this.auditService.logTenantTx(tx, eventId, {
        action: USER_AUDIT_ACTIONS.SCOREKEEPER_SPORTS_SYNCED,
        actorUserId: actor.id,
        targetTable: 'scorekeeper_assignments',
        targetId: membershipId,
        oldValue: { sportIds: previousSportIds },
        newValue: { sportIds: dedupedSportIds },
        metadata,
      });

      const allAssignments = await tx.scorekeeperAssignment.findMany({
        where: { eventId, membershipId },
        include: { sport: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: 'asc' },
      });

      return { userId: membership.userId, assignments: allAssignments };
    });

    await this.tenantContextService.invalidateMembershipCache(eventId, userId);

    return {
      membershipId,
      items: assignments.map((a) => ({
        assignmentId: a.id,
        sportId: a.sportId,
        sportName: a.sport.name,
        sportSlug: a.sport.slug,
        assignedAt: a.createdAt.toISOString(),
      })),
    };
  }

  async revokeScorekeeperSport(
    eventId: string,
    actor: AuthenticatedUser,
    membershipId: string,
    sportId: string,
    metadata: RequestMetadata,
  ): Promise<{ success: true; membershipId: string; revokedSportId: string }> {
    const userId = await this.prisma.withTenant(eventId, async (tx) => {
      const membership = await tx.eventMembership.findFirst({
        where: { id: membershipId, eventId },
      });

      if (!membership || membership.eventId !== eventId) {
        throw new NotFoundException({
          code: ERROR_CODES.TENANT_ACCESS_DENIED,
          message: 'Event membership not found in this event',
        });
      }

      if (membership.role !== EVENT_ROLES.SCOREKEEPER) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: 'Sport assignments are only valid for scorekeeper memberships',
        });
      }

      const existing = await tx.scorekeeperAssignment.findFirst({
        where: { eventId, membershipId, sportId },
      });

      if (!existing || existing.eventId !== eventId) {
        throw new NotFoundException({
          code: ERROR_CODES.TENANT_ACCESS_DENIED,
          message: 'Scorekeeper sport assignment not found in this event',
        });
      }

      await tx.scorekeeperAssignment.delete({
        where: { id: existing.id },
      });

      await this.auditService.logTenantTx(tx, eventId, {
        action: USER_AUDIT_ACTIONS.SCOREKEEPER_SPORT_REVOKED,
        actorUserId: actor.id,
        targetTable: 'scorekeeper_assignments',
        targetId: existing.id,
        oldValue: { membershipId, sportId },
        metadata,
      });

      return membership.userId;
    });

    await this.tenantContextService.invalidateMembershipCache(eventId, userId);

    return {
      success: true,
      membershipId,
      revokedSportId: sportId,
    };
  }

  /**
   * Layer 4.5 Object-Tenant Verification (`DEC-SEC-006`, `AC-SEC-07`, `FR-13.3`):
   * Verifies that `teamId` and all `sportIds` exist strictly within `eventId`.
   */
  private async validateTenantReferencesOrThrow(
    eventId: string,
    actor: AuthenticatedUser,
    teamId: string | null,
    sportIds: string[],
    metadata: RequestMetadata,
  ): Promise<void> {
    if (!teamId && sportIds.length === 0) {
      return;
    }

    const result = await this.prisma.withTenant(eventId, async (tx) => {
      let missingTeam = false;
      if (teamId) {
        const team = await tx.team.findFirst({
          where: { id: teamId, eventId },
          select: { id: true, eventId: true },
        });
        if (!team || team.eventId !== eventId) {
          missingTeam = true;
        }
      }

      let missingSportIds: string[] = [];
      if (sportIds.length > 0) {
        const foundSports = await tx.sport.findMany({
          where: {
            id: { in: sportIds },
            eventId,
            deletedAt: null,
          },
          select: { id: true, eventId: true },
        });
        const validIds = new Set(foundSports.filter((s) => s.eventId === eventId).map((s) => s.id));
        missingSportIds = sportIds.filter((id) => !validIds.has(id));
      }

      return { missingTeam, missingSportIds };
    });

    if (result.missingTeam) {
      await this.auditService.logTenantSecurityEvent(eventId, {
        action: USER_AUDIT_ACTIONS.SECURITY_CROSS_TENANT_DENIED,
        actorUserId: actor.id,
        targetTable: 'event_memberships',
        newValue: { teamId },
        reason: 'Referenced team does not belong to this event',
        metadata,
      });

      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Specified team does not belong to this event',
      });
    }

    if (result.missingSportIds.length > 0) {
      await this.auditService.logTenantSecurityEvent(eventId, {
        action: USER_AUDIT_ACTIONS.SECURITY_CROSS_TENANT_DENIED,
        actorUserId: actor.id,
        targetTable: 'scorekeeper_assignments',
        newValue: { missingSportIds: result.missingSportIds },
        reason: 'Referenced sport(s) do not belong to this event or were soft-deleted',
        metadata,
      });

      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'One or more specified sports do not belong to this event',
        details: result.missingSportIds.map((id) => ({
          field: 'sportIds',
          code: ERROR_CODES.TENANT_ACCESS_DENIED,
          message: `Sport ${id} is not available in this event`,
        })),
      });
    }
  }
}
