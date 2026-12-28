import {
  qualificationConfigV1Schema,
  scoreDetailV1Schema,
  scoringConfigV1Schema,
  tieBreakerRulesV1Schema,
} from '@versport/shared';
import {
  tenantAssignMemberSportsApi,
  tenantCreateDivisionApi,
  tenantCreateEntryApi,
  tenantCreateMatchApi,
  tenantCreateMembershipApi,
  tenantCreateNewsApi,
  tenantCreateSportApi,
  tenantCreateTeamApi,
  tenantCreateVenueApi,
  tenantDeleteDivisionApi,
  tenantDeleteEntryApi,
  tenantDeleteNewsApi,
  tenantDeleteSportApi,
  tenantDeleteTeamApi,
  tenantDeleteVenueApi,
  tenantGetMedalsApi,
  tenantGetSettingsApi,
  tenantListEntriesApi,
  tenantListMatchesApi,
  tenantListMembershipsApi,
  tenantListNewsApi,
  tenantListPlacementsApi,
  tenantListSportsApi,
  tenantListTeamsApi,
  tenantListVenuesApi,
  tenantLookupMemberApi,
  tenantOfficializeResultApi,
  tenantRecordExceptionApi,
  tenantReplaceMemberSportsApi,
  tenantReplacePlacementsApi,
  tenantRevokeMemberSportApi,
  tenantSaveScoreApi,
  tenantSubmitResultApi,
  tenantUnlockImpactApi,
  tenantUnlockMatchApi,
  tenantUpdateDivisionApi,
  tenantUpdateEntryApi,
  tenantUpdateMatchApi,
  tenantUpdateMembershipApi,
  tenantUpdateNewsApi,
  tenantUpdateSettingsApi,
  tenantUpdateSportApi,
  tenantUpdateTeamApi,
  tenantUpdateVenueApi,
  tenantUploadAssetApi,
  tenantUploadNewsCoverApi,
  tenantUploadSportCoverApi,
  tenantUploadSportRulebookApi,
  tenantUploadTeamLogoApi,
  tenantUploadVenueMapImageApi,
  tenantVerifyResultApi,
  type TenantDivisionItemDto,
  type TenantEntryItemDto,
  type TenantMatchItemDto,
  type TenantMedalRowDto,
  type TenantMembershipItemDto,
  type TenantPlacementItemDto,
  type TenantSportItemDto,
  type TenantTeamItemDto,
  type TenantVenueItemDto,
} from '../../../lib/api-event-admin';
import {
  tenantListAthletesApi,
  tenantRotateMatchObsTokenApi,
  tenantRotateVenueQrApi,
} from '../../../lib/api-event-admin-extended';
import { ApiError } from '../../../lib/api-http';
import { AuthError } from '../auth/contracts';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import {
  AdapterError,
  type BracketSlot,
  type EventTheme,
  type ImpactPreview,
  type ManagementData,
  type Match,
  type MedalRow,
  type ScoreType,
  type ScoreValue,
  type SetupKind,
  type SetupRecordInput,
  type SetupRecords,
  type SportEvent,
  type VersportAdapter,
} from '../contracts';
import { toNewsRecord } from '../news-record';
import { listPublicEvents } from '../public-event-api';
import { eventFromThemeDto, themeAppearanceChanged, themeConfigPatch } from '../theme';
import type { NewsStatus } from './contracts';
import { ScheduleConflict, type ScheduleCollision } from './schedule-model';

const DATA_URL_PATTERN = /^data:([^;,]+);base64,(.+)$/;

function isDataUrl(value: string | undefined | null): value is string {
  return typeof value === 'string' && DATA_URL_PATTERN.test(value);
}

function dataUrlToBlob(dataUrl: string, baseName: string): { blob: Blob; filename: string } {
  const match = DATA_URL_PATTERN.exec(dataUrl);
  if (!match) {
    throw new AdapterError('VALIDATION', 'รูปแบบไฟล์ที่อัปโหลดไม่ถูกต้อง');
  }
  const mime = match[1]!;
  const b64 = match[2]!;
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const extMap: Record<string, string> = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
  };
  const ext = extMap[mime] ?? 'bin';
  return {
    blob: new Blob([bytes], { type: mime }),
    filename: `${baseName}.${ext}`,
  };
}

export function toSportRecord(dto: TenantSportItemDto): SetupRecords['sports'] {
  return {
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
    rulebookMetadata: dto.rulebookUrl
      ? { name: dto.rulebookUrl.split('/').pop() ?? 'rulebook.pdf', size: 0 }
      : undefined,
    imageUrl: dto.coverImage ?? undefined,
  };
}

export function toDivisionRecord(dto: TenantDivisionItemDto): SetupRecords['divisions'] {
  const tieParsed = tieBreakerRulesV1Schema.safeParse(dto.tieBreakerRules);
  const scoringParsed = scoringConfigV1Schema.safeParse(dto.scoringConfig);
  const qualParsed = qualificationConfigV1Schema.safeParse(dto.qualificationConfig);
  return {
    id: dto.id,
    name: dto.name,
    sportId: dto.sportId,
    format: dto.format,
    scoreType: dto.scoreType,
    thirdPlace: dto.thirdPlaceRule,
    tieBreakerRules: tieParsed.success ? tieParsed.data : undefined,
    scoringConfig: scoringParsed.success ? scoringParsed.data : null,
    qualificationConfig: qualParsed.success ? qualParsed.data : null,
  };
}

export function toVenueRecord(
  dto: Pick<
    TenantVenueItemDto,
    'id' | 'name' | 'locationNote' | 'mapLat' | 'mapLng' | 'mapImageUrl' | 'googleMapsUrl'
  > &
    Partial<Pick<TenantVenueItemDto, 'qrCodeToken'>>,
): SetupRecords['venues'] {
  return {
    id: dto.id,
    name: dto.name,
    notes: dto.locationNote ?? '',
    latitude: dto.mapLat,
    longitude: dto.mapLng,
    mapUrl: dto.mapImageUrl ?? '',
    googleMapsUrl: dto.googleMapsUrl,
    qrCodeToken: dto.qrCodeToken,
  };
}

export function toTeamRecord(dto: TenantTeamItemDto): SetupRecords['teams'] {
  return {
    id: dto.id,
    name: dto.name,
    abbreviation: dto.shortName ?? '',
    color: dto.colorHex ?? '#2563EB',
    description: '',
    logoUrl: dto.logoUrl ?? undefined,
  };
}

function toEntryRecord(
  dto: TenantEntryItemDto,
  teamsById: Map<string, SetupRecords['teams']>,
): SetupRecords['entries'] {
  return {
    id: dto.id,
    name: dto.athleteName ?? dto.team?.name ?? teamsById.get(dto.teamId)?.name ?? dto.teamId,
    athleteId: dto.athleteId,
    teamId: dto.teamId,
    divisionId: dto.divisionId,
    seedNumber: dto.seedNumber,
    groupName: dto.groupName,
    status: dto.status,
  };
}

export function reconstructScore(
  entries: Pick<TenantMatchItemDto['entries'][number], 'slot' | 'scoreNumeric' | 'scoreDetail'>[],
  scoreType: ScoreType,
): { score: ScoreValue | null; scoreDisplay: string | null } {
  const home = entries.find((e) => e.slot === 1);
  const away = entries.find((e) => e.slot === 2);
  if (!home || !away || home.scoreNumeric === null || away.scoreNumeric === null) {
    return { score: null, scoreDisplay: null };
  }
  const homeNum = home.scoreNumeric;
  const awayNum = away.scoreNumeric;
  const display = `${homeNum} : ${awayNum}`;

  const homeDetail = scoreDetailV1Schema.safeParse(home.scoreDetail);
  const awayDetail = scoreDetailV1Schema.safeParse(away.scoreDetail);

  if (scoreType === 'sets') {
    const hPeriods = homeDetail.success ? (homeDetail.data.periods ?? []) : [];
    const aPeriods = awayDetail.success ? (awayDetail.data.periods ?? []) : [];
    const sets = hPeriods.map((period, idx) => ({
      home: Number(period.value),
      away: Number(aPeriods[idx]?.value),
    }));
    const complete =
      homeDetail.success &&
      awayDetail.success &&
      homeDetail.data.score_type === 'sets' &&
      awayDetail.data.score_type === 'sets' &&
      hPeriods.length > 0 &&
      hPeriods.length === aPeriods.length &&
      new Set(hPeriods.map((period) => period.label)).size === hPeriods.length &&
      hPeriods.every(
        (period, idx) =>
          period.label === aPeriods[idx]?.label &&
          String(period.value).trim() !== '' &&
          String(aPeriods[idx]?.value).trim() !== '',
      ) &&
      sets.every((set) =>
        [set.home, set.away].every((value) => Number.isInteger(value) && value >= 0),
      ) &&
      sets.filter((set) => set.home > set.away).length === homeNum &&
      sets.filter((set) => set.away > set.home).length === awayNum;
    if (complete) {
      return {
        score: {
          type: 'sets',
          sets,
        },
        scoreDisplay: display,
      };
    }
    return {
      score: null,
      scoreDisplay: display,
    };
  }

  if (scoreType === 'time') {
    return {
      score: { type: 'time', homeSeconds: homeNum, awaySeconds: awayNum },
      scoreDisplay: display,
    };
  }

  if (scoreType === 'esports') {
    const mapRaw = homeDetail.success ? homeDetail.data.metadata?.map : undefined;
    return {
      score: {
        type: 'esports',
        home: homeNum,
        away: awayNum,
        map: typeof mapRaw === 'string' ? mapRaw : '',
      },
      scoreDisplay: display,
    };
  }

  return {
    score: { type: 'points', home: homeNum, away: awayNum },
    scoreDisplay: display,
  };
}

export function toMatchRecord(
  dto: TenantMatchItemDto,
  divisionsById: Map<string, SetupRecords['divisions']>,
  membersByUserId: Map<string, SetupRecords['members']>,
): Match {
  const sortedEntries = [...dto.entries].sort((a, b) => a.slot - b.slot);
  const home = sortedEntries.find((e) => e.slot === 1);
  const away = sortedEntries.find((e) => e.slot === 2);
  const division = divisionsById.get(dto.divisionId);
  const rankedEntries =
    division?.format === 'ranking'
      ? sortedEntries.map(({ entryId, slot, teamId, teamName, scoreNumeric, rankPosition }) => ({
          entryId,
          slot,
          teamId,
          teamName,
          scoreNumeric,
          rankPosition,
        }))
      : undefined;
  const rankedScoreCount =
    rankedEntries?.filter(({ scoreNumeric }) => scoreNumeric !== null).length ?? 0;
  const { score, scoreDisplay } = rankedEntries
    ? {
        score: null,
        scoreDisplay: rankedScoreCount ? `บันทึกคะแนนแล้ว ${rankedScoreCount} รายการ` : null,
      }
    : reconstructScore(sortedEntries, division?.scoreType ?? 'points');

  const winner = sortedEntries.find(
    (e) => e.outcome === 'win' || e.outcome === 'walkover' || e.outcome === 'bye',
  );
  const loser = sortedEntries.find((e) => e.outcome === 'loss' || e.outcome === 'dq');

  let exception: Match['exception'];
  if (sortedEntries.some((e) => e.outcome === 'walkover')) exception = 'walkover';
  else if (sortedEntries.some((e) => e.outcome === 'dq')) exception = 'disqualified';
  else if (dto.status === 'cancelled') exception = 'cancelled';
  else if (dto.status === 'postponed') exception = 'postponed';

  const reporter = dto.reportedBy ? membersByUserId.get(dto.reportedBy) : undefined;
  const verifier = dto.verifiedBy ? membersByUserId.get(dto.verifiedBy) : undefined;
  const roundLabel =
    dto.stage ||
    (dto.groupName ? `กลุ่ม ${dto.groupName} · รอบ ${dto.roundNumber}` : `รอบที่ ${dto.roundNumber}`);

  return {
    id: dto.id,
    divisionId: dto.divisionId,
    homeId: home?.teamId ?? '',
    awayId: away?.teamId ?? '',
    venueId: dto.venueId ?? '',
    round: roundLabel,
    roundNumber: dto.roundNumber,
    matchNumber: dto.matchNumber,
    entries: sortedEntries.map((entry) => ({ entryId: entry.entryId, slot: entry.slot })),
    rankedEntries,
    bracketConfigured: Boolean(
      dto.nextMatchId || dto.loserNextMatchId || dto.isBye || division?.format === 'knockout',
    ),
    stage: dto.stage,
    groupName: dto.groupName,
    isBye: dto.isBye,
    nextMatchId: dto.nextMatchId,
    nextSlot: dto.nextSlot,
    loserNextMatchId: dto.loserNextMatchId,
    loserNextSlot: dto.loserNextSlot,
    startsAt: dto.startAt,
    updatedAt: dto.updatedAt,
    duration: dto.durationMinutes,
    matchStatus: dto.status,
    resultStatus: dto.resultStatus,
    score,
    scoreDisplay,
    scoreSummary:
      !rankedEntries && home && away && home.scoreNumeric !== null && away.scoreNumeric !== null
        ? [home.scoreNumeric, away.scoreNumeric]
        : undefined,
    locked: ['verified', 'official'].includes(dto.resultStatus) && !dto.isUnlocked,
    version: dto.version,
    exception,
    reportedBy: reporter?.name ?? dto.reportedBy ?? undefined,
    reportedById: reporter?.username ?? dto.reportedBy ?? undefined,
    verifiedBy: verifier?.name ?? dto.verifiedBy ?? undefined,
    selfVerified: Boolean(dto.reportedBy && dto.verifiedBy && dto.reportedBy === dto.verifiedBy),
    winnerEntryId: winner?.entryId,
    loserEntryId: loser?.entryId,
    obsOverlayToken: dto.obsOverlayToken,
  };
}

function deriveBracketSlots(
  matches: Match[],
  teamsById: Map<string, SetupRecords['teams']>,
): BracketSlot[] {
  return matches
    .filter((match) => match.bracketConfigured)
    .map((match) => ({
      matchId: match.id,
      label: match.round,
      home: teamsById.get(match.homeId)?.name ?? 'TBD',
      away: match.isBye ? 'BYE' : (teamsById.get(match.awayId)?.name ?? 'TBD'),
      nextMatchId: match.nextMatchId ?? '',
      nextSlot: match.nextSlot === 1 ? 'home' : match.nextSlot === 2 ? 'away' : undefined,
      loserNextMatchId: match.loserNextMatchId ?? undefined,
      loserNextSlot:
        match.loserNextSlot === 1 ? 'home' : match.loserNextSlot === 2 ? 'away' : undefined,
      bye: match.isBye,
    }));
}

function toPlacementRecord(
  dto: TenantPlacementItemDto,
  entriesById: Map<string, SetupRecords['entries']>,
  teamsById: Map<string, SetupRecords['teams']>,
): SetupRecords['placements'] {
  const entry = entriesById.get(dto.entryId);
  const teamId = dto.teamId ?? entry?.teamId ?? '';
  const name = dto.teamName ?? teamsById.get(teamId)?.name ?? entry?.name ?? teamId;
  return {
    id: dto.id,
    name,
    divisionId: dto.divisionId,
    teamId,
    rank: dto.rank,
    entryId: dto.entryId,
    medalType: dto.medalType,
    points: dto.points,
  };
}

export function toMedalRow(dto: TenantMedalRowDto): MedalRow {
  return {
    teamId: dto.teamId,
    team: dto.teamName,
    rank: dto.rank,
    gold: dto.gold,
    silver: dto.silver,
    bronze: dto.bronze,
    totalPoints: dto.totalPoints,
  };
}

function toMemberRecord(dto: TenantMembershipItemDto): SetupRecords['members'] {
  return {
    id: dto.id,
    userId: dto.userId,
    name: dto.user.fullName,
    username: dto.user.username,
    email: dto.user.email,
    role: dto.role,
    active: dto.isActive,
    sportIds: dto.assignedSports.map((sport) => sport.sportId),
    teamId: dto.teamId ?? undefined,
    accountActive: dto.user.isActive,
    invited: !dto.user.isActive && dto.user.mustChangePassword,
  };
}

export function mapAdapterError(
  error: unknown,
  fallback = 'ไม่สามารถดำเนินการได้ในขณะนี้',
): AdapterError {
  if (error instanceof AdapterError) return error;
  if (error instanceof AuthError) {
    if (error.code === 'SESSION_EXPIRED') {
      return new AdapterError('UNAUTHENTICATED', 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
    }
    return new AdapterError('FORBIDDEN', 'คุณไม่มีสิทธิ์ดำเนินการนี้');
  }
  if (!(error instanceof ApiError)) {
    return new AdapterError('UNAVAILABLE', fallback);
  }
  if (error.failure.uncertainMutation) {
    return new AdapterError(
      'UNKNOWN_OUTCOME',
      'ไม่ทราบผลการบันทึกเนื่องจากขาดการเชื่อมต่อ กรุณาตรวจสอบข้อมูลล่าสุดก่อนลองใหม่',
    );
  }
  if (error.kind !== 'http') {
    return new AdapterError('UNAVAILABLE', 'ไม่สามารถเชื่อมต่อบริการได้ กรุณาลองใหม่อีกครั้ง');
  }

  const backend = error.failure.backend;
  const status = error.status;
  const code = backend?.code;
  const fields = (backend?.details ?? [])
    .map((detail) => detail.field)
    .filter((field): field is string => Boolean(field));
  const detailMessage = backend?.details?.[0]?.message || backend?.message;

  if (status === 401 || code === 'UNAUTHORIZED') {
    return new AdapterError('UNAUTHENTICATED', 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่');
  }
  if (status === 403 || code === 'FORBIDDEN') {
    return new AdapterError('FORBIDDEN', detailMessage || 'คุณไม่มีสิทธิ์ดำเนินการนี้');
  }
  if (status === 404 || code === 'TENANT_ACCESS_DENIED') {
    return new AdapterError('NOT_FOUND', detailMessage || 'ไม่พบข้อมูลที่ร้องขอ');
  }
  if (status === 429) {
    return new AdapterError('RATE_LIMITED', 'ส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่');
  }
  if (status === 409) {
    if (code === 'CONFLICT_SCHEDULE') {
      const collisions: ScheduleCollision[] = [];
      for (const detail of backend?.details ?? []) {
        if (detail.field) {
          collisions.push({
            matchId: detail.field,
            venueId: '',
            teamIds: [],
            startsAt: new Date().toISOString(),
            endsAt: new Date().toISOString(),
          });
        }
      }
      if (collisions.length > 0) {
        return new ScheduleConflict(collisions);
      }
    }
    return new AdapterError(
      'CONFLICT',
      detailMessage || 'ข้อมูลขัดแย้งกับสถานะล่าสุดบนระบบ กรุณาโหลดข้อมูลใหม่',
      fields,
    );
  }
  if (status === 422 || code === 'VALIDATION_FAILED') {
    return new AdapterError('VALIDATION', detailMessage || 'ตรวจสอบข้อมูลที่กรอก', fields);
  }
  return new AdapterError('UNAVAILABLE', detailMessage || fallback, fields);
}

async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<{ items: T[]; totalPages: number }>,
): Promise<T[]> {
  const first = await fetchPage(1);
  const items = [...first.items];
  const totalPages = Math.min(first.totalPages, 20);
  for (let page = 2; page <= totalPages; page += 1) {
    const next = await fetchPage(page);
    items.push(...next.items);
  }
  return items;
}

interface SlugCache {
  sportIds: Set<string>;
  divisionSportMap: Map<string, string>;
  teamIds: Set<string>;
  entryDivisionMap: Map<string, string>;
  venueIds: Set<string>;
  matchesById: Map<string, Match>;
  placementsById: Map<string, SetupRecords['placements']>;
}

export type RealEventAdminAdapter = VersportAdapter & {
  themeSettings(slug: string): Promise<SportEvent>;
  newsWorkspace(slug: string): Promise<Pick<ManagementData, 'event' | 'news'>>;
};

export function createRealEventAdminAdapter(request: AuthorizedRequestFn): RealEventAdminAdapter {
  const createdSports = new Map<string, { id: string; ruleUrl?: string; imageUrl?: string }>();
  const createdTeams = new Map<string, { id: string; logoUrl?: string }>();
  const createdVenues = new Map<string, { id: string; mapUrl?: string }>();

  const caches = new Map<string, SlugCache>();
  const newsReceipts = new Map<string, NewsStatus | 'deleted'>();

  function cacheFor(slug: string): SlugCache | undefined {
    return caches.get(slug);
  }

  return {
    async directory() {
      const result = await listPublicEvents({ page: 1, limit: 100 });
      return result.items.map((item) => eventFromThemeDto(item));
    },

    async publicEvent() {
      throw new AdapterError('UNAVAILABLE', 'หน้างานสาธารณะยังไม่เปิดใช้งานในโหมดนี้');
    },

    async assigned() {
      throw new AdapterError('UNAVAILABLE', 'พื้นที่ผู้บันทึกคะแนนยังไม่เปิดใช้งานในโหมดนี้');
    },

    async saveAssignedScore() {
      throw new AdapterError('UNAVAILABLE', 'พื้นที่ผู้บันทึกคะแนนยังไม่เปิดใช้งานในโหมดนี้');
    },

    async submitAssignedResult() {
      throw new AdapterError('UNAVAILABLE', 'พื้นที่ผู้บันทึกคะแนนยังไม่เปิดใช้งานในโหมดนี้');
    },

    async ownTeam() {
      throw new AdapterError('UNAVAILABLE', 'พื้นที่ผู้จัดการทีมยังไม่เปิดใช้งานในโหมดนี้');
    },

    async listEntryParticipants(slug, teamId) {
      try {
        const participants = await fetchAllPages(async (page) => {
          const result = await request((token) =>
            tenantListAthletesApi(token, slug, { teamId, page, limit: 100 }),
          );
          return { items: result.items, totalPages: result.pagination.totalPages };
        });
        return participants
          .filter((participant) => !participant.anonymizedAt)
          .map(({ id, fullName }) => ({ id, name: fullName }));
      } catch (error) {
        throw mapAdapterError(error, 'โหลดรายชื่อผู้เข้าแข่งขันไม่สำเร็จ');
      }
    },
    async management(slug: string): Promise<ManagementData> {
      try {
        const [
          settingsDto,
          newsDtos,
          sportDtos,
          teamDtos,
          venueDtos,
          matchDtos,
          medalsDto,
          membershipDtos,
        ] = await Promise.all([
          request((token) => tenantGetSettingsApi(token, slug)),
          fetchAllPages(async (page) => {
            const res = await request((token) =>
              tenantListNewsApi(token, slug, { page, limit: 100 }),
            );
            return { items: res.items, totalPages: res.pagination.totalPages };
          }),
          fetchAllPages(async (page) => {
            const res = await request((token) =>
              tenantListSportsApi(token, slug, { page, limit: 100, includeInactive: true }),
            );
            return { items: res.items, totalPages: res.pagination.totalPages };
          }),
          fetchAllPages(async (page) => {
            const res = await request((token) =>
              tenantListTeamsApi(token, slug, { page, limit: 100 }),
            );
            return { items: res.items, totalPages: res.pagination.totalPages };
          }),
          fetchAllPages(async (page) => {
            const res = await request((token) =>
              tenantListVenuesApi(token, slug, { page, limit: 100 }),
            );
            return { items: res.items, totalPages: res.pagination.totalPages };
          }),
          request((token) => tenantListMatchesApi(token, slug)),
          request((token) => tenantGetMedalsApi(token, slug)),
          fetchAllPages(async (page) => {
            const res = await request((token) =>
              tenantListMembershipsApi(token, slug, { page, limit: 100 }),
            );
            return { items: res.items, totalPages: res.meta.totalPages };
          }),
        ]);

        const sports = sportDtos.map(toSportRecord);
        const divisionDtos = sportDtos.flatMap((sport) => sport.divisions ?? []);
        const divisions = divisionDtos.map(toDivisionRecord);
        const teams = teamDtos.map(toTeamRecord);
        const venues = venueDtos.map(toVenueRecord);
        const news = newsDtos.map(toNewsRecord);
        const members = membershipDtos.map(toMemberRecord);

        const teamsById = new Map(teams.map((item) => [item.id, item]));
        const divisionsById = new Map(divisions.map((item) => [item.id, item]));
        const membersByUserId = new Map(members.map((item) => [item.userId, item]));

        const [entriesPerDivision, placementsPerDivision] = await Promise.all([
          Promise.all(
            divisions.map((div) =>
              request((token) => tenantListEntriesApi(token, slug, div.id)).catch(() => []),
            ),
          ),
          Promise.all(
            divisions.map((div) =>
              request((token) => tenantListPlacementsApi(token, slug, div.id)).catch(() => []),
            ),
          ),
        ]);

        const entries = entriesPerDivision.flat().map((dto) => toEntryRecord(dto, teamsById));
        const entriesById = new Map(entries.map((item) => [item.id, item]));
        const placements = placementsPerDivision
          .flat()
          .map((dto) => toPlacementRecord(dto, entriesById, teamsById));
        const matches = matchDtos.map((dto) => toMatchRecord(dto, divisionsById, membersByUserId));
        const bracket = deriveBracketSlots(matches, teamsById);
        const medals = medalsDto.standings.map(toMedalRow);

        caches.set(slug, {
          sportIds: new Set(sports.map((s) => s.id)),
          divisionSportMap: new Map(divisions.map((d) => [d.id, d.sportId])),
          teamIds: new Set(teams.map((t) => t.id)),
          entryDivisionMap: new Map(entries.map((e) => [e.id, e.divisionId])),
          venueIds: new Set(venues.map((v) => v.id)),
          matchesById: new Map(matches.map((m) => [m.id, m])),
          placementsById: new Map(placements.map((p) => [p.id, p])),
        });

        return {
          event: eventFromThemeDto(settingsDto),
          news,
          sports,
          divisions,
          teams,
          entries,
          venues,
          matches,
          bracket,
          medals,
          members,
          placements,
        };
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถโหลดข้อมูลงานกีฬาได้');
      }
    },

    async themeSettings(slug) {
      try {
        const dto = await request((token) => tenantGetSettingsApi(token, slug));
        return eventFromThemeDto(dto);
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถโหลดการตั้งค่าธีมได้');
      }
    },

    async saveTheme(slug, draft, baseline, onAssetSaved) {
      try {
        const patch: Parameters<typeof tenantUpdateSettingsApi>[2] = {
          name: draft.title !== baseline.title ? draft.title : undefined,
          institutionName:
            draft.institution !== baseline.institution ? draft.institution : undefined,
          description:
            draft.description !== baseline.description ? (draft.description ?? null) : undefined,
          teamLabel: draft.teamLabel !== baseline.teamLabel ? draft.teamLabel : undefined,
          isPublic:
            draft.visibility !== baseline.visibility ? draft.visibility === 'public' : undefined,
          startDate:
            draft.startsAt !== baseline.startsAt
              ? (draft.startsAt?.slice(0, 10) ?? null)
              : undefined,
          endDate:
            draft.endsAt !== baseline.endsAt ? (draft.endsAt?.slice(0, 10) ?? null) : undefined,
          registrationOpenAt:
            draft.registrationOpenAt !== baseline.registrationOpenAt
              ? (draft.registrationOpenAt ?? null)
              : undefined,
          registrationCloseAt:
            draft.registrationCloseAt !== baseline.registrationCloseAt
              ? (draft.registrationCloseAt ?? null)
              : undefined,
        };
        let resolvedTheme: EventTheme = {
          ...draft.theme,
          assets: draft.theme.assets ? { ...draft.theme.assets } : undefined,
        };
        const assetFields = [
          ['logo', 'logo', 'logoUrl'],
          ['banner', 'hero_banner', 'heroBannerUrl'],
          ['favicon', 'favicon', 'faviconUrl'],
          ['socialCardLogo', 'social_card_logo', null],
          ['socialCardBg', 'social_card_bg', null],
        ] as const;
        for (const [field, assetType, urlField] of assetFields) {
          const asset = draft.theme.assets?.[field];
          const saved = baseline.theme.assets?.[field];
          if (asset && isDataUrl(asset.src) && asset.src !== saved?.src) {
            const { blob, filename } = dataUrlToBlob(asset.src, field);
            const uploaded = await request((token) =>
              tenantUploadAssetApi(token, slug, assetType, blob, filename),
            );
            const nextAsset = { name: asset.name, src: uploaded.url };
            resolvedTheme = {
              ...resolvedTheme,
              assets: { ...(resolvedTheme.assets ?? {}), [field]: nextAsset },
            };
            // The upload endpoint already persists the URL and may enqueue a replacement WebP.
            onAssetSaved?.(field, nextAsset);
          } else if (!asset && saved && urlField) {
            patch[urlField] = null;
          }
        }

        if (themeAppearanceChanged(resolvedTheme, baseline.theme)) {
          const previous = await request((token) => tenantGetSettingsApi(token, slug));
          patch.themeConfig = themeConfigPatch(resolvedTheme, baseline.theme, previous.themeConfig);
        }

        const dto = Object.values(patch).some((value) => value !== undefined)
          ? await request((token) => tenantUpdateSettingsApi(token, slug, patch))
          : await request((token) => tenantGetSettingsApi(token, slug));
        return eventFromThemeDto(dto);
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถบันทึกอัตลักษณ์และธีมงานได้');
      }
    },

    async newsWorkspace(slug) {
      try {
        const [event, items] = await Promise.all([
          request((token) => tenantGetSettingsApi(token, slug)),
          fetchAllPages(async (page) => {
            const result = await request((token) =>
              tenantListNewsApi(token, slug, { page, limit: 100 }),
            );
            return { items: result.items, totalPages: result.pagination.totalPages };
          }),
        ]);
        return { event: eventFromThemeDto(event), news: items.map(toNewsRecord) };
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถโหลดรายการข่าวได้');
      }
    },

    async saveNews(slug, newsId, command, coverPreview, onProgress): Promise<void> {
      let savedId = newsId;
      let coverUploaded = false;
      try {
        const pendingCover = isDataUrl(coverPreview)
          ? dataUrlToBlob(coverPreview, 'news-cover')
          : undefined;
        const input = { ...command, ...(coverPreview === null ? { coverImage: null } : {}) };
        const newDraft = !savedId && pendingCover;
        if (!savedId) {
          const saved = await request((token) =>
            tenantCreateNewsApi(
              token,
              slug,
              newDraft ? { ...input, status: 'draft', publishedAt: null } : input,
            ),
          );
          savedId = saved.id;
          if (newDraft) onProgress?.(savedId);
        }

        const id = savedId;
        if (pendingCover) {
          const saved = await request((token) =>
            tenantUploadNewsCoverApi(token, slug, id, pendingCover.blob, pendingCover.filename),
          );
          coverUploaded = true;
          onProgress?.(id, saved.coverImage ?? undefined);
        }

        if (newsId || (newDraft && (input.status !== 'draft' || input.publishedAt))) {
          const saved = await request((token) => tenantUpdateNewsApi(token, slug, id, input));
          newsReceipts.set(slug, saved.status);
        } else {
          newsReceipts.set(slug, command.status);
        }
      } catch (error) {
        const mapped = mapAdapterError(error, 'ไม่สามารถบันทึกข่าวสารได้');
        if (mapped.code === 'UNKNOWN_OUTCOME') throw mapped;
        if (error instanceof ApiError && error.failure.backend?.code === 'CONFLICT_DUPLICATE') {
          throw new AdapterError('CONFLICT', 'Slug นี้ถูกใช้งานแล้ว', ['slug']);
        }
        if (savedId && !newsId) {
          throw new AdapterError(
            mapped.code,
            coverUploaded
              ? 'สร้างฉบับร่างพร้อมภาพปกแล้ว แต่ยังบันทึกสถานะที่เลือกไม่ได้ กดบันทึกอีกครั้งเพื่อทำต่อ'
              : 'สร้างฉบับร่างแล้ว แต่อัปโหลดภาพปกไม่สำเร็จ กดบันทึกอีกครั้งเพื่อทำต่อ',
            mapped.fields,
          );
        }
        if (coverUploaded) {
          throw new AdapterError(
            mapped.code,
            'อัปโหลดภาพปกแล้ว แต่บันทึกข้อมูลข่าวไม่สำเร็จ กดบันทึกอีกครั้งเพื่อทำต่อ',
            mapped.fields,
          );
        }
        throw mapped;
      }
    },

    async deleteNews(slug, newsId): Promise<void> {
      try {
        await request((token) => tenantDeleteNewsApi(token, slug, newsId));
        newsReceipts.set(slug, 'deleted');
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถลบข่าวสารได้');
      }
    },

    takeNewsReceipt(slug) {
      const value = newsReceipts.get(slug);
      newsReceipts.delete(slug);
      return value;
    },

    async saveRecord<K extends SetupKind>(
      slug: string,
      kind: K,
      record: SetupRecordInput<K>,
    ): Promise<void> {
      try {
        const cached = cacheFor(slug);
        if (kind === 'sports') {
          const sport = record as SetupRecords['sports'];
          const progressKey = `${slug}:${sport.id}`;
          const progress = createdSports.get(progressKey);
          const exists = Boolean(progress || cached?.sportIds.has(sport.id));
          const payload = {
            name: sport.name,
            slug: sport.slug,
            sportCategory: sport.sportCategory ?? 'team',
            competitionTrack: sport.competitionTrack,
            description: sport.description || null,
            defaultVenueId: sport.venueId || null,
            contactInfo: sport.contactInfo || null,
            minAthletesPerTeam: sport.minAthletesPerTeam ?? null,
            maxAthletesPerTeam: sport.maxAthletesPerTeam ?? null,
            ...(sport.defaultMatchDurationMin !== undefined
              ? { defaultMatchDurationMin: sport.defaultMatchDurationMin }
              : {}),
            isActive: sport.active,
          };
          const saved = exists
            ? await request((token) =>
                tenantUpdateSportApi(token, slug, progress?.id ?? sport.id, payload),
              )
            : await request((token) => tenantCreateSportApi(token, slug, payload));

          const savedProgress = progress ?? { id: saved.id };
          createdSports.set(progressKey, savedProgress);
          if (isDataUrl(sport.ruleUrl) && savedProgress.ruleUrl !== sport.ruleUrl) {
            const { blob, filename } = dataUrlToBlob(
              sport.ruleUrl,
              sport.rulebookMetadata?.name?.replace(/\.pdf$/i, '') || 'rulebook',
            );
            await request((token) =>
              tenantUploadSportRulebookApi(token, slug, saved.id, blob, filename),
            );
            savedProgress.ruleUrl = sport.ruleUrl;
          }
          if (isDataUrl(sport.imageUrl) && savedProgress.imageUrl !== sport.imageUrl) {
            const { blob, filename } = dataUrlToBlob(sport.imageUrl, 'sport-cover');
            await request((token) =>
              tenantUploadSportCoverApi(token, slug, saved.id, blob, filename),
            );
            savedProgress.imageUrl = sport.imageUrl;
          }
          return;
        }

        if (kind === 'divisions') {
          const division = record as SetupRecords['divisions'];
          const exists = cached?.divisionSportMap.has(division.id) ?? false;
          const payload = {
            name: division.name,
            format: division.format,
            thirdPlaceRule: division.thirdPlace,
            scoreType: division.scoreType,
            ...(division.tieBreakerRules ? { tieBreakerRules: division.tieBreakerRules } : {}),
            scoringConfig: division.scoringConfig ?? null,
            qualificationConfig: division.qualificationConfig ?? null,
          };
          if (exists) {
            await request((token) =>
              tenantUpdateDivisionApi(token, slug, division.sportId, division.id, payload),
            );
          } else {
            await request((token) =>
              tenantCreateDivisionApi(token, slug, division.sportId, payload),
            );
          }
          return;
        }

        if (kind === 'teams') {
          const team = record as SetupRecords['teams'];
          const progressKey = `${slug}:${team.id}`;
          const progress = createdTeams.get(progressKey);
          const exists = Boolean(progress || cached?.teamIds.has(team.id));
          const isUpload = isDataUrl(team.logoUrl);
          const payload = {
            name: team.name,
            shortName: team.abbreviation || null,
            colorHex: team.color || null,
            ...(!isUpload && team.logoUrl ? { logoUrl: team.logoUrl } : {}),
          };
          const saved = exists
            ? await request((token) =>
                tenantUpdateTeamApi(token, slug, progress?.id ?? team.id, payload),
              )
            : await request((token) => tenantCreateTeamApi(token, slug, payload));
          const savedProgress = progress ?? { id: saved.id };
          createdTeams.set(progressKey, savedProgress);
          if (isUpload && team.logoUrl && savedProgress.logoUrl !== team.logoUrl) {
            const { blob, filename } = dataUrlToBlob(team.logoUrl, 'team-logo');
            await request((token) =>
              tenantUploadTeamLogoApi(token, slug, saved.id, blob, filename),
            );
            savedProgress.logoUrl = team.logoUrl;
          }
          return;
        }

        if (kind === 'entries') {
          const entry = record as SetupRecords['entries'];
          const exists = cached?.entryDivisionMap.has(entry.id) ?? false;
          if (exists) {
            await request((token) =>
              tenantUpdateEntryApi(token, slug, entry.divisionId, entry.id, {
                groupName: entry.groupName ?? null,
                seedNumber: entry.seedNumber ?? null,
                status: entry.status ?? 'active',
              }),
            );
          } else {
            await request((token) =>
              tenantCreateEntryApi(token, slug, entry.divisionId, {
                teamId: entry.teamId,
                athleteId: entry.athleteId,
                groupName: entry.groupName ?? null,
                seedNumber: entry.seedNumber ?? null,
                status: entry.status ?? 'active',
              }),
            );
          }
          return;
        }

        if (kind === 'venues') {
          const venue = record as SetupRecordInput<'venues'>;
          const progressKey = `${slug}:${venue.id}`;
          const progress = createdVenues.get(progressKey);
          const exists = Boolean(progress || cached?.venueIds.has(venue.id));
          const isUpload = isDataUrl(venue.mapUrl);
          const payload = {
            name: venue.name ?? '',
            locationNote: venue.notes || null,
            mapLat: venue.latitude ?? null,
            mapLng: venue.longitude ?? null,
            ...(!isUpload ? { mapImageUrl: venue.mapUrl || null } : {}),
          };
          const saved = exists
            ? await request((token) =>
                tenantUpdateVenueApi(token, slug, progress?.id ?? venue.id, payload),
              )
            : await request((token) => tenantCreateVenueApi(token, slug, payload));
          const savedProgress = progress ?? { id: saved.id };
          createdVenues.set(progressKey, savedProgress);
          if (isUpload && venue.mapUrl && savedProgress.mapUrl !== venue.mapUrl) {
            const { blob, filename } = dataUrlToBlob(venue.mapUrl, 'venue-map');
            await request((token) =>
              tenantUploadVenueMapImageApi(token, slug, saved.id, blob, filename),
            );
            savedProgress.mapUrl = venue.mapUrl;
          }
          return;
        }

        throw new AdapterError('VALIDATION', `ไม่รองรับการบันทึกข้อมูลประเภท ${kind}`);
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถบันทึกข้อมูลได้');
      }
    },

    async removeRecord(slug: string, kind: SetupKind, id: string): Promise<void> {
      try {
        const cached = cacheFor(slug);
        if (kind === 'news') {
          await request((token) => tenantDeleteNewsApi(token, slug, id));
          return;
        }
        if (kind === 'sports') {
          await request((token) => tenantDeleteSportApi(token, slug, id));
          return;
        }
        if (kind === 'divisions') {
          const sportId = cached?.divisionSportMap.get(id);
          if (!sportId) throw new AdapterError('NOT_FOUND', 'ไม่พบรุ่นการแข่งขัน');
          await request((token) => tenantDeleteDivisionApi(token, slug, sportId, id));
          return;
        }
        if (kind === 'teams') {
          await request((token) => tenantDeleteTeamApi(token, slug, id));
          return;
        }
        if (kind === 'entries') {
          const divisionId = cached?.entryDivisionMap.get(id);
          if (!divisionId) throw new AdapterError('NOT_FOUND', 'ไม่พบรายการสมัคร');
          await request((token) => tenantDeleteEntryApi(token, slug, divisionId, id));
          return;
        }
        if (kind === 'venues') {
          await request((token) => tenantDeleteVenueApi(token, slug, id));
          return;
        }
        throw new AdapterError('VALIDATION', `ไม่รองรับการลบข้อมูลประเภท ${kind}`);
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถนำรายการออกได้');
      }
    },

    async replacePlacements(slug, divisionId, placements): Promise<void> {
      try {
        await request((token) => tenantReplacePlacementsApi(token, slug, divisionId, placements));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถบันทึกอันดับรางวัลได้');
      }
    },

    async createScheduleMatch(slug, command): Promise<void> {
      try {
        await request((token) => tenantCreateMatchApi(token, slug, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถสร้างแมตช์การแข่งขันได้');
      }
    },

    async updateScheduleMatch(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantUpdateMatchApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถแก้ไขตารางแข่งขันได้');
      }
    },

    async createBracketMatch(slug, command): Promise<void> {
      try {
        await request((token) => tenantCreateMatchApi(token, slug, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถสร้างแมตช์ในสายแข่งขันได้');
      }
    },

    async updateBracketMatch(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantUpdateMatchApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถแก้ไขสายแข่งขันได้');
      }
    },

    async saveProvisional(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantSaveScoreApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถบันทึกคะแนนชั่วคราวได้');
      }
    },

    async submitResult(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantSubmitResultApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถส่งผลการแข่งขันได้');
      }
    },

    async verifyResult(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantVerifyResultApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถตรวจรับรองผลได้');
      }
    },

    async officializeResult(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantOfficializeResultApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถประกาศผลอย่างเป็นทางการได้');
      }
    },

    async recordResultException(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantRecordExceptionApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถบันทึกข้อยกเว้นการแข่งขันได้');
      }
    },

    async previewUnlock(slug, matchId): Promise<ImpactPreview> {
      try {
        const impact = await request((token) => tenantUnlockImpactApi(token, slug, matchId));
        const cached = cacheFor(slug);
        const match = cached?.matchesById.get(matchId);
        return {
          matchId: impact.matchId,
          version: match?.version ?? 1,
          impactHash: impact.impactHash,
          downstreamMatches: impact.downstreamMatches.map((item) => ({
            id: item.id,
            round: `รอบที่ ${item.roundNumber} · แมตช์ ${item.matchNumber}`,
            matchStatus: item.status,
            resultStatus: item.resultStatus,
          })),
          affectedPlacements: impact.affectedPlacementIds
            .map((id) => cached?.placementsById.get(id))
            .filter((item): item is SetupRecords['placements'] => Boolean(item)),
        };
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถตรวจสอบผลกระทบก่อนปลดล็อกได้');
      }
    },

    async unlock(slug, matchId, command): Promise<void> {
      try {
        await request((token) => tenantUnlockMatchApi(token, slug, matchId, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถปลดล็อกผลการแข่งขันได้');
      }
    },

    async lookupMember(slug, identifier) {
      try {
        const res = await request((token) => tenantLookupMemberApi(token, slug, identifier));
        if (!res.found || !res.user) return null;
        return {
          id: res.user.id,
          username: res.user.username,
          email: res.user.email,
          fullName: res.user.fullName,
          isActive: res.user.isActive,
          canLink:
            res.user.isActive &&
            !res.user.existingMembershipsInEvent.some((membership) => membership.isActive),
          existingMembershipsInEvent: res.user.existingMembershipsInEvent.map((m) => ({
            membershipId: m.membershipId,
            role: m.role,
            isActive: m.isActive,
          })),
        };
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถค้นหาบัญชีผู้ใช้ได้');
      }
    },

    async createMember(slug, command) {
      try {
        const res = await request((token) =>
          tenantCreateMembershipApi(token, slug, {
            userId: command.userId,
            createUser: command.createUser,
            role: command.role,
            teamId: command.teamId,
            sportIds: command.sportIds,
          }),
        );
        if (!res.userCreated) return { invitation: 'none' };
        return { invitation: res.activationEmailQueued ? 'simulated' : 'failed' };
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถเพิ่มสมาชิกในงานกีฬาได้');
      }
    },

    async updateMember(slug, id, command) {
      try {
        await request((token) => tenantUpdateMembershipApi(token, slug, id, command));
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถแก้ไขสิทธิ์สมาชิกได้');
      }
    },

    async changeMemberSports(slug, id, command) {
      try {
        if (command.kind === 'revoke') {
          const { sportId } = command;
          await request((token) => tenantRevokeMemberSportApi(token, slug, id, sportId));
        } else if (command.kind === 'assign') {
          const { sportIds } = command;
          await request((token) => tenantAssignMemberSportsApi(token, slug, id, sportIds));
        } else {
          const { sportIds } = command;
          await request((token) => tenantReplaceMemberSportsApi(token, slug, id, sportIds));
        }
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถปรับรายการกีฬาที่มอบหมายได้');
      }
    },

    async rotateVenueQr(slug, venueId) {
      try {
        const res = await request((token) => tenantRotateVenueQrApi(token, slug, venueId));
        return { qrCodeToken: res.qrCodeToken };
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถหมุนรหัส QR ของสนามได้');
      }
    },

    async rotateMatchObsToken(slug, matchId) {
      try {
        const res = await request((token) => tenantRotateMatchObsTokenApi(token, slug, matchId));
        return { obsOverlayToken: res.obsOverlayToken };
      } catch (error) {
        throw mapAdapterError(error, 'ไม่สามารถหมุนโทเคน OBS Overlay ได้');
      }
    },
  };
}
