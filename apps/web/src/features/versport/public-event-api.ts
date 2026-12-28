import { slugSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiFetch } from '../../lib/api-client';
import {
  entryItemSchema,
  matchItemSchema,
  medalsResponseSchema,
  newsItemSchema,
  paginatedNewsSchema,
  placementItemSchema,
  sportItemSchema,
  teamItemSchema,
  venueItemSchema,
} from '../../lib/api-event-admin';
import type {
  BracketSlot,
  EventData,
  Match,
  MedalRow,
  PublicMediaItem,
  SetupRecords,
  SportEvent,
} from './contracts';
import { toMatchRecord } from './event-admin/real-adapter';
import { toNewsRecord } from './news-record';
import { mapPublicEvent, type PublishedEvent } from './public-event-profile';

const publicStatus = ['active', 'archived'] as const satisfies readonly SportEvent['status'][];

// PublicEventProfile from the Backend controller and service. Theme stays opaque
// until FE-OPEN-09 resolves the wire-to-domain mapping.
const profile = z.object({
  id: uuidSchema,
  slug: slugSchema,
  institutionName: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  teamLabel: z.string(),
  logoUrl: z.string().nullable(),
  heroBannerUrl: z.string().nullable(),
  faviconUrl: z.string().nullable(),
  themeConfig: z.union([
    z.null(),
    z.boolean(),
    z.number(),
    z.string(),
    z.array(z.unknown()),
    z.record(z.unknown()),
  ]),
  status: z.enum(publicStatus),
  startDate: z.string().date().nullable(),
  endDate: z.string().date().nullable(),
  timezone: z.string().refine((value) => {
    try {
      new Intl.DateTimeFormat('th-TH', { timeZone: value });
      return true;
    } catch {
      return false;
    }
  }),
  registrationOpenAt: z.string().datetime().nullable(),
  registrationCloseAt: z.string().datetime().nullable(),
});

const publicEventsDirectorySchema = z.object({
  items: z.array(profile),
  pagination: z.object({
    page: z.number().int().min(1),
    limit: z.number().int().min(1),
    total: z.number().int().min(0),
    totalPages: z.number().int().min(0),
  }),
  counts: z.object({
    all: z.number().int().min(0),
    active: z.number().int().min(0),
    archived: z.number().int().min(0),
  }),
});

export type PublicEventProfile = z.infer<typeof profile>;
export type PublicEventsDirectoryDto = z.infer<typeof publicEventsDirectorySchema>;

export function listPublicEvents(
  options: {
    status?: 'active' | 'archived';
    search?: string;
    page?: number;
    limit?: number;
  } = {},
  signal?: AbortSignal,
) {
  return apiFetch('/public/events', {
    method: 'GET',
    audience: 'anonymous',
    status: options.status,
    search: options.search,
    page: options.page ?? 1,
    limit: options.limit ?? 100,
    signal,
    decode: (value) => publicEventsDirectorySchema.parse(value),
  });
}

export function getPublicEventProfile(slug: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}`, {
    method: 'GET',
    audience: 'anonymous',
    signal,
    decode: (value) => profile.refine((event) => event.slug === slug).parse(value),
  });
}

export function getPublicVenues(slug: string, eventId: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}/venues`, {
    signal,
    decode: (value) =>
      z.array(venueItemSchema.refine((venue) => venue.eventId === eventId)).parse(value),
  });
}

export async function getPublicNews(
  slug: string,
  eventId: string,
  article?: string,
  signal?: AbortSignal,
) {
  const path = `/public/e/${slug}/news` as const;
  const published = newsItemSchema.refine(
    (item) => item.eventId === eventId && item.status === 'published',
  );
  if (article) {
    const item = await apiFetch(`${path}/${article}`, {
      signal,
      decode: (value) => published.refine((news) => news.slug === article).parse(value),
    });
    return [toNewsRecord(item)];
  }

  const items = new Map<string, ReturnType<typeof toNewsRecord>>();
  const schema = paginatedNewsSchema.extend({ items: z.array(published) });
  for (let page = 1; ; page += 1) {
    const result = await apiFetch(path, { page, signal, decode: (value) => schema.parse(value) });
    for (const item of result.items) items.set(item.id, toNewsRecord(item));
    if (page >= result.pagination.totalPages) return [...items.values()];
  }
}

export function getPublicTickers(slug: string, eventId: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}/tickers`, {
    signal,
    decode: (value) =>
      z
        .array(
          newsItemSchema.refine(
            (item) => item.eventId === eventId && item.isTicker && item.status === 'published',
          ),
        )
        .parse(value),
  });
}

export function getPublicSports(
  slug: string,
  eventId: string,
  sportSlug?: string,
  signal?: AbortSignal,
) {
  const schema = sportItemSchema.refine((sport) => sport.eventId === eventId && sport.isActive);
  if (sportSlug)
    return apiFetch(`/public/e/${slug}/sports/${sportSlug}`, {
      signal,
      decode: (value) => [schema.refine((sport) => sport.slug === sportSlug).parse(value)],
    });
  return apiFetch(`/public/e/${slug}/sports`, {
    signal,
    decode: (value) => z.array(schema).parse(value),
  });
}

export function getPublicTeams(slug: string, eventId: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}/teams`, {
    signal,
    decode: (value) =>
      z.array(teamItemSchema.refine((team) => team.eventId === eventId)).parse(value),
  });
}

export function getPublicMatches(
  slug: string,
  eventId: string,
  signal?: AbortSignal,
  teamId?: string,
) {
  const query = teamId ? `?${new URLSearchParams({ teamId })}` : '';
  return apiFetch(`/public/e/${slug}/matches${query}`, {
    signal,
    decode: (value) =>
      z
        .array(
          matchItemSchema.refine(
            (match) =>
              match.eventId === eventId &&
              (!teamId || match.entries.some((entry) => entry.teamId === teamId)),
          ),
        )
        .parse(value),
  });
}

export function getPublicMedals(slug: string, eventId: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}/medals`, {
    signal,
    decode: (value) => medalsResponseSchema.refine((res) => res.eventId === eventId).parse(value),
  });
}

export function getPublicDivisionEntries(
  slug: string,
  eventId: string,
  divisionId: string,
  signal?: AbortSignal,
) {
  return apiFetch(`/public/e/${slug}/divisions/${divisionId}/entries`, {
    signal,
    decode: (value) =>
      z
        .array(
          entryItemSchema.refine(
            (entry) => entry.eventId === eventId && entry.divisionId === divisionId,
          ),
        )
        .parse(value),
  });
}

const publicMediaAssetSchema = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  fileUrl: z.string(),
  caption: z.string().nullable(),
  mimeType: z.string().nullable(),
  createdAt: z.string(),
});

const paginatedPublicMediaSchema = z.object({
  items: z.array(publicMediaAssetSchema),
  pagination: z.object({
    page: z.number().int().min(1),
    limit: z.number().int().min(1),
    total: z.number().int().min(0),
    totalPages: z.number().int().min(0),
  }),
});

export function getPublicMedia(slug: string, eventId: string, signal?: AbortSignal) {
  return apiFetch(`/public/e/${slug}/media`, {
    page: 1,
    signal,
    decode: (value) =>
      paginatedPublicMediaSchema
        .extend({
          items: z.array(publicMediaAssetSchema.refine((item) => item.eventId === eventId)),
        })
        .parse(value),
  });
}

export function getPublicDivisionPlacements(
  slug: string,
  eventId: string,
  divisionId: string,
  signal?: AbortSignal,
) {
  return apiFetch(`/public/e/${slug}/divisions/${divisionId}/placements`, {
    signal,
    decode: (value) =>
      z
        .array(
          placementItemSchema.refine(
            (placement) => placement.eventId === eventId && placement.divisionId === divisionId,
          ),
        )
        .parse(value),
  });
}

export async function loadPublicEventData(
  slug: string,
  signal?: AbortSignal,
): Promise<EventData & { event: PublishedEvent }> {
  const eventDto = await getPublicEventProfile(slug, signal);
  const event = mapPublicEvent(eventDto);

  const unavailable = new Set<NonNullable<EventData['unavailableSections']>[number]>();
  async function read<T>(
    section: NonNullable<EventData['unavailableSections']>[number],
    request: Promise<T>,
    empty: T,
  ): Promise<T> {
    try {
      return await request;
    } catch (error) {
      if (signal?.aborted) throw error;
      unavailable.add(section);
      return empty;
    }
  }

  // Only the profile request may classify the event as missing. Child failures
  // are marked unavailable so the UI can preserve the sections that succeeded.
  const [sportDtos, venueDtos, teamDtos, news, tickerDtos, mediaDto, matchDtos, medalsDto] =
    await Promise.all([
      read('sports', getPublicSports(slug, eventDto.id, undefined, signal), []),
      read('venues', getPublicVenues(slug, eventDto.id, signal), []),
      read('teams', getPublicTeams(slug, eventDto.id, signal), []),
      read('news', getPublicNews(slug, eventDto.id, undefined, signal), []),
      read('tickers', getPublicTickers(slug, eventDto.id, signal), []),
      read('media', getPublicMedia(slug, eventDto.id, signal), {
        items: [],
        pagination: { page: 1, limit: 100, total: 0, totalPages: 0 },
      }),
      read('matches', getPublicMatches(slug, eventDto.id, signal), []),
      read('medals', getPublicMedals(slug, eventDto.id, signal), {
        eventId: eventDto.id,
        calculatedAt: '',
        standings: [],
      }),
    ]);

  const tickers = tickerDtos
    .filter((item) => !item.tickerExpiresAt || Date.parse(item.tickerExpiresAt) > Date.now())
    .map((item) => toNewsRecord(item));
  const media: PublicMediaItem[] = mediaDto.items
    .filter((item) => !item.mimeType || item.mimeType.startsWith('image/'))
    .slice(0, 12)
    .map((item) => ({
      id: item.id,
      url: item.fileUrl,
      caption: item.caption,
      createdAt: item.createdAt,
    }));

  const sports: SetupRecords['sports'][] = sportDtos.map((dto) => ({
    id: dto.id,
    name: dto.name,
    slug: dto.slug,
    sportCategory: dto.sportCategory,
    competitionTrack: dto.competitionTrack,
    description: dto.description ?? '',
    venueId: dto.defaultVenueId ?? '',
    active: dto.isActive,
    minAthletesPerTeam: dto.minAthletesPerTeam ?? undefined,
    maxAthletesPerTeam: dto.maxAthletesPerTeam ?? undefined,
    defaultMatchDurationMin: dto.defaultMatchDurationMin,
    contactInfo: dto.contactInfo ?? undefined,
    ruleUrl: dto.rulebookUrl ?? '',
    imageUrl: dto.coverImage ?? undefined,
  }));

  const divisions: SetupRecords['divisions'][] = sportDtos.flatMap((sport) =>
    (sport.divisions ?? []).map((div) => ({
      id: div.id,
      name: div.name,
      sportId: div.sportId,
      format: div.format,
      scoreType: div.scoreType,
      thirdPlace: div.thirdPlaceRule,
    })),
  );
  const divisionsById = new Map(divisions.map((d) => [d.id, d]));

  const venues: SetupRecords['venues'][] = venueDtos.map((dto) => ({
    id: dto.id,
    name: dto.name,
    notes: dto.locationNote ?? '',
    latitude: dto.mapLat,
    longitude: dto.mapLng,
    mapUrl: dto.mapImageUrl ?? '',
    googleMapsUrl: dto.googleMapsUrl,
    qrCodeToken: dto.qrCodeToken,
  }));

  const teams: SetupRecords['teams'][] = teamDtos.map((dto) => ({
    id: dto.id,
    name: dto.name,
    abbreviation: dto.shortName ?? '',
    color: dto.colorHex ?? '#2c5238',
    description: '',
    logoUrl: dto.logoUrl ?? undefined,
  }));
  const teamsById = new Map(teams.map((t) => [t.id, t]));

  // Fetch per-division entries & placements so Teams and division-scoped Medals stay accurate
  const [divisionEntriesResults, divisionPlacementsResults] = await Promise.all([
    Promise.all(
      divisions.map((division) =>
        read('entries', getPublicDivisionEntries(slug, eventDto.id, division.id, signal), []),
      ),
    ),
    Promise.all(
      divisions.map((division) =>
        read('placements', getPublicDivisionPlacements(slug, eventDto.id, division.id, signal), []),
      ),
    ),
  ]);

  const entriesMap = new Map<string, SetupRecords['entries']>();
  for (const res of divisionEntriesResults) {
    for (const dto of res) {
      entriesMap.set(dto.id, {
        id: dto.id,
        name: dto.team?.name ?? teamsById.get(dto.teamId)?.name ?? dto.teamId,
        teamId: dto.teamId,
        divisionId: dto.divisionId,
        seedNumber: dto.seedNumber,
        groupName: dto.groupName,
        status: dto.status,
      });
    }
  }

  const placementsByDivision: Record<string, SetupRecords['placements'][]> = {};
  const medalsByDivision: Record<string, MedalRow[]> = {};
  divisions.forEach((division, index) => {
    const res = divisionPlacementsResults[index];
    if (!res || !res.length) return;
    const divisionPlacements: SetupRecords['placements'][] = res.map((dto) => ({
      id: dto.id,
      name: dto.teamName ?? teamsById.get(dto.teamId ?? '')?.name ?? dto.entryId,
      divisionId: dto.divisionId,
      teamId: dto.teamId ?? '',
      rank: dto.rank,
      entryId: dto.entryId,
      medalType: dto.medalType,
      points: dto.points,
    }));
    placementsByDivision[division.id] = divisionPlacements;

    const tally = new Map<string, MedalRow>();
    for (const item of divisionPlacements) {
      if (!item.teamId) continue;
      const existing = tally.get(item.teamId) ?? {
        teamId: item.teamId,
        team: item.name,
        rank: item.rank,
        gold: 0,
        silver: 0,
        bronze: 0,
        totalPoints: 0,
      };
      if (item.medalType === 'gold') existing.gold += 1;
      if (item.medalType === 'silver') existing.silver += 1;
      if (item.medalType === 'bronze') existing.bronze += 1;
      existing.totalPoints += item.points ?? 0;
      existing.rank = Math.min(existing.rank, item.rank);
      tally.set(item.teamId, existing);
    }
    const sorted = [...tally.values()].sort(
      (a, b) =>
        b.gold - a.gold ||
        b.silver - a.silver ||
        b.bronze - a.bronze ||
        b.totalPoints - a.totalPoints ||
        a.team.localeCompare(b.team, 'th'),
    );
    if (sorted.length) {
      let rank = 1;
      medalsByDivision[division.id] = sorted.map((row, index) => {
        const previous = sorted[index - 1];
        if (
          previous &&
          (previous.gold !== row.gold ||
            previous.silver !== row.silver ||
            previous.bronze !== row.bronze ||
            previous.totalPoints !== row.totalPoints)
        ) {
          rank = index + 1;
        }
        return { ...row, rank };
      });
    }
  });

  const opponentNames: Record<string, string> = {};
  const emptyMembers = new Map<string, SetupRecords['members']>();

  const matches: Match[] = matchDtos.map((dto) => {
    for (const slot of dto.entries) {
      if (slot.teamId && !entriesMap.has(slot.entryId)) {
        entriesMap.set(slot.entryId, {
          id: slot.entryId,
          name: slot.teamName ?? teamsById.get(slot.teamId)?.name ?? slot.teamId,
          teamId: slot.teamId,
          divisionId: dto.divisionId,
          status: 'active',
        });
      }
      if (slot.teamId && slot.teamName) {
        opponentNames[slot.teamId] = slot.teamName;
      }
    }
    return toMatchRecord(dto, divisionsById, emptyMembers);
  });

  const bracket: BracketSlot[] = matches
    .filter((m) => m.bracketConfigured || Boolean(m.nextMatchId))
    .map((m) => ({
      matchId: m.id,
      label: m.round,
      home:
        teamsById.get(m.homeId)?.name ?? opponentNames[m.homeId] ?? (m.isBye ? 'บาย' : 'รอคู่แข่งขัน'),
      away:
        teamsById.get(m.awayId)?.name ?? opponentNames[m.awayId] ?? (m.isBye ? 'บาย' : 'รอคู่แข่งขัน'),
      nextMatchId: m.nextMatchId ?? '',
      nextSlot: m.nextSlot === 1 ? 'home' : m.nextSlot === 2 ? 'away' : undefined,
      loserNextMatchId: m.loserNextMatchId ?? undefined,
      loserNextSlot: m.loserNextSlot === 1 ? 'home' : m.loserNextSlot === 2 ? 'away' : undefined,
      bye: m.isBye,
    }));

  const medals: MedalRow[] = (medalsDto?.standings ?? []).map((row) => ({
    teamId: row.teamId,
    team: row.teamName,
    rank: row.rank,
    gold: row.gold,
    silver: row.silver,
    bronze: row.bronze,
    totalPoints: row.totalPoints,
  }));

  return {
    event,
    unavailableSections: [...unavailable],
    sports,
    divisions,
    teams,
    venues,
    news,
    entries: [...entriesMap.values()],
    matches,
    opponentNames,
    bracket,
    medals,
    medalsByDivision,
    placementsByDivision,
    tickers,
    media,
  };
}
