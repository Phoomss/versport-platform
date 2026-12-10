import type { EventData } from '../contracts';
import { Heading } from '../public-competition/controls';
import { eventPath, publicMore, type ScreenRoute } from '../routes';
import { Action } from '../ui';
import { News } from './news';
import { Sports } from './sports';
import { Teams } from './teams';
import { Venues } from './venues';

const developers = ['นายนรงศ์ศักดิ์ ภูมิประเสริฐ', 'นายสมหมาย สุภาวงศ์']; // SRS v1.1.0, document control

function About({ slug }: { slug: string }) {
  return (
    <>
      <Heading title="เกี่ยวกับผู้พัฒนา">Versport · Every Sport. Every Scale.</Heading>
      <section className="vs-card vs-supporting-panel">
        <h2 className="vs-about-brand">VERSPORT</h2>
        <p>
          <strong>ระบบบริหารจัดการแข่งขันกีฬาส่วนกลาง</strong>
        </p>
        <p className="vs-muted">รองรับการจัดการแข่งขันหลายสถาบัน</p>
      </section>
      {developers.map((name) => (
        <section className="vs-card vs-supporting-panel" key={name}>
          <h2>{name}</h2>
          <p lang="en">Full-Stack Developer</p>
          <p>ทีมพัฒนาโครงการ Versport</p>
        </section>
      ))}
      <Action href={eventPath(slug)}>กลับหน้าแรก</Action>
    </>
  );
}

function More({ data }: { data: EventData }) {
  const { slug, title, teamLabel } = data.event;
  const bracketIds = new Set(data.bracket.map((item) => item.matchId));
  const divisionId = data.matches.find((match) => bracketIds.has(match.id))?.divisionId;
  return (
    <>
      <Heading title="เพิ่มเติม">{title}</Heading>
      {publicMore.map(([key, label]) =>
        key === 'bracket' && !divisionId ? null : (
          <Action
            key={key}
            href={eventPath(
              slug,
              key === 'bracket' ? `/bracket/${encodeURIComponent(divisionId!)}` : `/${key}`,
            )}
          >
            {key === 'teams' && teamLabel !== 'ทีม' ? `ทีม / ${teamLabel}` : label}
          </Action>
        ),
      )}
      <Action href="/">เลือกงานกีฬาอื่น</Action>
      <Action href="/login">เข้าสู่ระบบเจ้าหน้าที่</Action>
    </>
  );
}

export function PublicSupporting({ route, data }: { route: ScreenRoute; data: EventData }) {
  const props = { data, resourceId: route.resourceId };
  const content = {
    news: <News {...props} />,
    sports: <Sports {...props} />,
    teams: <Teams {...props} />,
    venues: <Venues {...props} />,
    about: <About slug={data.event.slug} />,
    more: <More data={data} />,
  };
  return (
    <div className="vs-supporting">
      {Object.hasOwn(content, route.section) && content[route.section as keyof typeof content]}
    </div>
  );
}
