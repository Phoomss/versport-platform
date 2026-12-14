import type { MedalRow, SetupRecords } from '../contracts';
import { medalForRank } from './placement-model';

export function tallyPlacements(
  placements: SetupRecords['placements'][],
  teams: SetupRecords['teams'][],
) {
  const tally = new Map<string, MedalRow>(
    teams.map(({ id, name }) => [
      id,
      { teamId: id, team: name, rank: 0, gold: 0, silver: 0, bronze: 0, totalPoints: 0 },
    ]),
  );
  for (const placement of placements) {
    const row = tally.get(placement.teamId);
    if (!row) continue;
    const medal = placement.medalType ?? medalForRank(placement.rank);
    if (medal !== 'none') row[medal]++;
    row.totalPoints += placement.points ?? 0;
  }
  const compare = (a: MedalRow, b: MedalRow) =>
    b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze || b.totalPoints - a.totalPoints;
  const rows = [...tally.values()].sort(
    (a, b) => compare(a, b) || a.team.localeCompare(b.team, 'th'),
  );
  rows.forEach((row, index) => {
    const previous = rows[index - 1];
    row.rank = previous && compare(previous, row) === 0 ? previous.rank : index + 1;
  });
  return rows;
}
