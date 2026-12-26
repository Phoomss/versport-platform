import { usersMyMembershipsApi } from '../../../lib/api-auth';
import { uuidSchema } from '@versport/shared';
import {
  tenantListMatchesApi,
  tenantGetMatchApi,
  tenantSaveScoreApi,
  tenantSubmitResultApi,
} from '../../../lib/api-event-admin';
import { ApiError } from '../../../lib/api-http';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import {
  AdapterError,
  type EventData,
  type SetupRecords,
  type VersportAdapter,
} from '../contracts';
import {
  mapAdapterError,
  toDivisionRecord,
  toMatchRecord,
  toSportRecord,
  toVenueRecord,
} from '../event-admin/real-adapter';
<<<<<<< HEAD
import { scoreCommandSchema, validated } from '../event-admin/result-model';
import { getPublicEventProfile, getPublicSports } from '../public-event-api';
import { readVenues } from '../public-supporting/content-api';
=======
import { multiEntryScoreCommandSchema, validated } from '../event-admin/result-model';
import { getPublicEventProfile, getPublicSports, getPublicVenues } from '../public-event-api';
>>>>>>> origin/develop
import { eventFromThemeDto } from '../theme';

export type ScorekeeperAdapter = Pick<
  VersportAdapter,
  'assigned' | 'saveAssignedScore' | 'submitAssignedResult'
>;

// REAL_API: membership, match reads, provisional scores and submitted results.
// Public branding/sport/venue contracts currently supply scoring metadata.
// CONTRACT_PENDING: a scorekeeper-scoped metadata read for private/non-public events.
export function createRealScorekeeperAdapter(request: AuthorizedRequestFn): ScorekeeperAdapter {
  function writeError(cause: unknown) {
    if (cause instanceof ApiError && cause.status === 409) {
      return new AdapterError(
        'CONFLICT',
        'ข้อมูลแมตช์เปลี่ยนระหว่างบันทึก กรุณาตรวจสอบคะแนนล่าสุดแล้วเปรียบเทียบกับร่างของคุณ',
      );
    }
    if (cause instanceof ApiError && cause.status === 403) {
      return new AdapterError(
        'FORBIDDEN',
        'ยังบันทึกคะแนนนี้ไม่ได้ แมตช์อาจถูกล็อกหรือสิทธิ์ของคุณเปลี่ยนแล้ว กรุณาตรวจสอบข้อมูลล่าสุด',
      );
    }
    return mapAdapterError(cause);
  }
  async function membership(slug: string) {
    const result = await request((token) => usersMyMembershipsApi(token));
    const item = result.items.find(
      (item) => item.eventSlug === slug && item.isActive && item.role === 'scorekeeper',
    );
    if (!item) throw new AdapterError('FORBIDDEN', 'คุณไม่ได้รับมอบหมายเป็นผู้บันทึกคะแนนในงานนี้');
    return item;
  }

  async function assigned(slug: string, matchId?: string): Promise<EventData> {
    try {
      const member = await membership(slug);
      const sportIds = new Set(member.assignedSports.map((item) => item.sportId));
      if (matchId && (!uuidSchema.safeParse(matchId).success || !sportIds.size)) {
        throw new AdapterError('NOT_FOUND', 'ไม่พบแมตช์ในกีฬาที่ได้รับมอบหมาย');
      }
      let profile: Awaited<ReturnType<typeof getPublicEventProfile>>;
      try {
        profile = await getPublicEventProfile(slug);
      } catch (cause) {
        if (cause instanceof ApiError && [403, 404].includes(cause.status ?? 0)) {
          throw new AdapterError(
            'UNAVAILABLE',
            'ยังโหลดข้อมูลการแข่งขันของงานนี้ไม่ได้ กรุณาติดต่อผู้ดูแลงานเพื่อเปิดการเข้าถึงข้อมูล',
          );
        }
        throw cause;
      }
      if (profile.id !== member.eventId)
        throw new AdapterError('FORBIDDEN', 'ข้อมูลไม่ตรงกับงานที่ได้รับมอบหมาย');
      const [sportDtos, venueDtos, matchGroups] = await Promise.all([
        getPublicSports(slug, member.eventId),
        readVenues({ slug, id: member.eventId }),
        Promise.all(
          [...sportIds].map((sportId) =>
            request((token) => tenantListMatchesApi(token, slug, undefined, { sportId })),
          ),
        ),
      ]);
      const sports = sportDtos.filter((sport) => sportIds.has(sport.id)).map(toSportRecord);
      const divisions = sportDtos
        .filter((sport) => sportIds.has(sport.id))
        .flatMap((sport) =>
          (sport.divisions ?? []).filter(
            (division) => division.eventId === member.eventId && division.sportId === sport.id,
          ),
        )
        .map(toDivisionRecord);
      const divisionMap = new Map(divisions.map((division) => [division.id, division]));
      const scoped = [
        ...new Map(
          matchGroups
            .flat()
            .filter(
              (match) =>
                match.eventId === member.eventId && !!match.sportId && sportIds.has(match.sportId),
            )
            .map((match) => [match.id, match]),
        ).values(),
      ];
      let selected = matchId ? scoped.filter((match) => match.id === matchId) : scoped;
      if (matchId && !selected.length)
        throw new AdapterError('NOT_FOUND', 'ไม่พบแมตช์ในกีฬาที่ได้รับมอบหมาย');
      if (matchId) {
        const latest = await request((token) => tenantGetMatchApi(token, slug, matchId));
        if (
          latest.id !== matchId ||
          latest.eventId !== member.eventId ||
          !latest.sportId ||
          !sportIds.has(latest.sportId)
        ) {
          throw new AdapterError('NOT_FOUND', 'ไม่พบแมตช์ในกีฬาที่ได้รับมอบหมาย');
        }
        selected = [latest];
      }
      if (selected.some((match) => divisionMap.get(match.divisionId)?.sportId !== match.sportId)) {
        throw new AdapterError('UNAVAILABLE', 'ยังอ่านกติกาคะแนนของรุ่นนี้ไม่ได้ กรุณาติดต่อผู้ดูแลงาน');
      }
      const downstreamIds = matchId
        ? [
            ...new Set(
              selected
                .flatMap((match) => [match.nextMatchId, match.loserNextMatchId])
                .filter((id): id is string => !!id),
            ),
          ]
        : [];
      const downstream = await Promise.all(
        downstreamIds.map((id) => request((token) => tenantGetMatchApi(token, slug, id))),
      );
      if (
        downstream.some(
          (match) =>
            match.eventId !== member.eventId || !match.sportId || !sportIds.has(match.sportId),
        )
      ) {
        throw new AdapterError('FORBIDDEN', 'ข้อมูลสายการแข่งขันไม่ตรงกับกีฬาที่ได้รับมอบหมาย');
      }
      const statusById = new Map(
        [...scoped, ...downstream].map((match) => [match.id, match.status]),
      );
      const teamMap = new Map<string, SetupRecords['teams']>();
      for (const match of selected) {
        for (const entry of match.entries) {
          if (entry.teamId && entry.teamName)
            teamMap.set(entry.teamId, {
              id: entry.teamId,
              name: entry.teamName,
              abbreviation: entry.teamShortName ?? '',
              color: entry.teamColorHex ?? '',
              description: '',
            });
        }
      }
      return {
        event: { ...eventFromThemeDto(profile), status: member.eventStatus },
        sports,
        divisions,
        teams: [...teamMap.values()],
        venues: venueDtos.map(toVenueRecord),
        matches: selected.map((dto) => {
          const match = toMatchRecord(dto, divisionMap, new Map());
          const downstreamLocked = [dto.nextMatchId, dto.loserNextMatchId].some(
            (id) => id && ['live', 'finished'].includes(statusById.get(id) ?? ''),
          );
          const incompleteSets =
            divisionMap.get(dto.divisionId)?.scoreType === 'sets' &&
            match.scoreDisplay !== null &&
            match.score === null;
          const partialScore =
            dto.entries.some((entry) => entry.scoreNumeric !== null) &&
            dto.entries.some((entry) => entry.scoreNumeric === null);
          return {
            ...match,
            locked: match.locked || downstreamLocked,
            scoreEntryBlockedReason: match.rankedEntries
              ? undefined
              : partialScore
                ? 'คะแนนเดิมยังไม่ครบทั้งสองฝั่ง กรุณาให้ผู้ดูแลงานตรวจสอบก่อนแก้ไข'
                : incompleteSets
                  ? 'ผลเดิมมีเพียงจำนวนเซตที่ชนะ ยังไม่มีคะแนนรายเซต กรุณาให้ผู้ดูแลงานตรวจสอบก่อนแก้ไข'
                  : dto.entries.length > 2
                    ? 'แมตช์นี้มีผู้เข้าแข่งขันมากกว่า 2 ราย กรุณาให้ผู้ดูแลงานบันทึกผล'
                    : undefined,
          };
        }),
        entries: [],
        news: [],
        medals: [],
        bracket: [],
      };
    } catch (cause) {
      throw mapAdapterError(cause, 'โหลดแมตช์ที่ได้รับมอบหมายไม่ได้');
    }
  }

  return {
    assigned,
    async saveAssignedScore(slug, matchId, command) {
      try {
        const input = validated(multiEntryScoreCommandSchema, command);
        await request((token) => tenantSaveScoreApi(token, slug, matchId, input));
      } catch (cause) {
        throw writeError(cause);
      }
    },
    async submitAssignedResult(slug, matchId, command) {
      try {
        const input = validated(multiEntryScoreCommandSchema, command);
        await request((token) => tenantSubmitResultApi(token, slug, matchId, input));
      } catch (cause) {
        throw writeError(cause);
      }
    },
  };
}
