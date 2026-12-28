import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EventStatus, type Division, type Prisma, type Sport } from '@versport/database';
import {
  buildPaginationMeta,
  ERROR_CODES,
  sanitizeRichHtml,
  tieBreakerRulesV1Schema,
} from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
import { VenuesService } from '../../venues/services/venues.service';
import type {
  CreateDivisionInput,
  CreateSportInput,
  ListSportsQuery,
  UpdateDivisionInput,
  UpdateSportInput,
} from '../dto/sports-divisions.schemas';
import type {
  DivisionItem,
  PaginatedSports,
  SportItem,
} from '../interfaces/sports-divisions.interfaces';

const DEFAULT_TIE_BREAKER = tieBreakerRulesV1Schema.parse({
  schema_version: 1,
  criteria: ['points', 'head_to_head', 'goal_difference', 'goals_for', 'coin_toss'],
});

export const SPORT_AUDIT_ACTIONS = {
  SPORT_CREATED: 'SPORT_CREATED',
  SPORT_UPDATED: 'SPORT_UPDATED',
  SPORT_SOFT_DELETED: 'SPORT_SOFT_DELETED',
  SPORT_RULEBOOK_UPLOADED: 'SPORT_RULEBOOK_UPLOADED',
  SPORT_COVER_UPLOADED: 'SPORT_COVER_UPLOADED',
  DIVISION_CREATED: 'DIVISION_CREATED',
  DIVISION_UPDATED: 'DIVISION_UPDATED',
  DIVISION_DELETED: 'DIVISION_DELETED',
} as const;

/**
 * Sports & Divisions Domain Service (FR-03.1, FR-03.2, BR-002, DEC-DB-003, DEC-SEC-004).
 */
@Injectable()
export class SportsDivisionsService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
    private readonly venuesService: VenuesService,
  ) {}

  // ===========================================================================
  // Sports CRUD (Soft Delete via `deletedAt` — DEC-DB-003)
  // ===========================================================================

  async listSports(eventId: string, query: ListSportsQuery): Promise<PaginatedSports> {
    const where: Prisma.SportWhereInput = {
      eventId,
      deletedAt: null,
      ...(query.includeInactive ? {} : { isActive: true }),
      ...(query.category ? { sportCategory: query.category } : {}),
      ...(query.competitionTrack ? { competitionTrack: query.competitionTrack } : {}),
    };
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { slug: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    return this.prisma.withTenant(eventId, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.sport.findMany({
          where,
          include: { divisions: { orderBy: { name: 'asc' } } },
          orderBy: { name: 'asc' },
          skip,
          take: query.limit,
        }),
        tx.sport.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapSport(row, row.divisions)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async getSportById(eventId: string, sportId: string): Promise<SportItem> {
    const sport = await this.prisma.withTenant(eventId, (tx) =>
      tx.sport.findFirst({
        where: { id: sportId, eventId, deletedAt: null },
        include: { divisions: { orderBy: { name: 'asc' } } },
      }),
    );

    if (!sport) {
      throw new NotFoundException({
        code: 'SPORT_NOT_FOUND',
        message: 'Sport not found in this event',
      });
    }

    return this.mapSport(sport, sport.divisions);
  }

  async createSport(
    eventId: string,
    actor: AuthenticatedUser,
    input: CreateSportInput,
    metadata?: RequestMetadata,
  ): Promise<SportItem> {
    if (input.defaultVenueId) {
      await this.venuesService.assertVenueBelongsToEvent(eventId, input.defaultVenueId);
    }

    const sanitizedRules =
      input.rulesContent !== undefined && input.rulesContent !== null
        ? sanitizeRichHtml(input.rulesContent)
        : (input.rulesContent ?? null);

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      const existingSlug = await tx.sport.findFirst({
        where: { eventId, slug: input.slug, deletedAt: null },
        select: { id: true },
      });
      if (existingSlug) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: `Sport slug '${input.slug}' already exists in this event`,
        });
      }

      const sport = await tx.sport.create({
        data: {
          eventId,
          name: input.name,
          slug: input.slug,
          sportCategory: input.sportCategory,
          competitionTrack: input.competitionTrack,
          iconUrl: input.iconUrl ?? null,
          coverImage: input.coverImage ?? null,
          description: input.description ?? null,
          rulesContent: sanitizedRules,
          rulebookUrl: input.rulebookUrl ?? null,
          defaultVenueId: input.defaultVenueId ?? null,
          contactInfo: input.contactInfo ?? null,
          minAthletesPerTeam: input.minAthletesPerTeam ?? null,
          maxAthletesPerTeam: input.maxAthletesPerTeam ?? null,
          defaultMatchDurationMin: input.defaultMatchDurationMin,
          isActive: input.isActive,
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: SPORT_AUDIT_ACTIONS.SPORT_CREATED,
        actorUserId: actor.id,
        targetTable: 'sports',
        targetId: sport.id,
        newValue: {
          name: sport.name,
          slug: sport.slug,
          sportCategory: sport.sportCategory,
          competitionTrack: sport.competitionTrack,
          defaultVenueId: sport.defaultVenueId,
          maxAthletesPerTeam: sport.maxAthletesPerTeam,
        },
        metadata,
      });

      return sport;
    });

    return this.mapSport(created, []);
  }

  async updateSport(
    eventId: string,
    sportId: string,
    actor: AuthenticatedUser,
    input: UpdateSportInput,
    metadata?: RequestMetadata,
  ): Promise<SportItem> {
    if (input.defaultVenueId) {
      await this.venuesService.assertVenueBelongsToEvent(eventId, input.defaultVenueId);
    }

    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.sport.findFirst({
        where: { id: sportId, eventId, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'SPORT_NOT_FOUND',
          message: 'Sport not found in this event',
        });
      }

      if (input.slug && input.slug !== existing.slug) {
        const dup = await tx.sport.findFirst({
          where: { eventId, slug: input.slug, deletedAt: null, id: { not: sportId } },
          select: { id: true },
        });
        if (dup) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: `Sport slug '${input.slug}' already exists in this event`,
          });
        }
      }

      const nextMin =
        input.minAthletesPerTeam !== undefined
          ? input.minAthletesPerTeam
          : existing.minAthletesPerTeam;
      const nextMax =
        input.maxAthletesPerTeam !== undefined
          ? input.maxAthletesPerTeam
          : existing.maxAthletesPerTeam;
      if (nextMin != null && nextMax != null && nextMin > nextMax) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: '`minAthletesPerTeam` must be less than or equal to `maxAthletesPerTeam`',
          details: [{ field: 'maxAthletesPerTeam', message: 'Invalid athlete quota range' }],
        });
      }

      const sanitizedRules =
        input.rulesContent !== undefined
          ? input.rulesContent === null
            ? null
            : sanitizeRichHtml(input.rulesContent)
          : undefined;

      const sport = await tx.sport.update({
        where: { id: sportId },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.slug !== undefined ? { slug: input.slug } : {}),
          ...(input.sportCategory !== undefined ? { sportCategory: input.sportCategory } : {}),
          ...(input.competitionTrack !== undefined
            ? { competitionTrack: input.competitionTrack }
            : {}),
          ...(input.iconUrl !== undefined ? { iconUrl: input.iconUrl } : {}),
          ...(input.coverImage !== undefined ? { coverImage: input.coverImage } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(sanitizedRules !== undefined ? { rulesContent: sanitizedRules } : {}),
          ...(input.rulebookUrl !== undefined ? { rulebookUrl: input.rulebookUrl } : {}),
          ...(input.defaultVenueId !== undefined ? { defaultVenueId: input.defaultVenueId } : {}),
          ...(input.contactInfo !== undefined ? { contactInfo: input.contactInfo } : {}),
          ...(input.minAthletesPerTeam !== undefined
            ? { minAthletesPerTeam: input.minAthletesPerTeam }
            : {}),
          ...(input.maxAthletesPerTeam !== undefined
            ? { maxAthletesPerTeam: input.maxAthletesPerTeam }
            : {}),
          ...(input.defaultMatchDurationMin !== undefined
            ? { defaultMatchDurationMin: input.defaultMatchDurationMin }
            : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
        include: { divisions: { orderBy: { name: 'asc' } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: SPORT_AUDIT_ACTIONS.SPORT_UPDATED,
        actorUserId: actor.id,
        targetTable: 'sports',
        targetId: sportId,
        oldValue: {
          name: existing.name,
          competitionTrack: existing.competitionTrack,
          slug: existing.slug,
          isActive: existing.isActive,
          maxAthletesPerTeam: existing.maxAthletesPerTeam,
        },
        newValue: {
          name: sport.name,
          competitionTrack: sport.competitionTrack,
          slug: sport.slug,
          isActive: sport.isActive,
          maxAthletesPerTeam: sport.maxAthletesPerTeam,
        },
        metadata,
      });

      return sport;
    });

    return this.mapSport(updated, updated.divisions);
  }

  async uploadSportRulebookPdf(
    eventId: string,
    sportId: string,
    actor: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<SportItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Rulebook PDF file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    await this.getSportById(eventId, sportId);

    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'pdf',
        visibility: 'public',
        category: 'rulebooks',
        eventId,
      },
      async (uploaded) => {
        const rulebookUrl = uploaded.publicUrl ?? uploaded.key;
        const sport = await this.prisma.withTenant(eventId, async (tx) => {
          const updated = await tx.sport.update({
            where: { id: sportId },
            data: { rulebookUrl },
            include: { divisions: { orderBy: { name: 'asc' } } },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: SPORT_AUDIT_ACTIONS.SPORT_RULEBOOK_UPLOADED,
            actorUserId: actor.id,
            targetTable: 'sports',
            targetId: sportId,
            newValue: {
              key: uploaded.key,
              mimeType: uploaded.mimeType,
              sizeBytes: uploaded.sizeBytes,
            },
            metadata,
          });

          return updated;
        });

        return this.mapSport(sport, sport.divisions);
      },
    );
  }

  async uploadSportCoverImage(
    eventId: string,
    sportId: string,
    actor: AuthenticatedUser,
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<SportItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Cover image file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    await this.getSportById(eventId, sportId);

    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'image',
        visibility: 'public',
        category: 'sports/covers',
        eventId,
      },
      async (uploaded) => {
        const coverImage = uploaded.publicUrl ?? uploaded.key;
        const sport = await this.prisma.withTenant(eventId, async (tx) => {
          const updated = await tx.sport.update({
            where: { id: sportId },
            data: { coverImage },
            include: { divisions: { orderBy: { name: 'asc' } } },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: SPORT_AUDIT_ACTIONS.SPORT_COVER_UPLOADED,
            actorUserId: actor.id,
            targetTable: 'sports',
            targetId: sportId,
            newValue: { key: uploaded.key, mimeType: uploaded.mimeType },
            metadata,
          });

          return updated;
        });

        if (uploaded.mimeType !== 'image/webp' || uploaded.sizeBytes > 300 * 1024) {
          await this.queueProducer.enqueueMediaCompression({
            eventId,
            sourceBucket: uploaded.bucket,
            sourceKey: uploaded.key,
            targetBucket: uploaded.bucket,
            targetKey: uploaded.key.replace(/\.[^.]+$/, '.webp'),
            targetTable: 'sports',
            targetId: sportId,
            targetColumn: 'cover_image',
            maxSizeKb: 300,
          });
        }

        return this.mapSport(sport, sport.divisions);
      },
    );
  }

  async softDeleteSport(
    eventId: string,
    sportId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ softDeleted: true; sportId: string }> {
    await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.sport.findFirst({
        where: { id: sportId, eventId, deletedAt: null },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'SPORT_NOT_FOUND',
          message: 'Sport not found in this event',
        });
      }

      await tx.sport.update({
        where: { id: sportId },
        data: { deletedAt: new Date(), isActive: false },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: SPORT_AUDIT_ACTIONS.SPORT_SOFT_DELETED,
        actorUserId: actor.id,
        targetTable: 'sports',
        targetId: sportId,
        oldValue: { name: existing.name, slug: existing.slug, isActive: existing.isActive },
        newValue: { isActive: false, softDeleted: true },
        metadata,
      });
    });

    return { softDeleted: true, sportId };
  }

  // ===========================================================================
  // Divisions CRUD (FR-03.2, BR-002)
  // ===========================================================================

  async listDivisionsBySport(eventId: string, sportId: string): Promise<DivisionItem[]> {
    await this.getSportById(eventId, sportId);
    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.division.findMany({
        where: { eventId, sportId },
        orderBy: { name: 'asc' },
      }),
    );
    return rows.map((row) => this.mapDivision(row));
  }

  async getDivisionById(eventId: string, divisionId: string): Promise<DivisionItem> {
    const division = await this.prisma.withTenant(eventId, (tx) =>
      tx.division.findFirst({ where: { id: divisionId, eventId } }),
    );
    if (!division) {
      throw new NotFoundException({
        code: 'DIVISION_NOT_FOUND',
        message: 'Division not found in this event',
      });
    }
    return this.mapDivision(division);
  }

  async createDivision(
    eventId: string,
    sportId: string,
    actor: AuthenticatedUser,
    input: CreateDivisionInput,
    metadata?: RequestMetadata,
  ): Promise<DivisionItem> {
    const created = await this.prisma.withTenant(eventId, async (tx) => {
      const sport = await tx.sport.findFirst({
        where: { id: sportId, eventId, deletedAt: null },
        select: { id: true },
      });
      if (!sport) {
        throw new NotFoundException({
          code: 'SPORT_NOT_FOUND',
          message: 'Sport not found in this event',
        });
      }

      const dup = await tx.division.findFirst({
        where: { eventId, sportId, name: input.name },
        select: { id: true },
      });
      if (dup) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: `Division '${input.name}' already exists in this sport`,
        });
      }

      const division = await tx.division.create({
        data: {
          eventId,
          sportId,
          name: input.name,
          format: input.format,
          thirdPlaceRule: input.thirdPlaceRule,
          scoreType: input.scoreType,
          tieBreakerRules: (input.tieBreakerRules ?? DEFAULT_TIE_BREAKER) as Prisma.InputJsonValue,
          scoringConfig:
            input.scoringConfig !== undefined && input.scoringConfig !== null
              ? (input.scoringConfig as Prisma.InputJsonValue)
              : undefined,
          qualificationConfig:
            input.qualificationConfig !== undefined && input.qualificationConfig !== null
              ? (input.qualificationConfig as Prisma.InputJsonValue)
              : undefined,
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: SPORT_AUDIT_ACTIONS.DIVISION_CREATED,
        actorUserId: actor.id,
        targetTable: 'divisions',
        targetId: division.id,
        newValue: {
          sportId,
          name: division.name,
          format: division.format,
          thirdPlaceRule: division.thirdPlaceRule,
          scoreType: division.scoreType,
        },
        metadata,
      });

      return division;
    });

    return this.mapDivision(created);
  }

  async updateDivision(
    eventId: string,
    sportId: string,
    divisionId: string,
    actor: AuthenticatedUser,
    input: UpdateDivisionInput,
    metadata?: RequestMetadata,
  ): Promise<DivisionItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.division.findFirst({
        where: { id: divisionId, sportId, eventId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'DIVISION_NOT_FOUND',
          message: 'Division not found in this sport',
        });
      }

      if (input.name && input.name !== existing.name) {
        const dup = await tx.division.findFirst({
          where: { eventId, sportId, name: input.name, id: { not: divisionId } },
          select: { id: true },
        });
        if (dup) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: `Division '${input.name}' already exists in this sport`,
          });
        }
      }

      // Lock format & scoreType once matches already exist
      const changingCoreRules =
        (input.format !== undefined && input.format !== existing.format) ||
        (input.scoreType !== undefined && input.scoreType !== existing.scoreType);
      if (changingCoreRules) {
        const matchCount = await tx.match.count({ where: { eventId, divisionId } });
        if (matchCount > 0) {
          throw new ConflictException({
            code: ERROR_CODES.INVALID_STATE_TRANSITION,
            message: 'Cannot change division format or scoreType after matches have been created',
          });
        }
      }

      const division = await tx.division.update({
        where: { id: divisionId },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.format !== undefined ? { format: input.format } : {}),
          ...(input.thirdPlaceRule !== undefined ? { thirdPlaceRule: input.thirdPlaceRule } : {}),
          ...(input.scoreType !== undefined ? { scoreType: input.scoreType } : {}),
          ...(input.tieBreakerRules !== undefined
            ? { tieBreakerRules: input.tieBreakerRules as Prisma.InputJsonValue }
            : {}),
          ...(input.scoringConfig !== undefined
            ? {
                scoringConfig:
                  input.scoringConfig === null
                    ? undefined
                    : (input.scoringConfig as Prisma.InputJsonValue),
              }
            : {}),
          ...(input.qualificationConfig !== undefined
            ? {
                qualificationConfig:
                  input.qualificationConfig === null
                    ? undefined
                    : (input.qualificationConfig as Prisma.InputJsonValue),
              }
            : {}),
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: SPORT_AUDIT_ACTIONS.DIVISION_UPDATED,
        actorUserId: actor.id,
        targetTable: 'divisions',
        targetId: divisionId,
        oldValue: {
          name: existing.name,
          format: existing.format,
          thirdPlaceRule: existing.thirdPlaceRule,
          scoreType: existing.scoreType,
        },
        newValue: {
          name: division.name,
          format: division.format,
          thirdPlaceRule: division.thirdPlaceRule,
          scoreType: division.scoreType,
        },
        metadata,
      });

      return division;
    });

    return this.mapDivision(updated);
  }

  async deleteDivision(
    eventId: string,
    sportId: string,
    divisionId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ deleted: true; divisionId: string }> {
    await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.division.findFirst({
        where: { id: divisionId, sportId, eventId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'DIVISION_NOT_FOUND',
          message: 'Division not found in this sport',
        });
      }

      const [entryCount, matchCount, placementCount] = await Promise.all([
        tx.entry.count({ where: { eventId, divisionId } }),
        tx.match.count({ where: { eventId, divisionId } }),
        tx.placement.count({ where: { eventId, divisionId } }),
      ]);

      if (entryCount > 0 || matchCount > 0 || placementCount > 0) {
        throw new ConflictException({
          code: ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT,
          message:
            'Cannot delete division because entries, matches, or placements reference it (ON DELETE RESTRICT)',
        });
      }

      await tx.division.delete({ where: { id: divisionId } });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: SPORT_AUDIT_ACTIONS.DIVISION_DELETED,
        actorUserId: actor.id,
        targetTable: 'divisions',
        targetId: divisionId,
        oldValue: { sportId, name: existing.name },
        metadata,
      });
    });

    return { deleted: true, divisionId };
  }

  // ===========================================================================
  // Public Zero-Login Read APIs (PERM-PUB-01)
  // ===========================================================================

  async listCompetitionSports(
    eventId: string,
    scope: { sportIds: string[] } | { divisionIds: string[] },
  ) {
    const divisionFilter = 'divisionIds' in scope ? { id: { in: scope.divisionIds } } : {};
    const rows = await this.prisma.withTenant(eventId, (tx) =>
      tx.sport.findMany({
        where: {
          eventId,
          deletedAt: null,
          ...('sportIds' in scope
            ? { id: { in: scope.sportIds } }
            : { divisions: { some: divisionFilter } }),
        },
        include: { divisions: { where: divisionFilter, orderBy: { name: 'asc' } } },
        orderBy: { name: 'asc' },
      }),
    );
    return rows.map((row) => this.mapSport(row, row.divisions));
  }

  async listPublicSports(slug: string): Promise<SportItem[]> {
    const event = await this.resolvePublicEvent(slug);
    const rows = await this.prisma.withTenant(event.id, (tx) =>
      tx.sport.findMany({
        where: { eventId: event.id, isActive: true, deletedAt: null },
        include: { divisions: { orderBy: { name: 'asc' } } },
        orderBy: { name: 'asc' },
      }),
    );

    return rows.map((row) => this.mapSport(row, row.divisions));
  }

  async getPublicSportBySlug(slug: string, sportSlug: string): Promise<SportItem> {
    const event = await this.resolvePublicEvent(slug);
    const sport = await this.prisma.withTenant(event.id, (tx) =>
      tx.sport.findFirst({
        where: {
          eventId: event.id,
          slug: sportSlug.trim().toLowerCase(),
          isActive: true,
          deletedAt: null,
        },
        include: { divisions: { orderBy: { name: 'asc' } } },
      }),
    );

    if (!sport) {
      throw new NotFoundException({
        code: 'SPORT_NOT_FOUND',
        message: 'Public sport not found',
      });
    }

    return this.mapSport(sport, sport.divisions);
  }

  private async resolvePublicEvent(slug: string): Promise<{ id: string }> {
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

    return { id: event.id };
  }

  private mapSport(sport: Sport, divisions?: Division[]): SportItem {
    return {
      id: sport.id,
      eventId: sport.eventId,
      name: sport.name,
      slug: sport.slug,
      sportCategory: sport.sportCategory,
      competitionTrack: sport.competitionTrack,
      iconUrl: sport.iconUrl,
      coverImage: sport.coverImage,
      description: sport.description,
      rulesContent: sport.rulesContent,
      rulebookUrl: sport.rulebookUrl,
      defaultVenueId: sport.defaultVenueId,
      contactInfo: sport.contactInfo,
      minAthletesPerTeam: sport.minAthletesPerTeam,
      maxAthletesPerTeam: sport.maxAthletesPerTeam,
      defaultMatchDurationMin: sport.defaultMatchDurationMin,
      isActive: sport.isActive,
      createdAt: sport.createdAt.toISOString(),
      updatedAt: sport.updatedAt.toISOString(),
      ...(divisions ? { divisions: divisions.map((d) => this.mapDivision(d)) } : {}),
    };
  }

  private mapDivision(division: Division): DivisionItem {
    return {
      id: division.id,
      eventId: division.eventId,
      sportId: division.sportId,
      name: division.name,
      format: division.format,
      thirdPlaceRule: division.thirdPlaceRule,
      scoreType: division.scoreType,
      tieBreakerRules: division.tieBreakerRules,
      scoringConfig: division.scoringConfig,
      qualificationConfig: division.qualificationConfig,
      createdAt: division.createdAt.toISOString(),
      updatedAt: division.updatedAt.toISOString(),
    };
  }
}
