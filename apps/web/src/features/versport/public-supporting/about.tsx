import Link from 'next/link';
import type { ReactNode } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heading } from '../public-competition/controls';
import { eventPath } from '../routes';

const developers = ['นายนรงศ์ศักดิ์ ภูมิประเสริฐ', 'นายสมหมาย สุภาวงศ์']; // SRS v1.1.0, document control

export function PublicAbout({ slug, children }: { slug: string; children?: ReactNode }) {
  return (
    <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
      <Heading title="เกี่ยวกับผู้พัฒนา">Versport · Every Sport. Every Scale.</Heading>
      {children}
      <Card
        asChild
        className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
      >
        <section>
          <h2 className="text-[1.75rem] font-semibold leading-[2.375rem] text-accent-foreground">
            VERSPORT
          </h2>
          <p className="m-0 text-sm text-foreground">
            <strong>ระบบบริหารจัดการแข่งขันกีฬาส่วนกลาง</strong>
          </p>
          <p className="m-0 text-sm text-muted-foreground">รองรับการจัดการแข่งขันหลายสถาบัน</p>
        </section>
      </Card>
      {developers.map((name) => (
        <Card
          asChild
          key={name}
          className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
        >
          <section>
            <h2 className="text-base font-bold text-foreground">{name}</h2>
            <p className="m-0 text-sm text-foreground" lang="en">
              Full-Stack Developer
            </p>
            <p className="m-0 text-sm text-muted-foreground">ทีมพัฒนาโครงการ Versport</p>
          </section>
        </Card>
      ))}
      <ShadcnButton
        asChild
        variant="outline"
        className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
      >
        <Link href={eventPath(slug)}>กลับหน้าแรก</Link>
      </ShadcnButton>
    </div>
  );
}
