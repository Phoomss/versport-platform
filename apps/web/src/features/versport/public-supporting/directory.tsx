import Link from 'next/link';
import type { SportEvent } from '../contracts';
import { Heading } from '../public-competition/controls';
import { eventPath } from '../routes';
import { ThemeScope } from '../theme-scope';
import { Action, Brand, Empty } from '../ui';

const thaiDateRange = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  dateStyle: 'long',
  timeZone: 'Asia/Bangkok',
});

export function Directory({ events }: { events: SportEvent[] }) {
  return (
    <ThemeScope theme={{ preset: 'Athletic', mode: 'dark' }} className="vs-surface vs-event-home">
      <main id="main-content" className="vs-public vs-directory">
        <header className="vs-public-header mb-2 flex flex-wrap items-center justify-between gap-2.5">
          <Brand />
          <span className="vs-event-label inline-flex min-h-11 items-center justify-center text-center text-xs font-semibold leading-[1.125rem]">PLATFORM</span>
        </header>
        <div className="vs-supporting">
          <Heading title="ค้นหางานกีฬา">Every Sport. Every Scale.</Heading>
          <section className="vs-card vs-supporting-panel">
            <h2>งานกีฬาที่เปิดให้เข้าชม</h2>
            <p className="vs-muted">เลือกงานเพื่อดูตารางและผลการแข่งขัน</p>
          </section>
          {events.length ? (
            (['active', 'archived'] as const).map((status) => {
              const group = events.filter((event) => event.status === status);
              if (!group.length) return null;
              const label = status === 'active' ? 'เปิดให้เข้าชม' : 'เก็บถาวร · อ่านได้';
              return (
                <section className="vs-supporting" key={status} aria-label={label}>
                  {group.map((event) => (
                    <Link
                      className="vs-card vs-directory-event"
                      key={event.slug}
                      href={eventPath(event.slug)}
                    >
                      <span className="vs-directory-status">{label}</span>
                      <h2>{event.title}</h2>
                      <p>{event.institution}</p>
                      {event.startsAt && event.endsAt && (
                        <small>
                          {thaiDateRange.formatRange(
                            new Date(event.startsAt),
                            new Date(event.endsAt),
                          )}
                        </small>
                      )}
                      <span className="vs-supporting-accent">
                        {status === 'active' ? 'เข้าสู่งานกีฬา' : 'ดูข้อมูลงานย้อนหลัง'}
                      </span>
                    </Link>
                  ))}
                </section>
              );
            })
          ) : (
            <Empty>ยังไม่มีงานกีฬาที่เผยแพร่</Empty>
          )}
          <Action href="/login">เข้าสู่ระบบเจ้าหน้าที่</Action>
        </div>
      </main>
    </ThemeScope>
  );
}
