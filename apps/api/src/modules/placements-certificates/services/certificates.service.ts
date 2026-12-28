import {
  ConflictException,
  ForbiddenException,
  GoneException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  CertificateStatus,
  DisputeStatus,
  EntryAthleteStatus,
  MatchStatus,
  ResultStatus,
  type Certificate,
  type MedalType,
  type Prisma,
} from '@versport/database';
import { buildPaginationMeta, ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import { randomBytes } from 'node:crypto';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { QueueProducerService } from '../../../infrastructure/queue/queue-producer.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { SportsDivisionsService } from '../../sports-divisions/services/sports-divisions.service';
import type { EventMembershipContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import type { ListCertificatesQuery } from '../dto/certificates.schemas';
import type {
  CertificateDownloadResponse,
  CertificateItem,
  IssueCertificatesResult,
  PaginatedCertificates,
  PublicCertificateVerification,
} from '../interfaces/certificates.interfaces';

export const CERTIFICATE_AUDIT_ACTIONS = {
  CERTIFICATES_ISSUED: 'CERTIFICATES_ISSUED',
  CERTIFICATE_REVOKED: 'CERTIFICATE_REVOKED',
} as const;

const VERIFY_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const VERIFY_CODE_LENGTH = 12;
const VERIFY_CODE_REGEX = /^[A-Z0-9]{8,32}$/;
const DOWNLOAD_URL_TTL_SECONDS = 300;

type CertificateWithRelations = Certificate & {
  athlete?: { id: string; fullName: string } | null;
  placement?: {
    id: string;
    divisionId: string;
    rank: number;
    medalType: MedalType;
    entry: {
      teamId: string;
      team: { id: string; name: string };
    };
  };
};

/**
 * E-Certificates Issuance, Download, Revocation & Public Verification Service
 * (FR-08.4, FR-15.4, PERM-PLC-01, PERM-CRT-01/02, DEC-BIZ-014, DEC-SEC-005).
 */
@Injectable()
export class CertificatesService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly queueProducer: QueueProducerService,
    private readonly sportsDivisionsService: SportsDivisionsService,
  ) {}

  async issueDivisionCertificates(
    eventId: string,
    divisionId: string,
    actor: AuthenticatedUser,
    metadata?: RequestMetadata,
  ): Promise<IssueCertificatesResult> {
    await this.sportsDivisionsService.getDivisionById(eventId, divisionId);

    const { createdCerts, skippedExistingCount } = await this.prisma.withTenant(
      eventId,
      async (tx) => {
        const placements = await tx.placement.findMany({
          where: { eventId, divisionId },
          include: {
            entry: {
              include: {
                team: { select: { id: true, name: true } },
              },
            },
          },
          orderBy: [{ rank: 'asc' }, { createdAt: 'asc' }],
        });

        if (placements.length === 0) {
          throw new ConflictException({
            code: ERROR_CODES.INVALID_STATE_TRANSITION,
            message: 'Cannot issue E-Certificates before division placements are recorded',
          });
        }

        // Guard 1: All non-cancelled matches in this division must be official (BR-008, FR-08.4)
        const nonOfficialMatches = await tx.match.count({
          where: {
            eventId,
            divisionId,
            status: { not: MatchStatus.cancelled },
            resultStatus: { not: ResultStatus.official },
          },
        });
        if (nonOfficialMatches > 0) {
          throw new ConflictException({
            code: ERROR_CODES.INVALID_STATE_TRANSITION,
            message: `Cannot issue E-Certificates: ${nonOfficialMatches} match(es) in this division are not yet official`,
          });
        }

        // Guard 2: Zero active disputes on matches in this division
        const activeDisputes = await tx.dispute.count({
          where: {
            eventId,
            match: { divisionId },
            status: { in: [DisputeStatus.open, DisputeStatus.under_review] },
          },
        });
        if (activeDisputes > 0) {
          throw new ConflictException({
            code: ERROR_CODES.INVALID_STATE_TRANSITION,
            message: 'Cannot issue E-Certificates while an active dispute exists in this division',
          });
        }

        // Guard 3: Every placement entry must have at least 1 active athlete in entry_athletes
        const placementEntryIds = placements.map((p) => p.entryId);
        const rosterRows = await tx.entryAthlete.findMany({
          where: {
            eventId,
            entryId: { in: placementEntryIds },
            status: EntryAthleteStatus.active,
          },
          include: {
            athlete: { select: { id: true, fullName: true } },
          },
        });

        const athletesByEntryId = new Map<string, Array<{ id: string; fullName: string }>>();
        for (const r of rosterRows) {
          const list = athletesByEntryId.get(r.entryId) ?? [];
          list.push(r.athlete);
          athletesByEntryId.set(r.entryId, list);
        }

        const missingEntries = placements.filter(
          (p) => (athletesByEntryId.get(p.entryId)?.length ?? 0) === 0,
        );
        if (missingEntries.length > 0) {
          throw new UnprocessableEntityException({
            code: ERROR_CODES.VALIDATION_FAILED,
            message:
              'All placed entries must have at least one active athlete in entry_athletes before issuing E-Certificates',
            details: missingEntries.map((p) => ({
              field: 'entryId',
              code: 'MISSING_ENTRY_ATHLETES',
              message: `Entry ${p.entryId} (${p.entry.team.name}) has no active athletes`,
            })),
          });
        }

        // Check existing ACTIVE certificates to avoid duplicate issuance (idempotent)
        const placementIds = placements.map((p) => p.id);
        const existingActive = await tx.certificate.findMany({
          where: {
            eventId,
            placementId: { in: placementIds },
            status: CertificateStatus.active,
          },
          select: { placementId: true, athleteId: true },
        });
        const activeKeySet = new Set(
          existingActive.map((c) => `${c.placementId}:${c.athleteId ?? 'team'}`),
        );

        const created: CertificateWithRelations[] = [];
        let skipped = 0;

        for (const placement of placements) {
          const roster = athletesByEntryId.get(placement.entryId) ?? [];
          for (const athlete of roster) {
            const key = `${placement.id}:${athlete.id}`;
            if (activeKeySet.has(key)) {
              skipped += 1;
              continue;
            }

            const cert = await tx.certificate.create({
              data: {
                eventId,
                placementId: placement.id,
                athleteId: athlete.id,
                verifyCode: this.generateVerifyCode(),
                pdfUrl: null,
                status: CertificateStatus.active,
              },
              include: {
                athlete: { select: { id: true, fullName: true } },
                placement: {
                  select: {
                    id: true,
                    divisionId: true,
                    rank: true,
                    medalType: true,
                    entry: {
                      select: {
                        teamId: true,
                        team: { select: { id: true, name: true } },
                      },
                    },
                  },
                },
              },
            });
            created.push(cert as CertificateWithRelations);
            activeKeySet.add(key);
          }
        }

        if (created.length > 0) {
          await this.auditService.recordTenantTx(tx, eventId, {
            action: CERTIFICATE_AUDIT_ACTIONS.CERTIFICATES_ISSUED,
            actorUserId: actor.id,
            targetTable: 'certificates',
            targetId: divisionId,
            newValue: {
              divisionId,
              issuedCount: created.length,
              skippedExistingCount: skipped,
              certificateIds: created.map((c) => c.id),
            },
            metadata,
          });
        }

        return { createdCerts: created, skippedExistingCount: skipped };
      },
    );

    // Post-commit: enqueue Zero-Chromium PDF generation jobs in apps/worker
    for (const cert of createdCerts) {
      await this.queueProducer.enqueueCertificateGeneration({
        eventId,
        certificateId: cert.id,
        placementId: cert.placementId,
        athleteId: cert.athleteId,
      });
    }

    return {
      divisionId,
      issuedCount: createdCerts.length,
      skippedExistingCount,
      certificates: createdCerts.map((c) => this.mapCertificate(c)),
    };
  }

  async listCertificates(
    eventId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    query: ListCertificatesQuery,
  ): Promise<PaginatedCertificates> {
    const isAdmin = this.isEventAdminOrSuper(actor, memberships);
    let scopedTeamId = query.teamId;

    if (!isAdmin) {
      const membership = memberships.find(
        (m) =>
          m.isActive &&
          m.role === EVENT_ROLES.TEAM_MANAGER &&
          m.teamId &&
          (!query.teamId || m.teamId === query.teamId),
      );
      if (!membership?.teamId) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message:
            'Active team manager membership for the requested team is required to view certificates',
        });
      }
      scopedTeamId = membership.teamId;
    }

    const where: Prisma.CertificateWhereInput = {
      eventId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.divisionId || scopedTeamId
        ? {
            placement: {
              ...(query.divisionId ? { divisionId: query.divisionId } : {}),
              ...(scopedTeamId ? { entry: { teamId: scopedTeamId } } : {}),
            },
          }
        : {}),
    };

    const skip = (query.page - 1) * query.limit;
    return this.prisma.withTenant(eventId, async (tx) => {
      const [rows, total] = await Promise.all([
        tx.certificate.findMany({
          where,
          include: {
            athlete: { select: { id: true, fullName: true } },
            placement: {
              select: {
                id: true,
                divisionId: true,
                rank: true,
                medalType: true,
                entry: {
                  select: {
                    teamId: true,
                    team: { select: { id: true, name: true } },
                  },
                },
              },
            },
          },
          orderBy: { issuedAt: 'desc' },
          skip,
          take: query.limit,
        }),
        tx.certificate.count({ where }),
      ]);

      return {
        items: rows.map((row) => this.mapCertificate(row as CertificateWithRelations)),
        pagination: buildPaginationMeta(query.page, query.limit, total),
      };
    });
  }

  async getCertificateDownloadUrl(
    eventId: string,
    certificateId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<CertificateDownloadResponse> {
    const cert = await this.prisma.withTenant(eventId, (tx) =>
      tx.certificate.findFirst({
        where: { id: certificateId, eventId },
        include: {
          placement: {
            select: {
              entry: { select: { teamId: true } },
            },
          },
        },
      }),
    );

    if (!cert) {
      throw new NotFoundException({
        code: 'CERTIFICATE_NOT_FOUND',
        message: 'Certificate not found in this event',
      });
    }

    if (!this.isEventAdminOrSuper(actor, memberships)) {
      const ownsTeam = memberships.some(
        (m) =>
          m.isActive &&
          m.role === EVENT_ROLES.TEAM_MANAGER &&
          m.teamId === cert.placement.entry.teamId,
      );
      if (!ownsTeam) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You can only download certificates issued to your own team',
        });
      }
    }

    if (cert.status === CertificateStatus.revoked) {
      throw new GoneException({
        code: 'CERTIFICATE_REVOKED',
        message: 'This E-Certificate has been revoked and is no longer available for download',
      });
    }

    if (!cert.pdfUrl) {
      throw new ConflictException({
        code: 'CERTIFICATE_PDF_PENDING',
        message: 'E-Certificate PDF is still being generated; please retry shortly',
      });
    }

    const downloadUrl = await this.storageService.getPresignedDownloadUrl(
      cert.pdfUrl,
      'private',
      DOWNLOAD_URL_TTL_SECONDS,
    );

    return {
      certificateId: cert.id,
      verifyCode: cert.verifyCode,
      downloadUrl,
      expiresInSeconds: DOWNLOAD_URL_TTL_SECONDS,
    };
  }

  async revokeCertificate(
    eventId: string,
    certificateId: string,
    actor: AuthenticatedUser,
    reason: string,
    metadata?: RequestMetadata,
  ): Promise<CertificateItem> {
    const updated = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.certificate.findFirst({
        where: { id: certificateId, eventId },
      });
      if (!existing) {
        throw new NotFoundException({
          code: 'CERTIFICATE_NOT_FOUND',
          message: 'Certificate not found in this event',
        });
      }

      if (existing.status === CertificateStatus.revoked) {
        throw new ConflictException({
          code: ERROR_CODES.INVALID_STATE_TRANSITION,
          message: 'Certificate has already been revoked',
        });
      }

      const cert = await tx.certificate.update({
        where: { id: certificateId },
        data: {
          status: CertificateStatus.revoked,
          revokedAt: new Date(),
          revokedReason: reason,
        },
        include: {
          athlete: { select: { id: true, fullName: true } },
          placement: {
            select: {
              id: true,
              divisionId: true,
              rank: true,
              medalType: true,
              entry: {
                select: {
                  teamId: true,
                  team: { select: { id: true, name: true } },
                },
              },
            },
          },
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: CERTIFICATE_AUDIT_ACTIONS.CERTIFICATE_REVOKED,
        actorUserId: actor.id,
        targetTable: 'certificates',
        targetId: certificateId,
        oldValue: { status: existing.status },
        newValue: { status: CertificateStatus.revoked },
        reason,
        metadata,
      });

      return cert;
    });

    return this.mapCertificate(updated as CertificateWithRelations);
  }

  /**
   * Zero-Login Public Certificate Verification (PERM-CRT-02, NFR-10, DEC-BIZ-014).
   * Strictly enforces PDPA Whitelist: NEVER returns studentCode, photoUrl, or other PII.
   */
  async verifyPublicCertificate(rawCode: string): Promise<PublicCertificateVerification> {
    const normalized = rawCode.trim().toUpperCase();
    if (!VERIFY_CODE_REGEX.test(normalized)) {
      throw new NotFoundException({
        code: 'CERTIFICATE_NOT_FOUND',
        message: 'Certificate not found',
      });
    }

    const select = {
      verifyCode: true,
      status: true,
      issuedAt: true,
      revokedAt: true,
      revokedReason: true,
      event: { select: { name: true, institutionName: true } },
      // PDPA Whitelist: ONLY fullName is selected from athletes
      athlete: { select: { fullName: true } },
      placement: {
        select: {
          rank: true,
          medalType: true,
          division: {
            select: {
              name: true,
              sport: { select: { name: true } },
            },
          },
          entry: {
            select: {
              team: { select: { name: true } },
            },
          },
        },
      },
    } as const;

    let cert: Awaited<
      ReturnType<
        typeof this.prisma.platform.certificate.findUnique<{
          where: { verifyCode: string };
          select: typeof select;
        }>
      >
    > = null;
    if (typeof this.prisma.platform.$queryRaw === 'function') {
      const rows = await this.prisma.platform.$queryRaw<Array<{ event_id: string | null }>>`
        SELECT public.resolve_certificate_verify_event_id(${normalized}) AS event_id
      `;
      const resolvedEventId = rows[0]?.event_id;
      if (resolvedEventId) {
        cert = await this.prisma.withTenant(resolvedEventId, (tx) =>
          tx.certificate.findUnique({ where: { verifyCode: normalized }, select }),
        );
      }
    } else {
      cert = await this.prisma.platform.certificate.findUnique({
        where: { verifyCode: normalized },
        select,
      });
    }

    if (!cert) {
      throw new NotFoundException({
        code: 'CERTIFICATE_NOT_FOUND',
        message: 'Certificate not found',
      });
    }

    return {
      status: cert.status === CertificateStatus.active ? 'VALID' : 'REVOKED',
      verifyCode: cert.verifyCode,
      eventName: cert.event.name,
      institutionName: cert.event.institutionName,
      fullName: cert.athlete?.fullName ?? null,
      teamName: cert.placement.entry.team.name,
      sportName: cert.placement.division.sport.name,
      divisionName: cert.placement.division.name,
      rank: cert.placement.rank,
      medalType: cert.placement.medalType,
      issuedAt: cert.issuedAt.toISOString(),
      revokedAt: cert.revokedAt ? cert.revokedAt.toISOString() : null,
      revokedReason: cert.revokedReason,
    };
  }

  generateVerifyCode(): string {
    const bytes = randomBytes(VERIFY_CODE_LENGTH);
    let code = '';
    for (let i = 0; i < VERIFY_CODE_LENGTH; i += 1) {
      code += VERIFY_CODE_ALPHABET[bytes[i]! % VERIFY_CODE_ALPHABET.length];
    }
    return code;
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

  private mapCertificate(row: CertificateWithRelations): CertificateItem {
    return {
      id: row.id,
      eventId: row.eventId,
      placementId: row.placementId,
      divisionId: row.placement?.divisionId,
      teamId: row.placement?.entry.teamId,
      teamName: row.placement?.entry.team.name,
      athleteId: row.athleteId,
      athleteName: row.athlete?.fullName ?? null,
      rank: row.placement?.rank,
      medalType: row.placement?.medalType,
      verifyCode: row.verifyCode,
      pdfReady: Boolean(row.pdfUrl),
      status: row.status,
      issuedAt: row.issuedAt.toISOString(),
      revokedAt: row.revokedAt ? row.revokedAt.toISOString() : null,
      revokedReason: row.revokedReason,
    };
  }
}
