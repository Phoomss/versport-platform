import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { AuthSessionService } from '../../auth/services/auth-session.service';
import { OneTimeTokenService } from '../../auth/services/one-time-token.service';
import { PasswordService } from '../../auth/services/password.service';
import { USER_AUDIT_ACTIONS } from '../constants/users.constants';
import type {
  CreatePlatformUserInput,
  ListPlatformUsersQuery,
  UpdatePlatformUserInput,
  UpdatePlatformUserStatusInput,
  UpdateSelfProfileInput,
} from '../dto/users.schemas';
import type {
  CreatePlatformUserResult,
  PaginatedResponse,
  PlatformUserDetail,
  SafeUserSummary,
  UserEventMembershipSummary,
} from '../interfaces/users.interfaces';
import { UserAuditService } from './user-audit.service';
import { toSafeUserSummary } from './user-mapper.util';

/**
 * Platform & Self User Management Service
 * (SRS v1.1.0 FR-13.1, PERM-ACC-01, PERM-ACC-03, DEC-SEC-001 Option A, AC-SEC-02).
 */
@Injectable()
export class PlatformUsersService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly passwordService: PasswordService,
    private readonly authSessionService: AuthSessionService,
    private readonly oneTimeTokenService: OneTimeTokenService,
    private readonly auditService: UserAuditService,
  ) {}

  // ===========================================================================
  // Self Account Operations (PERM-ACC-01)
  // ===========================================================================

  async getSelfProfile(userId: string): Promise<SafeUserSummary> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Account not found',
      });
    }

    return toSafeUserSummary(user);
  }

  async updateSelfProfile(
    userId: string,
    input: UpdateSelfProfileInput,
    metadata: RequestMetadata,
  ): Promise<SafeUserSummary> {
    const existing = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new NotFoundException({
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Account not found',
      });
    }

    const updated = await this.prisma.platform.user.update({
      where: { id: userId },
      data: {
        fullName: input.fullName,
      },
    });

    await this.authSessionService.warmUserCache(updated);
    await this.auditService.logPlatform({
      action: USER_AUDIT_ACTIONS.SELF_PROFILE_UPDATED,
      actorUserId: userId,
      targetTable: 'users',
      targetId: userId,
      oldValue: { fullName: existing.fullName },
      newValue: { fullName: updated.fullName },
      metadata,
    });

    return toSafeUserSummary(updated);
  }

  /**
   * Lists a user's memberships across events while strictly honoring PostgreSQL RLS
   * by opening a tenant-scoped transaction (`withTenant`) per event.
   */
  async listUserMembershipsAcrossEvents(
    userId: string,
    options: { activeOnly?: boolean } = {},
  ): Promise<UserEventMembershipSummary[]> {
    const events = await this.prisma.platform.event.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        institutionName: true,
        status: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const memberships: UserEventMembershipSummary[] = [];

    for (const event of events) {
      const eventRows = await this.prisma.withTenant(event.id, async (tx) => {
        return tx.eventMembership.findMany({
          where: {
            eventId: event.id,
            userId,
            ...(options.activeOnly ? { isActive: true } : {}),
          },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                shortName: true,
              },
            },
            scorekeeperAssignments: {
              where: { eventId: event.id },
              include: {
                sport: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
              orderBy: { createdAt: 'asc' },
            },
          },
          orderBy: { createdAt: 'asc' },
        });
      });

      for (const row of eventRows) {
        if (row.eventId !== event.id) continue;
        memberships.push({
          membershipId: row.id,
          eventId: event.id,
          eventSlug: event.slug,
          eventName: event.name,
          institutionName: event.institutionName,
          eventStatus: event.status,
          role: row.role,
          isActive: row.isActive,
          team: row.team
            ? {
                id: row.team.id,
                name: row.team.name,
                shortName: row.team.shortName,
              }
            : null,
          assignedSports: row.scorekeeperAssignments.map((assignment) => ({
            assignmentId: assignment.id,
            sportId: assignment.sportId,
            sportName: assignment.sport.name,
            sportSlug: assignment.sport.slug,
            assignedAt: assignment.createdAt.toISOString(),
          })),
          createdAt: row.createdAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
        });
      }
    }

    return memberships;
  }

  // ===========================================================================
  // Platform Admin User Management Operations (PERM-ACC-03)
  // ===========================================================================

  async listUsers(query: ListPlatformUsersQuery): Promise<PaginatedResponse<SafeUserSummary>> {
    const where: Prisma.UserWhereInput = {};

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }
    if (query.isSuperAdmin !== undefined) {
      where.isSuperAdmin = query.isSuperAdmin;
    }
    if (query.mustChangePassword !== undefined) {
      where.mustChangePassword = query.mustChangePassword;
    }
    if (query.search) {
      where.OR = [
        { username: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { fullName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await Promise.all([
      this.prisma.platform.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      this.prisma.platform.user.count({ where }),
    ]);

    return {
      items: items.map((u) => toSafeUserSummary(u)),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async getUserById(userId: string): Promise<PlatformUserDetail> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const memberships = await this.listUserMembershipsAcrossEvents(user.id, {
      activeOnly: false,
    });

    return {
      ...toSafeUserSummary(user),
      memberships,
    };
  }

  async createUser(
    actorUserId: string,
    input: CreatePlatformUserInput,
    metadata: RequestMetadata,
  ): Promise<CreatePlatformUserResult> {
    await this.assertUniqueCredentials(input.username, input.email);

    const hasDirectPassword = Boolean(input.password);
    const rawPassword = input.password ?? this.passwordService.generateSecureToken(32);
    const passwordHash = await this.passwordService.hashPassword(rawPassword);

    const isActive = hasDirectPassword ? (input.isActive ?? true) : false;
    const mustChangePassword = hasDirectPassword ? (input.mustChangePassword ?? true) : true;
    const shouldSendActivation = !hasDirectPassword && (input.sendActivationEmail ?? true);

    const created = await this.prisma.platform.user.create({
      data: {
        username: input.username,
        email: input.email,
        fullName: input.fullName,
        passwordHash,
        isSuperAdmin: input.isSuperAdmin,
        isActive,
        mustChangePassword,
        passwordChangedAt: hasDirectPassword ? new Date() : null,
      },
    });

    if (shouldSendActivation) {
      await this.oneTimeTokenService.createActivationToken(
        created.id,
        created.email,
        created.fullName,
      );
    }

    await this.auditService.logPlatform({
      action: USER_AUDIT_ACTIONS.PLATFORM_USER_CREATED,
      actorUserId,
      targetTable: 'users',
      targetId: created.id,
      newValue: {
        username: created.username,
        email: created.email,
        fullName: created.fullName,
        isSuperAdmin: created.isSuperAdmin,
        isActive: created.isActive,
        mustChangePassword: created.mustChangePassword,
        provisioningMode: hasDirectPassword ? 'direct_password' : 'one_time_activation',
      },
      metadata,
    });

    return {
      user: toSafeUserSummary(created),
      activationEmailQueued: shouldSendActivation,
    };
  }

  async updateUser(
    actorUserId: string,
    userId: string,
    input: UpdatePlatformUserInput,
    metadata: RequestMetadata,
  ): Promise<SafeUserSummary> {
    const existing = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    if (input.isSuperAdmin === false && existing.isSuperAdmin) {
      if (actorUserId === userId) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: 'Super admin cannot revoke their own super admin privileges',
        });
      }
      await this.assertAnotherActiveSuperAdminExists(userId);
    }

    await this.assertUniqueCredentials(
      input.username && input.username.toLowerCase() !== existing.username.toLowerCase()
        ? input.username
        : undefined,
      input.email && input.email.toLowerCase() !== existing.email.toLowerCase()
        ? input.email
        : undefined,
      userId,
    );

    const updated = await this.prisma.platform.user.update({
      where: { id: userId },
      data: {
        ...(input.username !== undefined ? { username: input.username } : {}),
        ...(input.email !== undefined ? { email: input.email } : {}),
        ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
        ...(input.isSuperAdmin !== undefined ? { isSuperAdmin: input.isSuperAdmin } : {}),
        ...(input.mustChangePassword !== undefined
          ? { mustChangePassword: input.mustChangePassword }
          : {}),
      },
    });

    await this.authSessionService.warmUserCache(updated);
    await this.auditService.logPlatform({
      action: USER_AUDIT_ACTIONS.PLATFORM_USER_UPDATED,
      actorUserId,
      targetTable: 'users',
      targetId: userId,
      oldValue: {
        username: existing.username,
        email: existing.email,
        fullName: existing.fullName,
        isSuperAdmin: existing.isSuperAdmin,
        mustChangePassword: existing.mustChangePassword,
      },
      newValue: {
        username: updated.username,
        email: updated.email,
        fullName: updated.fullName,
        isSuperAdmin: updated.isSuperAdmin,
        mustChangePassword: updated.mustChangePassword,
      },
      metadata,
    });

    return toSafeUserSummary(updated);
  }

  async updateUserStatus(
    actorUserId: string,
    userId: string,
    input: UpdatePlatformUserStatusInput,
    metadata: RequestMetadata,
  ): Promise<{ user: SafeUserSummary; revokedSessions: number }> {
    const existing = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    if (!input.isActive) {
      if (actorUserId === userId) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: 'Super admin cannot suspend their own account',
        });
      }
      if (existing.isSuperAdmin) {
        await this.assertAnotherActiveSuperAdminExists(userId);
      }
    }

    const updated = await this.prisma.platform.user.update({
      where: { id: userId },
      data: {
        isActive: input.isActive,
        ...(input.isActive ? { failedLoginCount: 0, lockedUntil: null } : {}),
      },
    });

    let revokedSessions = 0;
    if (!input.isActive) {
      // AC-SEC-02: Immediately block in-flight Access Tokens and revoke all Refresh Tokens
      revokedSessions = await this.authSessionService.markUserSuspended(userId);
    } else {
      await this.authSessionService.warmUserCache(updated);
    }

    await this.auditService.logPlatform({
      action: input.isActive
        ? USER_AUDIT_ACTIONS.PLATFORM_USER_ACTIVATED
        : USER_AUDIT_ACTIONS.PLATFORM_USER_SUSPENDED,
      actorUserId,
      targetTable: 'users',
      targetId: userId,
      oldValue: { isActive: existing.isActive },
      newValue: { isActive: updated.isActive, revokedSessions },
      reason: input.reason ?? null,
      metadata,
    });

    return {
      user: toSafeUserSummary(updated),
      revokedSessions,
    };
  }

  async unlockUser(
    actorUserId: string,
    userId: string,
    metadata: RequestMetadata,
  ): Promise<SafeUserSummary> {
    const existing = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const updated = await this.prisma.platform.user.update({
      where: { id: userId },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
      },
    });

    await this.auditService.logPlatform({
      action: USER_AUDIT_ACTIONS.PLATFORM_USER_UNLOCKED,
      actorUserId,
      targetTable: 'users',
      targetId: userId,
      oldValue: {
        failedLoginCount: existing.failedLoginCount,
        lockedUntil: existing.lockedUntil?.toISOString() ?? null,
      },
      newValue: {
        failedLoginCount: 0,
        lockedUntil: null,
      },
      metadata,
    });

    return toSafeUserSummary(updated);
  }

  async resendActivation(
    actorUserId: string,
    userId: string,
    metadata: RequestMetadata,
  ): Promise<{ success: true; expiresIn: number }> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    if (user.isActive && user.passwordChangedAt !== null) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: 'Account is already activated',
      });
    }

    const { expiresIn } = await this.oneTimeTokenService.createActivationToken(
      user.id,
      user.email,
      user.fullName,
    );

    await this.auditService.logPlatform({
      action: USER_AUDIT_ACTIONS.PLATFORM_USER_ACTIVATION_RESENT,
      actorUserId,
      targetTable: 'users',
      targetId: user.id,
      newValue: { email: user.email, expiresIn },
      metadata,
    });

    return { success: true, expiresIn };
  }

  async sendPasswordReset(
    actorUserId: string,
    userId: string,
    metadata: RequestMetadata,
  ): Promise<{ success: true; expiresIn: number }> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    if (!user.isActive) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: 'Cannot send password reset link to an inactive account; send activation instead',
      });
    }

    const { expiresIn } = await this.oneTimeTokenService.createPasswordResetToken(
      user.id,
      user.email,
      user.fullName,
    );

    await this.auditService.logPlatform({
      action: USER_AUDIT_ACTIONS.PLATFORM_USER_PASSWORD_RESET_SENT,
      actorUserId,
      targetTable: 'users',
      targetId: user.id,
      newValue: { email: user.email, expiresIn },
      metadata,
    });

    return { success: true, expiresIn };
  }

  async revokeAllSessions(
    actorUserId: string,
    userId: string,
    metadata: RequestMetadata,
  ): Promise<{ success: true; revokedSessions: number }> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'User not found',
      });
    }

    const revokedSessions = await this.authSessionService.invalidateAllUserSessions(userId);

    await this.auditService.logPlatform({
      action: USER_AUDIT_ACTIONS.PLATFORM_USER_SESSIONS_REVOKED,
      actorUserId,
      targetTable: 'users',
      targetId: userId,
      newValue: { revokedSessions },
      metadata,
    });

    return { success: true, revokedSessions };
  }

  private async assertUniqueCredentials(
    username?: string,
    email?: string,
    excludeUserId?: string,
  ): Promise<void> {
    if (username) {
      const existingUsername = await this.prisma.platform.user.findUnique({
        where: { username },
      });
      if (existingUsername && existingUsername.id !== excludeUserId) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: 'Username is already in use',
          details: [{ field: 'username', code: 'DUPLICATE', message: 'Username is already taken' }],
        });
      }
    }

    if (email) {
      const existingEmail = await this.prisma.platform.user.findUnique({
        where: { email },
      });
      if (existingEmail && existingEmail.id !== excludeUserId) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: 'Email address is already in use',
          details: [{ field: 'email', code: 'DUPLICATE', message: 'Email is already registered' }],
        });
      }
    }
  }

  private async assertAnotherActiveSuperAdminExists(excludeUserId: string): Promise<void> {
    const remainingCount = await this.prisma.platform.user.count({
      where: {
        isSuperAdmin: true,
        isActive: true,
        NOT: { id: excludeUserId },
      },
    });

    if (remainingCount < 1) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: 'At least one active platform super admin must remain',
      });
    }
  }
}
