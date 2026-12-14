import type { EventData, SetupRecords } from '../contracts';
import { Heading } from '../public-competition/controls';
import { eventPath } from '../routes';
import { Action, Empty } from '../ui';
import {
  MissingDetail,
  PublicImage,
  publicHttpsUrl,
  publicImageSource,
  SupportingRecord,
} from './components';

const formats: Record<SetupRecords['divisions']['format'], string> = {
  knockout: 'แพ้คัดออก',
  round_robin: 'พบกันหมด',
  group_knockout: 'แบ่งกลุ่มแล้วแพ้คัดออก',
  ranking: 'จัดอันดับ',
  esports: 'อีสปอร์ต',
};

export function Sports({ data, resourceId }: { data: EventData; resourceId?: string }) {
  const slug = data.event.slug;
  const base = eventPath(slug, '/sports');
  if (!resourceId) {
    return (
      <>
        <Heading title="กีฬา">ชนิดกีฬาที่เปิดแสดงผล</Heading>
        {data.sports.length ? (
          data.sports.map((sport) => (
            <SupportingRecord
              key={sport.id}
              href={`${base}/${encodeURIComponent(sport.slug)}`}
              title={sport.name}
              icon={<span className="vs-supporting-icon vs-sport-icon" aria-hidden="true" />}
            >
              <p>
                {data.divisions.filter((division) => division.sportId === sport.id).length}{' '}
                รุ่นการแข่งขัน
              </p>
            </SupportingRecord>
          ))
        ) : (
          <Empty>ยังไม่มีชนิดกีฬาที่เผยแพร่</Empty>
        )}
      </>
    );
  }
  const sport = data.sports.find((item) => item.slug === resourceId);
  if (!sport) {
    return (
      <>
        <Heading title="กีฬา" />
        <MissingDetail message="ไม่พบชนิดกีฬา" back={base} label="กลับรายการกีฬา" />
      </>
    );
  }
  const divisions = data.divisions.filter((item) => item.sportId === sport.id);
  const venue = data.venues.find((item) => item.id === sport.venueId);
  const bracketMatches = new Set(data.bracket.map((slot) => slot.matchId));
  const bracketDivisions = new Set(
    data.matches.filter((match) => bracketMatches.has(match.id)).map((match) => match.divisionId),
  );
  const [firstDivision] = divisions;
  const featuredBracket = divisions.find((division) => bracketDivisions.has(division.id));
  const query = new URLSearchParams({ sport: sport.id });
  if (divisions.length === 1 && firstDivision) query.set('division', firstDivision.id);
  const pdf =
    publicHttpsUrl(sport.ruleUrl) ??
    (/^data:application\/pdf;base64,[a-z0-9+/=]+$/i.test(sport.ruleUrl)
      ? sport.ruleUrl
      : undefined);
  return (
    <>
      <Heading title={sport.name}>รุ่นและระเบียบการแข่งขัน</Heading>
      <section className="vs-card vs-supporting-panel">
        <h2>ข้อมูลกีฬา</h2>
        <PublicImage
          key={sport.imageUrl}
          src={publicImageSource(sport.imageUrl)}
          className="vs-cover"
        />
        {venue && <p>สนามหลัก · {venue.name}</p>}
        {divisions.length ? (
          <ul aria-label="รุ่นการแข่งขัน">
            {divisions.map((division) => (
              <li key={division.id}>
                {division.name} · {formats[division.format]}
                {divisions.length > 1 && (
                  <div className="vs-actions">
                    <Action
                      href={eventPath(
                        slug,
                        `/schedule?${new URLSearchParams({ sport: sport.id, division: division.id })}`,
                      )}
                    >
                      ตารางของรุ่น {division.name}
                    </Action>
                    <Action
                      href={eventPath(
                        slug,
                        `/results?${new URLSearchParams({ sport: sport.id, division: division.id })}`,
                      )}
                    >
                      ผลของรุ่น {division.name}
                    </Action>
                    {bracketDivisions.has(division.id) && (
                      <Action href={eventPath(slug, `/bracket/${encodeURIComponent(division.id)}`)}>
                        สายของรุ่น {division.name}
                      </Action>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <Empty>ยังไม่มีข้อมูลรุ่นการแข่งขัน</Empty>
        )}
        {sport.description && <p className="vs-muted">{sport.description}</p>}
      </section>
      <section className="vs-card vs-supporting-panel">
        <h2>ระเบียบการแข่งขัน</h2>
        {pdf ? (
          <a
            className="vs-supporting-inline"
            href={pdf}
            download={pdf.startsWith('data:') ? 'competition-rules.pdf' : undefined}
          >
            {sport.name} · PDF
          </a>
        ) : (
          <p className="vs-muted">ยังไม่มีไฟล์ระเบียบการแข่งขัน PDF</p>
        )}
      </section>
      <Action href={eventPath(slug, `/schedule?${query}`)}>เปิดตารางการแข่งขัน</Action>
      {featuredBracket && (
        <Action href={eventPath(slug, `/bracket/${encodeURIComponent(featuredBracket.id)}`)}>
          สายการแข่งขัน
        </Action>
      )}
      <Action href={eventPath(slug, `/results?${query}`)}>ดูผลการแข่งขัน</Action>
      <Action href={base}>กลับรายการกีฬา</Action>
    </>
  );
}
