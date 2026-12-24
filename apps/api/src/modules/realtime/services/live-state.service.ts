import { Injectable, NotFoundException } from '@nestjs/common';
import { EventStatus, ResultStatus, type MatchOutcome, type MatchStatus } from '@versport/database';
import { socialCardConfigV1Schema, type SocialCardConfigV1 } from '@versport/shared';
import { TenantPrismaService } from '../../../infrastructure/database/tenant-prisma.service';
import type {
  LiveMatchEntrySlot,
  LiveMatchStatePayload,
  ObsOverlayPayload,
} from '../interfaces/realtime.interfaces';

type MatchWithOverlayRelations = {
  id: string;
  eventId: string;
  divisionId: string;
  venueId: string | null;
  roundNumber: number;
  matchNumber: number;
  stage: string | null;
  groupName: string | null;
  startAt: Date | null;
  status: MatchStatus;
  resultStatus: ResultStatus;
  version: number;
  event?: { id: string; slug: string; name: string; status: EventStatus; isPublic: boolean };
  division: {
    id: string;
    name: string;
    sportId: string;
    sport: { id: string; name: string };
  };
  venue: { id: string; name: string } | null;
  matchEntries: Array<{
    slot: number;
    entryId: string;
    scoreNumeric: unknown;
    scoreDisplay: string | null;
    scoreDetail: unknown;
    outcome: MatchOutcome | null;
    rankPosition: number | null;
    entry: {
      teamId: string;
      team: {
        id: string;
        name: string;
        shortName: string | null;
        colorHex: string | null;
        logoUrl: string | null;
      };
    };
  }>;
};

/**
 * Read-only Live State & OBS Overlay Query Service (FR-07.1, FR-07.2, BR-007).
 * Shared by LiveScoreGateway (WS room join & reconnect resync) and ObsOverlayController.
 */
@Injectable()
export class LiveStateService {
  constructor(private readonly prisma: TenantPrismaService) {}

  async resolvePublicEvent(input: {
    slug?: string;
    eventId?: string;
  }): Promise<{
    id: string;
    slug: string;
    name: string;
    institutionName: string;
    logoUrl: string | null;
    heroBannerUrl: string | null;
    themePrimaryColor: string | null;
    themeAccentColor: string | null;
    socialCard: SocialCardConfigV1 | null;
  }> {
    const where = input.slug
      ? { slug: input.slug.trim().toLowerCase() }
      : input.eventId
        ? { id: input.eventId }
        : null;

    if (!where) {
      throw new NotFoundException({
        code: 'EVENT_NOT_FOUND',
        message: 'Event identifier (slug or eventId) is required',
      });
    }

    const event = await this.prisma.platform.event.findUnique({
      where,
      select: {
        id: true,
        slug: true,
        name: true,
        institutionName: true,
        logoUrl: true,
        heroBannerUrl: true,
        themeConfig: true,
        isPublic: true,
        status: true,
      },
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

    const theme =
      event.themeConfig && typeof event.themeConfig === 'object'
        ? (event.themeConfig as Record<string, unknown>)
        : null;
    const parsedSocialCard = socialCardConfigV1Schema.safeParse(theme?.social_card);

    return {
      id: event.id,
      slug: event.slug,
      name: event.name,
      institutionName: event.institutionName,
      logoUrl: event.logoUrl ?? null,
      heroBannerUrl: event.heroBannerUrl ?? null,
      themePrimaryColor: typeof theme?.primary_color === 'string' ? theme.primary_color : null,
      themeAccentColor: typeof theme?.accent_color === 'string' ? theme.accent_color : null,
      socialCard: parsedSocialCard.success ? parsedSocialCard.data : null,
    };
  }

  async getPublicLiveMatch(slug: string, matchId: string): Promise<LiveMatchStatePayload> {
    const event = await this.resolvePublicEvent({ slug });

    const match = await this.prisma.withTenant(event.id, (tx) =>
      tx.match.findFirst({
        where: { id: matchId, eventId: event.id },
        include: {
          division: {
            select: {
              id: true,
              name: true,
              sportId: true,
              sport: { select: { id: true, name: true } },
            },
          },
          venue: { select: { id: true, name: true } },
          matchEntries: {
            include: {
              entry: {
                select: {
                  teamId: true,
                  team: {
                    select: {
                      id: true,
                      name: true,
                      shortName: true,
                      colorHex: true,
                      logoUrl: true,
                    },
                  },
                },
              },
            },
            orderBy: { slot: 'asc' },
          },
        },
      }),
    );

    if (!match) {
      throw new NotFoundException({
        code: 'MATCH_NOT_FOUND',
        message: 'Match not found in this public event',
      });
    }

    const typed = match as unknown as MatchWithOverlayRelations;
    return {
      matchId: typed.id,
      eventId: event.id,
      eventSlug: event.slug,
      eventName: event.name,
      institutionName: event.institutionName,
      eventLogoUrl: event.logoUrl,
      eventHeroBannerUrl: event.heroBannerUrl,
      eventThemePrimaryColor: event.themePrimaryColor,
      eventThemeAccentColor: event.themeAccentColor,
      eventSocialCard: event.socialCard,
      divisionId: typed.divisionId,
      divisionName: typed.division.name,
      sportId: typed.division.sportId,
      sportName: typed.division.sport.name,
      venueId: typed.venueId,
      venueName: typed.venue?.name ?? null,
      roundNumber: typed.roundNumber,
      matchNumber: typed.matchNumber,
      stage: typed.stage,
      groupName: typed.groupName,
      startAt: typed.startAt ? typed.startAt.toISOString() : null,
      status: typed.status,
      resultStatus: typed.resultStatus,
      isProvisional: typed.resultStatus !== ResultStatus.official,
      version: typed.version,
      entries: this.mapEntries(typed.matchEntries),
      serverTime: new Date().toISOString(),
    };
  }

  /**
   * Resolves a match for OBS Browser Source strictly via its active 256-bit `obsOverlayToken`.
   * Rotated or unknown tokens return 404 Not Found immediately (FR-07.2, PERM-OBS-01).
   */
  async getObsOverlayByToken(token: string): Promise<ObsOverlayPayload> {
    const normalized = token.trim();
    if (normalized.length < 16 || normalized.length > 128) {
      throw new NotFoundException({
        code: 'OBS_TOKEN_INVALID',
        message: 'OBS overlay token is invalid or has been rotated',
      });
    }

    // Resolve eventId via SECURITY DEFINER token lookup (safe under PostgreSQL FORCE RLS),
    // then query match within tenant RLS transaction.
    const include = {
      event: { select: { id: true, slug: true, name: true, status: true, isPublic: true } },
      division: {
        select: {
          id: true,
          name: true,
          sportId: true,
          sport: { select: { id: true, name: true } },
        },
      },
      venue: { select: { id: true, name: true } },
      matchEntries: {
        include: {
          entry: {
            select: {
              teamId: true,
              team: {
                select: {
                  id: true,
                  name: true,
                  shortName: true,
                  colorHex: true,
                  logoUrl: true,
                },
              },
            },
          },
        },
        orderBy: { slot: 'asc' as const },
      },
    };

    let match: unknown = null;
    if (typeof this.prisma.platform.$queryRaw === 'function') {
      const rows = await this.prisma.platform.$queryRaw<Array<{ event_id: string | null }>>`
        SELECT public.resolve_obs_token_event_id(${normalized}) AS event_id
      `;
      const resolvedEventId = rows[0]?.event_id;
      if (resolvedEventId) {
        match = await this.prisma.withTenant(resolvedEventId, (tx) =>
          tx.match.findUnique({ where: { obsOverlayToken: normalized }, include }),
        );
      }
    } else {
      match = await this.prisma.platform.match.findUnique({
        where: { obsOverlayToken: normalized },
        include,
      });
    }

    const resolvedMatch = match as MatchWithOverlayRelations | null;

    if (
      !resolvedMatch ||
      !resolvedMatch.event ||
      (resolvedMatch.event.status !== EventStatus.active &&
        resolvedMatch.event.status !== EventStatus.archived)
    ) {
      throw new NotFoundException({
        code: 'OBS_TOKEN_INVALID',
        message: 'OBS overlay token is invalid or has been rotated',
      });
    }

    const typed = resolvedMatch;
    return {
      matchId: typed.id,
      eventId: typed.eventId,
      eventName: typed.event!.name,
      sportName: typed.division.sport.name,
      divisionName: typed.division.name,
      venueName: typed.venue?.name ?? null,
      roundNumber: typed.roundNumber,
      matchNumber: typed.matchNumber,
      stage: typed.stage,
      status: typed.status,
      resultStatus: typed.resultStatus,
      isProvisional: typed.resultStatus !== ResultStatus.official,
      version: typed.version,
      startAt: typed.startAt ? typed.startAt.toISOString() : null,
      entries: this.mapEntries(typed.matchEntries),
      serverTime: new Date().toISOString(),
    };
  }

  private mapEntries(rows: MatchWithOverlayRelations['matchEntries']): LiveMatchEntrySlot[] {
    return rows.map((row) => ({
      slot: row.slot,
      entryId: row.entryId,
      teamId: row.entry.teamId,
      teamName: row.entry.team.name,
      shortName: row.entry.team.shortName,
      colorHex: row.entry.team.colorHex,
      logoUrl: row.entry.team.logoUrl,
      scoreNumeric:
        row.scoreNumeric !== null && row.scoreNumeric !== undefined
          ? Number(row.scoreNumeric)
          : null,
      scoreDisplay: row.scoreDisplay,
      scoreDetail:
        row.scoreDetail && typeof row.scoreDetail === 'object'
          ? (row.scoreDetail as Record<string, unknown>)
          : null,
      outcome: row.outcome,
      rankPosition: row.rankPosition,
    }));
  }
}
