import {
  ConflictException,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EventRole, EventStatus, generateUuidV7 } from '@versport/database';
import { EVENT_ROLES } from '@versport/shared';
import type { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import type { RedisService } from '../../infrastructure/redis/redis.service';
import { SuperAdminGuard } from '../../common/guards/super-admin.guard';
import { EventLifecycleGuard } from './guards/event-lifecycle.guard';
import { EventRoleGuard } from './guards/event-role.guard';
import { EventSlugGuard } from './guards/event-slug.guard';
import { SportScopeGuard } from './guards/sport-scope.guard';
import { TeamScopeGuard } from './guards/team-scope.guard';
import type {
  EventMembershipContext,
  ResolvedEventContext,
  TenantAuthenticatedRequest,
} from './interfaces/tenant-context.interfaces';
import { TenantContextService } from './services/tenant-context.service';

function createHttpContext(request: Partial<TenantAuthenticatedRequest>): ExecutionContext {
  return {
    getType: () => 'http',
    getHandler: () => (() => undefined) as unknown as ExecutionContext['getHandler'],
    getClass: () => class DummyController {} as unknown as ExecutionContext['getClass'],
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => ({}),
      getNext: () => undefined,
    }),
  } as unknown as ExecutionContext;
}

describe('TenantContext Guards & SuperAdminGuard (Layers 2-4)', () => {
  const eventA: ResolvedEventContext = {
    id: generateUuidV7(),
    slug: 'event-a',
    name: 'Event A',
    institutionName: 'Institution A',
    status: EventStatus.active,
    isPublic: true,
  };

  describe('EventSlugGuard (Layer 2A)', () => {
    it('resolves :slug to request.event and blocks body event_id tampering', async () => {
      const tenantService = {
        resolveEventBySlug: jest.fn(async (slug: string) => (slug === 'event-a' ? eventA : null)),
      } as unknown as TenantContextService;
      const guard = new EventSlugGuard(tenantService);

      const okReq: Partial<TenantAuthenticatedRequest> = {
        params: { slug: 'event-a' },
        body: { role: 'scorekeeper' },
      };
      await expect(guard.canActivate(createHttpContext(okReq))).resolves.toBe(true);
      expect(okReq.event).toEqual(eventA);

      const tamperedReq: Partial<TenantAuthenticatedRequest> = {
        params: { slug: 'event-a' },
        body: { eventId: generateUuidV7() },
      };
      await expect(guard.canActivate(createHttpContext(tamperedReq))).rejects.toThrow(
        ForbiddenException,
      );

      const tamperedSnakeReq: Partial<TenantAuthenticatedRequest> = {
        params: { slug: 'event-a' },
        body: { event_id: generateUuidV7() },
      };
      await expect(guard.canActivate(createHttpContext(tamperedSnakeReq))).rejects.toThrow(
        ForbiddenException,
      );

      const missingReq: Partial<TenantAuthenticatedRequest> = {
        params: { slug: 'unknown-event' },
        body: {},
      };
      await expect(guard.canActivate(createHttpContext(missingReq))).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('EventLifecycleGuard (Layer 2B)', () => {
    it('allows GET on archived events and blocks mutating requests unless opted in', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const guard = new EventLifecycleGuard(reflector);

      const archivedEvent: ResolvedEventContext = {
        ...eventA,
        status: EventStatus.archived,
      };

      expect(guard.canActivate(createHttpContext({ method: 'GET', event: archivedEvent }))).toBe(
        true,
      );

      expect(() =>
        guard.canActivate(createHttpContext({ method: 'POST', event: archivedEvent })),
      ).toThrow(ConflictException);

      (reflector.getAllAndOverride as jest.Mock).mockReturnValueOnce(true);
      expect(guard.canActivate(createHttpContext({ method: 'POST', event: archivedEvent }))).toBe(
        true,
      );

      expect(guard.canActivate(createHttpContext({ method: 'POST', event: eventA }))).toBe(true);
    });

    it('allows GET on suspended events and blocks mutating requests with 403 ForbiddenException (FR-13.4)', () => {
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(false),
      } as unknown as Reflector;
      const guard = new EventLifecycleGuard(reflector);

      const suspendedEvent: ResolvedEventContext = {
        ...eventA,
        status: EventStatus.suspended,
      };

      expect(guard.canActivate(createHttpContext({ method: 'GET', event: suspendedEvent }))).toBe(
        true,
      );

      expect(() =>
        guard.canActivate(createHttpContext({ method: 'PATCH', event: suspendedEvent })),
      ).toThrow(ForbiddenException);
    });
  });

  describe('EventRoleGuard (Layer 3)', () => {
    it('enforces required event roles, allows SuperAdmin only when @AllowSuperAdmin is set', async () => {
      const userId = generateUuidV7();
      const activeMembership: EventMembershipContext = {
        id: generateUuidV7(),
        eventId: eventA.id,
        userId,
        role: EventRole.scorekeeper,
        teamId: null,
        isActive: true,
        assignedSportIds: [],
      };

      const tenantService = {
        getActiveMemberships: jest.fn(async () => [activeMembership]),
      } as unknown as TenantContextService;

      const reflector = {
        getAllAndOverride: jest.fn((key: string) => {
          if (key === 'eventRoles') return [EVENT_ROLES.EVENT_ADMIN];
          if (key === 'allowSuperAdmin') return true;
          return undefined;
        }),
      } as unknown as Reflector;

      const guard = new EventRoleGuard(reflector, tenantService);

      // Scorekeeper rejected on EVENT_ADMIN route
      await expect(
        guard.canActivate(
          createHttpContext({
            event: eventA,
            user: {
              id: userId,
              username: 'sk',
              email: 'sk@test.local',
              fullName: 'SK',
              isSuperAdmin: false,
              isActive: true,
              mfaEnabled: false,
              mustChangePassword: false,
              jti: '1',
              iatMs: Date.now(),
            },
          }),
        ),
      ).rejects.toThrow(ForbiddenException);

      // Super Admin allowed when @AllowSuperAdmin() is set
      await expect(
        guard.canActivate(
          createHttpContext({
            event: eventA,
            user: {
              id: generateUuidV7(),
              username: 'sa',
              email: 'sa@test.local',
              fullName: 'SA',
              isSuperAdmin: true,
              isActive: true,
              mfaEnabled: false,
              mustChangePassword: false,
              jti: '2',
              iatMs: Date.now(),
            },
          }),
        ),
      ).resolves.toBe(true);

      // Unauthenticated user rejected with 401
      await expect(guard.canActivate(createHttpContext({ event: eventA }))).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('SportScopeGuard & TeamScopeGuard (Layer 4)', () => {
    const sportA = generateUuidV7();
    const sportB = generateUuidV7();
    const teamA = generateUuidV7();
    const teamB = generateUuidV7();

    it('restricts Scorekeeper to assigned sports and allows Event Admin (AC-FR-35)', () => {
      const guard = new SportScopeGuard();

      const skMemberships: EventMembershipContext[] = [
        {
          id: generateUuidV7(),
          eventId: eventA.id,
          userId: generateUuidV7(),
          role: EventRole.scorekeeper,
          teamId: null,
          isActive: true,
          assignedSportIds: [sportA],
        },
      ];

      expect(
        guard.canActivate(
          createHttpContext({ eventMemberships: skMemberships, params: { sportId: sportA } }),
        ),
      ).toBe(true);

      expect(() =>
        guard.canActivate(
          createHttpContext({ eventMemberships: skMemberships, params: { sportId: sportB } }),
        ),
      ).toThrow(ForbiddenException);

      const eaMemberships: EventMembershipContext[] = [
        {
          id: generateUuidV7(),
          eventId: eventA.id,
          userId: generateUuidV7(),
          role: EventRole.event_admin,
          teamId: null,
          isActive: true,
          assignedSportIds: [],
        },
      ];

      expect(
        guard.canActivate(
          createHttpContext({ eventMemberships: eaMemberships, params: { sportId: sportB } }),
        ),
      ).toBe(true);
    });

    it('restricts Team Manager to their own teamId and allows Event Admin (AC-SEC-08)', () => {
      const guard = new TeamScopeGuard();

      const tmMemberships: EventMembershipContext[] = [
        {
          id: generateUuidV7(),
          eventId: eventA.id,
          userId: generateUuidV7(),
          role: EventRole.team_manager,
          teamId: teamA,
          isActive: true,
          assignedSportIds: [],
        },
      ];

      expect(
        guard.canActivate(
          createHttpContext({ eventMemberships: tmMemberships, params: { teamId: teamA } }),
        ),
      ).toBe(true);

      expect(() =>
        guard.canActivate(
          createHttpContext({ eventMemberships: tmMemberships, params: { teamId: teamB } }),
        ),
      ).toThrow(ForbiddenException);

      expect(() =>
        guard.canActivate(createHttpContext({ eventMemberships: tmMemberships, params: {} })),
      ).toThrow(ForbiddenException);
    });
  });

  describe('SuperAdminGuard & TenantContextService cache', () => {
    it('denies non-super-admins and writes a security audit record', async () => {
      const auditCreate = jest.fn().mockResolvedValue({ id: generateUuidV7() });
      const prisma = {
        platform: { auditLog: { create: auditCreate } },
      } as unknown as TenantPrismaService;
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(true),
      } as unknown as Reflector;

      const guard = new SuperAdminGuard(reflector, prisma);

      await expect(
        guard.canActivate(
          createHttpContext({
            method: 'PATCH',
            originalUrl: '/api/v1/admin/users/123',
            headers: { 'user-agent': 'jest-test' },
            user: {
              id: generateUuidV7(),
              username: 'ea',
              email: 'ea@test.local',
              fullName: 'EA',
              isSuperAdmin: false,
              isActive: true,
              mfaEnabled: false,
              mustChangePassword: false,
              jti: '3',
              iatMs: Date.now(),
            },
          }),
        ),
      ).rejects.toThrow(ForbiddenException);

      expect(auditCreate).toHaveBeenCalledTimes(1);
    });

    it('caches and immediately invalidates tenant memberships in Redis', async () => {
      const store = new Map<string, string>();
      const redis = {
        get: jest.fn(async (key: string) => store.get(key) ?? null),
        set: jest.fn(async (key: string, val: string) => {
          store.set(key, val);
          return 'OK';
        }),
        del: jest.fn(async (...keys: string[]) => {
          let count = 0;
          for (const k of keys) {
            if (store.delete(k)) count += 1;
          }
          return count;
        }),
      } as unknown as RedisService;

      const userId = generateUuidV7();
      const findMany = jest.fn(async () => [
        {
          id: generateUuidV7(),
          eventId: eventA.id,
          userId,
          role: EventRole.scorekeeper,
          teamId: null,
          isActive: true,
          scorekeeperAssignments: [{ sportId: generateUuidV7() }],
        },
      ]);

      const prisma = {
        withTenant: jest.fn(async (_eventId: string, fn: (tx: unknown) => Promise<unknown>) =>
          fn({ eventMembership: { findMany } }),
        ),
      } as unknown as TenantPrismaService;

      const service = new TenantContextService(prisma, redis);

      const first = await service.getActiveMemberships(eventA.id, userId);
      const second = await service.getActiveMemberships(eventA.id, userId);
      expect(first).toHaveLength(1);
      expect(second).toHaveLength(1);
      expect(findMany).toHaveBeenCalledTimes(1);

      await service.invalidateMembershipCache(eventA.id, userId);
      await service.getActiveMemberships(eventA.id, userId);
      expect(findMany).toHaveBeenCalledTimes(2);

      // Redis fallback on read/write/del error still serves from PostgreSQL cleanly
      (redis.get as jest.Mock).mockRejectedValueOnce(new Error('redis down'));
      (redis.set as jest.Mock).mockRejectedValueOnce(new Error('redis down'));
      (redis.del as jest.Mock).mockRejectedValueOnce(new Error('redis down'));
      const fallback = await service.getActiveMemberships(eventA.id, userId);
      expect(fallback).toHaveLength(1);
      await expect(service.invalidateMembershipCache(eventA.id, userId)).resolves.toBeUndefined();

      // Empty slug returns null without querying DB
      expect(await service.resolveEventBySlug('   ')).toBeNull();
    });

    it('handles non-HTTP contexts, query/body scope extraction, and request metadata edge cases', async () => {
      const wsContext = { getType: () => 'ws' } as unknown as ExecutionContext;
      const tenantService = {
        resolveEventBySlug: jest.fn(),
        getActiveMemberships: jest.fn(async () => []),
      } as unknown as TenantContextService;
      const reflector = {
        getAllAndOverride: jest.fn().mockReturnValue(undefined),
      } as unknown as Reflector;

      await expect(new EventSlugGuard(tenantService).canActivate(wsContext)).resolves.toBe(true);
      expect(new EventLifecycleGuard(reflector).canActivate(wsContext)).toBe(true);
      await expect(
        new EventRoleGuard(reflector, tenantService).canActivate(wsContext),
      ).resolves.toBe(true);
      expect(new SportScopeGuard().canActivate(wsContext)).toBe(true);
      expect(new TeamScopeGuard().canActivate(wsContext)).toBe(true);

      const prisma = {
        platform: { auditLog: { create: jest.fn() } },
      } as unknown as TenantPrismaService;
      const saGuard = new SuperAdminGuard(reflector, prisma);
      await expect(saGuard.canActivate(wsContext)).resolves.toBe(true);
      (reflector.getAllAndOverride as jest.Mock).mockReturnValueOnce(false);
      await expect(saGuard.canActivate(createHttpContext({}))).resolves.toBe(true);
      (reflector.getAllAndOverride as jest.Mock).mockReturnValueOnce(true);
      await expect(saGuard.canActivate(createHttpContext({}))).rejects.toThrow(
        UnauthorizedException,
      );

      // Missing event context in EventLifecycleGuard & EventRoleGuard -> 404
      expect(() => new EventLifecycleGuard(reflector).canActivate(createHttpContext({}))).toThrow(
        NotFoundException,
      );
      await expect(
        new EventRoleGuard(reflector, tenantService).canActivate(
          createHttpContext({
            user: {
              id: generateUuidV7(),
              username: 'u',
              email: 'u@test.local',
              fullName: 'U',
              isSuperAdmin: false,
              isActive: true,
              mfaEnabled: false,
              mustChangePassword: false,
              jti: '9',
              iatMs: Date.now(),
            },
          }),
        ),
      ).rejects.toThrow(NotFoundException);

      // EventRoleGuard with empty requiredRoles checks for any active membership
      await expect(
        new EventRoleGuard(reflector, tenantService).canActivate(
          createHttpContext({
            event: eventA,
            user: {
              id: generateUuidV7(),
              username: 'u',
              email: 'u@test.local',
              fullName: 'U',
              isSuperAdmin: false,
              isActive: true,
              mfaEnabled: false,
              mustChangePassword: false,
              jti: '10',
              iatMs: Date.now(),
            },
          }),
        ),
      ).rejects.toThrow(ForbiddenException);

      // SportScopeGuard & TeamScopeGuard extract from query and body
      const sportId = generateUuidV7();
      const teamId = generateUuidV7();
      const skMemberships: EventMembershipContext[] = [
        {
          id: generateUuidV7(),
          eventId: eventA.id,
          userId: generateUuidV7(),
          role: EventRole.scorekeeper,
          teamId: null,
          isActive: true,
          assignedSportIds: [sportId],
        },
      ];
      expect(
        new SportScopeGuard().canActivate(
          createHttpContext({ eventMemberships: skMemberships, query: { sportId } }),
        ),
      ).toBe(true);
      expect(
        new SportScopeGuard().canActivate(
          createHttpContext({ eventMemberships: skMemberships, body: { sportId } }),
        ),
      ).toBe(true);
      expect(() =>
        new SportScopeGuard().canActivate(
          createHttpContext({ eventMemberships: skMemberships, params: {}, query: {}, body: {} }),
        ),
      ).toThrow(ForbiddenException);

      const tmMemberships: EventMembershipContext[] = [
        {
          id: generateUuidV7(),
          eventId: eventA.id,
          userId: generateUuidV7(),
          role: EventRole.team_manager,
          teamId,
          isActive: true,
          assignedSportIds: [],
        },
      ];
      expect(
        new TeamScopeGuard().canActivate(
          createHttpContext({ eventMemberships: tmMemberships, query: { teamId } }),
        ),
      ).toBe(true);
      expect(
        new TeamScopeGuard().canActivate(
          createHttpContext({ eventMemberships: tmMemberships, body: { teamId } }),
        ),
      ).toBe(true);
    });
  });
});
