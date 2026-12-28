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
import type { PublishedEvent } from '../public-event-profile';
import { Heading } from '../public-competition/controls';
import { eventPath, publicMore, type ScreenRoute } from '../routes';
import { News } from './news';
import { Sports } from './sports';
import { Teams } from './teams';
import { Venues } from './venues';

const developers = ['นายนรงศ์ศักดิ์ ภูมิประเสริฐ', 'นายสมหมาย สุภาวงศ์']; // SRS v1.1.0, document control

const MORE_META: Record<(typeof publicMore)[number][0], { Icon: LucideIcon; description: string }> =
  {
    bracket: { Icon: Network, description: 'ดูผังประกบคู่และเส้นทางสู่รอบชิงชนะเลิศ' },
    medals: { Icon: Medal, description: 'สรุปอันดับเหรียญทอง เงิน ทองแดง' },
    news: { Icon: Newspaper, description: 'ประกาศสำคัญและข่าวสารจากผู้จัดงาน' },
    sports: { Icon: Trophy, description: 'ชนิดกีฬา รุ่นการแข่งขัน และระเบียบการ' },
    teams: { Icon: Users, description: 'รายชื่อทีมที่เข้าร่วมและโปรแกรมแข่ง' },
    venues: { Icon: MapPin, description: 'สถานที่แข่งขัน พิกัด และแผนที่สนาม' },
    about: { Icon: Info, description: 'ข้อมูลแพลตฟอร์มและทีมผู้พัฒนา' },
  };

const calendarDate = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

function EventDetails({ event }: { event: PublishedEvent }) {
  const registrationDate = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: event.timezone,
  });
  const dates = [
    ['วันเริ่มงาน', event.startsAt, calendarDate],
    ['วันสิ้นสุดงาน', event.endsAt, calendarDate],
    ['เปิดรับสมัคร', event.registrationOpenAt, registrationDate],
    ['ปิดรับสมัคร', event.registrationCloseAt, registrationDate],
  ] as const;

  return (
    <Card
      asChild
      className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere] sm:p-6"
    >
      <section>
        <h2 className="text-lg font-extrabold tracking-tight text-foreground">ข้อมูลงานกีฬา</h2>
        {event.description && (
          <p className="text-sm leading-relaxed text-muted-foreground">{event.description}</p>
        )}
        <dl className="grid gap-2 text-sm">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 [overflow-wrap:anywhere]">
            <dt className="font-semibold text-foreground">สถาบัน</dt>
            <dd className="text-muted-foreground">{event.institution}</dd>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 [overflow-wrap:anywhere]">
            <dt className="font-semibold text-foreground">สถานะงาน</dt>
            <dd className="text-muted-foreground">
              {event.status === 'archived' ? 'เก็บถาวร' : 'เปิดเผยสาธารณะ'}
            </dd>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 [overflow-wrap:anywhere]">
            <dt className="font-semibold text-foreground">ชื่อเรียกทีม</dt>
            <dd className="text-muted-foreground">{event.teamLabel}</dd>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 [overflow-wrap:anywhere]">
            <dt className="font-semibold text-foreground">เขตเวลา</dt>
            <dd className="text-muted-foreground">{event.timezone}</dd>
          </div>
          {dates.map(
            ([label, value, formatter]) =>
              value && (
                <div
                  key={label}
                  className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2 [overflow-wrap:anywhere]"
                >
                  <dt className="font-semibold text-foreground">{label}</dt>
                  <dd className="text-muted-foreground">
                    <time dateTime={value}>{formatter.format(new Date(value))}</time>
                  </dd>
                </div>
              ),
          )}
        </dl>
      </section>
    </Card>
  );
}

function About({ slug, event }: { slug: string; event?: PublishedEvent }) {
  return (
    <div className="space-y-5">
      {event && <EventDetails event={event} />}
      <Heading
        title="เกี่ยวกับผู้พัฒนา"
        backHref={eventPath(slug, '/more')}
        backLabel="กลับหน้าเพิ่มเติม"
      >
        Versport · Every Sport. Every Scale.
      </Heading>

      <Card className="space-y-2 border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-foreground">VERSPORT</h2>
            <p className="text-xs font-semibold text-accent-foreground">
              ระบบบริหารจัดการแข่งขันกีฬาส่วนกลาง
            </p>
          </div>
        </div>
        <p className="pt-1 text-sm text-muted-foreground">
          แพลตฟอร์มบริหารจัดการการแข่งขันกีฬาที่รองรับหลายสถาบัน ตั้งแต่การจัดการสนาม ชนิดกีฬา ตารางแข่งขัน
          บันทึกคะแนนสด ไปจนถึงการประกาศผลและตารางเหรียญรางวัลแบบเรียลไทม์
        </p>
      </Card>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {developers.map((name) => (
          <Card key={name} className="flex items-center gap-3.5 border-border bg-card p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Code2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-foreground">{name}</h2>
              <Badge
                className="mt-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground"
                lang="en"
              >
                Full-Stack Developer
              </Badge>
              <p className="mt-1 text-xs text-muted-foreground">ทีมพัฒนาโครงการ Versport</p>
            </div>
          </Card>
        ))}
      </div>

      <ShadcnButton
        asChild
        variant="outline"
        className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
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
          const displayLabel =
            key === 'sports' && data.sports.some((sport) => sport.competitionTrack === 'academic')
              ? 'กีฬาและทักษะวิชาการ'
              : key === 'teams' && teamLabel !== 'ทีม'
                ? `ทีม / ${teamLabel}`
                : label;

          return (
            <Card
              key={key}
              asChild
              className="group border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:bg-accent/40 hover:shadow-md"
            >
              <Link
                href={href}
                className="flex min-h-[78px] items-center justify-between gap-3.5 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-bold text-foreground sm:text-base">
                      {displayLabel}
                    </strong>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {description}
                    </span>
                  </div>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Card>
          );
        })}
      </div>

      {/* Platform Shortcuts */}
      <div className="grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-2">
        <ShadcnButton
          asChild
          variant="outline"
          className="justify-between rounded-2xl border-border bg-card px-5 text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href="/">
            <span className="inline-flex items-center gap-2">
              <ArrowLeft className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
              เลือกงานกีฬาอื่น
            </span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </Link>
        </ShadcnButton>
        <ShadcnButton
          asChild
          variant="outline"
          className="justify-between rounded-2xl border-border bg-card px-5 text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href="/login">
            <span className="inline-flex items-center gap-2">
              <User className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
              เข้าสู่ระบบเจ้าหน้าที่
            </span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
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
  publishedEvent,
}: {
  route: ScreenRoute;
  data: EventData;
  real?: boolean;
  publishedEvent?: PublishedEvent;
}) {
  const props = { data, resourceId: route.resourceId };
  const content = {
    news: <News {...props} real={real} />,
    sports: <Sports {...props} />,
    teams: <Teams {...props} />,
    venues: <Venues {...props} />,
    about: <About slug={data.event.slug} event={publishedEvent} />,
    more: <More data={data} />,
  };
  return Object.hasOwn(content, route.section)
    ? content[route.section as keyof typeof content]
    : null;
}
