import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { generateUuidV7, type Athlete, type Prisma, type Team } from '@versport/database';
import { buildPaginationMeta, ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
import type { EventMembershipContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import type {
  BulkImportAthletesInput,
  CreateAthleteInput,
  ListAthletesQuery,
  UpdateAthleteInput,
} from '../dto/athletes.schemas';
import type {
  AthleteEidCard,
  AthleteItem,
  BulkImportAthletesResult,
  BulkImportSkippedRow,
  PaginatedAthletes,
} from '../interfaces/athletes.interfaces';
import { EidJwtService } from './eid-jwt.service';
import { TeamsService } from './teams.service';

export const ATHLETE_AUDIT_ACTIONS = {
  ATHLETE_CREATED: 'ATHLETE_CREATED',
  ATHLETES_BULK_IMPORTED: 'ATHLETES_BULK_IMPORTED',
  ATHLETE_UPDATED: 'ATHLETE_UPDATED',
  ATHLETE_PHOTO_UPLOADED: 'ATHLETE_PHOTO_UPLOADED',
  ATHLETE_VERIFIED: 'ATHLETE_VERIFIED',
  ATHLETES_BULK_VERIFIED: 'ATHLETES_BULK_VERIFIED',
  ATHLETE_REJECTED: 'ATHLETE_REJECTED',
  ATHLETE_EID_REISSUED: 'ATHLETE_EID_REISSUED',
} as const;

type AthleteWithTeam = Athlete & { team?: Pick<Team, 'id' | 'name'> | null };

/**
 * Athletes, Verification & Digital E-ID Service
 * (FR-04.2, FR-04.3, FR-14.1, BR-005, DEC-DB-004, DEC-BIZ-014, DEC-SEC-005).
 */
@Injectable()
export class AthletesService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
    private readonly teamsService: TeamsService,
    private readonly eidJwtService: EidJwtService,
  ) {}

  async listAthletes(
    eventId: string,
    query: ListAthletesQuery,
    forcedTeamId?: string,
  ): Promise<PaginatedAthletes> {
    const teamId = forcedTeamId ?? query.teamId;
    const where: Prisma.AthleteWhereInput = {
      eventId,
      ...(teamId ? { teamId } : {}),
      ...(query.isVerified !== undefined ? { isVerified: query.isVerified } : {}),
    };
    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { studentCode: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const { rows, total } = await this.prisma.withTenant(eventId, async (tx) => {
      const [found, count] = await Promise.all([
        tx.athlete.findMany({
          where,
          include: { team: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
          skip,
          take: query.limit,
        }),
        tx.athlete.count({ where }),
      ]);
      return { rows: found, total: count };
    });

    const items = await Promise.all(
      rows.map((row) => this.mapAthlete(row as AthleteWithTeam, false)),
    );

    return {
      items,
      pagination: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getAthleteById(
    eventId: string,
    athleteId: string,
    expectedTeamId?: string,
  ): Promise<AthleteItem> {
    const athlete = await this.prisma.withTenant(eventId, (tx) =>
      tx.athlete.findFirst({
        where: {
          id: athleteId,
          eventId,
          ...(expectedTeamId ? { teamId: expectedTeamId } : {}),
        },
        include: { team: { select: { id: true, name: true } } },
      }),
    );

    if (!athlete) {
      throw new NotFoundException({
        code: 'ATHLETE_NOT_FOUND',
        message: 'Athlete not found in this scope',
      });
    }

    return this.mapAthlete(athlete as AthleteWithTeam, true);
  }

  /**
   * Public Service Interface (Layer 4.5): used by EntriesModule to verify athlete ownership.
   */
  async assertAthleteBelongsToTeam(
    eventId: string,
    teamId: string,
    athleteId: string,
  ): Promise<{ id: string; isVerified: boolean }> {
    const athlete = await this.prisma.withTenant(eventId, (tx) =>
      tx.athlete.findFirst({
        where: { id: athleteId, eventId, teamId },
        select: { id: true, isVerified: true },
      }),
    );

    if (!athlete) {
      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Athlete does not belong to this team in this event',
      });
    }

    return athlete;
  }

  async createAthlete(
    eventId: string,
    teamId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: CreateAthleteInput,
    metadata?: RequestMetadata,
  ): Promise<AthleteItem> {
    await this.teamsService.assertTeamBelongsToEvent(eventId, teamId);
    await this.assertRegistrationWindowOpenIfTeamManager(eventId, actor, memberships);

    const normalizedCode = input.studentCode.trim();
    const pendingPlaceholder = `pending:${generateUuidV7()}`;

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      // BR-005 & DEC-DB-004: Reject duplicate studentCode both within team AND across teams in same event
      const duplicateInEvent = await tx.athlete.findFirst({
        where: { eventId, studentCode: normalizedCode },
        select: { id: true, teamId: true },
      });
      if (duplicateInEvent) {
        const message =
          duplicateInEvent.teamId === teamId
            ? `Student code '${normalizedCode}' is already registered in this team`
            : `Student code '${normalizedCode}' is already registered in another team in this event (BR-005)`;
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message,
        });
      }

      const athlete = await tx.athlete.create({
        data: {
          eventId,
          teamId,
          identifierType: input.identifierType,
          studentCode: normalizedCode,
          fullName: input.fullName,
          eIdQrToken: pendingPlaceholder,
          isVerified: false,
          rejectionReason: null,
          consentAt: new Date(),
        },
        include: { team: { select: { id: true, name: true } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ATHLETE_AUDIT_ACTIONS.ATHLETE_CREATED,
        actorUserId: actor.id,
        targetTable: 'athletes',
        targetId: athlete.id,
        newValue: {
          teamId,
          identifierType: athlete.identifierType,
          fullName: athlete.fullName,
          consentRecorded: true,
        },
        metadata,
      });

      return athlete;
    });

    return this.mapAthlete(created as AthleteWithTeam, false);
  }

  /**
   * Bulk Import Athletes for a Team (FR-04.2, BR-005, DEC-BIZ-014).
   * - `atomic` mode: rejects the entire batch with 409 Conflict if any row conflicts.
   * - `partial` mode: inserts all non-conflicting rows in one ACID transaction and reports skipped rows.
   */
  async bulkImportAthletes(
    eventId: string,
    teamId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: BulkImportAthletesInput,
    metadata?: RequestMetadata,
  ): Promise<BulkImportAthletesResult> {
    await this.teamsService.assertTeamBelongsToEvent(eventId, teamId);
    await this.assertRegistrationWindowOpenIfTeamManager(eventId, actor, memberships);

    const uniqueCodes = Array.from(new Set(input.athletes.map((row) => row.studentCode.trim())));

    const { createdRows, skipped } = await this.prisma.withTenant(eventId, async (tx) => {
      const existingRows = await tx.athlete.findMany({
        where: {
          eventId,
          studentCode: { in: uniqueCodes },
        },
        select: { id: true, teamId: true, studentCode: true },
      });

      const existingByCode = new Map(existingRows.map((row) => [row.studentCode, row]));
      const seenInBatch = new Set<string>();
      const toCreate: Array<{ row: CreateAthleteInput; normalizedCode: string }> = [];
      const skippedRows: BulkImportSkippedRow[] = [];

      for (let i = 0; i < input.athletes.length; i += 1) {
        const row = input.athletes[i]!;
        const normalizedCode = row.studentCode.trim();
        const existing = existingByCode.get(normalizedCode);

        if (existing) {
          skippedRows.push({
            rowIndex: i,
            studentCode: normalizedCode,
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            reason:
              existing.teamId === teamId
                ? `Student code '${normalizedCode}' is already registered in this team`
                : `Student code '${normalizedCode}' is already registered in another team in this event (BR-005)`,
          });
          continue;
        }

        if (seenInBatch.has(normalizedCode)) {
          skippedRows.push({
            rowIndex: i,
            studentCode: normalizedCode,
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            reason: `Duplicate student code '${normalizedCode}' within the same import batch`,
          });
          continue;
        }

        seenInBatch.add(normalizedCode);
        toCreate.push({ row, normalizedCode });
      }

      if (input.mode === 'atomic' && skippedRows.length > 0) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: `Bulk import aborted in atomic mode: ${skippedRows.length} conflicting athlete row(s) detected`,
          details: skippedRows.map((s) => ({
            field: `athletes.${s.rowIndex}.studentCode`,
            code: s.code,
            message: s.reason,
          })),
        });
      }

      const now = new Date();
      const inserted: AthleteWithTeam[] = [];
      for (const item of toCreate) {
        const created = await tx.athlete.create({
          data: {
            eventId,
            teamId,
            identifierType: item.row.identifierType,
            studentCode: item.normalizedCode,
            fullName: item.row.fullName,
            eIdQrToken: `pending:${generateUuidV7()}`,
            isVerified: false,
            rejectionReason: null,
            consentAt: now,
          },
          include: { team: { select: { id: true, name: true } } },
        });
        inserted.push(created as AthleteWithTeam);
      }

      if (inserted.length > 0) {
        await this.auditService.recordTenantTx(tx, eventId, {
          action: ATHLETE_AUDIT_ACTIONS.ATHLETES_BULK_IMPORTED,
          actorUserId: actor.id,
          targetTable: 'athletes',
          targetId: teamId,
          newValue: {
            teamId,
            mode: input.mode,
            totalSubmitted: input.athletes.length,
            importedCount: inserted.length,
            skippedCount: skippedRows.length,
            importedIds: inserted.map((row) => row.id),
          },
          metadata,
        });
      }

      return { createdRows: inserted, skipped: skippedRows };
    });

    const imported = await Promise.all(createdRows.map((row) => this.mapAthlete(row, false)));

    return {
      mode: input.mode,
      totalSubmitted: input.athletes.length,
      importedCount: imported.length,
      skippedCount: skipped.length,
      imported,
      skipped,
    };
  }

  async updateAthlete(
    eventId: string,
    teamId: string,
    athleteId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: UpdateAthleteInput,
    metadata?: RequestMetadata,
  ): Promise<AthleteItem> {
    await this.assertRegistrationWindowOpenIfTeamManager(eventId, actor, memberships);
    const isAdmin = this.isEventAdminOrSuper(actor, memberships);

    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.athlete.findFirst({
        where: { id: athleteId, eventId, teamId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'ATHLETE_NOT_FOUND',
          message: 'Athlete not found in this team',
        });
      }

      const nextCode = input.studentCode?.trim();
      if (nextCode && nextCode !== existing.studentCode) {
        const dup = await tx.athlete.findFirst({
          where: { eventId, studentCode: nextCode, id: { not: athleteId } },
          select: { id: true },
        });
        if (dup) {
          throw new ConflictException({
            code: ERROR_CODES.CONFLICT_DUPLICATE,
            message: `Student code '${nextCode}' is already registered in this event`,
          });
        }
      }

      // If Team Manager edits identity fields, re-verification is required & old E-ID is revoked
      const identityChanged =
        (nextCode !== undefined && nextCode !== existing.studentCode) ||
        (input.fullName !== undefined && input.fullName !== existing.fullName);
      const resetVerification = !isAdmin && identityChanged && existing.isVerified;

      const athlete = await tx.athlete.update({
        where: { id: athleteId },
        data: {
          ...(input.identifierType !== undefined ? { identifierType: input.identifierType } : {}),
          ...(nextCode !== undefined ? { studentCode: nextCode } : {}),
          ...(input.fullName !== undefined ? { fullName: input.fullName } : {}),
          ...(resetVerification
            ? {
                isVerified: false,
                eIdQrToken: `pending:${generateUuidV7()}`,
              }
            : {}),
        },
        include: { team: { select: { id: true, name: true } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ATHLETE_AUDIT_ACTIONS.ATHLETE_UPDATED,
        actorUserId: actor.id,
        targetTable: 'athletes',
        targetId: athleteId,
        oldValue: { fullName: existing.fullName, isVerified: existing.isVerified },
        newValue: { fullName: athlete.fullName, isVerified: athlete.isVerified },
        metadata,
      });

      return athlete;
    });

    return this.mapAthlete(updated as AthleteWithTeam, true);
  }

  async uploadAthletePhoto(
    eventId: string,
    teamId: string,
    athleteId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<AthleteItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Athlete photo file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    await this.assertRegistrationWindowOpenIfTeamManager(eventId, actor, memberships);
    await this.getAthleteById(eventId, athleteId, teamId);

    // SRS-IF-SW-03: Athlete photos are PII and MUST be stored in private bucket
    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'image',
        visibility: 'private',
        category: 'athletes/photos',
        eventId,
      },
      async (uploaded) => {
        const updated = await this.prisma.withTenant(eventId, async (tx) => {
          const athlete = await tx.athlete.update({
            where: { id: athleteId },
            data: { photoUrl: uploaded.key },
            include: { team: { select: { id: true, name: true } } },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: ATHLETE_AUDIT_ACTIONS.ATHLETE_PHOTO_UPLOADED,
            actorUserId: actor.id,
            targetTable: 'athletes',
            targetId: athleteId,
            newValue: { key: uploaded.key, mimeType: uploaded.mimeType },
            metadata,
          });

          return athlete;
        });

        if (uploaded.mimeType !== 'image/webp' || uploaded.sizeBytes > 300 * 1024) {
          await this.queueProducer.enqueueMediaCompression({
            eventId,
            sourceBucket: uploaded.bucket,
            sourceKey: uploaded.key,
            targetBucket: uploaded.bucket,
            targetKey: uploaded.key.replace(/\.[^.]+$/, '.webp'),
            targetTable: 'athletes',
            targetId: athleteId,
            targetColumn: 'photo_url',
            maxSizeKb: 300,
          });
        }

        return this.mapAthlete(updated as AthleteWithTeam, true);
      },
    );
  }

  // ===========================================================================
  // Event Admin Verification & Digital E-ID Issuance (FR-04.3, FR-14.1)
  // ===========================================================================

  async verifyAthlete(
    eventId: string,
    athleteId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<AthleteItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.athlete.findFirst({ where: { id: athleteId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'ATHLETE_NOT_FOUND',
          message: 'Athlete not found in this event',
        });
      }

      const signedToken = await this.eidJwtService.signEidToken(
        existing.id,
        eventId,
        existing.teamId,
      );

      const athlete = await tx.athlete.update({
        where: { id: athleteId },
        data: {
          isVerified: true,
          rejectionReason: null,
          eIdQrToken: signedToken,
        },
        include: { team: { select: { id: true, name: true } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ATHLETE_AUDIT_ACTIONS.ATHLETE_VERIFIED,
        actorUserId: actor.id,
        targetTable: 'athletes',
        targetId: athleteId,
        oldValue: { isVerified: existing.isVerified },
        newValue: { isVerified: true, eidIssued: true },
        metadata,
      });

      return athlete;
    });

    return this.mapAthlete(updated as AthleteWithTeam, true);
  }

  async bulkVerifyAthletes(
    eventId: string,
    athleteIds: string[],
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<{ verifiedCount: number; athleteIds: string[] }> {
    const uniqueIds = [...new Set(athleteIds)];

    const verifiedIds = await this.prisma.withTenant(eventId, async (tx) => {
      const found = await tx.athlete.findMany({
        where: { eventId, id: { in: uniqueIds } },
        select: { id: true, teamId: true },
      });

      if (found.length !== uniqueIds.length) {
        throw new NotFoundException({
          code: 'ATHLETE_NOT_FOUND',
          message: 'One or more athleteIds were not found in this event',
        });
      }

      for (const a of found) {
        const signedToken = await this.eidJwtService.signEidToken(a.id, eventId, a.teamId);
        await tx.athlete.update({
          where: { id: a.id },
          data: {
            isVerified: true,
            rejectionReason: null,
            eIdQrToken: signedToken,
          },
        });
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ATHLETE_AUDIT_ACTIONS.ATHLETES_BULK_VERIFIED,
        actorUserId: actor.id,
        targetTable: 'athletes',
        targetId: null,
        newValue: { count: found.length, athleteIds: uniqueIds },
        metadata,
      });

      return found.map((a) => a.id);
    });

    return { verifiedCount: verifiedIds.length, athleteIds: verifiedIds };
  }

  async rejectAthlete(
    eventId: string,
    athleteId: string,
    actor: AuthenticatedUser,
    reason: string,
    metadata?: RequestMetadata,
  ): Promise<AthleteItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.athlete.findFirst({ where: { id: athleteId, eventId } });
      if (!existing) {
        throw new NotFoundException({
          code: 'ATHLETE_NOT_FOUND',
          message: 'Athlete not found in this event',
        });
      }

      const athlete = await tx.athlete.update({
        where: { id: athleteId },
        data: {
          isVerified: false,
          rejectionReason: reason,
          eIdQrToken: `revoked:${generateUuidV7()}`,
        },
        include: { team: { select: { id: true, name: true } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ATHLETE_AUDIT_ACTIONS.ATHLETE_REJECTED,
        actorUserId: actor.id,
        targetTable: 'athletes',
        targetId: athleteId,
        oldValue: { isVerified: existing.isVerified },
        newValue: { isVerified: false, eidRevoked: true },
        reason,
        metadata,
      });

      return athlete;
    });

    return this.mapAthlete(updated as AthleteWithTeam, false);
  }

  async reissueAthleteEid(
    eventId: string,
    athleteId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<AthleteEidCard> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.athlete.findFirst({
        where: { id: athleteId, eventId },
        include: { team: { select: { id: true, name: true } } },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'ATHLETE_NOT_FOUND',
          message: 'Athlete not found in this event',
        });
      }

      if (!existing.isVerified) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: 'Cannot issue Digital E-ID for an unverified athlete (FR-04.3)',
        });
      }

      const nextToken = await this.eidJwtService.signEidToken(
        existing.id,
        eventId,
        existing.teamId,
      );

      const athlete = await tx.athlete.update({
        where: { id: athleteId },
        data: { eIdQrToken: nextToken },
        include: { team: { select: { id: true, name: true } } },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: ATHLETE_AUDIT_ACTIONS.ATHLETE_EID_REISSUED,
        actorUserId: actor.id,
        targetTable: 'athletes',
        targetId: athleteId,
        newValue: { reissued: true },
        metadata,
      });

      return athlete;
    });

    const photoSignedUrl = updated.photoUrl
      ? await this.storageService.getPresignedDownloadUrl(updated.photoUrl, 'private', 300)
      : null;

    return {
      athleteId: updated.id,
      eventId: updated.eventId,
      teamId: updated.teamId,
      teamName: updated.team.name,
      fullName: updated.fullName,
      studentCode: updated.studentCode,
      photoSignedUrl,
      eIdQrToken: updated.eIdQrToken,
    };
  }

  async getAthleteEidCard(
    eventId: string,
    athleteId: string,
    expectedTeamId?: string,
  ): Promise<AthleteEidCard> {
    const athlete = await this.prisma.withTenant(eventId, (tx) =>
      tx.athlete.findFirst({
        where: {
          id: athleteId,
          eventId,
          ...(expectedTeamId ? { teamId: expectedTeamId } : {}),
        },
        include: { team: { select: { id: true, name: true } } },
      }),
    );

    if (!athlete) {
      throw new NotFoundException({
        code: 'ATHLETE_NOT_FOUND',
        message: 'Athlete not found in this scope',
      });
    }

    if (
      !athlete.isVerified ||
      athlete.eIdQrToken.startsWith('pending:') ||
      athlete.eIdQrToken.startsWith('revoked:')
    ) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: 'Digital E-ID is not active until the athlete is verified by Event Admin',
      });
    }

    const photoSignedUrl = athlete.photoUrl
      ? await this.storageService.getPresignedDownloadUrl(athlete.photoUrl, 'private', 300)
      : null;

    return {
      athleteId: athlete.id,
      eventId: athlete.eventId,
      teamId: athlete.teamId,
      teamName: athlete.team.name,
      fullName: athlete.fullName,
      studentCode: athlete.studentCode,
      photoSignedUrl,
      eIdQrToken: athlete.eIdQrToken,
    };
  }

  /**
   * Public Service Helper for Registration Window Enforcement (FR-04.2, FR-14.1, AC-FR-37).
   */
  async assertRegistrationWindowOpenIfTeamManager(
    eventId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<void> {
    if (this.isEventAdminOrSuper(actor, memberships)) {
      return;
    }

    const event = await this.prisma.platform.event.findUnique({
      where: { id: eventId },
      select: { registrationOpenAt: true, registrationCloseAt: true },
    });

    const now = new Date();
    if (event?.registrationOpenAt && now < event.registrationOpenAt) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Athlete registration window has not opened yet',
      });
    }
    if (event?.registrationCloseAt && now > event.registrationCloseAt) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Athlete registration window has closed (FR-14.1)',
      });
    }
  }

  private isEventAdminOrSuper(
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): boolean {
    return (
      actor.isSuperAdmin ||
      memberships.some((m) => m.isActive && m.role === EVENT_ROLES.EVENT_ADMIN)
    );
  }

  private async mapAthlete(
    athlete: AthleteWithTeam,
    includeSignedPhoto: boolean,
  ): Promise<AthleteItem> {
    let photoSignedUrl: string | null = null;
    if (includeSignedPhoto && athlete.photoUrl) {
      photoSignedUrl = await this.storageService
        .getPresignedDownloadUrl(athlete.photoUrl, 'private', 300)
        .catch(() => null);
    }

    const hasActiveEid =
      athlete.isVerified &&
      !athlete.eIdQrToken.startsWith('pending:') &&
      !athlete.eIdQrToken.startsWith('revoked:');

    return {
      id: athlete.id,
      eventId: athlete.eventId,
      teamId: athlete.teamId,
      teamName: athlete.team?.name,
      identifierType: athlete.identifierType,
      studentCode: athlete.studentCode,
      fullName: athlete.fullName,
      photoKey: athlete.photoUrl,
      photoSignedUrl,
      isVerified: athlete.isVerified,
      rejectionReason: athlete.rejectionReason,
      consentAt: athlete.consentAt ? athlete.consentAt.toISOString() : null,
      anonymizedAt: athlete.anonymizedAt ? athlete.anonymizedAt.toISOString() : null,
      hasActiveEid,
      createdAt: athlete.createdAt.toISOString(),
      updatedAt: athlete.updatedAt.toISOString(),
    };
  }
}
