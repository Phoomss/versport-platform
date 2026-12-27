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
    <div className="vs-card vs-competition-table">
      <table className="vs-medal-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            {['อันดับ', teamLabel, 'แข่ง', 'ชนะ', 'เสมอ', 'แพ้', 'คะแนน'].map((field) => (
              <th key={field} scope="col">
                {field}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td>{row.rank}</td>
              <th scope="row">
                {row.teamName}
                {row.needsManualTieBreak && ' · รอตัดสินอันดับ'}
              </th>
              <td>{row.played}</td>
              <td>{row.won}</td>
              <td>{row.drawn}</td>
              <td>{row.lost}</td>
              <td>{row.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
