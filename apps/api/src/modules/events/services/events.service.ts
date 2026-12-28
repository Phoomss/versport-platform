import {
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  EventRole,
  EventStatus,
  generateUuidV7,
  type Event,
  type Prisma,
} from '@versport/database';
import { buildPaginationMeta, ERROR_CODES, themeConfigV1Schema } from '@versport/shared';
import { randomBytes } from 'node:crypto';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { RealtimePublisherService } from '../../realtime/services/realtime-publisher.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  ALLOWED_EVENT_STATUS_TRANSITIONS,
  EVENT_AUDIT_ACTIONS,
  type EventAssetType,
  RESERVED_EVENT_SLUGS,
} from '../constants/events.constants';
import type {
  CloneEventInput,
  CreateEventInput,
  ListPlatformEventsQuery,
  ListPublicEventsQuery,
  UpdateEventSettingsInput,
  UpdateEventStatusInput,
} from '../dto/events.schemas';
import type {
  CloneEventResult,
  EventSummaryItem,
  PaginatedEvents,
  PaginatedPublicEvents,
  PlatformEventDetail,
  PublicEventProfile,
  UploadedFilePayload,
} from '../interfaces/events.interfaces';

const DEFAULT_THEME_CONFIG = themeConfigV1Schema.parse({ schema_version: 1 });

/**
 * Events Domain Service (FR-01.1, FR-01.2, FR-13.4, BR-001, PERM-EVT-01/02, PERM-PUB-01).
 *
 * Enforces:
 * - Reserved & unique slug guards
 * - Lifecycle State Machine (`draft -> active -> archived`, no hard delete)
 * - Clean structural cloning (venues, sports, divisions, theme ONLY — never athletes/matches/results)
 * - Tenant-scoped settings/theme updates & public branding asset uploads
 */
@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
    @Optional() private readonly realtime?: RealtimePublisherService,
  ) {}

  // ===========================================================================
  // Platform Admin Operations (ROLE-05, PERM-EVT-01)
  // ===========================================================================

  async listPlatformEvents(query: ListPlatformEventsQuery): Promise<PaginatedEvents> {
    const where: Prisma.EventWhereInput = {};
    if (query.status) {
      where.status = query.status;
    }
    if (query.isPublic !== undefined) {
      where.isPublic = query.isPublic;
    }
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { slug: { contains: query.search, mode: 'insensitive' } },
        { institutionName: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [rows, total] = await Promise.all([
      this.prisma.platform.event.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
      }),
      this.prisma.platform.event.count({ where }),
    ]);

    return {
      items: rows.map((row) => this.mapEventSummary(row)),
      pagination: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getPlatformEventById(eventId: string): Promise<PlatformEventDetail> {
    const event = await this.prisma.platform.event.findUnique({
      where: { id: eventId },
    });
    if (!event) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      });
    }

    const counts = await this.prisma.withTenant(event.id, async (tx) => {
      const [venues, sports, divisions, teams, matches] = await Promise.all([
        tx.venue.count({ where: { eventId: event.id } }),
        tx.sport.count({ where: { eventId: event.id, deletedAt: null } }),
        tx.division.count({ where: { eventId: event.id } }),
        tx.team.count({ where: { eventId: event.id } }),
        tx.match.count({ where: { eventId: event.id } }),
      ]);
      return { venues, sports, divisions, teams, matches };
    });

    return {
      ...this.mapEventSummary(event),
      counts,
    };
  }

  async createEvent(
    actor: AuthenticatedUser,
    input: CreateEventInput,
    metadata?: RequestMetadata,
  ): Promise<EventSummaryItem> {
    this.assertSlugAllowed(input.slug);
    await this.assertSlugAvailable(input.slug);

    if (input.initialEventAdminUserId) {
      await this.assertActiveUserExists(input.initialEventAdminUserId);
    }

    const newEventId = generateUuidV7();
    const themeConfig = (input.themeConfig ?? DEFAULT_THEME_CONFIG) as Prisma.InputJsonValue;

    const created = await this.prisma.withTenant(newEventId, async (tx) => {
      const event = await tx.event.create({
        data: {
          id: newEventId,
          slug: input.slug,
          institutionName: input.institutionName,
          name: input.name,
          description: input.description ?? null,
          teamLabel: input.teamLabel,
          themeConfig,
          status: EventStatus.draft,
          isPublic: input.isPublic,
          startDate: input.startDate ?? null,
          endDate: input.endDate ?? null,
          timezone: input.timezone,
          registrationOpenAt: input.registrationOpenAt ?? null,
          registrationCloseAt: input.registrationCloseAt ?? null,
        },
      });

      if (input.initialEventAdminUserId) {
        await tx.eventMembership.create({
          data: {
            eventId: newEventId,
            userId: input.initialEventAdminUserId,
            role: EventRole.event_admin,
            isActive: true,
          },
        });
      }

      await this.auditService.recordTenantTx(tx, newEventId, {
        action: EVENT_AUDIT_ACTIONS.EVENT_CREATED,
        actorUserId: actor.id,
        targetTable: 'events',
        targetId: newEventId,
        newValue: {
          slug: event.slug,
          institutionName: event.institutionName,
          name: event.name,
          status: event.status,
          initialEventAdminUserId: input.initialEventAdminUserId ?? null,
        },
        metadata,
      });

      return event;
    });

    return this.mapEventSummary(created);
  }

  async cloneEvent(
    sourceEventId: string,
    actor: AuthenticatedUser,
    input: CloneEventInput,
    metadata?: RequestMetadata,
  ): Promise<CloneEventResult> {
    this.assertSlugAllowed(input.slug);
    await this.assertSlugAvailable(input.slug);

    const sourceEvent = await this.prisma.platform.event.findUnique({
      where: { id: sourceEventId },
    });
    if (!sourceEvent) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Source event not found',
      });
    }

    if (input.initialEventAdminUserId) {
      await this.assertActiveUserExists(input.initialEventAdminUserId);
    }

    // Read structural templates from source event under source tenant RLS
    const sourceTemplate = await this.prisma.withTenant(sourceEventId, async (tx) => {
      const venues = input.includeVenues
        ? await tx.venue.findMany({ where: { eventId: sourceEventId } })
        : [];
      const sports = input.includeSportsAndDivisions
        ? await tx.sport.findMany({
            where: { eventId: sourceEventId, deletedAt: null },
            include: { divisions: true },
          })
        : [];
      return { venues, sports };
    });

    const newEventId = generateUuidV7();
    const themeConfig = (
      input.includeTheme ? sourceEvent.themeConfig : DEFAULT_THEME_CONFIG
    ) as Prisma.InputJsonValue;

    let venuesCopied = 0;
    let sportsCopied = 0;
    let divisionsCopied = 0;

    const created = await this.prisma.withTenant(newEventId, async (tx) => {
      const event = await tx.event.create({
        data: {
          id: newEventId,
          slug: input.slug,
          institutionName: input.institutionName ?? sourceEvent.institutionName,
          name: input.name,
          description:
            input.description !== undefined ? input.description : sourceEvent.description,
          teamLabel: input.teamLabel ?? sourceEvent.teamLabel,
          themeConfig,
          status: EventStatus.draft,
          isPublic: input.isPublic ?? sourceEvent.isPublic,
          startDate: input.startDate ?? null,
          endDate: input.endDate ?? null,
          timezone: sourceEvent.timezone,
          registrationOpenAt: input.registrationOpenAt ?? null,
          registrationCloseAt: input.registrationCloseAt ?? null,
          clonedFromEventId: sourceEventId,
        },
      });

      const venueIdMap = new Map<string, string>();
      for (const venue of sourceTemplate.venues) {
        const clonedVenueId = generateUuidV7();
        venueIdMap.set(venue.id, clonedVenueId);
        await tx.venue.create({
          data: {
            id: clonedVenueId,
            eventId: newEventId,
            name: venue.name,
            locationNote: venue.locationNote,
            mapLat: venue.mapLat,
            mapLng: venue.mapLng,
            mapImageUrl: venue.mapImageUrl,
            qrCodeToken: this.generate256BitToken(),
          },
        });
        venuesCopied += 1;
      }

      for (const sport of sourceTemplate.sports) {
        const clonedSportId = generateUuidV7();
        const mappedVenueId = sport.defaultVenueId
          ? (venueIdMap.get(sport.defaultVenueId) ?? null)
          : null;

        await tx.sport.create({
          data: {
            id: clonedSportId,
            eventId: newEventId,
            name: sport.name,
            slug: sport.slug,
            sportCategory: sport.sportCategory,
            competitionTrack: sport.competitionTrack,
            iconUrl: sport.iconUrl,
            coverImage: sport.coverImage,
            description: sport.description,
            rulesContent: sport.rulesContent,
            rulebookUrl: sport.rulebookUrl,
            defaultVenueId: mappedVenueId,
            contactInfo: sport.contactInfo,
            minAthletesPerTeam: sport.minAthletesPerTeam,
            maxAthletesPerTeam: sport.maxAthletesPerTeam,
            defaultMatchDurationMin: sport.defaultMatchDurationMin,
            isActive: sport.isActive,
          },
        });
        sportsCopied += 1;

        for (const division of sport.divisions) {
          await tx.division.create({
            data: {
              id: generateUuidV7(),
              eventId: newEventId,
              sportId: clonedSportId,
              name: division.name,
              format: division.format,
              thirdPlaceRule: division.thirdPlaceRule,
              scoreType: division.scoreType,
              tieBreakerRules: division.tieBreakerRules as Prisma.InputJsonValue,
              scoringConfig: (division.scoringConfig ?? undefined) as
                Prisma.InputJsonValue | undefined,
              qualificationConfig: (division.qualificationConfig ?? undefined) as
                Prisma.InputJsonValue | undefined,
            },
          });
          divisionsCopied += 1;
        }
      }

      if (input.initialEventAdminUserId) {
        await tx.eventMembership.create({
          data: {
            eventId: newEventId,
            userId: input.initialEventAdminUserId,
            role: EventRole.event_admin,
            isActive: true,
          },
        });
      }

      await this.auditService.recordTenantTx(tx, newEventId, {
        action: EVENT_AUDIT_ACTIONS.EVENT_CLONED,
        actorUserId: actor.id,
        targetTable: 'events',
        targetId: newEventId,
        newValue: {
          slug: event.slug,
          sourceEventId,
          venuesCopied,
          sportsCopied,
          divisionsCopied,
          themeCopied: input.includeTheme,
        },
        metadata,
      });

      return event;
    });

    return {
      event: this.mapEventSummary(created),
      clonedSummary: {
        sourceEventId,
        venuesCopied,
        sportsCopied,
        divisionsCopied,
        themeCopied: input.includeTheme,
      },
    };
  }

  async updateEventStatus(
    eventId: string,
    actor: AuthenticatedUser,
    input: UpdateEventStatusInput,
    metadata?: RequestMetadata,
  ): Promise<EventSummaryItem> {
    const existing = await this.prisma.platform.event.findUnique({
      where: { id: eventId },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      });
    }

    const allowedNext = ALLOWED_EVENT_STATUS_TRANSITIONS[existing.status];
    if (!allowedNext.includes(input.status)) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: `Cannot transition event status from '${existing.status}' to '${input.status}'`,
      });
    }

    const now = new Date();
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const event = await tx.event.update({
        where: { id: eventId },
        data: {
          status: input.status,
          ...(input.status === EventStatus.active && !existing.approvedAt
            ? { approvedBy: actor.id, approvedAt: now }
            : {}),
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: EVENT_AUDIT_ACTIONS.EVENT_STATUS_CHANGED,
        actorUserId: actor.id,
        targetTable: 'events',
        targetId: eventId,
        oldValue: { status: existing.status },
        newValue: { status: event.status },
        reason: input.reason ?? null,
        metadata,
      });

      return event;
    });

    if (updated.status !== EventStatus.active && updated.status !== EventStatus.archived) {
      this.realtime?.revokePublicAudience(eventId);
    }
    return this.mapEventSummary(updated);
  }

  // ===========================================================================
  // Tenant Settings & Theme Studio (ROLE-04 Edit / ROLE-03 Read-Only)
  // ===========================================================================

  async getTenantEventSettings(eventId: string): Promise<EventSummaryItem> {
    const event = await this.prisma.platform.event.findUnique({
      where: { id: eventId },
    });
    if (!event) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      });
    }
    return this.mapEventSummary(event);
  }

  async updateTenantEventSettings(
    eventId: string,
    actor: AuthenticatedUser,
    input: UpdateEventSettingsInput,
    metadata?: RequestMetadata,
  ): Promise<EventSummaryItem> {
    const existing = await this.prisma.platform.event.findUnique({
      where: { id: eventId },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      });
    }

    const nextStart = input.startDate !== undefined ? input.startDate : existing.startDate;
    const nextEnd = input.endDate !== undefined ? input.endDate : existing.endDate;
    if (nextStart && nextEnd && nextStart > nextEnd) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: '`startDate` must be earlier than or equal to `endDate`',
        details: [{ field: 'endDate', message: 'Invalid date range' }],
      });
    }

    const nextRegOpen =
      input.registrationOpenAt !== undefined
        ? input.registrationOpenAt
        : existing.registrationOpenAt;
    const nextRegClose =
      input.registrationCloseAt !== undefined
        ? input.registrationCloseAt
        : existing.registrationCloseAt;
    if (nextRegOpen && nextRegClose && nextRegOpen > nextRegClose) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: '`registrationOpenAt` must be earlier than or equal to `registrationCloseAt`',
        details: [{ field: 'registrationCloseAt', message: 'Invalid registration window' }],
      });
    }

    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const event = await tx.event.update({
        where: { id: eventId },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.institutionName !== undefined
            ? { institutionName: input.institutionName }
            : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.teamLabel !== undefined ? { teamLabel: input.teamLabel } : {}),
          ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
          ...(input.startDate !== undefined ? { startDate: input.startDate } : {}),
          ...(input.endDate !== undefined ? { endDate: input.endDate } : {}),
          ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
          ...(input.registrationOpenAt !== undefined
            ? { registrationOpenAt: input.registrationOpenAt }
            : {}),
          ...(input.registrationCloseAt !== undefined
            ? { registrationCloseAt: input.registrationCloseAt }
            : {}),
          ...(input.themeConfig !== undefined
            ? { themeConfig: input.themeConfig as Prisma.InputJsonValue }
            : {}),
          ...(input.logoUrl !== undefined ? { logoUrl: input.logoUrl } : {}),
          ...(input.heroBannerUrl !== undefined ? { heroBannerUrl: input.heroBannerUrl } : {}),
          ...(input.faviconUrl !== undefined ? { faviconUrl: input.faviconUrl } : {}),
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: EVENT_AUDIT_ACTIONS.EVENT_SETTINGS_UPDATED,
        actorUserId: actor.id,
        targetTable: 'events',
        targetId: eventId,
        oldValue: {
          name: existing.name,
          teamLabel: existing.teamLabel,
          isPublic: existing.isPublic,
          themeConfig: existing.themeConfig,
        },
        newValue: {
          name: event.name,
          teamLabel: event.teamLabel,
          isPublic: event.isPublic,
          themeConfig: event.themeConfig,
        },
        metadata,
      });

      return event;
    });

    if (input.isPublic === false) this.realtime?.revokePublicAudience(eventId);
    return this.mapEventSummary(updated);
  }

  async uploadEventAsset(
    eventId: string,
    assetType: EventAssetType,
    actor: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<{ assetType: EventAssetType; url: string; key: string; mimeType: string }> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Image file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    const result = await this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'image',
        visibility: 'public',
        category: `branding/${assetType}`,
        eventId,
      },
      async (uploaded) => {
        const assetUrl = uploaded.publicUrl ?? uploaded.key;

        if (assetType === 'social_card_logo' || assetType === 'social_card_bg') {
          const socialCardKey = assetType === 'social_card_logo' ? 'logo_url' : 'background_url';

          await this.prisma.withTenant(eventId, async (tx) => {
            const current = await tx.event.findUnique({
              where: { id: eventId },
              select: { themeConfig: true },
            });
            const parsedTheme = themeConfigV1Schema.safeParse(current?.themeConfig);
            const baseTheme = parsedTheme.success ? parsedTheme.data : DEFAULT_THEME_CONFIG;
            const nextTheme = {
              ...baseTheme,
              social_card: {
                ...(baseTheme.social_card ?? {}),
                [socialCardKey]: assetUrl,
              },
            };

            await tx.event.update({
              where: { id: eventId },
              data: { themeConfig: nextTheme as Prisma.InputJsonValue },
            });

            await this.auditService.recordTenantTx(tx, eventId, {
              action: EVENT_AUDIT_ACTIONS.EVENT_ASSET_UPLOADED,
              actorUserId: actor.id,
              targetTable: 'events',
              targetId: eventId,
              newValue: {
                assetType,
                key: uploaded.key,
                mimeType: uploaded.mimeType,
                sizeBytes: uploaded.sizeBytes,
              },
              metadata,
            });
          });
        } else {
          const columnMap: Record<
            'logo' | 'hero_banner' | 'favicon',
            'logoUrl' | 'heroBannerUrl' | 'faviconUrl'
          > = {
            logo: 'logoUrl',
            hero_banner: 'heroBannerUrl',
            favicon: 'faviconUrl',
          };
          const dbColumnMap: Record<'logo' | 'hero_banner' | 'favicon', string> = {
            logo: 'logo_url',
            hero_banner: 'hero_banner_url',
            favicon: 'favicon_url',
          };
          const column = columnMap[assetType];

          await this.prisma.withTenant(eventId, async (tx) => {
            await tx.event.update({
              where: { id: eventId },
              data: { [column]: assetUrl },
            });

            await this.auditService.recordTenantTx(tx, eventId, {
              action: EVENT_AUDIT_ACTIONS.EVENT_ASSET_UPLOADED,
              actorUserId: actor.id,
              targetTable: 'events',
              targetId: eventId,
              newValue: {
                assetType,
                key: uploaded.key,
                mimeType: uploaded.mimeType,
                sizeBytes: uploaded.sizeBytes,
              },
              metadata,
            });
          });

          // Enqueue async WebP <= 300KB compression via apps/worker (NFR-02)
          if (uploaded.mimeType !== 'image/webp' || uploaded.sizeBytes > 300 * 1024) {
            const targetKey = uploaded.key.replace(/\.[^.]+$/, '.webp');
            await this.queueProducer.enqueueMediaCompression({
              eventId,
              sourceBucket: uploaded.bucket,
              sourceKey: uploaded.key,
              targetBucket: uploaded.bucket,
              targetKey,
              targetTable: 'events',
              targetId: eventId,
              targetColumn: dbColumnMap[assetType],
              maxSizeKb: 300,
            });
          }
        }

        return {
          assetType,
          url: assetUrl,
          key: uploaded.key,
          mimeType: uploaded.mimeType,
        };
      },
    );

    return result;
  }

  // ===========================================================================
  // Public Zero-Login Event API (ROLE-01, PERM-PUB-01)
  // ===========================================================================

  async listPublicEvents(query: ListPublicEventsQuery): Promise<PaginatedPublicEvents> {
    const searchFilter: Prisma.EventWhereInput = query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: 'insensitive' } },
            { institutionName: { contains: query.search, mode: 'insensitive' } },
            { slug: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const baseWhere: Prisma.EventWhereInput = {
      isPublic: true,
      ...searchFilter,
    };

    const where: Prisma.EventWhereInput = {
      ...baseWhere,
      status: query.status ? query.status : { in: [EventStatus.active, EventStatus.archived] },
    };

    const skip = (query.page - 1) * query.limit;

    const [rows, total, activeCount, archivedCount] = await Promise.all([
      this.prisma.platform.event.findMany({
        where,
        orderBy: [{ status: 'asc' }, { startDate: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: query.limit,
      }),
      this.prisma.platform.event.count({ where }),
      this.prisma.platform.event.count({
        where: { ...baseWhere, status: EventStatus.active },
      }),
      this.prisma.platform.event.count({
        where: { ...baseWhere, status: EventStatus.archived },
      }),
    ]);

    return {
      items: rows.map((row) => this.mapPublicEventProfile(row)),
      pagination: buildPaginationMeta(query.page, query.limit, total),
      counts: {
        all: activeCount + archivedCount,
        active: activeCount,
        archived: archivedCount,
      },
    };
  }

  async getPublicEventBySlug(slug: string): Promise<PublicEventProfile> {
    const normalized = slug.trim().toLowerCase();
    const event = await this.prisma.platform.event.findUnique({
      where: { slug: normalized },
    });

    if (
      !event ||
      !event.isPublic ||
      (event.status !== EventStatus.active && event.status !== EventStatus.archived)
    ) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Public event not found',
      });
    }

    return this.mapPublicEventProfile(event);
  }

  async getCompetitionProfile(eventId: string) {
    const event = await this.prisma.platform.event.findUniqueOrThrow({ where: { id: eventId } });
    return { ...this.mapPublicEventProfile(event), isPublic: event.isPublic };
  }

  private mapPublicEventProfile(event: Event): PublicEventProfile {
    return {
      id: event.id,
      slug: event.slug,
      institutionName: event.institutionName,
      name: event.name,
      description: event.description,
      teamLabel: event.teamLabel,
      logoUrl: event.logoUrl,
      heroBannerUrl: event.heroBannerUrl,
      faviconUrl: event.faviconUrl,
      themeConfig: event.themeConfig,
      status: event.status,
      startDate: event.startDate ? event.startDate.toISOString().slice(0, 10) : null,
      endDate: event.endDate ? event.endDate.toISOString().slice(0, 10) : null,
      timezone: event.timezone,
      registrationOpenAt: event.registrationOpenAt ? event.registrationOpenAt.toISOString() : null,
      registrationCloseAt: event.registrationCloseAt
        ? event.registrationCloseAt.toISOString()
        : null,
    };
  }

  // ===========================================================================
  // Internal Helpers
  // ===========================================================================

  private assertSlugAllowed(slug: string): void {
    if (RESERVED_EVENT_SLUGS.has(slug.toLowerCase())) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: `Slug '${slug}' is reserved and cannot be used for an event`,
        details: [{ field: 'slug', code: 'RESERVED_SLUG', message: 'Reserved slug' }],
      });
    }
  }

  private async assertSlugAvailable(slug: string): Promise<void> {
    const existing = await this.prisma.platform.event.findUnique({
      where: { slug: slug.toLowerCase() },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT_DUPLICATE,
        message: `Event slug '${slug}' is already in use`,
      });
    }
  }

  private async assertActiveUserExists(userId: string): Promise<void> {
    const user = await this.prisma.platform.user.findUnique({
      where: { id: userId },
      select: { id: true, isActive: true },
    });
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Initial Event Admin user not found',
      });
    }
    if (!user.isActive) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Initial Event Admin user must be active',
      });
    }
  }

  private generate256BitToken(): string {
    return randomBytes(32).toString('base64url');
  }

  private mapEventSummary(event: Event): EventSummaryItem {
    return {
      id: event.id,
      slug: event.slug,
      institutionName: event.institutionName,
      name: event.name,
      description: event.description,
      teamLabel: event.teamLabel,
      logoUrl: event.logoUrl,
      heroBannerUrl: event.heroBannerUrl,
      faviconUrl: event.faviconUrl,
      themeConfig: event.themeConfig,
      status: event.status,
      isPublic: event.isPublic,
      startDate: event.startDate ? event.startDate.toISOString().slice(0, 10) : null,
      endDate: event.endDate ? event.endDate.toISOString().slice(0, 10) : null,
      timezone: event.timezone,
      registrationOpenAt: event.registrationOpenAt ? event.registrationOpenAt.toISOString() : null,
      registrationCloseAt: event.registrationCloseAt
        ? event.registrationCloseAt.toISOString()
        : null,
      approvedBy: event.approvedBy,
      approvedAt: event.approvedAt ? event.approvedAt.toISOString() : null,
      clonedFromEventId: event.clonedFromEventId,
      createdAt: event.createdAt.toISOString(),
      updatedAt: event.updatedAt.toISOString(),
    };
  }
}
