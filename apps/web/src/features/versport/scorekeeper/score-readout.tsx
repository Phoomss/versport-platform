import { Check, Clock3 } from 'lucide-react';
import type { ResultStatus, ScoreType, ScoreValue } from '../contracts';
import { scoreTotals } from '../event-admin/result-model';
import { Notice } from '../ui';

const valueLabel = (value: number | undefined) =>
  value !== undefined && Number.isFinite(value) ? String(value) : '–';

export function ScoreReadout({
  score,
  display,
  names,
  label = 'สรุปคะแนน',
  summary,
  type,
}: {
  score: ScoreValue | null | undefined;
  display?: string | null;
  names: readonly [string, string];
  label?: string;
  summary?: readonly [number, number];
  type?: ScoreType;
}) {
  const totals = score
    ? score.type !== 'sets' ||
      score.sets.every((set) => Number.isFinite(set.home) && Number.isFinite(set.away))
      ? scoreTotals(score)
      : undefined
    : summary;
  const scoreType = score?.type ?? type;
  const unit =
    scoreType === 'time'
      ? 'วินาที'
      : scoreType === 'sets'
        ? 'เซต'
        : scoreType === 'esports'
          ? 'เกม'
          : 'คะแนน';
  return (
    <section className="grid min-w-0 gap-4" aria-label={label}>
      <dl className="m-0 grid grid-cols-2 gap-3">
        {names.map((name, index) => (
          <div
            key={index}
            className="grid min-w-0 content-start gap-2 rounded-xl bg-muted p-3 text-center sm:p-4"
          >
            <dt className="text-sm font-semibold [overflow-wrap:anywhere]">{name}</dt>
            <dd className="m-0 min-w-0 text-[clamp(1.5rem,5vw,2.25rem)] font-bold tabular-nums [overflow-wrap:anywhere]">
              {valueLabel(totals?.[index])}
              <span className="mt-1 block text-xs font-normal text-muted-foreground">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      {!totals && display && (
        <p className="text-center text-lg font-semibold">ผลตามระบบ {display}</p>
      )}
      {score?.type === 'sets' && (
        <div className="min-w-0 overflow-x-auto rounded-xl border">
          <table className="w-full table-fixed text-sm [overflow-wrap:anywhere]">
            <caption className="px-3 py-2 text-start font-semibold">คะแนนแต่ละเซต</caption>
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="w-14 p-3 text-start" scope="col">
                  เซต
                </th>
                {names.map((name, i) => (
                  <th className="p-3 text-center [overflow-wrap:anywhere]" key={i} scope="col">
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {score.sets.map((set, i) => (
                <tr key={i} className="border-t">
                  <th scope="row" className="p-3 text-start font-medium">
                    {i + 1}
                  </th>
                  <td className="p-3 text-center tabular-nums">{valueLabel(set.home)}</td>
                  <td className="p-3 text-center tabular-nums">{valueLabel(set.away)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {score?.type === 'esports' && score.map && (
        <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          แผนที่/รอบ: {score.map}
        </p>
      )}
    </section>
  );
}

export function ResultProgress({ status }: { status: ResultStatus }) {
  const steps = [
    { value: 'submitted', label: 'ส่งผลแล้ว', waiting: 'รอส่งผล' },
    { value: 'verified', label: 'ตรวจรับรองแล้ว', waiting: 'รอตรวจรับรอง' },
    { value: 'official', label: 'ประกาศผลทางการ', waiting: 'รอประกาศผล' },
  ];
  const current = steps.findIndex((step) => step.value === status);
  if (status === 'disputed')
    return <Notice kind="warning">ผลอยู่ระหว่างพิจารณา กรุณาติดต่อผู้ดูแลงาน</Notice>;
  return (
    <section className="grid gap-3" aria-label="สถานะการตรวจผล">
      <h2 className="text-sm font-semibold">สถานะการตรวจผล</h2>
      <ol className="grid list-none gap-3 p-0 text-sm sm:grid-cols-3">
        {steps.map((step, index) => (
          <li
            key={step.value}
            aria-current={index === current ? 'step' : undefined}
            className={`flex items-center gap-2 ${index <= current ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
          >
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full border ${index <= current ? 'border-primary bg-primary text-primary-foreground' : ''}`}
            >
              {index <= current ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Clock3 size={14} aria-hidden="true" />
              )}
            </span>
            {index <= current ? step.label : step.waiting}
          </li>
        ))}
      </ol>
    </section>
  );
}
