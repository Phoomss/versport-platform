import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EventStatus, type Prisma, type Venue } from '@versport/database';
import { buildPaginationMeta, ERROR_CODES } from '@versport/shared';
import { randomBytes } from 'node:crypto';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
import type { CreateVenueInput, ListVenuesQuery, UpdateVenueInput } from '../dto/venues.schemas';
import type {
  PaginatedVenues,
  PublicVenueQrLanding,
  VenueItem,
} from '../interfaces/venues.interfaces';

export const VENUE_AUDIT_ACTIONS = {
  VENUE_CREATED: 'VENUE_CREATED',
  VENUE_UPDATED: 'VENUE_UPDATED',
  VENUE_DELETED: 'VENUE_DELETED',
  VENUE_MAP_UPLOADED: 'VENUE_MAP_UPLOADED',
  VENUE_QR_ROTATED: 'VENUE_QR_ROTATED',
} as const;

/**
 * Venues Domain Service (FR-05.1, SRS-IF-INT-03, DEC-SEC-005, PERM-SCH-01, PERM-PUB-01).
 */
@Injectable()
export class VenuesService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
  ) {}

  async listVenues(eventId: string, query: ListVenuesQuery): Promise<PaginatedVenues> {
    const where: Prisma.VenueWhereInput = { eventId };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { locationNote: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    return this.prisma.withTenant(eventId, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.venue.findMany({
          where,
          orderBy: { name: 'asc' },
          skip,
          take: query.limit,
        }),
        tx.venue.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapVenue(row)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async getVenueById(eventId: string, venueId: string): Promise<VenueItem> {
    const venue = await this.prisma.withTenant(eventId, (tx) =>
      tx.venue.findFirst({ where: { id: venueId, eventId } }),
    );
    if (!venue) {
      throw new NotFoundException({
        code: 'VENUE_NOT_FOUND',
        message: 'Venue not found in this event',
      });
    }
    return this.mapVenue(venue);
  }

  /**
   * Public Service Interface (SRS 02 §2.4, Layer 4.5 ObjectTenantGuard):
   * Called by SportsDivisionsModule and MatchesScoringModule to validate tenant ownership.
   */
  async assertVenueBelongsToEvent(eventId: string, venueId: string): Promise<void> {
    const venue = await this.prisma.withTenant(eventId, (tx) =>
      tx.venue.findFirst({
        where: { id: venueId, eventId },
        select: { id: true, eventId: true },
      }),
    );

    if (!venue || venue.eventId !== eventId) {
      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Venue does not belong to this event',
      });
    }
  }

  async createVenue(
    eventId: string,
    actor: AuthenticatedUser,
    input: CreateVenueInput,
    metadata?: RequestMetadata,
  ): Promise<VenueItem> {
    const qrCodeToken = this.generate256BitToken();

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      const venue = await tx.venue.create({
        data: {
          eventId,
          name: input.name,
          locationNote: input.locationNote ?? null,
          mapLat: input.mapLat ?? null,
          mapLng: input.mapLng ?? null,
          mapImageUrl: input.mapImageUrl ?? null,
          qrCodeToken,
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: VENUE_AUDIT_ACTIONS.VENUE_CREATED,
        actorUserId: actor.id,
        targetTable: 'venues',
        targetId: venue.id,
        newValue: {
          name: venue.name,
          mapLat: venue.mapLat !== null ? Number(venue.mapLat) : null,
          mapLng: venue.mapLng !== null ? Number(venue.mapLng) : null,
        },
        metadata,
      });

      return venue;
    });

    return this.mapVenue(created);
  }

  async updateVenue(
    eventId: string,
    venueId: string,
    actor: AuthenticatedUser,
    input: UpdateVenueInput,
    metadata?: RequestMetadata,
  ): Promise<VenueItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.venue.findFirst({ where: { id: venueId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'VENUE_NOT_FOUND',
          message: 'Venue not found in this event',
        });
      }

      const nextLat = input.mapLat !== undefined ? input.mapLat : existing.mapLat;
      const nextLng = input.mapLng !== undefined ? input.mapLng : existing.mapLng;
      if ((nextLat === null) !== (nextLng === null)) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: '`mapLat` and `mapLng` must both be set or both be null',
          details: [{ field: 'mapLng', message: 'Incomplete coordinate pair' }],
        });
      }

      const venue = await tx.venue.update({
        where: { id: venueId },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.locationNote !== undefined ? { locationNote: input.locationNote } : {}),
          ...(input.mapLat !== undefined ? { mapLat: input.mapLat } : {}),
          ...(input.mapLng !== undefined ? { mapLng: input.mapLng } : {}),
          ...(input.mapImageUrl !== undefined ? { mapImageUrl: input.mapImageUrl } : {}),
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: VENUE_AUDIT_ACTIONS.VENUE_UPDATED,
        actorUserId: actor.id,
        targetTable: 'venues',
        targetId: venueId,
        oldValue: {
          name: existing.name,
          locationNote: existing.locationNote,
          mapLat: existing.mapLat !== null ? Number(existing.mapLat) : null,
          mapLng: existing.mapLng !== null ? Number(existing.mapLng) : null,
        },
        newValue: {
          name: venue.name,
          locationNote: venue.locationNote,
          mapLat: venue.mapLat !== null ? Number(venue.mapLat) : null,
          mapLng: venue.mapLng !== null ? Number(venue.mapLng) : null,
        },
        metadata,
      });

      return venue;
    });

    return this.mapVenue(updated);
  }

  async uploadVenueMapImage(
    eventId: string,
    venueId: string,
    actor: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<VenueItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Map image file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    await this.getVenueById(eventId, venueId);

    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'image',
        visibility: 'public',
        category: 'venues/maps',
        eventId,
      },
      async (uploaded) => {
        const mapImageUrl = uploaded.publicUrl ?? uploaded.key;

        const updated = await this.prisma.withTenant(eventId, async (tx) => {
          const venue = await tx.venue.update({
            where: { id: venueId },
            data: { mapImageUrl },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: VENUE_AUDIT_ACTIONS.VENUE_MAP_UPLOADED,
            actorUserId: actor.id,
            targetTable: 'venues',
            targetId: venueId,
            newValue: { key: uploaded.key, mimeType: uploaded.mimeType },
            metadata,
          });

          return venue;
        });

        if (uploaded.mimeType !== 'image/webp' || uploaded.sizeBytes > 300 * 1024) {
          await this.queueProducer.enqueueMediaCompression({
            eventId,
            sourceBucket: uploaded.bucket,
            sourceKey: uploaded.key,
            targetBucket: uploaded.bucket,
            targetKey: uploaded.key.replace(/\.[^.]+$/, '.webp'),
            targetTable: 'venues',
            targetId: venueId,
            targetColumn: 'map_image_url',
            maxSizeKb: 300,
          });
        }

        return this.mapVenue(updated);
      },
    );
  }

  async rotateVenueQrToken(
    eventId: string,
    venueId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<VenueItem> {
    const nextToken = this.generate256BitToken();

    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.venue.findFirst({ where: { id: venueId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'VENUE_NOT_FOUND',
          message: 'Venue not found in this event',
        });
      }

      const venue = await tx.venue.update({
        where: { id: venueId },
        data: { qrCodeToken: nextToken },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: VENUE_AUDIT_ACTIONS.VENUE_QR_ROTATED,
        actorUserId: actor.id,
        targetTable: 'venues',
        targetId: venueId,
        newValue: { rotated: true },
        metadata,
      });

      return venue;
    });

    return this.mapVenue(updated);
  }

  async deleteVenue(
    eventId: string,
    venueId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ deleted: true; venueId: string }> {
    await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.venue.findFirst({ where: { id: venueId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'VENUE_NOT_FOUND',
          message: 'Venue not found in this event',
        });
      }

      const [matchRefs, sportRefs] = await Promise.all([
        tx.match.count({ where: { eventId, venueId } }),
        tx.sport.count({ where: { eventId, defaultVenueId: venueId, deletedAt: null } }),
      ]);

      if (matchRefs > 0 || sportRefs > 0) {
        throw new ConflictException({
          code: ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT,
          message:
            'Cannot delete venue because it is referenced by existing matches or sports (ON DELETE RESTRICT)',
        });
      }

      await tx.venue.delete({ where: { id: venueId } });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: VENUE_AUDIT_ACTIONS.VENUE_DELETED,
        actorUserId: actor.id,
        targetTable: 'venues',
        targetId: venueId,
        oldValue: { name: existing.name },
        metadata,
      });
    });

    return { deleted: true, venueId };
  }

  // ===========================================================================
  // Public Zero-Login Venue & Venue QR Landing (FR-05.1, SRS-IF-UI-05)
  // ===========================================================================

  async listCompetitionVenues(eventId: string, scope: { sportIds: string[] } | { teamId: string }) {
    const matchScope =
      'sportIds' in scope
        ? { division: { sportId: { in: scope.sportIds } } }
        : { matchEntries: { some: { entry: { teamId: scope.teamId } } } };
    const sportScope =
      'sportIds' in scope
        ? { id: { in: scope.sportIds } }
        : { divisions: { some: { entries: { some: { teamId: scope.teamId } } } } };
    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.venue.findMany({
        where: {
          eventId,
          OR: [
            { matches: { some: { eventId, ...matchScope } } },
            { defaultForSports: { some: { eventId, deletedAt: null, ...sportScope } } },
          ],
        },
        orderBy: { name: 'asc' },
      }),
    );
    return rows.map((row) => {
      const { id, name, locationNote, mapLat, mapLng, mapImageUrl, googleMapsUrl } =
        this.mapVenue(row);
      return { id, eventId, name, locationNote, mapLat, mapLng, mapImageUrl, googleMapsUrl };
    });
  }

  async listPublicVenuesBySlug(slug: string): Promise<VenueItem[]> {
    const event = await this.prisma.platform.event.findUnique({
      where: { slug: slug.trim().toLowerCase() },
      select: { id: true, isPublic: true, status: true },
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

    const rows = await this.prisma.withTenant(event.id, (tx) =>
      tx.venue.findMany({
        where: { eventId: event.id },
        orderBy: { name: 'asc' },
      }),
    );

    return rows.map((row) => this.mapVenue(row));
  }

  async getPublicVenueByQrToken(qrCodeToken: string): Promise<PublicVenueQrLanding> {
    const include = {
      event: {
        select: {
          id: true,
          slug: true,
          name: true,
          institutionName: true,
          teamLabel: true,
          themeConfig: true,
          isPublic: true,
          status: true,
        },
      },
    } as const;

    let venue: Awaited<
      ReturnType<
        typeof this.prisma.platform.venue.findUnique<{
          where: { qrCodeToken: string };
          include: typeof include;
        }>
      >
    > = null;
    if (typeof this.prisma.platform.$queryRaw === 'function') {
      const rows = await this.prisma.platform.$queryRaw<Array<{ event_id: string | null }>>`
        SELECT public.resolve_venue_qr_event_id(${qrCodeToken}) AS event_id
      `;
      const resolvedEventId = rows[0]?.event_id;
      if (resolvedEventId) {
        venue = await this.prisma.withTenant(resolvedEventId, (tx) =>
          tx.venue.findUnique({ where: { qrCodeToken }, include }),
        );
      }
    } else {
      venue = await this.prisma.platform.venue.findUnique({
        where: { qrCodeToken },
        include,
      });
    }

    if (
      !venue ||
      !venue.event.isPublic ||
      (venue.event.status !== EventStatus.active && venue.event.status !== EventStatus.archived)
    ) {
      throw new NotFoundException({
        code: 'VENUE_QR_NOT_FOUND',
        message: 'Venue QR code is invalid or event is not public',
      });
    }

    const matches = await this.prisma.withTenant(venue.eventId, (tx) =>
      tx.match.findMany({
        where: {
          eventId: venue.eventId,
          venueId: venue.id,
          status: { in: ['scheduled', 'live', 'postponed'] },
        },
        orderBy: { startAt: 'asc' },
        take: 20,
      }),
    );

    const mapped = this.mapVenue(venue);
    return {
      event: {
        id: venue.event.id,
        slug: venue.event.slug,
        name: venue.event.name,
        institutionName: venue.event.institutionName,
        teamLabel: venue.event.teamLabel,
        themeConfig: venue.event.themeConfig,
      },
      venue: {
        id: mapped.id,
        eventId: mapped.eventId,
        name: mapped.name,
        locationNote: mapped.locationNote,
        mapLat: mapped.mapLat,
        mapLng: mapped.mapLng,
        mapImageUrl: mapped.mapImageUrl,
        googleMapsUrl: mapped.googleMapsUrl,
        qrCodeToken: mapped.qrCodeToken,
      },
      upcomingMatches: matches.map((m) => ({
        id: m.id,
        divisionId: m.divisionId,
        roundNumber: m.roundNumber,
        matchNumber: m.matchNumber,
        stage: m.stage,
        startAt: m.startAt ? m.startAt.toISOString() : null,
        durationMinutes: m.durationMinutes,
        status: m.status,
        resultStatus: m.resultStatus,
      })),
    };
  }

  private generate256BitToken(): string {
    return randomBytes(32).toString('base64url');
  }

  private mapVenue(venue: Venue): VenueItem {
    const lat = venue.mapLat !== null ? Number(venue.mapLat) : null;
    const lng = venue.mapLng !== null ? Number(venue.mapLng) : null;
    return {
      id: venue.id,
      eventId: venue.eventId,
      name: venue.name,
      locationNote: venue.locationNote,
      mapLat: lat,
      mapLng: lng,
      mapImageUrl: venue.mapImageUrl,
      googleMapsUrl:
        lat !== null && lng !== null ? `https://www.google.com/maps?q=${lat},${lng}` : null,
      qrCodeToken: venue.qrCodeToken,
      createdAt: venue.createdAt.toISOString(),
      updatedAt: venue.updatedAt.toISOString(),
    };
  }
}
