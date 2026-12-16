import type { ReactNode } from 'react';
import { Heading } from '../public-competition/controls';
import { eventPath } from '../routes';
import { Action } from '../ui';

const developers = ['นายนรงศ์ศักดิ์ ภูมิประเสริฐ', 'นายสมหมาย สุภาวงศ์']; // SRS v1.1.0, document control

export function PublicAbout({ slug, children }: { slug: string; children?: ReactNode }) {
  return (
    <>
      <Heading title="เกี่ยวกับผู้พัฒนา">Versport · Every Sport. Every Scale.</Heading>
      {children}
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
