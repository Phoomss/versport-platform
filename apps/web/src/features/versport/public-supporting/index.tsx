'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ChevronRight,
  Code2,
  Info,
  MapPin,
  Medal,
  Network,
  Newspaper,
  Trophy,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { EventData } from '../contracts';
import { Heading } from '../public-competition/controls';
import { eventPath, publicMore, type ScreenRoute } from '../routes';
import { News } from './news';
import { Sports } from './sports';
import { Teams } from './teams';
import { Venues } from './venues';

const developers = ['นายนรงศ์ศักดิ์ ภูมิประเสริฐ', 'นายสมหมาย สุภาวงศ์']; // SRS v1.1.0, document control

const MORE_META: Record<
  (typeof publicMore)[number][0],
  { Icon: LucideIcon; description: string }
> = {
  bracket: { Icon: Network, description: 'ดูผังประกบคู่และเส้นทางสู่รอบชิงชนะเลิศ' },
  medals: { Icon: Medal, description: 'สรุปอันดับเหรียญทอง เงิน ทองแดง' },
  news: { Icon: Newspaper, description: 'ประกาศสำคัญและข่าวสารจากผู้จัดงาน' },
  sports: { Icon: Trophy, description: 'ชนิดกีฬา รุ่นการแข่งขัน และระเบียบการ' },
  teams: { Icon: Users, description: 'รายชื่อทีมที่เข้าร่วมและโปรแกรมแข่ง' },
  venues: { Icon: MapPin, description: 'สถานที่แข่งขัน พิกัด และแผนที่สนาม' },
  about: { Icon: Info, description: 'ข้อมูลแพลตฟอร์มและทีมผู้พัฒนา' },
};

function About({ slug }: { slug: string }) {
  return (
    <div className="space-y-5">
      <Heading
        title="เกี่ยวกับผู้พัฒนา"
        backHref={eventPath(slug, '/more')}
        backLabel="กลับหน้าเพิ่มเติม"
      >
        Versport · Every Sport. Every Scale.
      </Heading>

      <Card className="space-y-2 border-[#e3e8e1] bg-white p-5 shadow-[0_1px_3px_rgba(17,23,16,0.03)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf1e8] text-[#2c5238]">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111710]">VERSPORT</h2>
            <p className="text-xs font-semibold text-[#2c5238]">
              ระบบบริหารจัดการแข่งขันกีฬาส่วนกลาง
            </p>
          </div>
        </div>
        <p className="pt-1 text-sm text-[#525e55]">
          แพลตฟอร์มบริหารจัดการการแข่งขันกีฬาที่รองรับหลายสถาบัน ตั้งแต่การจัดการสนาม ชนิดกีฬา
          ตารางแข่งขัน บันทึกคะแนนสด ไปจนถึงการประกาศผลและตารางเหรียญรางวัลแบบเรียลไทม์
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {developers.map((name) => (
          <Card
            key={name}
            className="flex items-center gap-3.5 border-[#e3e8e1] bg-white p-5 shadow-[0_1px_3px_rgba(17,23,16,0.03)]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf1e8] text-[#2c5238]">
              <Code2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#111710]">{name}</h2>
              <Badge
                className="mt-1 rounded-full bg-[#f2f6f0] px-2.5 py-0.5 text-xs font-semibold text-[#3f5e4a]"
                lang="en"
              >
                Full-Stack Developer
              </Badge>
              <p className="mt-1 text-xs text-[#525e55]">ทีมพัฒนาโครงการ Versport</p>
            </div>
          </Card>
        ))}
      </div>

      <ShadcnButton
        asChild
        variant="outline"
        className="rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710] shadow-none hover:bg-[#f2f6f0]"
      >
        <Link href={eventPath(slug)}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>กลับหน้าแรกงานกีฬา</span>
        </Link>
      </ShadcnButton>
    </div>
  );
}

function More({ data }: { data: EventData }) {
  const { slug, title, teamLabel } = data.event;
  const bracketIds = new Set(data.bracket.map((item) => item.matchId));
  const divisionId =
    data.matches.find((match) => bracketIds.has(match.id))?.divisionId ?? data.divisions[0]?.id;

  return (
    <div className="space-y-6">
      <Heading title="เพิ่มเติม">{title}</Heading>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {publicMore.map(([key, label]) => {
          if (key === 'bracket' && !divisionId) return null;
          const { Icon, description } = MORE_META[key];
          const href = eventPath(
            slug,
            key === 'bracket' ? `/bracket/${encodeURIComponent(divisionId!)}` : `/${key}`,
          );
          const displayLabel = key === 'teams' && teamLabel !== 'ทีม' ? `ทีม / ${teamLabel}` : label;

          return (
            <Card
              key={key}
              asChild
              className="group border-[#e3e8e1] bg-white shadow-[0_1px_3px_rgba(17,23,16,0.03)] transition-all duration-150 hover:border-[#b7cab2] hover:bg-[#fafcf9] hover:shadow-[0_6px_18px_rgba(17,23,16,0.05)]"
            >
              <Link
                href={href}
                className="flex min-h-[78px] items-center justify-between gap-3.5 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf1e8] text-[#2c5238]"
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-bold text-[#111710] sm:text-base">
                      {displayLabel}
                    </strong>
                    <span className="mt-0.5 block truncate text-xs text-[#525e55]">
                      {description}
                    </span>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[#4a564d] transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Card>
          );
        })}
      </div>

      {/* Platform Shortcuts */}
      <div className="grid grid-cols-1 gap-3 border-t border-[#e5eae3] pt-5 sm:grid-cols-2">
        <ShadcnButton
          asChild
          variant="outline"
          className="justify-between rounded-2xl border-[#d4dbd2] bg-white px-5 text-sm font-semibold text-[#111710] shadow-none hover:bg-[#f2f6f0]"
        >
          <Link href="/">
            <span className="inline-flex items-center gap-2">
              <ArrowLeft className="h-4 w-4 text-[#2c5238]" aria-hidden="true" />
              เลือกงานกีฬาอื่น
            </span>
            <ChevronRight className="h-4 w-4 text-[#4a564d]" aria-hidden="true" />
          </Link>
        </ShadcnButton>
        <ShadcnButton
          asChild
          variant="outline"
          className="justify-between rounded-2xl border-[#d4dbd2] bg-white px-5 text-sm font-semibold text-[#111710] shadow-none hover:bg-[#f2f6f0]"
        >
          <Link href="/login">
            <span className="inline-flex items-center gap-2">
              <User className="h-4 w-4 text-[#2c5238]" aria-hidden="true" />
              เข้าสู่ระบบเจ้าหน้าที่
            </span>
            <ChevronRight className="h-4 w-4 text-[#4a564d]" aria-hidden="true" />
          </Link>
        </ShadcnButton>
      </div>
    </div>
  );
}

export function PublicSupporting({
  route,
  data,
  real = false,
}: {
  route: ScreenRoute;
  data: EventData;
  real?: boolean;
}) {
  const props = { data, resourceId: route.resourceId };
  const content = {
    news: <News {...props} real={real} />,
    sports: <Sports {...props} />,
    teams: <Teams {...props} />,
    venues: <Venues {...props} />,
    about: <About slug={data.event.slug} />,
    more: <More data={data} />,
  };
  return Object.hasOwn(content, route.section)
    ? content[route.section as keyof typeof content]
    : null;
}
