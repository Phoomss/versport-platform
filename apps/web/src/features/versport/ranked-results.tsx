import type { RankedEntry } from './contracts';

export function RankedResults({
  entries,
  participantNames,
  time,
  showRank = true,
}: {
  entries: RankedEntry[];
  participantNames?: ReadonlyMap<string, string>;
  time?: boolean;
  showRank?: boolean;
}) {
  const rows = [...entries].sort(
    (a, b) => (a.rankPosition ?? Infinity) - (b.rankPosition ?? Infinity) || a.slot - b.slot,
  );
  return (
    <table className="w-full table-auto text-left text-sm">
      <thead className="border-b border-border text-muted-foreground">
        <tr>
          {showRank && (
            <th scope="col" className="py-2 pr-2">
              อันดับ
            </th>
          )}
          <th scope="col" className="py-2">
            ผู้เข้าแข่งขัน
          </th>
          <th scope="col" className="py-2 pl-2 text-right">
            {time ? 'เวลา (วินาที)' : 'คะแนน'}
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-border">
        {rows.map((entry) => (
          <tr key={entry.entryId}>
            {showRank && <td className="py-2 pr-2 tabular-nums">{entry.rankPosition ?? '–'}</td>}
            <td className="py-2 [overflow-wrap:anywhere]">
              {participantNames?.get(entry.entryId) ?? entry.teamName ?? 'ผู้เข้าแข่งขัน'}
              <span className="ml-1 text-xs text-muted-foreground">· ลำดับที่ {entry.slot}</span>
            </td>
            <td className="py-2 pl-2 text-right tabular-nums">{entry.scoreNumeric ?? '–'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
