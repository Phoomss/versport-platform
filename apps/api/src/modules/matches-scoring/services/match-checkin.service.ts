import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EntryAthleteStatus, MatchStatus, type Athlete, type Team } from '@versport/database';
import { ERROR_CODES, EVENT_ROLES } from '@versport/shared';
import type { RequestMetadata } from '../../../common/utils/request-metadata.util';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import { StorageService } from '../../../infrastructure/storage/storage.service';
import { AuditService } from '../../audit/services/audit.service';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { EidJwtService } from '../../teams-athletes/services/eid-jwt.service';
import type { EventMembershipContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import type { ConfirmCheckinInput } from '../dto/checkin.schemas';
import type {
  MatchCheckinConfirmation,
  MatchRosterEntryView,
  MatchRosterView,
  VerifiedQrAthleteResult,
} from '../interfaces/checkin.interfaces';

export const CHECKIN_AUDIT_ACTIONS = {
  MATCH_ATHLETE_CHECKED_IN: 'MATCH_ATHLETE_CHECKED_IN',
} as const;

type LoadedMatchContext = {
  id: string;
  eventId: string;
  divisionId: string;
  status: MatchStatus;
  division: { sportId: string };
  matchEntries: Array<{
    entryId: string;
    slot: number;
    entry: {
      id: string;
      teamId: string;
      team: { id: string; name: string };
    };
  }>;
};

type AthleteWithTeam = Athlete & { team: Pick<Team, 'id' | 'name'> };

/**
 * QR Match Roster Check-in Service (FR-06.1, PERM-MAT-01, ROLE-02, RISK-18).
 *
 * Security & Integrity Guarantees:
 * - Enforces per-match Sport Scope (Scorekeepers restricted to their assigned sports)
 * - Verifies E-ID JWT signature (`E_ID_JWT_SECRET`), event claim (`eid === eventId`),
 *   DB active token match (blocks revoked/reissued cards immediately), and `isVerified === true`
 * - Validates athlete is an active member of `entry_athletes` for a participating match entry
 * - Returns short-lived Presigned URL (`300s`) for private athlete photo (RISK-18)
 * - Blocks duplicate check-in per `(matchId, athleteId)` with `409 Conflict`
 * - Supports manual fallback (`athleteId` or `studentCode`) for verified eligible athletes
 */
@Injectable()
export class MatchCheckinService {
  constructor(
    private readonly prisma: TenantPrismaService,
    private readonly auditService: AuditService,
    private readonly storageService: StorageService,
    private readonly eidJwtService: EidJwtService,
  ) {}

  async getMatchRoster(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<MatchRosterView> {
    const match = await this.loadMatchAndAssertScope(eventId, matchId, actor, memberships);
    const entryIds = match.matchEntries.map((me) => me.entryId);

    const { entryAthletes, checkedInRows } = await this.prisma.withTenant(eventId, async (tx) => {
      const [eligible, checkedIn] = await Promise.all([
        entryIds.length > 0
          ? tx.entryAthlete.findMany({
              where: { eventId, entryId: { in: entryIds }, status: EntryAthleteStatus.active },
              include: {
                athlete: {
                  select: {
                    id: true,
                    studentCode: true,
                    fullName: true,
                    isVerified: true,
                  },
                },
              },
              orderBy: { createdAt: 'asc' },
            })
          : Promise.resolve([]),
        tx.matchRoster.findMany({
          where: { eventId, matchId },
        }),
      ]);
      return { entryAthletes: eligible, checkedInRows: checkedIn };
    });

    const checkinByAthleteId = new Map(checkedInRows.map((row) => [row.athleteId, row]));

    const entries: MatchRosterEntryView[] = match.matchEntries
      .sort((a, b) => a.slot - b.slot)
      .map((me) => {
        const athletes = entryAthletes
          .filter((ea) => ea.entryId === me.entryId)
          .map((ea) => {
            const rosterRow = checkinByAthleteId.get(ea.athleteId);
            return {
              athleteId: ea.athlete.id,
              studentCode: ea.athlete.studentCode,
              fullName: ea.athlete.fullName,
              isVerified: ea.athlete.isVerified,
              roleInEntry: ea.roleInEntry,
              checkedIn: Boolean(rosterRow),
              checkedInAt: rosterRow?.checkedInAt ? rosterRow.checkedInAt.toISOString() : null,
              checkedInBy: rosterRow?.checkedInBy ?? null,
            };
          });

        return {
          entryId: me.entryId,
          slot: me.slot,
          teamId: me.entry.teamId,
          teamName: me.entry.team.name,
          checkedInCount: athletes.filter((a) => a.checkedIn).length,
          eligibleCount: athletes.length,
          athletes,
        };
      });

    return {
      matchId: match.id,
      eventId: match.eventId,
      divisionId: match.divisionId,
      sportId: match.division.sportId,
      entries,
    };
  }

  async verifyQrForMatch(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    rawToken: string,
  ): Promise<VerifiedQrAthleteResult> {
    const match = await this.loadMatchAndAssertScope(eventId, matchId, actor, memberships);
    this.assertMatchOpenForCheckin(match);

    const athlete = await this.verifyQrTokenAndLoadAthlete(eventId, rawToken);
    const participation = await this.resolveEligibleMatchEntry(eventId, match, athlete.id);

    const existingRoster = await this.prisma.withTenant(eventId, (tx) =>
      tx.matchRoster.findFirst({
        where: { eventId, matchId, athleteId: athlete.id },
      }),
    );

    const photoSignedUrl = athlete.photoUrl
      ? await this.storageService
          .getPresignedDownloadUrl(athlete.photoUrl, 'private', 300)
          .catch(() => null)
      : null;

    return {
      eligible: true,
      alreadyCheckedIn: Boolean(existingRoster),
      checkedInAt: existingRoster?.checkedInAt ? existingRoster.checkedInAt.toISOString() : null,
      matchId,
      entryId: participation.entryId,
      slot: participation.slot,
      athlete: {
        id: athlete.id,
        teamId: athlete.teamId,
        teamName: athlete.team.name,
        studentCode: athlete.studentCode,
        fullName: athlete.fullName,
        isVerified: athlete.isVerified,
        photoSignedUrl,
      },
    };
  }

  async confirmCheckin(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
    input: ConfirmCheckinInput,
    metadata?: RequestMetadata,
  ): Promise<MatchCheckinConfirmation> {
    const match = await this.loadMatchAndAssertScope(eventId, matchId, actor, memberships);
    this.assertMatchOpenForCheckin(match);

    const athlete =
      input.method === 'qr'
        ? await this.verifyQrTokenAndLoadAthlete(eventId, input.token!)
        : await this.loadVerifiedAthleteManual(eventId, input.athleteId, input.studentCode);

    const participation = await this.resolveEligibleMatchEntry(eventId, match, athlete.id);

    const created = await this.prisma.withTenant(eventId, async (tx) => {
      const existing = await tx.matchRoster.findFirst({
        where: { eventId, matchId, athleteId: athlete.id },
        select: { id: true, checkedInAt: true },
      });
      if (existing) {
        throw new ConflictException({
          code: ERROR_CODES.CONFLICT_DUPLICATE,
          message: 'This athlete has already checked in for this match',
        });
      }

      const now = new Date();
      const row = await tx.matchRoster.create({
        data: {
          eventId,
          matchId,
          athleteId: athlete.id,
          entryId: participation.entryId,
          checkedInAt: now,
          checkedInBy: actor.id,
        },
      });

      await this.auditService.recordTenantTx(tx, eventId, {
        action: CHECKIN_AUDIT_ACTIONS.MATCH_ATHLETE_CHECKED_IN,
        actorUserId: actor.id,
        targetTable: 'match_rosters',
        targetId: row.id,
        newValue: {
          matchId,
          entryId: participation.entryId,
          athleteId: athlete.id,
          method: input.method,
        },
        metadata,
      });

      return row;
    });

    const photoSignedUrl = athlete.photoUrl
      ? await this.storageService
          .getPresignedDownloadUrl(athlete.photoUrl, 'private', 300)
          .catch(() => null)
      : null;

    return {
      rosterId: created.id,
      matchId,
      entryId: participation.entryId,
      slot: participation.slot,
      method: input.method,
      checkedInAt: (created.checkedInAt ?? new Date()).toISOString(),
      checkedInBy: actor.id,
      athlete: {
        id: athlete.id,
        teamId: athlete.teamId,
        teamName: athlete.team.name,
        studentCode: athlete.studentCode,
        fullName: athlete.fullName,
        photoSignedUrl,
      },
    };
  }

  private async loadMatchAndAssertScope(
    eventId: string,
    matchId: string,
    actor: AuthenticatedUser,
    memberships: EventMembershipContext[],
  ): Promise<LoadedMatchContext> {
    const match = await this.prisma.withTenant(eventId, (tx) =>
      tx.match.findFirst({
        where: { id: matchId, eventId },
        select: {
          id: true,
          eventId: true,
          divisionId: true,
          status: true,
          division: { select: { sportId: true } },
          matchEntries: {
            select: {
              entryId: true,
              slot: true,
              entry: {
                select: {
                  id: true,
                  teamId: true,
                  team: { select: { id: true, name: true } },
                },
              },
            },
          },
        },
      }),
    );

    if (!match) {
      throw new NotFoundException({
        code: 'MATCH_NOT_FOUND',
        message: 'Match not found in this event',
      });
    }

    const isAdmin =
      actor.isSuperAdmin ||
      memberships.some((m) => m.isActive && m.role === EVENT_ROLES.EVENT_ADMIN);

    if (!isAdmin) {
      const allowedSport = memberships.some(
        (m) =>
          m.isActive &&
          m.role === EVENT_ROLES.SCOREKEEPER &&
          m.assignedSportIds.includes(match.division.sportId),
      );
      if (!allowedSport) {
        throw new ForbiddenException({
          code: ERROR_CODES.FORBIDDEN,
          message: 'You are not assigned as a scorekeeper for this match sport',
        });
      }
    }

    return match as LoadedMatchContext;
  }

  private assertMatchOpenForCheckin(match: LoadedMatchContext): void {
    if (match.status === MatchStatus.cancelled) {
      throw new ConflictException({
        code: ERROR_CODES.INVALID_STATE_TRANSITION,
        message: 'Cannot check in athletes for a cancelled match',
      });
    }
  }

  private async verifyQrTokenAndLoadAthlete(
    eventId: string,
    rawToken: string,
  ): Promise<AthleteWithTeam> {
    const payload = await this.eidJwtService.verifyEidToken(rawToken);
    if (payload.eid !== eventId) {
      throw new ForbiddenException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Digital E-ID token belongs to a different event',
      });
    }

    const athlete = await this.prisma.withTenant(eventId, (tx) =>
      tx.athlete.findFirst({
        where: { id: payload.sub, eventId },
        include: { team: { select: { id: true, name: true } } },
      }),
    );

    if (!athlete) {
      throw new NotFoundException({
        code: 'ATHLETE_NOT_FOUND',
        message: 'Athlete referenced by E-ID token was not found in this event',
      });
    }

    if (!athlete.isVerified) {
      throw new ForbiddenException({
        code: 'EID_NOT_VERIFIED',
        message: 'Athlete is not verified by Event Admin and cannot check in',
      });
    }

    // Immediate revocation check: token must match current active token stored in DB
    if (athlete.eIdQrToken !== rawToken) {
      throw new UnprocessableEntityException({
        code: 'EID_REVOKED',
        message: 'This Digital E-ID QR card has been revoked or replaced by a newer card',
      });
    }

    return athlete as AthleteWithTeam;
  }

  private async loadVerifiedAthleteManual(
    eventId: string,
    athleteId?: string,
    studentCode?: string,
  ): Promise<AthleteWithTeam> {
    const athlete = await this.prisma.withTenant(eventId, (tx) =>
      tx.athlete.findFirst({
        where: {
          eventId,
          ...(athleteId ? { id: athleteId } : { studentCode: studentCode!.trim() }),
        },
        include: { team: { select: { id: true, name: true } } },
      }),
    );

    if (!athlete) {
      throw new NotFoundException({
        code: 'ATHLETE_NOT_FOUND',
        message: 'Athlete not found in this event',
      });
    }

    if (!athlete.isVerified) {
      throw new ForbiddenException({
        code: 'EID_NOT_VERIFIED',
        message: 'Athlete must be verified by Event Admin before match check-in',
      });
    }

    return athlete as AthleteWithTeam;
  }

  private async resolveEligibleMatchEntry(
    eventId: string,
    match: LoadedMatchContext,
    athleteId: string,
  ): Promise<{ entryId: string; slot: number }> {
    const matchEntryIds = match.matchEntries.map((me) => me.entryId);
    if (matchEntryIds.length === 0) {
      throw new ForbiddenException({
        code: 'ATHLETE_NOT_IN_MATCH_ROSTER',
        message: 'This match does not have any assigned participating entries yet',
      });
    }

    const entryAthlete = await this.prisma.withTenant(eventId, (tx) =>
      tx.entryAthlete.findFirst({
        where: {
          eventId,
          athleteId,
          entryId: { in: matchEntryIds },
          status: EntryAthleteStatus.active,
        },
        select: { entryId: true },
      }),
    );

    if (!entryAthlete) {
      throw new ForbiddenException({
        code: 'ATHLETE_NOT_IN_MATCH_ROSTER',
        message: 'Athlete is not registered on an active entry roster participating in this match',
      });
    }

    const matchEntry = match.matchEntries.find((me) => me.entryId === entryAthlete.entryId)!;
    return { entryId: matchEntry.entryId, slot: matchEntry.slot };
  }
}
