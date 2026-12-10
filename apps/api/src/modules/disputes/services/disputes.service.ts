import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  DisputeStatus,
  ResultStatus,
  type Dispute,
  type DisputeAttachment,
  type Prisma,
  type Team,
} from '@versport/database';
import { buildPaginationMeta, ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
import { NotificationsService } from '../../notifications/services/notifications.service';
import { RealtimePublisherService } from '../../realtime/services/realtime-publisher.service';
import type { EventMembershipContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import type {
  CreateDisputeInput,
  ListDisputesQuery,
  ReviewDisputeInput,
} from '../dto/disputes.schemas';
import type {
  DisputeAttachmentItem,
  DisputeItem,
  PaginatedDisputes,
} from '../interfaces/disputes.interfaces';

export const DISPUTE_WINDOW_MINUTES = 30;
export const DISPUTE_WINDOW_MS = DISPUTE_WINDOW_MINUTES * 60_000;

export const DISPUTE_AUDIT_ACTIONS = {
  DISPUTE_SUBMITTED: 'DISPUTE_SUBMITTED',
  DISPUTE_ATTACHMENT_ADDED: 'DISPUTE_ATTACHMENT_ADDED',
  DISPUTE_REVIEWED: 'DISPUTE_REVIEWED',
} as const;

type DisputeWithRelations = Dispute & {
  team?: Pick<Team, 'id' | 'name'> | null;
  attachments?: DisputeAttachment[];
};

/**
 * Match Result Disputes Service (FR-11.2, FR-15.3, BR-008, DEC-BIZ-011, PERM-DSP-01/02).
 *
 * Enforces:
 * - Team Manager may dispute only matches in which their team participated (`403` otherwise)
 * - Strict 30-minute window after `match.verifiedAt` while `resultStatus === 'verified'` (`409`)
 * - ACID row-level lock (`SELECT ... FOR UPDATE` on `matches`) transitions `resultStatus -> disputed`
 * - Private bucket evidence storage (`profile: 'evidence'`, Magic Bytes, short-lived Presigned URL)
 * - Event Admin review (`open -> under_review -> upheld | dismissed`) with mandatory `decisionNote`
 * - On `dismissed`, restores `match.resultStatus = 'verified'` if no other open disputes remain
 */
@Injectable()
export class DisputesService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    @Optional() private readonly realtimePublisher?: RealtimePublisherService,
    @Optional() private readonly notificationsService?: NotificationsService,
  ) {}

  async submitDispute(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: CreateDisputeInput,
    files: UploadedFilePayload[] = [],
    metadata?: RequestMetadata,
  ): Promise<DisputeItem> {
    const teamId = this.resolveSubmittingTeamId(actor, memberships, input.teamId);

    // Pre-validate match participation & 30-min window before uploading evidence objects
    await this.prisma.withTenant(eventId, async (tx) => {
      const match = await tx.match.findFirst({
        where: { id: matchId, eventId },
        select: {
          id: true,
          resultStatus: true,
          verifiedAt: true,
          matchEntries: { select: { entry: { select: { teamId: true } } } },
        },
      });
      this.assertMatchEligibleForDispute(match, teamId);
    });

    // Upload any evidence files to private bucket (with rollback if DB tx fails)
    const uploadedAttachments: Array<{
      bucket: string;
      key: string;
      mimeType: string;
      sizeBytes: number;
    }> = [];

    try {
      for (const file of files) {
        if (!file || !Buffer.isBuffer(file.buffer)) continue;
        const uploaded = await this.storageService.uploadValidatedBuffer({
          buffer: file.buffer,
          profile: 'evidence',
          visibility: 'private',
          category: 'disputes/evidence',
          eventId,
        });
        uploadedAttachments.push({
          bucket: uploaded.bucket,
          key: uploaded.key,
          mimeType: uploaded.mimeType,
          sizeBytes: uploaded.sizeBytes,
        });
      }

      const result = await this.prisma.withTenant(eventId, async (tx) => {
        // Row-level lock on match to serialize concurrent dispute / officialize requests
        if (typeof tx.$queryRaw === 'function') {
          await tx.$queryRaw`SELECT id FROM matches WHERE id = ${matchId}::uuid FOR UPDATE`;
        }

        const match = await tx.match.findFirst({
          where: { id: matchId, eventId },
          select: {
            id: true,
            divisionId: true,
            status: true,
            resultStatus: true,
            verifiedAt: true,
            version: true,
            obsOverlayToken: true,
            matchEntries: {
              select: {
                slot: true,
                entryId: true,
                scoreNumeric: true,
                scoreDisplay: true,
                scoreDetail: true,
                outcome: true,
                rankPosition: true,
                entry: { select: { teamId: true } },
              },
            },
          },
        });

        const lockedMatch = this.assertMatchEligibleForDispute(match, teamId);

        const dispute = await tx.dispute.create({
          data: {
            eventId,
            matchId,
            teamId,
            submittedBy: actor.id,
            reason: input.reason,
            status: DisputeStatus.open,
            submittedAt: new Date(),
          },
          include: {
            team: { select: { id: true, name: true } },
            attachments: true,
          },
        });

        const createdAttachments: DisputeAttachment[] = [];
        for (const att of uploadedAttachments) {
          const row = await tx.disputeAttachment.create({
            data: {
              eventId,
              disputeId: dispute.id,
              fileUrl: att.key,
              mimeType: att.mimeType,
              fileSizeBytes: att.sizeBytes,
              uploadedBy: actor.id,
            },
          });
          createdAttachments.push(row);
        }

        // Suspend officialization & E-Certificate issuance by transitioning match -> disputed
        await tx.match.update({
          where: { id: matchId },
          data: {
            resultStatus: ResultStatus.disputed,
            version: lockedMatch.version + 1,
          },
        });

        await this.auditService.recordTenantTx(tx, eventId, {
          action: DISPUTE_AUDIT_ACTIONS.DISPUTE_SUBMITTED,
          actorUserId: actor.id,
          targetTable: 'disputes',
          targetId: dispute.id,
          newValue: {
            matchId,
            teamId,
            attachmentCount: createdAttachments.length,
            matchResultStatus: ResultStatus.disputed,
          },
          reason: input.reason,
          metadata,
        });

        return {
          dispute: { ...dispute, attachments: createdAttachments } as DisputeWithRelations,
          matchSnapshot: {
            ...lockedMatch,
            resultStatus: ResultStatus.disputed,
            version: lockedMatch.version + 1,
          },
        };
      });

      this.realtimePublisher?.emitMatchStatusChanged({
        eventId,
        matchId,
        divisionId: result.matchSnapshot.divisionId,
        obsOverlayToken: result.matchSnapshot.obsOverlayToken,
        status: result.matchSnapshot.status,
        resultStatus: ResultStatus.disputed,
        isProvisional: true,
        version: result.matchSnapshot.version,
        entries: result.matchSnapshot.matchEntries.map((me) => ({
          slot: me.slot,
          entryId: me.entryId,
          scoreNumeric:
            me.scoreNumeric !== null && me.scoreNumeric !== undefined
              ? Number(me.scoreNumeric)
              : null,
          scoreDisplay: me.scoreDisplay,
          scoreDetail:
            me.scoreDetail && typeof me.scoreDetail === 'object'
              ? (me.scoreDetail as Record<string, unknown>)
              : null,
          outcome: me.outcome,
          rankPosition: me.rankPosition,
        })),
        emittedAt: new Date().toISOString(),
      });

      return this.mapDispute(result.dispute, true);
    } catch (error) {
      // Roll back uploaded private objects if DB tx fails
      for (const att of uploadedAttachments) {
        await this.storageService.deleteObjectSafely(att.key, 'private');
      }
      throw error;
    }
  }

  async listDisputes(
    eventId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    query: ListDisputesQuery,
  ): Promise<PaginatedDisputes> {
    const isAdmin = this.isEventAdminOrSuper(actor, memberships);
    let scopedTeamId = query.teamId;

    if (!isAdmin) {
      const tmTeamId = this.getTeamManagerTeamId(memberships);
      if (!tmTeamId) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'Active team manager membership is required to view disputes',
        });
      }
      scopedTeamId = tmTeamId;
    }

    const where: Prisma.DisputeWhereInput = {
      eventId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.matchId ? { matchId: query.matchId } : {}),
      ...(scopedTeamId ? { teamId: scopedTeamId } : {}),
    };

    const skip = (query.page - 1) * query.limit;
    const { rows, total } = await this.prisma.withTenant(eventId, async (tx) => {
      const [found, count] = await Promise.all([
        tx.dispute.findMany({
          where,
          include: {
            team: { select: { id: true, name: true } },
            attachments: true,
          },
          orderBy: { submittedAt: 'desc' },
          skip,
          take: query.limit,
        }),
        tx.dispute.count({ where }),
      ]);
      return { rows: found, total: count };
    });

    const items = await Promise.all(
      rows.map((row) => this.mapDispute(row as DisputeWithRelations, false)),
    );

    return {
      items,
      pagination: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getDisputeById(
    eventId: string,
    disputeId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<DisputeItem> {
    const dispute = await this.prisma.withTenant(eventId, (tx) =>
      tx.dispute.findFirst({
        where: { id: disputeId, eventId },
        include: {
          team: { select: { id: true, name: true } },
          attachments: true,
        },
      }),
    );

    if (!dispute) {
      throw new NotFoundException({
        code: 'DISPUTE_NOT_FOUND',
        message: 'Dispute not found in this event',
      });
    }

    if (!this.isEventAdminOrSuper(actor, memberships)) {
      const ownsTeam = memberships.some(
        (m) => m.isActive && m.role === EVENT_ROLES.TEAM_MANAGER && m.teamId === dispute.teamId,
      );
      if (!ownsTeam) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only view disputes submitted by your own team',
        });
      }
    }

    return this.mapDispute(dispute as DisputeWithRelations, true);
  }

  async uploadDisputeAttachment(
    eventId: string,
    disputeId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    file: UploadedFilePayload | undefined,
    metadata?: RequestMetadata,
  ): Promise<DisputeAttachmentItem> {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Evidence file is required',
        details: [{ field: 'file', message: 'Missing multipart file upload' }],
      });
    }

    const existing = await this.getDisputeById(eventId, disputeId, actor, memberships);
    if (existing.status === DisputeStatus.upheld || existing.status === DisputeStatus.dismissed) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: 'Cannot attach evidence to an already resolved dispute',
      });
    }

    return this.storageService.uploadWithRollback(
      {
        buffer: file.buffer,
        profile: 'evidence',
        visibility: 'private',
        category: 'disputes/evidence',
        eventId,
      },
      async (uploaded) => {
        const created = await this.prisma.withTenant(eventId, async (tx) => {
          const row = await tx.disputeAttachment.create({
            data: {
              eventId,
              disputeId,
              fileUrl: uploaded.key,
              mimeType: uploaded.mimeType,
              fileSizeBytes: uploaded.sizeBytes,
              uploadedBy: actor.id,
            },
          });

          await this.auditService.recordTenantTx(tx, eventId, {
            action: DISPUTE_AUDIT_ACTIONS.DISPUTE_ATTACHMENT_ADDED,
            actorUserId: actor.id,
            targetTable: 'dispute_attachments',
            targetId: row.id,
            newValue: { disputeId, key: uploaded.key, mimeType: uploaded.mimeType },
            metadata,
          });

          return row;
        });

        return this.mapAttachment(created, true);
      },
    );
  }

  async reviewDispute(
    eventId: string,
    disputeId: string,
    actor: AuthenticatedUser,
    input: ReviewDisputeInput,
    metadata?: RequestMetadata,
  ): Promise<DisputeItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.dispute.findFirst({
        where: { id: disputeId, eventId },
        include: {
          team: { select: { id: true, name: true } },
          attachments: true,
        },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'DISPUTE_NOT_FOUND',
          message: 'Dispute not found in this event',
        });
      }

      if (existing.status === DisputeStatus.upheld || existing.status === DisputeStatus.dismissed) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: `Dispute has already been resolved as '${existing.status}'`,
        });
      }

      if (existing.status === input.status) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: `Dispute is already in status '${existing.status}'`,
        });
      }

      if (typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT id FROM matches WHERE id = ${existing.matchId}::uuid FOR UPDATE`;
      }

      const isFinalDecision =
        input.status === DisputeStatus.upheld || input.status === DisputeStatus.dismissed;
      const now = new Date();

      const dispute = await tx.dispute.update({
        where: { id: disputeId },
        data: {
          status: input.status,
          reviewedBy: actor.id,
          ...(input.decisionNote !== undefined ? { decisionNote: input.decisionNote } : {}),
          ...(isFinalDecision ? { resolvedAt: now } : {}),
        },
        include: {
          team: { select: { id: true, name: true } },
          attachments: true,
        },
      });

      // On dismissed: restore match from `disputed` -> `verified` if no other active disputes remain
      let restoredMatchToVerified = false;
      if (input.status === DisputeStatus.dismissed) {
        const remainingActive = await tx.dispute.count({
          where: {
            eventId,
            matchId: existing.matchId,
            id: { not: disputeId },
            status: { in: [DisputeStatus.open, DisputeStatus.under_review] },
          },
        });
        if (remainingActive === 0) {
          await tx.match.update({
            where: { id: existing.matchId },
            data: {
              resultStatus: ResultStatus.verified,
              version: { increment: 1 },
            },
          });
          restoredMatchToVerified = true;
        }
      }

      await this.auditService.recordTenantTx(tx, eventId, {
        action: DISPUTE_AUDIT_ACTIONS.DISPUTE_REVIEWED,
        actorUserId: actor.id,
        targetTable: 'disputes',
        targetId: disputeId,
        oldValue: { status: existing.status },
        newValue: {
          status: dispute.status,
          matchId: existing.matchId,
          restoredMatchToVerified,
        },
        reason: input.decisionNote ?? null,
        metadata,
      });

      if (isFinalDecision && this.notificationsService) {
        await this.notificationsService.enqueueOutboxInTx(tx, {
          eventId,
          eventType: 'dispute_resolved',
          matchId: existing.matchId,
          teamIds: [existing.teamId],
          dedupScopeKey: `${disputeId}:${input.status}`,
        });
      }

      return dispute;
    });

    return this.mapDispute(updated as DisputeWithRelations, true);
  }

  private assertMatchEligibleForDispute<
    T extends {
      id: string;
      resultStatus: ResultStatus;
      verifiedAt: Date | null;
      matchEntries: Array<{ entry: { teamId: string } }>;
    },
  >(match: T | null, teamId: string): T {
    if (!match) {
      throw new NotFoundException({
        code: 'MATCH_NOT_FOUND',
        message: 'Match not found in this event',
      });
    }

    const isParticipant = match.matchEntries.some((me) => me.entry.teamId === teamId);
    if (!isParticipant) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Your team is not a participant in this match and cannot submit a dispute',
      });
    }

    if (match.resultStatus !== ResultStatus.verified) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: `Disputes can only be submitted while match resultStatus is 'verified' (current: '${match.resultStatus}')`,
      });
    }

    if (!match.verifiedAt || Date.now() - match.verifiedAt.getTime() > DISPUTE_WINDOW_MS) {
      throw new ConflictException({
        code: 'DISPUTE_WINDOW_EXPIRED',
        message: `The ${DISPUTE_WINDOW_MINUTES}-minute dispute window after match verification has closed (BR-008)`,
      });
    }

    return match;
  }

  private resolveSubmittingTeamId(
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    requestedTeamId?: string,
  ): string {
    const isAdmin = this.isEventAdminOrSuper(actor, memberships);
    if (isAdmin) {
      if (!requestedTeamId) {
        throw new UnprocessableEntityException({
          code: ERROR_CODES.VALIDATION_FAILED,
          message: 'teamId is required when submitting a dispute as Event Admin',
          details: [{ field: 'teamId', message: 'Missing teamId' }],
        });
      }
      return requestedTeamId;
    }

    const tmMemberships = memberships.filter(
      (m) => m.isActive && m.role === EVENT_ROLES.TEAM_MANAGER && m.teamId,
    );
    if (tmMemberships.length === 0) {
      throw new ForbiddenException({
        code: ERROR_CODES.FORBIDDEN,
        message: 'Active team manager membership is required to submit a dispute',
      });
    }

    if (requestedTeamId) {
      const owns = tmMemberships.some((m) => m.teamId === requestedTeamId);
      if (!owns) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only submit disputes on behalf of your assigned team',
        });
      }
      return requestedTeamId;
    }

    return tmMemberships[0]!.teamId!;
  }

  private getTeamManagerTeamId(memberships: EventMembershipContext[]): string | null {
    const found = memberships.find(
      (m) => m.isActive && m.role === EVENT_ROLES.TEAM_MANAGER && m.teamId,
    );
    return found?.teamId ?? null;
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

  private async mapDispute(
    row: DisputeWithRelations,
    includeSignedUrls: boolean,
  ): Promise<DisputeItem> {
    const attachments = await Promise.all(
      (row.attachments ?? []).map((att) => this.mapAttachment(att, includeSignedUrls)),
    );

    return {
      id: row.id,
      eventId: row.eventId,
      matchId: row.matchId,
      teamId: row.teamId,
      teamName: row.team?.name,
      submittedBy: row.submittedBy,
      reason: row.reason,
      status: row.status,
      reviewedBy: row.reviewedBy,
      decisionNote: row.decisionNote,
      submittedAt: row.submittedAt.toISOString(),
      resolvedAt: row.resolvedAt ? row.resolvedAt.toISOString() : null,
      attachments,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private async mapAttachment(
    row: DisputeAttachment,
    includeSignedUrl: boolean,
  ): Promise<DisputeAttachmentItem> {
    const downloadSignedUrl = includeSignedUrl
      ? await this.storageService
          .getPresignedDownloadUrl(row.fileUrl, 'private', 300)
          .catch(() => null)
      : null;

    return {
      id: row.id,
      disputeId: row.disputeId,
      fileKey: row.fileUrl,
      downloadSignedUrl,
      mimeType: row.mimeType,
      fileSizeBytes: row.fileSizeBytes,
      uploadedBy: row.uploadedBy,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
