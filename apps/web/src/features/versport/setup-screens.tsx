'use client';

import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import {
  AdapterError,
  type Entity,
  type ManagementData,
  type SetupKind,
  type SetupRecords,
  type SportEvent,
  type VersportAdapter,
} from './contracts';
import { eventPath, type ScreenRoute } from './routes';
import {
  Action,
  dateLabel,
  Empty,
  ErrorNotice,
  Field,
  Modal,
  Notice,
  RecordLink,
  Share,
} from './ui';
import { readDemoFile } from './theme-studio';

type Option = readonly [string, string];
type FieldSpec = {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'email' | 'date' | 'checkbox' | 'multi' | 'pdf' | 'image';
  options?: Option[];
  optional?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
};
type FormRecord = Record<string, unknown>;
const slugPattern = '[a-z0-9]+(-[a-z0-9]+)*';
const fileTypes = {
  pdf: ['application/pdf'],
  image: ['image/png', 'image/jpeg', 'image/webp'],
};
const asOptions = (rows: Entity[]): Option[] => rows.map((item) => [item.id, item.name]);
const lookup = (rows: Entity[], id: string) => rows.find((item) => item.id === id)?.name ?? '—';
const textValue = (record: FormRecord, key: string) => String(record[key] ?? '').trim();
const label = (name: string, text: string, extra: Partial<FieldSpec> = {}): FieldSpec => ({
  name,
  label: text,
  ...extra,
});
const name = (text: string) => label('name', text);
const slug = label('slug', 'Slug', { pattern: slugPattern });
const boolean = (key: string, title: string) => label(key, title, { type: 'checkbox' });
const select = (key: string, title: string, options: Option[], optional = false) =>
  label(key, title, { options, optional });
const named = (record: FormRecord) => ({
  id: textValue(record, 'id'),
  name: textValue(record, 'name'),
});
const fromBangkok = (value: string) => (value ? new Date(`${value}+07:00`).toISOString() : '');
export function bangkokInput(value?: string | null) {
  if (!value) return '';
  const fields = new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Asia/Bangkok',
  })
    .format(new Date(value))
    .split(' ');
  return fields.join('T');
}

export function SelectField({
  label: title,
  options,
  value,
  onChange,
  optional = false,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  optional?: boolean;
}) {
  return (
    <Field label={title}>
      <select value={value} onChange={(event) => onChange(event.target.value)} required={!optional}>
        <option value="">{optional ? 'ไม่ระบุ' : 'เลือก'}</option>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </Field>
  );
}

interface Editor<K extends SetupKind> {
  kind: K;
  caption: string;
  fields: FieldSpec[];
  defaults?: FormRecord;
  summarize: (record: SetupRecords[K]) => string;
  parse: (record: FormRecord) => SetupRecords[K];
}

interface EditorProps<K extends SetupKind> {
  spec: Editor<K>;
  rows: SetupRecords[K][];
  adapter: VersportAdapter;
  slug: string;
  refresh: () => Promise<void>;
  readOnly?: boolean;
  initial?: SetupRecords[K] | 'new';
  openHref?: (record: SetupRecords[K]) => string;
  createHref?: string;
  afterSave?: string;
  extra?: (record: SetupRecords[K]) => React.ReactNode;
}

function RecordEditor<K extends SetupKind>({
  spec,
  rows,
  adapter,
  slug: eventSlug,
  refresh,
  readOnly,
  initial,
  openHref,
  createHref,
  afterSave,
  extra,
}: EditorProps<K>) {
  const router = useRouter();
  const [editing, setEditing] = useState(initial);
  const [confirm, setConfirm] = useState<SetupRecords[K]>();
  const [feedback, setFeedback] = useState('');
  const previous: FormRecord = editing && editing !== 'new' ? { ...editing } : {};
  function selectRecord(record?: SetupRecords[K] | 'new') {
    setEditing(record);
    setFeedback('');
    save.reset();
  }
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const values: FormRecord = {
        ...spec.defaults,
        id: editing && editing !== 'new' ? editing.id : crypto.randomUUID(),
      };
      for (const field of spec.fields) {
        const raw = form.get(field.name);
        if (field.type === 'checkbox') values[field.name] = raw === 'on';
        else if (field.type === 'multi') values[field.name] = form.getAll(field.name).map(String);
        else if (field.type === 'pdf' || field.type === 'image') {
          values[field.name] =
            raw instanceof File && raw.name
              ? await readDemoFile(raw, fileTypes[field.type])
              : (previous[field.name] ?? '');
        } else if (field.type === 'number')
          values[field.name] = raw === '' ? undefined : Number(raw);
        else if (field.type === 'date') values[field.name] = fromBangkok(String(raw ?? ''));
        else values[field.name] = String(raw ?? '').trim();
        if (
          !field.optional &&
          !['checkbox', 'multi', 'pdf', 'image'].includes(field.type ?? '') &&
          !String(values[field.name] ?? '').trim()
        ) {
          throw new AdapterError('VALIDATION', `กรุณากรอก ${field.label}`);
        }
      }
      await adapter.saveRecord(eventSlug, spec.kind, spec.parse(values));
      await refresh();
    },
    onSuccess: () => {
      setEditing(undefined);
      setFeedback('บันทึกในโหมดตัวอย่างแล้ว');
      if (afterSave) router.push(afterSave);
    },
    retry: false,
  });
  const remove = useMutation({
    mutationFn: async (record: SetupRecords[K]) => {
      await adapter.removeRecord(eventSlug, spec.kind, record.id);
      await refresh();
    },
    onSuccess: () => {
      setConfirm(undefined);
      setFeedback('นำรายการออกในโหมดตัวอย่างแล้ว');
    },
  });
  const values: FormRecord = editing && editing !== 'new' ? previous : (spec.defaults ?? {});
  return (
    <section className="vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {editing ? (
        <form
          className="vs-card vs-stack"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate(new FormData(event.currentTarget));
          }}
          key={editing === 'new' ? 'new' : editing.id}
        >
          <h2>
            {editing === 'new' ? 'เพิ่ม' : 'แก้ไข'}
            {spec.caption}
          </h2>
          <fieldset className="vs-form-grid" disabled={readOnly || save.isPending}>
            {spec.fields.map((field) => {
              const raw = values[field.name];
              const value = String(raw ?? '');
              if (field.type === 'multi')
                return (
                  <fieldset key={field.name} className="vs-stack">
                    <legend>{field.label}</legend>
                    {field.options?.map(([id, title]) => (
                      <Field key={id} label={title}>
                        <input
                          type="checkbox"
                          name={field.name}
                          value={id}
                          defaultChecked={Array.isArray(raw) && raw.includes(id)}
                        />
                      </Field>
                    ))}
                  </fieldset>
                );
              return (
                <Field key={field.name} label={field.label}>
                  {field.type === 'pdf' || field.type === 'image' ? (
                    <input name={field.name} type="file" accept={fileTypes[field.type].join(',')} />
                  ) : field.options ? (
                    <select name={field.name} defaultValue={value} required={!field.optional}>
                      <option value="">เลือก</option>
                      {field.options.map(([id, title]) => (
                        <option key={id} value={id}>
                          {title}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      name={field.name}
                      defaultValue={value}
                      required={!field.optional}
                      rows={4}
                    />
                  ) : (
                    <input
                      name={field.name}
                      type={field.type === 'date' ? 'datetime-local' : (field.type ?? 'text')}
                      defaultValue={
                        field.type === 'checkbox'
                          ? undefined
                          : field.type === 'date'
                            ? bangkokInput(value)
                            : value
                      }
                      defaultChecked={field.type === 'checkbox' ? Boolean(raw) : undefined}
                      required={field.type !== 'checkbox' && !field.optional}
                      pattern={field.pattern}
                      min={field.min}
                      max={field.max}
                      step={field.type === 'number' ? 'any' : undefined}
                    />
                  )}
                </Field>
              );
            })}
          </fieldset>
          {save.isError && <ErrorNotice error={save.error} />}
          <div className="vs-actions">
            {!readOnly && (
              <button className="vs-button vs-primary" disabled={save.isPending}>
                {save.isPending ? 'กำลังบันทึก…' : 'บันทึก (จำลอง)'}
              </button>
            )}
            {afterSave ? (
              <Action href={afterSave}>กลับรายการ</Action>
            ) : (
              <button type="button" className="vs-button" onClick={() => selectRecord(undefined)}>
                กลับรายการ
              </button>
            )}
          </div>
        </form>
      ) : (
        <>
          {!readOnly &&
            (createHref ? (
              <Action href={createHref} primary>
                เพิ่ม{spec.caption}
              </Action>
            ) : (
              <div>
                <button className="vs-button vs-primary" onClick={() => selectRecord('new')}>
                  เพิ่ม{spec.caption}
                </button>
              </div>
            ))}
          {rows.length ? (
            <div className="vs-card">
              {rows.map((record) => (
                <div key={record.id} className="vs-management-record">
                  {openHref ? (
                    <RecordLink
                      href={openHref(record)}
                      title={record.name}
                      description={spec.summarize(record)}
                    />
                  ) : (
                    <span>
                      <strong>{record.name}</strong>
                      <small>{spec.summarize(record)}</small>
                    </span>
                  )}
                  <div className="vs-actions">
                    {!openHref && (
                      <button className="vs-button" onClick={() => selectRecord(record)}>
                        {readOnly ? 'ดูรายละเอียด' : 'เปิดรายละเอียด'}
                      </button>
                    )}
                    {extra?.(record)}
                    {!readOnly && (spec.kind === 'news' || spec.kind === 'sports') && (
                      <button
                        className="vs-button"
                        onClick={() => {
                          remove.reset();
                          setConfirm(record);
                        }}
                      >
                        นำออก
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty>ยังไม่มี{spec.caption}</Empty>
          )}
        </>
      )}
      {confirm && (
        <Modal title={`นำ ${confirm.name} ออกจากรายการ`} onClose={() => setConfirm(undefined)}>
          <p>รายการนี้จะไม่แสดงในหน้าที่เกี่ยวข้อง</p>
          {remove.isError && <ErrorNotice error={remove.error} />}
          <button
            className="vs-button vs-primary"
            disabled={remove.isPending}
            onClick={() => remove.mutate(confirm)}
          >
            ยืนยันนำออก (จำลอง)
          </button>
        </Modal>
      )}
    </section>
  );
}

export function SetupScreen({
  route,
  data,
  adapter,
  refresh,
}: {
  route: ScreenRoute;
  data: ManagementData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const common = {
    adapter,
    refresh,
    slug: data.event.slug,
    readOnly: ['archived', 'suspended'].includes(data.event.status),
  };
  const venueOptions = asOptions(data.venues);
  const teamOptions = asOptions(data.teams);
  const divisionOptions = data.divisions.map((row): Option => [
    row.id,
    `${lookup(data.sports, row.sportId)} · ${row.name}`,
  ]);
  const manage = eventPath(data.event.slug, '/manage');
  switch (route.section) {
    case 'news': {
      const initial =
        route.mode === 'new' ? 'new' : data.news.find((item) => item.id === route.resourceId);
      if (route.resourceId && !initial) return <Notice kind="error">ไม่พบข่าว</Notice>;
      return (
        <RecordEditor
          {...common}
          rows={data.news}
          initial={initial}
          createHref={manage + '/news/new'}
          afterSave={manage + '/news'}
          openHref={(item) => `${manage}/news/${item.id}/edit`}
          spec={{
            kind: 'news',
            caption: 'ข่าว',
            defaults: { status: 'draft' },
            fields: [
              name('หัวข้อข่าว'),
              slug,
              label('category', 'หมวดหมู่'),
              label('summary', 'คำโปรย', { optional: true }),
              label('body', 'เนื้อหา', { type: 'textarea' }),
              label('coverUrl', 'ภาพปกข่าว', { type: 'image', optional: true }),
              select('status', 'สถานะ', [
                ['draft', 'ฉบับร่าง'],
                ['scheduled', 'ตั้งเวลา'],
                ['published', 'เผยแพร่'],
              ]),
              label('publishedAt', 'วันและเวลาเผยแพร่ (กรุงเทพฯ)', { type: 'date', optional: true }),
              boolean('pinned', 'ปักหมุด'),
            ],
            summarize: (item) =>
              `${item.category} · ${item.status}${item.publishedAt ? ` · ${dateLabel(item.publishedAt)}` : ''}`,
            parse: (v) => {
              const status = textValue(v, 'status') as SetupRecords['news']['status'];
              const publishedAt = textValue(v, 'publishedAt');
              if (status === 'scheduled' && !publishedAt)
                throw new AdapterError('VALIDATION', 'ระบุเวลาเผยแพร่สำหรับข่าวที่ตั้งเวลา');
              return {
                ...named(v),
                slug: textValue(v, 'slug'),
                category: textValue(v, 'category'),
                summary: textValue(v, 'summary'),
                body: textValue(v, 'body'),
                coverUrl: textValue(v, 'coverUrl') || undefined,
                status,
                publishedAt:
                  publishedAt || (status === 'published' ? new Date().toISOString() : ''),
                pinned: !!v.pinned,
              };
            },
          }}
        />
      );
    }
    case 'sports':
      return (
        <RecordEditor
          {...common}
          rows={data.sports}
          extra={(item) => (
            <Action href={`${manage}/sports/${item.id}/divisions`}>รุ่นการแข่งขัน</Action>
          )}
          spec={{
            kind: 'sports',
            caption: 'ชนิดกีฬา',
            defaults: { active: true, quota: 16 },
            fields: [
              name('ชื่อกีฬา'),
              slug,
              label('description', 'รายละเอียด', { type: 'textarea' }),
              select('venueId', 'สนามหลัก', venueOptions, true),
              label('quota', 'โควตาทีม', { type: 'number', min: 1 }),
              label('ruleUrl', 'ระเบียบการแข่งขัน PDF', { type: 'pdf', optional: true }),
              label('imageUrl', 'ภาพชนิดกีฬา', { type: 'image', optional: true }),
              boolean('active', 'แสดงชนิดกีฬา'),
            ],
            summarize: (v) =>
              `${v.active ? 'เปิดใช้งาน' : 'ซ่อน'} · ${lookup(data.venues, v.venueId)}`,
            parse: (v) => ({
              ...named(v),
              slug: textValue(v, 'slug'),
              description: textValue(v, 'description'),
              venueId: textValue(v, 'venueId'),
              quota: Number(v.quota),
              ruleUrl: textValue(v, 'ruleUrl'),
              imageUrl: textValue(v, 'imageUrl') || undefined,
              active: !!v.active,
            }),
          }}
        />
      );
    case 'divisions': {
      if (!route.parentId)
        return (
          <div className="vs-stack">
            {data.sports.length ? (
              data.sports.map((sport) => (
                <RecordLink
                  key={sport.id}
                  href={`${manage}/sports/${sport.id}/divisions`}
                  title={sport.name}
                />
              ))
            ) : (
              <Empty>ยังไม่มีชนิดกีฬา</Empty>
            )}
          </div>
        );
      if (!data.sports.some((row) => row.id === route.parentId))
        return <Notice kind="error">ไม่พบชนิดกีฬา</Notice>;
      return (
        <RecordEditor
          {...common}
          rows={data.divisions.filter((item) => item.sportId === route.parentId)}
          spec={{
            kind: 'divisions',
            caption: 'รุ่นการแข่งขัน',
            defaults: { format: 'knockout', scoreType: 'points', thirdPlace: 'single' },
            fields: [
              name('ชื่อรุ่น'),
              select('format', 'รูปแบบ', [
                ['knockout', 'แพ้คัดออก'],
                ['round_robin', 'พบกันหมด'],
                ['group_knockout', 'รอบกลุ่มและแพ้คัดออก'],
              ]),
              select('scoreType', 'ประเภทคะแนน', [
                ['points', 'แต้ม'],
                ['sets', 'เซต'],
                ['time', 'เวลา'],
                ['esports', 'อีสปอร์ต'],
              ]),
              select('thirdPlace', 'กติกาอันดับสาม', [
                ['single', 'อันดับเดียว'],
                ['shared', 'อันดับสามร่วม'],
              ]),
              label('tieBreakers', 'กติกาตัดสินเมื่อเสมอ', { optional: true }),
            ],
            summarize: (v) => `${v.format} · ${v.scoreType}`,
            parse: (v) => ({
              ...named(v),
              sportId: route.parentId!,
              format: textValue(v, 'format') as SetupRecords['divisions']['format'],
              scoreType: textValue(v, 'scoreType') as SetupRecords['divisions']['scoreType'],
              thirdPlace: textValue(v, 'thirdPlace') as SetupRecords['divisions']['thirdPlace'],
              tieBreakers: textValue(v, 'tieBreakers'),
            }),
          }}
        />
      );
    }
    case 'teams':
      return (
        <div className="vs-stack">
          <RecordEditor
            {...common}
            rows={data.teams}
            spec={{
              kind: 'teams',
              caption: data.event.teamLabel,
              defaults: { color: '#2563EB' },
              fields: [
                name(`ชื่อ${data.event.teamLabel}`),
                label('abbreviation', 'ชื่อย่อ'),
                label('description', 'รายละเอียด', { optional: true }),
                label('color', 'สีทีม', { pattern: '#[A-Fa-f0-9]{6}' }),
                label('logoUrl', 'โลโก้ทีม', { type: 'image', optional: true }),
              ],
              summarize: (v) => v.abbreviation,
              parse: (v) => ({
                ...named(v),
                abbreviation: textValue(v, 'abbreviation'),
                description: textValue(v, 'description'),
                color: textValue(v, 'color'),
                logoUrl: textValue(v, 'logoUrl') || undefined,
              }),
            }}
          />
          <h2>รายการสมัคร</h2>
          <RecordEditor
            {...common}
            rows={data.entries}
            spec={{
              kind: 'entries',
              caption: 'รายการสมัคร',
              fields: [
                select('teamId', data.event.teamLabel, teamOptions),
                select('divisionId', 'รุ่นการแข่งขัน', divisionOptions),
                label('seed', 'ทีมวาง', { type: 'number', min: 1, optional: true }),
              ],
              summarize: (v) => lookup(data.divisions, v.divisionId),
              parse: (v) => ({
                id: textValue(v, 'id'),
                name: lookup(data.teams, textValue(v, 'teamId')),
                teamId: textValue(v, 'teamId'),
                divisionId: textValue(v, 'divisionId'),
                seed: v.seed as number | undefined,
              }),
            }}
          />
        </div>
      );
    case 'venues':
      return (
        <RecordEditor
          {...common}
          rows={data.venues}
          extra={(item) => (
            <Share path={eventPath(data.event.slug, `/venues/${item.id}`)} label="QR สนาม" />
          )}
          spec={{
            kind: 'venues',
            caption: 'สนาม',
            fields: [
              name('ชื่อสนาม'),
              label('notes', 'หมายเหตุ', { optional: true }),
              label('latitude', 'ละติจูด', { type: 'number', min: -90, max: 90, optional: true }),
              label('longitude', 'ลองจิจูด', { type: 'number', min: -180, max: 180, optional: true }),
              label('mapUrl', 'URL ภาพแผนที่ HTTPS', { optional: true }),
            ],
            summarize: (v) => v.notes,
            parse: (v) => {
              if ((v.latitude === undefined) !== (v.longitude === undefined))
                throw new AdapterError('VALIDATION', 'กรอกละติจูดและลองจิจูดคู่กัน');
              const mapUrl = textValue(v, 'mapUrl');
              if (mapUrl && !/^https:\/\//.test(mapUrl))
                throw new AdapterError('VALIDATION', 'ลิงก์แผนที่ต้องใช้ HTTPS');
              return {
                ...named(v),
                notes: textValue(v, 'notes'),
                latitude: v.latitude as number | undefined,
                longitude: v.longitude as number | undefined,
                mapUrl,
              };
            },
          }}
        />
      );
    case 'members':
      return (
        <RecordEditor
          {...common}
          rows={data.members}
          spec={{
            kind: 'members',
            caption: 'สมาชิก',
            defaults: { active: true },
            fields: [
              name('ชื่อสมาชิก'),
              label('email', 'อีเมล', { type: 'email' }),
              select('role', 'บทบาท', [
                ['scorekeeper', 'ผู้บันทึกคะแนน'],
                ['team_manager', 'ผู้จัดการทีม'],
                ['event_admin', 'ผู้ดูแลงาน'],
              ]),
              label('sportIds', 'กีฬาที่มอบหมาย', { type: 'multi', options: asOptions(data.sports) }),
              select('teamId', data.event.teamLabel, teamOptions, true),
              boolean('active', 'สมาชิกเปิดใช้งาน'),
            ],
            summarize: (v) => `${v.email} · ${v.role} · ${v.active ? 'ใช้งาน' : 'ถอนสิทธิ์แล้ว'}`,
            parse: (v) => ({
              ...named(v),
              email: textValue(v, 'email'),
              role: textValue(v, 'role') as SetupRecords['members']['role'],
              active: !!v.active,
              sportIds: textValue(v, 'role') === 'scorekeeper' ? (v.sportIds as string[]) : [],
              teamId:
                textValue(v, 'role') === 'team_manager'
                  ? textValue(v, 'teamId') || undefined
                  : undefined,
            }),
          }}
        />
      );
    case 'placements':
      return (
        <RecordEditor
          {...common}
          rows={data.placements}
          spec={{
            kind: 'placements',
            caption: 'อันดับ',
            fields: [
              select('teamId', data.event.teamLabel, teamOptions),
              select('divisionId', 'รุ่นการแข่งขัน', divisionOptions),
              select('rank', 'อันดับและเหรียญ', [
                ['1', '1 · ทอง'],
                ['2', '2 · เงิน'],
                ['3', '3 · ทองแดง'],
              ]),
            ],
            summarize: (v) => `อันดับ ${v.rank} · ${lookup(data.divisions, v.divisionId)}`,
            parse: (v) => ({
              id: textValue(v, 'id'),
              name: lookup(data.teams, textValue(v, 'teamId')),
              teamId: textValue(v, 'teamId'),
              divisionId: textValue(v, 'divisionId'),
              rank: Number(v.rank) as SetupRecords['placements']['rank'],
            }),
          }}
        />
      );
    default:
      return null;
  }
}

const lifecycle: Record<SportEvent['status'], string> = {
  draft: 'ฉบับร่าง',
  active: 'เปิดใช้งาน',
  pending: 'รออนุมัติ',
  suspended: 'ระงับ',
  archived: 'เก็บถาวร',
};

export function PlatformScreens({
  route,
  data,
  adapter,
  refresh,
}: {
  route: ScreenRoute;
  data: Awaited<ReturnType<VersportAdapter['platform']>>;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  if (route.section === 'accounts')
    return (
      <RecordEditor
        adapter={adapter}
        slug=""
        refresh={refresh}
        rows={data.accounts}
        spec={{
          kind: 'accounts',
          caption: 'บัญชี',
          defaults: { active: true },
          fields: [
            name('ชื่อผู้ใช้'),
            label('email', 'อีเมล', { type: 'email' }),
            select(
              'eventSlug',
              'แต่งตั้งเป็นผู้ดูแลงาน',
              data.events.map((event) => [event.slug, event.title]),
              true,
            ),
            boolean('active', 'บัญชีเปิดใช้งาน'),
          ],
          summarize: (v) => `${v.email} · ${v.active ? 'ใช้งาน' : 'ระงับ'}`,
          parse: (v) => ({
            ...named(v),
            email: textValue(v, 'email'),
            active: !!v.active,
            eventSlug: textValue(v, 'eventSlug') || undefined,
          }),
        }}
      />
    );
  const event = data.events.find((item) => item.slug === route.resourceId);
  if (route.resourceId && !event) return <Notice kind="error">ไม่พบงานกีฬา</Notice>;
  if (event || route.mode === 'new')
    return <EventForm event={event} events={data.events} adapter={adapter} refresh={refresh} />;
  return (
    <div className="vs-stack">
      <Action href="/super-admin/events/new" primary>
        สร้างงานกีฬา
      </Action>
      {data.events.length ? (
        data.events.map((item) => (
          <RecordLink
            key={item.slug}
            href={`/super-admin/events/${item.slug}`}
            title={item.title}
            description={`${item.institution} · ${lifecycle[item.status]}`}
          />
        ))
      ) : (
        <Empty>ยังไม่มีงานกีฬา</Empty>
      )}
    </div>
  );
}

function EventForm({
  event,
  events,
  adapter,
  refresh,
}: {
  event?: SportEvent;
  events: SportEvent[];
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const router = useRouter();
  const [pending, setPending] = useState<{ next: SportEvent; cloneFrom?: string }>();
  const save = useMutation({
    mutationFn: async ({ next, cloneFrom }: NonNullable<typeof pending>) => {
      await adapter.saveEvent(next, event?.slug, cloneFrom);
      await refresh();
    },
    onSuccess: () => {
      setPending(undefined);
      router.push('/super-admin/events');
    },
  });
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    const next: SportEvent = {
      slug: event?.slug ?? textValue(form, 'slug'),
      title: textValue(form, 'title'),
      institution: textValue(form, 'institution'),
      teamLabel: textValue(form, 'teamLabel'),
      status: textValue(form, 'status') as SportEvent['status'],
      visibility: textValue(form, 'visibility') as SportEvent['visibility'],
      theme: event?.theme ?? { preset: 'Athletic', mode: 'light' },
    };
    setPending({ next, cloneFrom: textValue(form, 'cloneFrom') || undefined });
    save.reset();
  }
  return (
    <form className="vs-card vs-stack" onSubmit={submit}>
      <h2>{event ? 'รายละเอียดงานกีฬา' : 'สร้างงานกีฬา'}</h2>
      <div className="vs-form-grid">
        <Field label="ชื่องาน">
          <input required name="title" defaultValue={event?.title} />
        </Field>
        <Field label="สถาบัน">
          <input required name="institution" defaultValue={event?.institution} />
        </Field>
        <Field label="Slug">
          <input
            required
            name="slug"
            pattern={slugPattern}
            defaultValue={event?.slug}
            readOnly={!!event}
          />
        </Field>
        <Field label="คำเรียกทีม">
          <input required name="teamLabel" defaultValue={event?.teamLabel ?? 'ทีม'} />
        </Field>
        <Field label="สถานะ">
          <select name="status" defaultValue={event?.status ?? 'draft'}>
            {Object.entries(lifecycle).map(([key, value]) => (
              <option value={key} key={key}>
                {value}
              </option>
            ))}
          </select>
        </Field>
        <Field label="การมองเห็น">
          <select name="visibility" defaultValue={event?.visibility ?? 'private'}>
            <option value="private">ภายใน</option>
            <option value="public">สาธารณะ</option>
          </select>
        </Field>
        {!event && (
          <Field label="คัดลอกโครงสร้างจากงาน">
            <select name="cloneFrom" defaultValue="">
              <option value="">เริ่มจากงานเปล่า</option>
              {events.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.title}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>
      <div className="vs-actions">
        <button className="vs-button vs-primary">ตรวจสอบก่อนบันทึก</button>
        <Action href="/super-admin/events">กลับรายการ</Action>
      </div>
      {pending && (
        <Modal title="ยืนยันการบันทึกงานกีฬา" onClose={() => setPending(undefined)}>
          <p>
            {pending.next.title} · {lifecycle[pending.next.status]} ·{' '}
            {pending.next.visibility === 'public' ? 'สาธารณะ' : 'ภายใน'}
          </p>
          {save.isError && <ErrorNotice error={save.error} />}
          <button
            type="button"
            className="vs-button vs-primary"
            disabled={save.isPending}
            onClick={() => save.mutate(pending)}
          >
            ยืนยัน (จำลอง)
          </button>
        </Modal>
      )}
    </form>
  );
}
