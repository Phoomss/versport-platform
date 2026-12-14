import { useAuthMode } from '../auth/provider';
import { StatusChip } from '../primitives';
import type { ManagementData } from '../contracts';
import { Button } from '../primitives';
import { adminSections, eventPath } from '../routes';
import { Action, dateLabel, Empty, Notice } from '../ui';

const status = {
  draft: 'ฉบับร่าง',
  active: 'Active',
  pending: 'รออนุมัติ',
  suspended: 'ระงับ',
  archived: 'Archived',
};
const availableSetup = new Set([
  'sports',
  'divisions',
  'teams',
  'venues',
  'members',
  'schedule',
  'bracket',
  'results',
  'placements',
]);

const sameDay = (value: string | null, now: Date) => {
  if (!value) return false;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    dateStyle: 'short',
    timeZone: 'Asia/Bangkok',
  });
  return formatter.format(new Date(value)) === formatter.format(now);
};

export function Dashboard({ data }: { data: ManagementData }) {
  const mode = useAuthMode();
  const { event } = data;
  const manage = eventPath(event.slug, '/manage');
  const now = new Date();
  const today = data.matches.filter(
    (match) => match.matchStatus !== 'cancelled' && sameDay(match.startsAt, now),
  );
  const pending = data.matches.filter((match) => match.resultStatus === 'submitted');
  const counts = [
    ['ชนิดกีฬา', data.sports.filter((sport) => sport.active).length],
    ['ทีม', data.teams.length],
    ['แมตช์วันนี้', today.length],
    ['รอตรวจผล', pending.length],
  ] as const;
  const setup = [
    ['อัตลักษณ์งาน', Boolean(event.title && event.institution && event.teamLabel)],
    ['ชนิดกีฬาและรุ่น', Boolean(data.sports.length && data.divisions.length)],
    ['สนามแข่งขัน', data.venues.length > 0],
    ['ประกาศข่าว', data.news.some((item) => item.status === 'published')],
  ] as const;
  return (
    <>
      <div className="vs-ea-identity">
        <span>{event.institution}</span>
        {event.startsAt && <span>{dateLabel(event.startsAt, 'long')}</span>}
        <StatusChip>{status[event.status]}</StatusChip>
      </div>
      <dl className="vs-ea-metrics">
        {counts.map(([label, count]) => (
          <div className="vs-card" key={label}>
            <dt>{label}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <section className="vs-card vs-stack">
        <h2>เตรียมความพร้อมของงาน</h2>
        <ul className="vs-ea-checklist">
          {setup.map(([label, complete]) => (
            <li key={label}>
              {label} <StatusChip>{complete ? 'พร้อมแล้ว' : 'รอข้อมูล'}</StatusChip>
            </li>
          ))}
        </ul>
        <div className="vs-actions vs-ea-actions">
          <Action href={manage + '/theme'} primary>
            เปิด Theme Studio
          </Action>
          {event.visibility === 'public' && ['active', 'archived'].includes(event.status) ? (
            <Action href={eventPath(event.slug)}>ดูหน้าสาธารณะ</Action>
          ) : (
            <span className="vs-muted">งานนี้ยังไม่เปิดหน้าสาธารณะ</span>
          )}
        </div>
      </section>
      <section className="vs-card vs-stack">
        <h2>งานที่ต้องตรวจ</h2>
        {pending.length ? (
          <ul className="vs-ea-checklist">
            {pending.map((match) => (
              <li key={match.id}>
                {match.id} · {match.round} <StatusChip status="submitted">รอตรวจผล</StatusChip>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>ไม่มีผลที่รอตรวจสอบ</Empty>
        )}
      </section>
      <section className="vs-card vs-stack">
        <h2>จัดการข้อมูลพื้นฐาน</h2>
        <div className="vs-actions vs-ea-actions">
          <Action href={manage + '/news'}>ข่าวสาร</Action>
          <span>บันทึกอันดับแล้ว {new Set(data.placements.map(({ divisionId }) => divisionId)).size} รุ่น</span>
        </div>
        {mode !== 'real' && <Notice>การจัดการการแข่งขันฉบับเต็มอยู่ในชุดถัดไป</Notice>}
        <div className="vs-ea-feature-actions">
          {Object.entries(adminSections)
            .filter(([key]) => key !== 'news' && key !== 'theme')
            .map(([key, [, label]]) =>
              availableSetup.has(key) ? (
                <Action key={key} href={`${manage}/${key}`}>
                  {label}
                </Action>
              ) : (
                <Button key={key} disabled>
                  {label}
                </Button>
              ),
            )}
        </div>
      </section>
    </>
  );
}
