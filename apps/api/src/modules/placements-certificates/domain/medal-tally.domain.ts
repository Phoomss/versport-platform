import { ConflictException, UnprocessableEntityException } from '@nestjs/common';
import { MedalType, ThirdPlaceRule } from '@versport/database';
import { ERROR_CODES } from '@versport/shared';

export interface PlacementRuleInputItem {
  entryId: string;
  rank: number;
  medalType: MedalType;
  points: number;
}

export interface TeamMedalInput {
  id: string;
  name: string;
  shortName: string | null;
  colorHex: string | null;
  logoUrl: string | null;
}

export interface PlacementMedalRecord {
  teamId: string;
  medalType: MedalType;
  points: number;
}

export interface TeamMedalTallyRow {
  rank: number;
  teamId: string;
  teamName: string;
  shortName: string | null;
  colorHex: string | null;
  logoUrl: string | null;
  gold: number;
  silver: number;
  bronze: number;
  totalMedals: number;
  totalPoints: number;
}

/**
 * Validates division placements against rank <-> medal consistency and `thirdPlaceRule`
 * (FR-08.3, BR-004, DEC-BIZ-004).
 */
export function validateDivisionPlacements(
  thirdPlaceRule: ThirdPlaceRule,
  items: PlacementRuleInputItem[],
): void {
  const seenEntries = new Set<string>();
  const rankCounts = new Map<number, number>();

  for (const item of items) {
    if (seenEntries.has(item.entryId)) {
      throw new ConflictException({
        code: ERROR_CODES.CONFLICT_DUPLICATE,
        message: `Entry '${item.entryId}' cannot appear twice in the same division placements`,
      });
    }
    seenEntries.add(item.entryId);

    const expectedMedal: MedalType =
      item.rank === 1
        ? MedalType.gold
        : item.rank === 2
          ? MedalType.silver
          : item.rank === 3
            ? MedalType.bronze
            : MedalType.none;

    if (item.medalType !== expectedMedal) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: `Rank ${item.rank} requires medalType '${expectedMedal}', received '${item.medalType}'`,
        details: [
          {
            field: 'medalType',
            code: 'RANK_MEDAL_MISMATCH',
            message: `Rank ${item.rank} must map to ${expectedMedal}`,
          },
        ],
      });
    }

    rankCounts.set(item.rank, (rankCounts.get(item.rank) ?? 0) + 1);
  }

  if ((rankCounts.get(1) ?? 0) > 1) {
    throw new UnprocessableEntityException({
      code: ERROR_CODES.VALIDATION_FAILED,
      message: 'At most 1 entry can hold rank 1 (gold)',
    });
  }

  if ((rankCounts.get(2) ?? 0) > 1) {
    throw new UnprocessableEntityException({
      code: ERROR_CODES.VALIDATION_FAILED,
      message: 'At most 1 entry can hold rank 2 (silver)',
    });
  }

  const maxThird = thirdPlaceRule === ThirdPlaceRule.shared ? 2 : 1;
  if ((rankCounts.get(3) ?? 0) > maxThird) {
    throw new UnprocessableEntityException({
      code: ERROR_CODES.VALIDATION_FAILED,
      message: `Division with thirdPlaceRule='${thirdPlaceRule}' allows at most ${maxThird} bronze medalist(s)`,
      details: [
        {
          field: 'placements',
          code: 'THIRD_PLACE_LIMIT_EXCEEDED',
          message: `Max ${maxThird} entries at rank 3`,
        },
      ],
    });
  }
}

/**
 * Dynamic Olympic Medal Tally Calculator (RULE-02, FR-08.3, DEC-BIZ-004).
 * Computes totals directly from `placements` (never stored on `teams`) and sorts by:
 * Gold DESC -> Silver DESC -> Bronze DESC -> Total Points DESC -> Team Name ASC.
 */
export function computeOlympicMedalTally(
  teams: TeamMedalInput[],
  placements: PlacementMedalRecord[],
): TeamMedalTallyRow[] {
  const byTeamId = new Map<string, TeamMedalTallyRow>();

  for (const team of teams) {
    byTeamId.set(team.id, {
      rank: 1,
      teamId: team.id,
      teamName: team.name,
      shortName: team.shortName,
      colorHex: team.colorHex,
      logoUrl: team.logoUrl,
      gold: 0,
      silver: 0,
      bronze: 0,
      totalMedals: 0,
      totalPoints: 0,
    });
  }

  for (const p of placements) {
    const row = byTeamId.get(p.teamId);
    if (!row) continue;

    if (p.medalType === MedalType.gold) {
      row.gold += 1;
      row.totalMedals += 1;
    } else if (p.medalType === MedalType.silver) {
      row.silver += 1;
      row.totalMedals += 1;
    } else if (p.medalType === MedalType.bronze) {
      row.bronze += 1;
      row.totalMedals += 1;
    }
    row.totalPoints += p.points;
  }

  const sorted = Array.from(byTeamId.values()).sort((a, b) => {
    if (b.gold !== a.gold) return b.gold - a.gold;
    if (b.silver !== a.silver) return b.silver - a.silver;
    if (b.bronze !== a.bronze) return b.bronze - a.bronze;
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    return a.teamName.localeCompare(b.teamName, 'th');
  });

  // Olympic competition ranking (identical medal & points records share rank)
  let currentRank = 1;
  return sorted.map((row, index) => {
    if (index > 0) {
      const prev = sorted[index - 1]!;
      const sameStanding =
        prev.gold === row.gold &&
        prev.silver === row.silver &&
        prev.bronze === row.bronze &&
        prev.totalPoints === row.totalPoints;
      if (!sameStanding) {
        currentRank = index + 1;
      }
    }
    return { ...row, rank: currentRank };
  });
}
