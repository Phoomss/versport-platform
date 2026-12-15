'use client';

import Link from 'next/link';
import {
  Archive,
  CheckCircle2,
  FileEdit,
  Settings,
  Trophy,
} from 'lucide-react';
import { useState, type FormEvent, type ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthMode } from '../auth/provider';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, FormField, Input, Select } from '../primitives';
import { eventPath as tenantEventPath } from '../routes';
import { Action, dateLabel, ErrorNotice, Notice } from '../ui';
import {
  mockEventTransitions,
  PlatformError,
  realEventTransitions,
  type EventStatus,
  type PlatformEvent,
  type PlatformSnapshot,
  type SuperAdminAdapter,
} from './contracts';
import {
  ConfirmChange,
  formText,
  usePlatformSubmission,
  useRecordList,
} from './controls';

const eventsPath = '/super-admin/events';
const eventPath = (id: string) => `${eventsPath}/${encodeURIComponent(id)}`;
const statusLabels: Record<EventStatus, string> = {
  draft: 'Draft',
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
  archived: 'Archived',
};
const statusTones: Record<EventStatus, 'neutral' | 'warning' | 'live' | 'danger' | 'finished'> = {
  draft: 'neutral',
  pending: 'warning',
  active: 'live',
  suspended: 'danger',
  archived: 'finished',
};
const visibilityLabel = (event: PlatformEvent) => (event.isPublic ? 'สาธารณะ' : 'ภายใน');
const quantity = (event: PlatformEvent) =>
  [
    ['สนาม', event.counts.venues],
    ['กีฬา', event.counts.sports],
    ['รุ่นการแข่งขัน', event.counts.divisions],
    ['ทีม', event.counts.teams],
    ['แมตช์', event.counts.matches],
  ] as const;

function administrators(data: PlatformSnapshot, eventId: string) {
  return data.users.filter((user) =>
    user.memberships.some(
      (member) => member.eventId === eventId && member.role === 'event_admin' && member.isActive,
    ),
  );
}

export function EventList({ data }: { data: PlatformSnapshot }) {
  const mode = useAuthMode();
  const visibleStatuses =
    mode === 'real'
      ? Object.entries(statusLabels)
      : (['draft', 'active', 'archived'] as const).map((key) => [key, statusLabels[key]] as const);
  const list = useRecordList(
    data.events,
    (event, search, [status, visibility]) =>
      (!status || event.status === status) &&
      (!visibility || String(event.isPublic) === visibility) &&
      [event.name, event.slug, event.institutionName].some((value) =>
        value.toLowerCase().includes(search),
      ),
  );
  const activeStatusFilter = list.filters[0] ?? '';
  const hasFilters = Boolean(list.search || list.filters[0] || list.filters[1]);

  return (
    <>
      <StatStrip
        label="สรุปจำนวนงานกีฬาตามสถานะ"
        items={[
          {
            key: 'all',
            label: 'งานกีฬาทั้งหมด',
            value: data.events.length,
            caption: 'รายการทั้งหมด',
            icon: Trophy,
            tone: 'default',
            active: activeStatusFilter === '',
            onClick: () => list.changeFilter(0, ''),
          },
          {
            key: 'active',
            label: 'เปิดใช้งานอยู่',
            value: data.events.filter((e) => e.status === 'active').length,
            caption: 'Active',
            icon: CheckCircle2,
            tone: 'live',
            active: activeStatusFilter === 'active',
            onClick: () => list.changeFilter(0, activeStatusFilter === 'active' ? '' : 'active'),
          },
          {
            key: 'draft',
            label: 'ฉบับร่าง',
            value: data.events.filter((e) => e.status === 'draft').length,
            caption: 'Draft',
            icon: FileEdit,
            tone: 'default',
            active: activeStatusFilter === 'draft',
            onClick: () => list.changeFilter(0, activeStatusFilter === 'draft' ? '' : 'draft'),
          },
          {
            key: 'archived',
            label: 'เก็บถาวร',
            value: data.events.filter((e) => e.status === 'archived').length,
            caption: 'Archived',
            icon: Archive,
            tone: 'finished',
            active: activeStatusFilter === 'archived',
            onClick: () => list.changeFilter(0, activeStatusFilter === 'archived' ? '' : 'archived'),
          },
        ]}
      />

      <TableCard>
        <TableToolbar
          countText={
            <span className="flex items-center gap-2.5">
              <span>แสดง {list.total} รายการ</span>
              {hasFilters && (
                <button
                  type="button"
                  className="text-xs font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                  onClick={() => {
                    list.changeSearch('');
                    list.changeFilter(0, '');
                    list.changeFilter(1, '');
                  }}
                >
                  ล้างตัวกรอง
                </button>
              )}
            </span>
          }
        >
          <SearchField
            label="ค้นหางานกีฬา"
            placeholder="ค้นหางานกีฬา... (ชื่องาน, slug หรือสถาบัน...)"
            value={list.search}
            onChange={list.changeSearch}
          />
          <Select
            aria-label="สถานะงาน"
            className="w-auto min-w-[148px]"
            value={list.filters[0] ?? ''}
            onChange={(e) => list.changeFilter(0, e.target.value)}
          >
            <option value="">สถานะ: ทั้งหมด</option>
            {visibleStatuses.map(([key, label]) => (
              <option key={key} value={key}>
                สถานะ: {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="การมองเห็น"
            className="w-auto min-w-[158px]"
            value={list.filters[1] ?? ''}
            onChange={(e) => list.changeFilter(1, e.target.value)}
          >
            <option value="">การมองเห็น: ทั้งหมด</option>
            <option value="true">การมองเห็น: สาธารณะ</option>
            <option value="false">การมองเห็น: ภายใน</option>
          </Select>
        </TableToolbar>

        {list.rows.length ? (
          <div className="vs-sa-records">
            <div
              className="vs-sa-record vs-sa-columns border-b border-border bg-muted/30 px-5 py-3 text-xs font-semibold text-muted-foreground"
              aria-hidden="true"
            >
              <span>งาน / Slug</span>
              <span>สถาบัน / ผู้ดูแล</span>
              <span>สถานะ</span>
              <span className="text-right">การดำเนินการ</span>
            </div>
            <ul className="divide-y divide-border">
              {list.rows.map((event) => (
                <li
                  className="vs-sa-record px-5 py-4 transition-colors hover:bg-muted/20"
                  key={event.id}
                >
                  <div>
                    <strong className="text-[0.94rem] font-semibold text-foreground">
                      {event.name}
                    </strong>
                    <small className="text-xs text-muted-foreground">{event.slug}</small>
                  </div>
                  <div>
                    <span className="text-sm text-foreground">{event.institutionName}</span>
                    <small className="text-xs text-muted-foreground">
                      {event.status === 'archived'
                        ? 'อ่านอย่างเดียว'
                        : administrators(data, event.id)
                            .map((user) => user.username)
                            .join(', ') || 'ยังไม่มี Event Admin'}
                    </small>
                  </div>
                  <div className="grid justify-items-start gap-1">
                    <StatusDotBadge status={statusTones[event.status]}>
                      {statusLabels[event.status]}
                    </StatusDotBadge>
                    <small className="text-xs text-muted-foreground">
                      {visibilityLabel(event)}
                    </small>
                  </div>
                  <div className="vs-sa-row-actions sm:justify-end">
                    <Link
                      className="inline-flex min-h-[38px] items-center rounded-lg px-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground"
                      href={eventPath(event.id)}
                      aria-label={`ดูรายละเอียด ${event.name}`}
                    >
                      ดูรายละเอียด
                    </Link>
                    {mode === 'real' && (
                      <Link
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-accent/70"
                        href={tenantEventPath(event.slug, '/manage')}
                        aria-label={`จัดการงาน ${event.name}`}
                      >
                        <Settings size={14} aria-hidden="true" />
                        จัดการ
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={Trophy}
              title="ไม่พบงานกีฬาตามตัวกรอง"
              description="ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองสถานะเพื่อดูรายการทั้งหมด"
            />
          </div>
        )}

        <TableFooter
          page={list.page}
          totalPages={list.totalPages}
          totalItems={list.total}
          onPrev={() => list.setPage(Math.max(1, list.page - 1))}
          onNext={() => list.setPage(Math.min(list.totalPages, list.page + 1))}
        />
      </TableCard>
    </>
  );
}

type EventProps = {
  data: PlatformSnapshot;
  adapter: SuperAdminAdapter;
  refresh: () => Promise<void>;
};

export function EventForm({
  data,
  adapter,
  refresh,
  clone,
  onCancel,
}: EventProps & {
  clone: boolean;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const mode = useAuthMode();
  const submission = usePlatformSubmission();
  const [sourceId, setSourceId] = useState(data.events[0]?.id ?? '');
  const source = clone ? data.events.find((event) => event.id === sourceId) : undefined;
  const fields = (name: string, label: string, child: ReactElement) => (
    <FormField
      label={label}
      error={submission.error?.field === name ? submission.error.message : undefined}
    >
      {child}
    </FormField>
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const input = {
      name: formText(form, 'name'),
      slug: formText(form, 'slug'),
      institutionName: formText(form, 'institutionName'),
      ...(mode === 'real' ? { description: formText(form, 'description') || null } : {}),
      teamLabel: formText(form, 'teamLabel'),
      isPublic: form.get('visibility') === 'public',
      startDate: formText(form, 'startDate') || null,
      endDate: formText(form, 'endDate') || null,
      initialEventAdminUserId: formText(form, 'initialEventAdminUserId') || undefined,
    };
    void submission.run(
      async () => {
        for (const field of ['startDate', 'endDate']) {
          const date = element.elements.namedItem(field);
          if (date instanceof HTMLInputElement && date.validity.badInput) {
            throw new PlatformError('วันที่ไม่ถูกต้อง', field);
          }
        }
        if (!clone && !input.initialEventAdminUserId)
          throw new PlatformError('เลือก Event Admin เริ่มต้น', 'initialEventAdminUserId');
        if (clone && !source) throw new PlatformError('เลือกงานต้นแบบ', 'eventId');
        const created = source
          ? (
              await adapter.cloneEvent(source.id, {
                ...input,
                includeVenues: form.has('includeVenues'),
                includeSportsAndDivisions: form.has('includeSportsAndDivisions'),
                includeTheme: form.has('includeTheme'),
              })
            ).event
          : await adapter.createEvent(input);
        await refresh();
        return created;
      },
      (created) => router.push(eventPath(created.id) + '?created=1'),
    );
  }

  return (
    <form className="vs-card vs-stack" onSubmit={submit} noValidate>
      {submission.error && <ErrorNotice error={submission.error} />}
      <fieldset className="vs-sa-fieldset vs-stack" disabled={submission.pending}>
        {clone &&
          fields(
            'eventId',
            'งานต้นแบบ',
            <Select
              className="vs-sa-single-input"
              value={sourceId}
              onChange={(event) => setSourceId(event.target.value)}
              required
            >
              <option value="" disabled>
                เลือกงานต้นแบบ
              </option>
              {data.events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </Select>,
          )}
        <div className="vs-form-grid vs-sa-form-grid">
          {fields('name', 'ชื่องาน', <Input name="name" required maxLength={255} />)}
          {fields(
            'slug',
            'Slug',
            <Input
              name="slug"
              required
              maxLength={64}
              placeholder="เช่น npru-games-2569"
              autoCapitalize="none"
              spellCheck={false}
            />,
          )}
          {fields(
            'institutionName',
            'ชื่อสถาบัน',
            <Input
              name="institutionName"
              defaultValue={source?.institutionName}
              key={sourceId}
              required
              maxLength={255}
            />,
          )}
          {fields(
            'teamLabel',
            'คำเรียกทีม',
            <Input
              name="teamLabel"
              defaultValue={source?.teamLabel ?? 'ทีม'}
              key={sourceId}
              required
              maxLength={100}
            />,
          )}
          {fields('startDate', 'วันเริ่มต้น', <Input name="startDate" type="date" />)}
          {fields('endDate', 'วันสิ้นสุด', <Input name="endDate" type="date" />)}
          <FormField label="การมองเห็น">
            <Select
              name="visibility"
              defaultValue={source?.isPublic ? 'public' : 'private'}
              key={sourceId}
            >
              <option value="private">ภายใน</option>
              <option value="public">สาธารณะ</option>
            </Select>
          </FormField>
          {fields(
            'initialEventAdminUserId',
            'Event Admin เริ่มต้น',
            <Select name="initialEventAdminUserId" required={!clone}>
              <option value="">{clone ? 'ยังไม่แต่งตั้ง' : 'เลือกบัญชีที่เปิดใช้งานแล้ว'}</option>
              {data.users
                .filter((user) => user.isActive)
                .map((user) => (
                  <option value={user.id} key={user.id}>
                    {user.email}
                  </option>
                ))}
            </Select>,
          )}
        </div>
        {mode === 'real' && (
          <FormField label="คำอธิบายงานกีฬา (ไม่บังคับ)">
            <textarea
              name="description"
              rows={2}
              maxLength={5000}
              placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับการแข่งขัน"
            />
          </FormField>
        )}
        {clone && (
          <fieldset className="vs-sa-fieldset vs-sa-options">
            <legend>โครงสร้างที่ต้องการคัดลอก</legend>
            <label>
              <Input type="checkbox" name="includeVenues" defaultChecked /> สนาม
            </label>
            <label>
              <Input type="checkbox" name="includeSportsAndDivisions" defaultChecked /> กีฬา รุ่น
              และกติกา
            </label>
            <label>
              <Input type="checkbox" name="includeTheme" defaultChecked /> ธีมงาน
            </label>
            <p className="vs-muted">งานใหม่จะเริ่มโดยไม่มีนักกีฬา ผลการแข่งขัน คะแนน หรือสมาชิกจากงานต้นแบบ</p>
          </fieldset>
        )}
        <div className="vs-actions vs-sa-actions">
          <Button primary type="submit">
            {submission.pending
              ? 'กำลังบันทึก…'
              : mode === 'real'
                ? clone
                  ? 'โคลนงาน'
                  : 'สร้างงาน'
                : clone
                  ? 'โคลนงาน (จำลอง)'
                  : 'สร้างงาน (จำลอง)'}
          </Button>
          {onCancel ? (
            <Button onClick={onCancel}>ยกเลิก</Button>
          ) : (
            <Action href={eventsPath}>ยกเลิก</Action>
          )}
        </div>
      </fieldset>
    </form>
  );
}

const changeLabels: Record<EventStatus, string> = {
  draft: 'ส่งกลับเป็นฉบับร่าง',
  pending: 'ส่งรออนุมัติ',
  active: 'เปิดใช้งานงานกีฬา',
  suspended: 'ระงับงานชั่วคราว',
  archived: 'เก็บถาวรงานกีฬา',
};
const changeSuccessLabels: Record<EventStatus, string> = {
  draft: 'ส่งกลับเป็นฉบับร่างแล้ว',
  pending: 'เปลี่ยนสถานะเป็นรออนุมัติแล้ว',
  active: 'เปิดใช้งานงานกีฬาแล้ว',
  suspended: 'ระงับงานกีฬาชั่วคราวแล้ว',
  archived: 'เก็บถาวรงานกีฬาแล้ว',
};
const changeWarnings: Record<EventStatus, string> = {
  draft: 'งานจะกลับเป็นฉบับร่างและยังไม่เปิดให้เข้าชมสาธารณะ',
  pending: 'งานจะอยู่ในสถานะรออนุมัติและเปิดให้อ่านอย่างเดียวจนกว่าจะเปิดใช้งาน',
  active: 'งานจะเปิดให้เข้าชมตามการมองเห็นที่ตั้งไว้',
  suspended: 'งานจะถูกระงับชั่วคราว ผู้ดูแลงานไม่สามารถแก้ไขข้อมูลได้จนกว่าจะเปิดใช้งานอีกครั้ง',
  archived: 'งานจะเป็นแบบอ่านอย่างเดียวถาวร ข้อมูลการแข่งขันจะยังอยู่',
};
export function EventDetail({
  data,
  adapter,
  refresh,
  event,
  created,
}: EventProps & {
  event: PlatformEvent;
  created: boolean;
}) {
  const mode = useAuthMode();
  const [next, setNext] = useState<EventStatus>();
  const [success, setSuccess] = useState('');
  const summary = data.cloneSummaries[event.id];
  const admins = administrators(data, event.id);
  const transitions = (mode === 'real' ? realEventTransitions : mockEventTransitions)[event.status];
  return (
    <section className="vs-card vs-stack">
      {(success || created) && (
        <Notice kind="success">
          {success ||
            (mode === 'real'
              ? summary
                ? 'โคลนงานสำเร็จ'
                : 'สร้างงานสำเร็จ'
              : summary
                ? 'โคลนงานสำเร็จ (จำลอง)'
                : 'สร้างงานสำเร็จ (จำลอง)')}
        </Notice>
      )}
      {event.status === 'archived' && (
        <Notice kind="warning">
          อ่านอย่างเดียว · เก็บข้อมูลการแข่งขันไว้ การแสดงผลสาธารณะขึ้นกับการมองเห็นของงาน
        </Notice>
      )}
      {event.status === 'suspended' && (
        <Notice kind="warning">งานนี้ถูกระงับชั่วคราว · พื้นที่จัดการเปิดให้อ่านอย่างเดียว</Notice>
      )}
      <h2>ข้อมูลงานกีฬา</h2>
      <dl className="vs-sa-details">
        <div>
          <dt>Slug</dt>
          <dd>{event.slug}</dd>
        </div>
        <div>
          <dt>สถาบัน</dt>
          <dd>{event.institutionName}</dd>
        </div>
        <div>
          <dt>คำเรียกทีม</dt>
          <dd>{event.teamLabel}</dd>
        </div>
        <div>
          <dt>การมองเห็น</dt>
          <dd>{visibilityLabel(event)}</dd>
        </div>
        <div>
          <dt>วันเริ่มต้น</dt>
          <dd>{dateLabel(event.startDate)}</dd>
        </div>
        <div>
          <dt>วันสิ้นสุด</dt>
          <dd>{dateLabel(event.endDate)}</dd>
        </div>
        <div>
          <dt>Event Admin</dt>
          <dd>{admins.map((user) => user.email).join(', ') || 'ยังไม่มีผู้ดูแล'}</dd>
        </div>
      </dl>
      {mode === 'real' && (
        <section className="vs-stack" aria-label="สถิติข้อมูลในงาน">
          <h2>ภาพรวมข้อมูลในงาน</h2>
          <ul className="vs-sa-counts">
            {quantity(event).map(([label, count]) => (
              <li key={label}>
                {label} {count}
              </li>
            ))}
          </ul>
        </section>
      )}
      {summary && (
        <section className="vs-stack" aria-label="สรุปการโคลน">
          <h2>สรุปการโคลน</h2>
          <p>งานต้นแบบ {data.events.find((item) => item.id === summary.sourceEventId)?.name}</p>
          <ul className="vs-sa-counts">
            {quantity(event).map(([label, count]) => (
              <li key={label}>
                {label} {count}
              </li>
            ))}
            <li>ธีมงาน: {summary.themeCopied ? 'คัดลอกแล้ว' : 'ใช้ธีมเริ่มต้น'}</li>
          </ul>
          <p>นักกีฬา ผลการแข่งขัน คะแนน และสมาชิกจากงานต้นแบบไม่ถูกคัดลอก</p>
        </section>
      )}
      {event.status === 'draft' && <Notice kind="warning">งานฉบับร่างยังไม่เปิดให้เข้าชมสาธารณะ</Notice>}
      <div className="vs-actions vs-sa-actions">
        {transitions.map((status: EventStatus) => (
          <Button key={status} primary={status === 'active'} onClick={() => setNext(status)}>
            {changeLabels[status]}
          </Button>
        ))}
        {mode === 'real' && (
          <Action href={tenantEventPath(event.slug, '/manage')}>เปิดพื้นที่จัดการงาน</Action>
        )}
        <Action href={eventsPath}>กลับรายการงาน</Action>
      </div>
      {next && (
        <ConfirmChange
          title={`ยืนยัน${changeLabels[next]}`}
          reasonMax={1000}
          onClose={() => setNext(undefined)}
          onConfirm={async (reason) => {
            await adapter.updateEventStatus(event.id, { status: next, reason });
            await refresh();
          }}
          onSuccess={() => {
            setSuccess(changeSuccessLabels[next]);
            setNext(undefined);
          }}
        >
          <p>
            {event.name} · {statusLabels[event.status]} → {statusLabels[next]}
          </p>
          <Notice kind="warning">{changeWarnings[next]}</Notice>
        </ConfirmChange>
      )}
    </section>
  );
}

export function eventSubtitle(event: PlatformEvent) {
  return `${event.slug} · ${statusLabels[event.status]}`;
}
