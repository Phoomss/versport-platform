import { Injectable, Logger } from '@nestjs/common';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import type {
  EventMembershipContext,
  ResolvedEventContext,
} from '../interfaces/tenant-context.interfaces';

const MEMBERSHIP_CACHE_TTL_SECONDS = 300;
const MEMBERSHIP_CACHE_KEY = (eventId: string, userId: string) =>
  `tenant:memberships:${eventId}:${userId}`;

/**
 * Tenant Context & Membership Resolution Service
 * (SRS v1.1.0 §8.3, DEC-DB-001 Option A, DEC-SEC-006, AC-SEC-02).
 *
 * Resolves `:slug -> event_id` and queries active `event_memberships` + `scorekeeper_assignments`
 * strictly inside `TenantPrismaService.withTenant(eventId)` under PostgreSQL RLS.
 */
@Injectable()
export class TenantContextService {
  private readonly logger = new Logger(TenantContextService.name);

  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly redis: RedisService,
  ) {}

  async resolveEventBySlug(slug: string): Promise<ResolvedEventContext | null> {
    const normalized = slug.trim().toLowerCase();
    if (!normalized) {
      return null;
    }

    const event = await this.prisma.platform.event.findUnique({
      where: { slug: normalized },
      select: {
        id: true,
        slug: true,
        name: true,
        institutionName: true,
        status: true,
        isPublic: true,
      },
    });

    return event ?? null;
  }

  async resolveEventById(eventId: string): Promise<ResolvedEventContext | null> {
    const event = await this.prisma.platform.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        slug: true,
        name: true,
        institutionName: true,
        status: true,
        isPublic: true,
      },
    });

    return event ?? null;
  }

  /**
   * Returns active `event_memberships` (including assigned `sportId`s for scorekeepers)
   * for a given `(eventId, userId)` using Redis cache with immediate invalidation on mutation.
   */
  async getActiveMemberships(eventId: string, userId: string): Promise<EventMembershipContext[]> {
    const cacheKey = MEMBERSHIP_CACHE_KEY(eventId, userId);

    try {
      const cached = await this.redis.get(cacheKey);
      if (cached) {
        return JSON.parse(cached) as EventMembershipContext[];
      }
    } catch (error) {
      this.logger.warn(
        `Redis read failed for tenant memberships; falling back to PostgreSQL: ${(error as Error).message}`,
      );
    }

    const rows = await this.prisma.withTenant(eventId, async (tx) => {
      return tx.eventMembership.findMany({
        where: {
          eventId,
          userId,
          isActive: true,
        },
        include: {
          scorekeeperAssignments: {
            where: { eventId },
            select: { sportId: true },
          },
        },
      });
    });

    const contexts: EventMembershipContext[] = rows
      .filter((row) => row.eventId === eventId && row.isActive)
      .map((row) => ({
        id: row.id,
        eventId: row.eventId,
        userId: row.userId,
        role: row.role,
        teamId: row.teamId,
        isActive: row.isActive,
        assignedSportIds: row.scorekeeperAssignments.map((a) => a.sportId),
      }));

    try {
      await this.redis.set(cacheKey, JSON.stringify(contexts), MEMBERSHIP_CACHE_TTL_SECONDS);
    } catch (error) {
      this.logger.warn(
        `Redis write failed for tenant memberships cache: ${(error as Error).message}`,
      );
    }

    return contexts;
  }

  /**
   * Immediately evicts a user's cached memberships for an event (`AC-SEC-02`)
   * so deactivation, role change, or sport assignment changes take effect on the very next request.
   */
  async invalidateMembershipCache(eventId: string, userId: string): Promise<void> {
    try {
      await this.redis.del(MEMBERSHIP_CACHE_KEY(eventId, userId));
    } catch (error) {
      this.logger.warn(
        `Failed to invalidate tenant membership cache: ${(error as Error).message}`,
      );
    }
  }
}
