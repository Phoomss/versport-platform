import { Card } from '@/components/ui/card';
import type { StandingRow } from '../contracts';

export function StandingsTable({
  teamLabel,
  caption,
  rows,
}: {
  teamLabel: string;
  caption: string;
  rows: StandingRow[];
}) {
  return (
    <Card className="overflow-hidden border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] border-collapse text-sm">
          <caption className="border-b border-border px-4 py-3 text-left text-base font-semibold text-foreground">
            {caption}
          </caption>
          <thead>
            <tr className="border-b border-border bg-background/70 text-xs font-semibold text-muted-foreground">
              <th scope="col" className="w-14 px-3 py-3 text-center">
                อันดับ
              </th>
              <th scope="col" className="px-3 py-3 text-left">
                {teamLabel}
              </th>
              <th scope="col" className="w-14 px-2 py-3 text-center">
                แข่ง
              </th>
              <th scope="col" className="w-14 px-2 py-3 text-center">
                ชนะ
              </th>
              <th scope="col" className="w-14 px-2 py-3 text-center">
                เสมอ
              </th>
              <th scope="col" className="w-14 px-2 py-3 text-center">
                แพ้
              </th>
              <th scope="col" className="w-16 px-3 py-3 text-center">
                คะแนน
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row, index) => (
              <tr key={index} className="transition-colors hover:bg-accent/40">
                <td className="px-3 py-3 text-center font-numeric font-bold tabular-nums text-foreground">
                  {row.rank}
                </td>
                <th
                  scope="row"
                  className="px-3 py-3 text-left text-sm font-semibold text-foreground [overflow-wrap:anywhere]"
                >
                  {row.teamName}
                  {row.needsManualTieBreak && ' · รอตัดสินอันดับ'}
                </th>
                <td className="px-2 py-3 text-center font-numeric tabular-nums text-muted-foreground">
                  {row.played}
                </td>
                <td className="px-2 py-3 text-center font-numeric tabular-nums text-foreground">
                  {row.won}
                </td>
                <td className="px-2 py-3 text-center font-numeric tabular-nums text-muted-foreground">
                  {row.drawn}
                </td>
                <td className="px-2 py-3 text-center font-numeric tabular-nums text-muted-foreground">
                  {row.lost}
                </td>
                <td className="px-3 py-3 text-center font-numeric font-extrabold tabular-nums text-accent-foreground">
                  {row.points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
