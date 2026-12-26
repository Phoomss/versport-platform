'use client';

import { Card } from '@/components/ui/card';
import { TeamsWorkspace, TeamMark, EntryStatus } from './event-admin/teams';
import { VenueWorkspace } from './event-admin/venues';

import { Button, Input, Select } from './primitives';
import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { FolderOpen, Plus, Trophy } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuth, useAuthMode } from './auth/provider';
import { EmptyPanel, SearchField, TableCard, TableToolbar } from './control-ui';
import {
  AdapterError,
  type Entity,
  type ManagementData,
  type SetupKind,
  type SetupRecordInput,
  type SetupRecords,
  type VersportAdapter,
} from './contracts';
import { eventPath, type ScreenRoute } from './routes';
import { validateDivision, divisionFormats, divisionScores } from './division-config';
import { activeEntryLimit, entryStatuses, validateEntry, validateTeam } from './team-entry-config';
import { Action, ErrorNotice, Field, Modal, Notice, RecordLink } from './ui';
import { ImageField, readDemoFile, validateDemoFile } from './event-admin/assets';
import { MembersManagement } from './event-admin/members';
import { validateVenue, venueMapMaxBytes } from './venue-config';

type Option = readonly [string, string];
type FieldSpec = {
  name: string;
  label: string;
  type?:
    | 'text'
    | 'textarea'
    | 'number'
    | 'email'
    | 'date'
    | 'checkbox'
    | 'multi'
    | 'pdf'
    | 'image'
    | 'venue-map';
  options?: Option[];
  optional?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  visibleWhen?: (values: FormRecord) => boolean;
  controlsFields?: boolean;
  placeholder?: string;
  immutable?: boolean;
  maxLength?: number;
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
      <Select value={value} onChange={(event) => onChange(event.target.value)} required={!optional}>
        <option value="">{optional ? 'ไม่ระบุ' : 'เลือก'}</option>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </Select>
    </Field>
  );
}

interface Editor<K extends SetupKind> {
  kind: K;
  caption: string;
  fields: FieldSpec[];
  defaults?: FormRecord;
  editValues?: (record: SetupRecords[K]) => FormRecord;
  formContent?: (values: FormRecord) => React.ReactNode;
  summarize: (record: SetupRecords[K]) => string;
  parse: (record: FormRecord, previous: FormRecord) => SetupRecordInput<K>;
}

interface EditorProps<K extends SetupKind> {
  spec: Editor<K>;
  rows: SetupRecords[K][];
  adapter: VersportAdapter;
  slug: string;
  refresh: () => Promise<void>;
  readOnly?: boolean;
  creationDisabled?: boolean;
  initial?: SetupRecords[K] | 'new';
  openHref?: (record: SetupRecords[K]) => string;
  createHref?: string;
  afterSave?: string;
  extra?: (record: SetupRecords[K]) => React.ReactNode;
  recordIcon?: (record: SetupRecords[K]) => React.ReactNode;
  recordMeta?: (record: SetupRecords[K]) => React.ReactNode;
  onEditingChange?: (editing: boolean) => void;
  emptyMessage?: string;
}

function TeamColorInput({ defaultValue, ...props }: ComponentPropsWithoutRef<'input'>) {
  const [color, setColor] = useState(String(defaultValue ?? ''));
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Input {...props} value={color} onChange={(event) => setColor(event.target.value)} />
      <Input
        type="color"
        aria-label="เลือกสีทีม"
        className="!w-14 shrink-0 !p-1"
        value={/^#[\da-f]{6}$/i.test(color) ? color : '#2563EB'}
        onChange={(event) => setColor(event.target.value)}
      />
    </div>
  );
}

function RecordImageInput({
  currentImage,
  ...props
}: ComponentPropsWithoutRef<'input'> & { currentImage?: string }) {
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file || file.size > 2 * 1024 * 1024 || !fileTypes.image.includes(file.type)) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div className="grid gap-2">
      {(preview || currentImage) && (
        <img
          src={preview || currentImage}
          alt="ภาพปัจจุบัน"
          className="size-16 rounded-xl border border-border object-contain"
        />
      )}
      <Input
        {...props}
        type="file"
        accept={fileTypes.image.join(',')}
        onChange={(event) => setFile(event.target.files?.[0])}
      />
      <small className="text-xs text-muted-foreground">
        PNG, JPEG หรือ WebP ขนาดไม่เกิน 2 MB เลือกไฟล์ใหม่เพื่อแทนที่ภาพเดิม
      </small>
    </div>
  );
}

function RulebookField({
  field,
  saved,
}: {
  field: FieldSpec;
  saved?: SetupRecords['sports']['rulebookMetadata'];
}) {
  const selection = useRef<File>();
  const [metadata, setMetadata] = useState(saved);
  const [error, setError] = useState('');
  return (
    <div className="vs-stack">
      <Field label={field.label} error={error || undefined}>
        <Input
          name={field.name}
          type="file"
          accept="application/pdf"
          onChange={async (event) => {
            const file = event.currentTarget.files?.[0];
            selection.current = file;
            setMetadata(file ? undefined : saved);
            setError('');
            if (!file) return;
            try {
              await validateDemoFile(file, fileTypes.pdf);
              if (selection.current === file) setMetadata({ name: file.name, size: file.size });
            } catch (cause) {
              if (selection.current === file)
                setError(cause instanceof AdapterError ? cause.message : 'อ่านไฟล์ไม่สำเร็จ');
            }
          }}
        />
      </Field>
      <div role="status" style={{ overflowWrap: 'anywhere' }}>
        {metadata && (
          <small>
            {metadata.name} · PDF · {new Intl.NumberFormat('th-TH').format(metadata.size)} ไบต์
          </small>
        )}
      </div>
    </div>
  );
}

function VenueMapField({
  value,
  disabled,
  onReading,
}: {
  value: string;
  disabled: boolean;
  onReading: (change: number) => void;
}) {
  const [asset, setAsset] = useState(() =>
    value.startsWith('data:image/') ? { src: value, name: 'ภาพแผนที่ที่บันทึกไว้' } : undefined,
  );
  const [url, setUrl] = useState(asset ? '' : value);
  return (
    <div className="vs-stack">
      <p className="text-sm text-muted-foreground">
        อัปโหลดภาพ PNG, JPEG หรือ WebP ไม่เกิน 2 MB หรือใส่ลิงก์ภาพโดยตรง
      </p>
      <Field label="URL ภาพแผนที่ HTTP/HTTPS">
        <Input
          name={asset ? undefined : 'mapUrl'}
          value={url}
          maxLength={512}
          disabled={disabled || Boolean(asset)}
          onChange={(event) => setUrl(event.target.value)}
        />
      </Field>
      <ImageField
        label="เลือกภาพแผนที่"
        asset={asset}
        disabled={disabled}
        byteLimit={venueMapMaxBytes}
        onReading={onReading}
        onChange={(next) => {
          setAsset(next);
          setUrl('');
        }}
      />
      {asset && <Input type="hidden" name="mapUrl" value={asset.src} />}
    </div>
  );
}

function RecordEditor<K extends SetupKind>({
  spec,
  rows,
  adapter,
  slug: eventSlug,
  refresh,
  readOnly,
  creationDisabled,
  initial,
  openHref,
  createHref,
  afterSave,
  extra,
  recordIcon,
  recordMeta,
  onEditingChange,
  emptyMessage,
}: EditorProps<K>) {
  const router = useRouter();
  const mode = useAuthMode();
  const [editing, setEditing] = useState(initial);
  const [confirm, setConfirm] = useState<SetupRecords[K]>();
  const [sportFilter, setSportFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState('');
  const [divisionDirty, setDivisionDirty] = useState(false);
  const [discardDivision, setDiscardDivision] = useState(false);
  const [fieldSelections, setFieldSelections] = useState<FormRecord>({});
  const [assetReads, setAssetReads] = useState(0);
  const formHeading = useRef<HTMLHeadingElement>(null);
  const createButton = useRef<HTMLButtonElement>(null);
  const editButtons = useRef(new Map<string, HTMLButtonElement>());
  const opener = useRef<string>();
  useEffect(() => {
    onEditingChange?.(Boolean(editing));
  }, [editing, onEditingChange]);
  useEffect(() => {
    if (!divisionDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [divisionDirty]);
  const newRecordId = useRef(crypto.randomUUID());
  useEffect(() => {
    if (editing) {
      formHeading.current?.focus();
    } else if (opener.current) {
      (editButtons.current.get(opener.current) ?? createButton.current)?.focus();
      opener.current = undefined;
    }
  }, [editing]);
  const filteredRows = rows.filter((record) => {
    if (spec.kind !== 'sports' || !sportFilter) return true;
    const sport = record as SetupRecords['sports'];
    return sportFilter === 'active'
      ? sport.active
      : sportFilter === 'hidden'
        ? !sport.active
        : sportFilter === 'sport' || sportFilter === 'academic'
          ? (sport.competitionTrack ?? 'sport') === sportFilter
          : sport.sportCategory === sportFilter;
  });
  const readingAsset = assetReads > 0;
  const previous: FormRecord =
    editing && editing !== 'new' ? { ...editing, ...spec.editValues?.(editing) } : {};
  const values = {
    ...(editing && editing !== 'new' ? previous : spec.defaults),
    ...fieldSelections,
  };
  const fields = spec.fields.filter((field) => !field.visibleWhen || field.visibleWhen(values));
  function selectRecord(record?: SetupRecords[K] | 'new') {
    if (record) opener.current = record === 'new' ? 'new' : record.id;
    newRecordId.current = crypto.randomUUID();
    setEditing(record);
    setDivisionDirty(false);
    setFieldSelections({});
    setFeedback('');
    save.reset();
  }
  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const values: FormRecord = {
        ...spec.defaults,
        ...(spec.kind === 'sports' ? { quota: previous.quota } : {}),
        ...(spec.kind === 'entries'
          ? { athleteId: previous.athleteId ?? form.get('athleteId') }
          : {}),
        id: editing && editing !== 'new' ? editing.id : newRecordId.current,
      };
      for (const field of fields) {
        if (field.immutable && previous.id) {
          values[field.name] = previous[field.name];
          continue;
        }
        const raw = form.get(field.name);
        if (field.type === 'checkbox') values[field.name] = raw === 'on';
        else if (field.type === 'multi') values[field.name] = form.getAll(field.name).map(String);
        else if (field.type === 'pdf' || field.type === 'image') {
          values[field.name] =
            raw instanceof File && raw.name
              ? await readDemoFile(
                  raw,
                  fileTypes[field.type],
                  field.type === 'image' ? 2 * 1024 * 1024 : undefined,
                )
              : (previous[field.name] ?? '');
          if (field.type === 'pdf')
            values.rulebookMetadata =
              raw instanceof File && raw.name
                ? { name: raw.name, size: raw.size }
                : previous.rulebookMetadata;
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
      await adapter.saveRecord(eventSlug, spec.kind, spec.parse(values, previous));
      await refresh();
    },
    onSuccess: () => {
      setEditing(undefined);
      setDivisionDirty(false);
      setFieldSelections({});
      setFeedback(mode === 'real' ? 'บันทึกข้อมูลเรียบร้อยแล้ว' : 'บันทึกในโหมดตัวอย่างแล้ว');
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
      setFeedback(mode === 'real' ? 'นำรายการออกเรียบร้อยแล้ว' : 'นำรายการออกในโหมดตัวอย่างแล้ว');
    },
  });
  return (
    <section
      className={
        ['sports', 'divisions'].includes(spec.kind)
          ? 'vs-stack vs-sports-workspace [&>form]:max-w-[960px] [&>form]:p-[clamp(1rem,2vw,1.75rem)] [&>form_.vs-form-grid]:items-start [&>form_.vs-form-grid]:gap-[1.1rem] [&_.vs-management-record>.grid]:flex-[1_1_220px]'
          : 'vs-stack'
      }
    >
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {editing ? (
        <Card asChild>
          <form
            className="vs-card vs-stack"
            onChangeCapture={() => {
              if (['divisions', 'teams', 'entries', 'venues'].includes(spec.kind))
                setDivisionDirty(true);
            }}
            onSubmit={(event) => {
              event.preventDefault();
              if (readOnly || readingAsset || save.isPending) return;
              save.mutate(new FormData(event.currentTarget));
            }}
            key={editing === 'new' ? 'new' : editing.id}
          >
            <h2 ref={formHeading} tabIndex={-1}>
              {editing === 'new' ? 'เพิ่ม' : 'แก้ไข'}
              {spec.caption}
            </h2>
            {spec.kind === 'divisions' && (
              <p className="vs-muted">
                เลือกรูปแบบและประเภทคะแนนเพื่อแสดงกติกาที่เกี่ยวข้อง ช่องกติกาที่เว้นว่างใช้ค่าเริ่มต้นของระบบ
              </p>
            )}
            {spec.kind === 'sports' && (
              <p className="vs-muted">กำหนดข้อมูลกีฬาและสนามหลัก จากนั้นเพิ่มรุ่นการแข่งขันจากรายการกีฬา</p>
            )}
            {spec.kind === 'teams' && (
              <p className="text-sm text-muted-foreground">
                ชื่อ สี และโลโก้จะแสดงในตารางแข่งขันและหน้าสาธารณะ บันทึกทีมแล้วจึงเพิ่มรายการสมัครในรุ่นที่ต้องการ
              </p>
            )}
            {spec.kind === 'entries' && (
              <p className="text-sm text-muted-foreground">
                เลือกทีมและรุ่นให้ถูกต้อง เมื่อบันทึกแล้วจะเปลี่ยนสองช่องนี้ไม่ได้ หากสมัครผิดรุ่น
                ให้นำรายการเดิมออกแล้วสมัครใหม่
              </p>
            )}
            {spec.kind === 'venues' && (
              <p className="text-sm text-muted-foreground">
                กรอกชื่อสนามและจุดสังเกต จากนั้นเพิ่มพิกัดเป็นคู่หรือภาพแผนที่ ช่องที่ไม่บังคับสามารถเพิ่มภายหลังได้
              </p>
            )}
            <fieldset
              className={
                ['divisions', 'venues'].includes(spec.kind)
                  ? 'grid max-w-[42rem] grid-cols-1 items-start gap-[1.1rem] md:grid-cols-2'
                  : 'grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] items-start gap-[1.1rem]'
              }
              disabled={readOnly || save.isPending}
            >
              {fields.map((field) => {
                const raw = values[field.name];
                const sectionTitle =
                  spec.kind === 'divisions'
                    ? (
                        {
                          name: 'ข้อมูลรุ่นและรูปแบบการแข่งขัน',
                          win_points: 'คะแนนรอบพบกันหมดหรือรอบกลุ่ม',
                          walkover_win_score: 'คะแนนกรณีไม่ลงแข่งขัน',
                          best_of: 'กติกาเซตหรือเกม',
                          time_direction: 'เกณฑ์ตัดสินเวลา',
                          group_count: 'การเข้ารอบจากรอบกลุ่ม',
                          criteria: 'ลำดับตัดสินเมื่อคะแนนเท่ากัน',
                        } as Record<string, string>
                      )[field.name]
                    : undefined;

                if (field.type === 'venue-map')
                  return (
                    <VenueMapField
                      key={field.name}
                      value={textValue(values, field.name)}
                      disabled={Boolean(readOnly) || save.isPending}
                      onReading={(change) => setAssetReads((current) => current + change)}
                    />
                  );
                if (field.type === 'pdf')
                  return (
                    <RulebookField
                      key={field.name}
                      field={field}
                      saved={values.rulebookMetadata as SetupRecords['sports']['rulebookMetadata']}
                    />
                  );
                const value = String(raw ?? '');
                if (field.type === 'multi')
                  return (
                    <fieldset key={field.name} className="vs-stack">
                      <legend>{field.label}</legend>
                      {field.options?.map(([id, title]) => (
                        <Field key={id} label={title}>
                          <Input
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
                  <div
                    key={field.name}
                    className={
                      sectionTitle
                        ? 'vs-division-field-section col-span-full grid gap-[0.85rem] border-t border-border pt-[0.65rem] [&>h3]:text-[0.95rem] [&>h3]:font-[650]'
                        : undefined
                    }
                  >
                    {sectionTitle && <h3>{sectionTitle}</h3>}
                    <Field label={field.label}>
                      {field.type === 'image' ? (
                        <RecordImageInput name={field.name} currentImage={value} />
                      ) : field.options ? (
                        <Select
                          name={field.name}
                          defaultValue={value}
                          required={!field.optional}
                          disabled={field.immutable && Boolean(previous.id)}
                          onChange={
                            field.controlsFields
                              ? (event) => {
                                  const form = event.currentTarget.form;
                                  const currentValues = form
                                    ? Object.fromEntries(new FormData(form))
                                    : {};
                                  setFieldSelections((current) => ({
                                    ...current,
                                    ...currentValues,
                                  }));
                                }
                              : undefined
                          }
                        >
                          <option value="">เลือก</option>
                          {field.options.map(([id, title]) => (
                            <option key={id} value={id}>
                              {title}
                            </option>
                          ))}
                        </Select>
                      ) : field.type === 'textarea' ? (
                        <Textarea
                          name={field.name}
                          defaultValue={value}
                          required={!field.optional}
                          rows={4}
                          maxLength={field.maxLength}
                        />
                      ) : spec.kind === 'teams' && field.name === 'color' ? (
                        <TeamColorInput
                          name={field.name}
                          defaultValue={value}
                          pattern={field.pattern}
                          placeholder="#2563EB"
                        />
                      ) : (
                        <Input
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
                          placeholder={field.placeholder}
                          min={field.min}
                          max={field.max}
                          maxLength={field.maxLength}
                          step={
                            field.type === 'number'
                              ? spec.kind === 'sports' ||
                                (spec.kind === 'divisions' && !field.name.startsWith('walkover_'))
                                ? 1
                                : 'any'
                              : undefined
                          }
                        />
                      )}
                    </Field>
                  </div>
                );
              })}
            </fieldset>
            {spec.formContent?.(values)}
            {save.isError && <ErrorNotice error={save.error} />}
            <div className="vs-actions">
              {!readOnly && (
                <Button primary type="submit" disabled={save.isPending || readingAsset}>
                  {save.isPending ? 'กำลังบันทึก…' : mode === 'real' ? 'บันทึก' : 'บันทึก (จำลอง)'}
                </Button>
              )}
              {afterSave ? (
                <Action href={afterSave}>กลับรายการ</Action>
              ) : (
                <Button
                  type="button"
                  className="vs-button"
                  disabled={save.isPending}
                  onClick={() =>
                    divisionDirty ? setDiscardDivision(true) : selectRecord(undefined)
                  }
                >
                  กลับรายการ
                </Button>
              )}
            </div>
          </form>
        </Card>
      ) : (
        <>
          <TableCard>
            {spec.kind === 'sports' && (
              <div
                className="vs-sports-filters flex flex-wrap gap-2 border-b border-border p-4 [&>button[aria-pressed=true]]:bg-foreground [&>button[aria-pressed=true]]:text-background"
                role="group"
                aria-label="กรองชนิดกีฬา"
              >
                {[
                  ['', 'ทั้งหมด'],
                  ['sport', 'กีฬา'],
                  ['academic', 'ทักษะวิชาการ'],
                  ['active', 'แสดงบนเว็บ'],
                  ['hidden', 'ซ่อน'],
                  ['team', 'ทีม'],
                  ['individual', 'บุคคล'],
                ].map(([value, title]) => (
                  <Button
                    type="button"
                    className="vs-button"
                    key={value}
                    aria-pressed={sportFilter === value}
                    onClick={() => setSportFilter(value ?? '')}
                  >
                    {title}
                  </Button>
                ))}
              </div>
            )}
            <TableToolbar
              countText={`แสดง ${
                filteredRows.filter((record) => {
                  const q = searchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    record.name.toLowerCase().includes(q) ||
                    spec.summarize(record).toLowerCase().includes(q)
                  );
                }).length
              } รายการ`}
            >
              <SearchField
                label={`ค้นหา${spec.caption}`}
                placeholder={`ค้นหา${spec.caption}...`}
                value={searchQuery}
                onChange={setSearchQuery}
              />
              {!readOnly &&
                !creationDisabled &&
                (createHref ? (
                  <Action href={createHref} primary>
                    <Plus size={16} aria-hidden="true" />
                    เพิ่ม{spec.caption}
                  </Action>
                ) : (
                  <Button
                    ref={createButton}
                    type="button"
                    className="vs-button vs-primary inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:brightness-95"
                    onClick={() => selectRecord('new')}
                  >
                    <Plus size={16} aria-hidden="true" />
                    เพิ่ม{spec.caption}
                  </Button>
                ))}
            </TableToolbar>

            {(() => {
              const q = searchQuery.trim().toLowerCase();
              const visibleRows = q
                ? filteredRows.filter(
                    (record) =>
                      record.name.toLowerCase().includes(q) ||
                      spec.summarize(record).toLowerCase().includes(q),
                  )
                : filteredRows;

              if (!visibleRows.length) {
                return (
                  <div className="p-5">
                    <EmptyPanel
                      icon={FolderOpen}
                      title={
                        q
                          ? `ไม่พบ${spec.caption}ตามคำค้นหา`
                          : (emptyMessage ?? `ยังไม่มี${spec.caption}`)
                      }
                      description={
                        q || emptyMessage
                          ? 'ลองเปลี่ยนคำค้นหาเพื่อดูรายการอื่น'
                          : `กดปุ่ม เพิ่ม${spec.caption} ด้านบนเพื่อเริ่มต้นเพิ่มข้อมูล`
                      }
                    />
                  </div>
                );
              }

              return (
                <div className="divide-y divide-border">
                  {visibleRows.map((record) => (
                    <div
                      key={record.id}
                      className="vs-management-record flex flex-wrap items-center justify-between gap-3 rounded-none border-0 bg-transparent px-5 py-4 transition-colors hover:bg-muted/20"
                    >
                      {openHref ? (
                        <RecordLink
                          href={openHref(record)}
                          title={record.name}
                          description={spec.summarize(record)}
                        />
                      ) : (
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          {recordIcon?.(record)}
                          <div className="grid min-w-0 gap-0.5">
                            <strong className="text-[0.95rem] font-semibold text-foreground">
                              {record.name}
                            </strong>
                            <small className="text-xs text-muted-foreground">
                              {spec.summarize(record)}
                            </small>
                            {recordMeta?.(record)}
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        {spec.kind === 'sports' && (
                          <Trophy
                            size={22}
                            className="vs-sport-row-icon text-muted-foreground"
                            aria-hidden="true"
                          />
                        )}
                        {!openHref && (
                          <Button
                            ref={(button) => {
                              if (button) editButtons.current.set(record.id, button);
                              else editButtons.current.delete(record.id);
                            }}
                            type="button"
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-accent/70 cursor-pointer"
                            onClick={() => selectRecord(record)}
                          >
                            {readOnly ? 'ดูรายละเอียด' : 'เปิดรายละเอียด'}
                          </Button>
                        )}
                        {extra?.(record)}
                        {!readOnly &&
                          ['news', 'sports', 'divisions', 'teams', 'entries', 'venues'].includes(
                            spec.kind,
                          ) && (
                            <Button
                              type="button"
                              className="inline-flex min-h-[44px] items-center rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground/80 transition-colors hover:border-[var(--danger-text)]/30 hover:bg-[var(--danger-surface)] hover:text-[var(--danger-text)] cursor-pointer"
                              onClick={() => {
                                remove.reset();
                                setConfirm(record);
                              }}
                            >
                              {spec.kind === 'sports' ? 'นำกีฬาออก' : 'นำออก'}
                            </Button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </TableCard>
        </>
      )}
      {discardDivision && (
        <Modal title={`ยังไม่ได้บันทึก${spec.caption}`} onClose={() => setDiscardDivision(false)}>
          <p>การแก้ไขที่ยังไม่บันทึกจะหายไปเมื่อกลับรายการ</p>
          <div className="vs-actions">
            <Button className="vs-button" onClick={() => setDiscardDivision(false)}>
              แก้ไขต่อ
            </Button>
            <Button
              className="vs-button vs-primary"
              onClick={() => {
                setDiscardDivision(false);
                selectRecord(undefined);
              }}
            >
              ทิ้งการแก้ไข
            </Button>
          </div>
        </Modal>
      )}
      {confirm && (
        <Modal
          title={`นำ ${confirm.name} ออกจากรายการ`}
          onClose={() => setConfirm(undefined)}
          closeDisabled={remove.isPending}
        >
          <p>
            {spec.kind === 'sports'
              ? 'กีฬานี้และรุ่นการแข่งขันที่เกี่ยวข้องจะหายจากรายการสาธารณะ หากต้องการพักการแสดงผล ให้แก้ไขแล้วปิดแสดงชนิดกีฬา'
              : 'รายการนี้จะไม่แสดงในหน้าที่เกี่ยวข้อง'}
          </p>
          {spec.kind === 'venues' && (
            <Notice kind="warning">
              สนามที่มีชนิดกีฬาหรือแมตช์อ้างอิงจะลบไม่ได้ ให้เปลี่ยนสนามในรายการที่เกี่ยวข้องก่อน แล้วลองใหม่
            </Notice>
          )}
          {remove.isError && <ErrorNotice error={remove.error} />}
          <Button
            className="vs-button vs-primary"
            disabled={remove.isPending}
            onClick={() => {
              if (!remove.isPending) remove.mutate(confirm);
            }}
          >
            {mode === 'real' ? 'ยืนยันนำออก' : 'ยืนยันนำออก (จำลอง)'}
          </Button>
        </Modal>
      )}
    </section>
  );
}

function DivisionDirectory({ data, manage }: { data: ManagementData; manage: string }) {
  const [query, setQuery] = useState('');
  const sports = data.sports.filter((sport) =>
    sport.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="vs-stack vs-division-directory">
      <div className="vs-division-intro flex flex-wrap items-center justify-between gap-4 [&_h2]:text-[1.1rem] [&_h2]:font-bold">
        <div>
          <h2>รุ่นการแข่งขันแยกตามรายการ</h2>
          <p className="vs-muted">
            เลือกรายการกีฬาและทักษะวิชาการเพื่อเพิ่มรุ่น กำหนดรูปแบบการแข่งขัน และตั้งกติกาคะแนน
          </p>
        </div>
        <Action href={`${manage}/sports`}>จัดการชนิดกีฬา</Action>
      </div>
      <TableCard>
        <TableToolbar countText={`${data.sports.length} กีฬา · ${data.divisions.length} รุ่นการแข่งขัน`}>
          <SearchField label="ค้นหากีฬา" placeholder="ค้นหาชื่อกีฬา" value={query} onChange={setQuery} />
        </TableToolbar>
        {sports.length ? (
          <div className="vs-division-sports-grid grid grid-cols-[repeat(auto-fit,minmax(min(100%,270px),1fr))] gap-4 p-4">
            {sports.map((sport) => {
              const divisions = data.divisions.filter((item) => item.sportId === sport.id);
              return (
                <article
                  className="vs-division-sport-card grid gap-3 rounded-[0.8rem] border border-border p-[1.15rem] [overflow-wrap:anywhere] [&_h3]:text-[1.1rem] [&_h3]:font-bold [&>.vs-button]:self-end"
                  key={sport.id}
                >
                  <div>
                    <h3>{sport.name}</h3>
                    <small className="vs-muted">
                      {sport.competitionTrack === 'academic' ? 'ทักษะวิชาการ' : 'กีฬา'} ·{' '}
                      {sport.sportCategory === 'individual' ? 'ประเภทบุคคล' : 'ประเภททีม'} ·{' '}
                      {sport.active ? 'เปิดแสดงผล' : 'ซ่อนจากเว็บ'}
                    </small>
                  </div>
                  <strong>{divisions.length} รุ่นการแข่งขัน</strong>
                  <p className="vs-muted">
                    {divisions.length
                      ? divisions.map((item) => item.name).join(' · ')
                      : 'เริ่มจากเพิ่มรุ่นแรกของกีฬานี้'}
                  </p>
                  <Action primary href={`${manage}/sports/${sport.id}/divisions`}>
                    จัดการรุ่น {sport.name}
                  </Action>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={FolderOpen}
              title={data.sports.length ? 'ไม่พบกีฬาตามคำค้นหา' : 'ยังไม่มีชนิดกีฬา'}
              description={
                data.sports.length ? 'ลองใช้ชื่อกีฬาอื่น' : 'เพิ่มชนิดกีฬาก่อน แล้วกลับมาสร้างรุ่นการแข่งขัน'
              }
            />
          </div>
        )}
      </TableCard>
    </section>
  );
}

function EntryParticipantField({
  slug,
  teamId,
  listParticipants,
}: {
  slug: string;
  teamId: string;
  listParticipants: NonNullable<VersportAdapter['listEntryParticipants']>;
}) {
  const { state } = useAuth();
  const participants = useQuery({
    queryKey: ['versport', 'private', 'entry-participants', slug, teamId, state.epoch],
    queryFn: () => listParticipants(slug, teamId),
    enabled: Boolean(teamId),
  });
  return (
    <div className="grid gap-2">
      <Field label="ผู้เข้าแข่งขัน">
        <Select key={teamId} name="athleteId" required defaultValue="">
          <option value="">เลือกผู้เข้าแข่งขัน</option>
          {participants.data?.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
      </Field>
      {!teamId && <p className="vs-muted">เลือกทีมก่อนเพื่อดูรายชื่อผู้เข้าแข่งขัน</p>}
      {teamId && participants.isPending && <p role="status">กำลังโหลดรายชื่อผู้เข้าแข่งขัน</p>}
      {participants.isError && (
        <>
          <ErrorNotice error={participants.error} />
          <Button type="button" onClick={() => void participants.refetch()}>
            โหลดรายชื่ออีกครั้ง
          </Button>
        </>
      )}
      {participants.data?.length === 0 && (
        <Action href={eventPath(slug, '/manage/athletes')}>เพิ่มผู้เข้าแข่งขันให้ทีมนี้</Action>
      )}
    </div>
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
  const mode = useAuthMode();
  const common = {
    adapter,
    refresh,
    slug: data.event.slug,
    readOnly: ['archived', 'suspended'].includes(data.event.status),
  };
  const venueOptions = asOptions(data.venues);
  const teamOptions = asOptions(data.teams);
  const divisionOptions = data.divisions
    .filter(({ sportId }) => data.sports.some(({ id }) => id === sportId))
    .map((row): Option => [row.id, `${lookup(data.sports, row.sportId)} · ${row.name}`]);
  const manage = eventPath(data.event.slug, '/manage');
  switch (route.section) {
    case 'sports':
      return (
        <RecordEditor
          {...common}
          rows={data.sports}
          extra={(item) => (
            <Action href={`${manage}/sports/${item.id}/divisions`}>
              รุ่นการแข่งขัน ({data.divisions.filter((division) => division.sportId === item.id).length}
              )
            </Action>
          )}
          spec={{
            kind: 'sports',
            caption: mode === 'real' ? 'รายการแข่งขัน' : 'ชนิดกีฬา',
            defaults: {
              active: true,
              sportCategory: 'team',
              competitionTrack: 'sport',
              defaultMatchDurationMin: 60,
            },
            editValues: (sport) => ({ competitionTrack: sport.competitionTrack ?? 'sport' }),
            fields: [
              label('name', 'ชื่อกีฬา / ทักษะวิชาการ', { maxLength: 255 }),
              { ...slug, maxLength: 64 },
              select('competitionTrack', 'หมวดการแข่งขัน', [
                ['sport', 'กีฬา'],
                ['academic', 'ทักษะวิชาการ'],
              ]),
              ...(mode === 'real'
                ? [
                    select('sportCategory', 'รูปแบบการสมัคร', [
                      ['team', 'ประเภททีม'],
                      ['individual', 'ประเภทบุคคล'],
                    ]),
                    label('defaultMatchDurationMin', 'ระยะเวลาแมตช์เริ่มต้น (นาที)', {
                      type: 'number',
                      min: 5,
                      max: 480,
                      optional: true,
                    }),
                  ]
                : []),
              label('description', 'รายละเอียด', {
                type: 'textarea',
                maxLength: 5000,
                optional: true,
              }),
              select('venueId', 'สนามหลัก', venueOptions, true),
              label('minAthletesPerTeam', 'ผู้เล่นขั้นต่ำต่อทีม', {
                type: 'number',
                min: 1,
                max: 200,
                optional: true,
              }),
              label('maxAthletesPerTeam', 'ผู้เล่นสูงสุดต่อทีม', {
                type: 'number',
                min: 1,
                max: 200,
                optional: true,
              }),
              label('contactInfo', 'ข้อมูลติดต่อผู้ประสานงาน', { optional: true, maxLength: 255 }),
              label('ruleUrl', 'ระเบียบการแข่งขัน PDF', { type: 'pdf', optional: true }),
              label('imageUrl', 'ภาพชนิดกีฬา', { type: 'image', optional: true }),
              boolean('active', 'แสดงชนิดกีฬา'),
            ],
            summarize: (v) =>
              `${v.active ? 'เปิดใช้งาน' : 'ซ่อน'} · ${v.competitionTrack === 'academic' ? 'ทักษะวิชาการ' : 'กีฬา'} · ${v.sportCategory === 'individual' ? 'บุคคล' : 'ทีม'} · ${lookup(data.venues, v.venueId)}`,
            parse: (v, previous) => {
              const minimum = v.minAthletesPerTeam as number | undefined;
              const maximum = v.maxAthletesPerTeam as number | undefined;
              if (textValue(v, 'name').length < 2)
                throw new AdapterError('VALIDATION', 'ชื่อกีฬาต้องมีอย่างน้อย 2 ตัวอักษร');
              if (minimum !== undefined && maximum !== undefined && minimum > maximum)
                throw new AdapterError('VALIDATION', 'ผู้เล่นสูงสุดต้องไม่น้อยกว่าผู้เล่นขั้นต่ำ');
              for (const key of [
                'minAthletesPerTeam',
                'maxAthletesPerTeam',
                'defaultMatchDurationMin',
              ]) {
                if (v[key] !== undefined && !Number.isInteger(v[key]))
                  throw new AdapterError('VALIDATION', 'จำนวนผู้เล่นและระยะเวลาแมตช์ต้องเป็นจำนวนเต็ม');
              }
              return {
                ...named(v),
                slug: textValue(v, 'slug'),
                competitionTrack: v.competitionTrack === 'academic' ? 'academic' : 'sport',
                sportCategory:
                  (textValue(v, 'sportCategory') as SetupRecords['sports']['sportCategory']) ||
                  (previous.sportCategory as SetupRecords['sports']['sportCategory']) ||
                  'team',
                description: textValue(v, 'description'),
                venueId: textValue(v, 'venueId'),
                quota: v.quota as number | undefined,
                minAthletesPerTeam: v.minAthletesPerTeam as number | undefined,
                maxAthletesPerTeam: v.maxAthletesPerTeam as number | undefined,
                defaultMatchDurationMin: v.defaultMatchDurationMin as number | undefined,
                contactInfo: textValue(v, 'contactInfo') || undefined,
                ruleUrl: textValue(v, 'ruleUrl'),
                rulebookMetadata: v.rulebookMetadata as SetupRecords['sports']['rulebookMetadata'],
                imageUrl: textValue(v, 'imageUrl') || undefined,
                active: !!v.active,
              };
            },
          }}
        />
      );
    case 'divisions': {
      if (!route.parentId) return <DivisionDirectory data={data} manage={manage} />;
      const sport = data.sports.find((row) => row.id === route.parentId);
      if (!sport) return <Notice kind="error">ไม่พบชนิดกีฬา</Notice>;
      const groupStage = (v: FormRecord) => v.format === 'group_knockout';
      const leagueStage = (v: FormRecord) => groupStage(v) || v.format === 'round_robin';
      const usesSets = (v: FormRecord) => v.scoreType === 'sets' || v.scoreType === 'esports';
      const usesTime = (v: FormRecord) => v.scoreType === 'time';
      const numberField = (
        key: string,
        title: string,
        min: number,
        visibleWhen: FieldSpec['visibleWhen'],
        max?: number,
      ) => label(key, title, { type: 'number', optional: true, min, max, visibleWhen });
      return (
        <div className="vs-stack vs-division-setup">
          <div className="flex flex-wrap items-center gap-3">
            <div className="vs-stack">
              <strong>{sport.name}</strong>
              <small className="vs-muted">
                {data.divisions.filter((item) => item.sportId === sport.id).length} รุ่นการแข่งขัน ·
                ตั้งค่ารูปแบบและกติกาของแต่ละรุ่น
              </small>
            </div>
            <div className="vs-actions">
              <Action href={`${manage}/divisions`}>เลือกกีฬาอื่น</Action>
              <Action href={`${manage}/sports`}>กลับชนิดกีฬา</Action>
            </div>
          </div>
          <RecordEditor
            key={sport.id}
            {...common}
            rows={data.divisions.filter((item) => item.sportId === sport.id)}
            spec={{
              kind: 'divisions',
              caption: 'รุ่นการแข่งขัน',
              defaults: {
                format:
                  sport.competitionTrack === 'academic' && mode === 'real' ? 'ranking' : 'knockout',
                scoreType: 'points',
                thirdPlace: 'single',
              },
              editValues: (row) => ({
                ...row.scoringConfig,
                ...row.qualificationConfig,
                allow_draw: row.scoringConfig?.allow_draw?.toString(),
                criteria: row.tieBreakerRules?.criteria.join(', '),
              }),
              formContent: () => (
                <div className="vs-division-help rounded-[0.7rem] border border-border bg-muted p-4 [overflow-wrap:anywhere] vs-stack">
                  <p>เกณฑ์เสมอเรียงจากซ้ายไปขวา เช่น points, head_to_head, goal_difference</p>
                  <small className="vs-muted">
                    points = คะแนนรวม · head_to_head = ผลพบกัน · goal_difference = ผลต่างประตู ·
                    goals_for = ประตูได้ · set_ratio = อัตราส่วนเซต · point_ratio = อัตราส่วนแต้ม ·
                    fair_play = แฟร์เพลย์ · coin_toss = จับสลาก
                  </small>
                  {mode === 'real' && (
                    <small className="vs-muted">
                      เมื่อแก้รุ่นเดิม ช่องกติกาที่ล้างจนว่างอาจยังใช้ค่าที่บันทึกไว้ ระบุค่าที่ต้องการก่อนบันทึก
                    </small>
                  )}
                </div>
              ),
              fields: [
                label('name', 'ชื่อรุ่น', { maxLength: 255, placeholder: 'เช่น ชาย รุ่นอายุไม่เกิน 18 ปี' }),
                {
                  ...select('format', 'รูปแบบ', [
                    ['knockout', 'แพ้คัดออก'],
                    ['round_robin', 'พบกันหมด'],
                    ['group_knockout', 'รอบกลุ่มและแพ้คัดออก'],
                    ...(mode === 'real'
                      ? ([
                          ['ranking', 'จัดอันดับคะแนน/เวลา'],
                          ['esports', 'อีสปอร์ต'],
                        ] as Option[])
                      : []),
                  ]),
                  controlsFields: true,
                },
                {
                  ...select('scoreType', 'ประเภทคะแนน', [
                    ['points', 'แต้ม'],
                    ['sets', 'เซต'],
                    ['time', 'เวลา'],
                    ['esports', 'อีสปอร์ต'],
                  ]),
                  controlsFields: true,
                },
                select('thirdPlace', 'กติกาอันดับสาม', [
                  ['single', 'อันดับเดียว'],
                  ['shared', 'อันดับสามร่วม'],
                ]),
                numberField('win_points', 'คะแนนเมื่อชนะ', 0, leagueStage),
                numberField('draw_points', 'คะแนนเมื่อเสมอ', 0, leagueStage),
                numberField('loss_points', 'คะแนนเมื่อแพ้', 0, leagueStage),
                {
                  ...select(
                    'allow_draw',
                    'อนุญาตผลเสมอ',
                    [
                      ['true', 'อนุญาต'],
                      ['false', 'ไม่อนุญาต'],
                    ],
                    true,
                  ),
                  visibleWhen: leagueStage,
                },
                numberField('walkover_win_score', 'คะแนนชนะเมื่อคู่แข่งไม่ลงแข่ง', 0, (v) => !usesTime(v)),
                numberField('walkover_loss_score', 'คะแนนแพ้เมื่อไม่ลงแข่ง', 0, (v) => !usesTime(v)),
                {
                  ...select(
                    'best_of',
                    'จำนวนเซตหรือเกมสูงสุด',
                    [
                      ['1', '1'],
                      ['3', '3'],
                      ['5', '5'],
                      ['7', '7'],
                    ],
                    true,
                  ),
                  visibleWhen: usesSets,
                },
                numberField('points_per_set', 'คะแนนต่อเซต', 1, usesSets),
                numberField('win_by_margin', 'ส่วนต่างคะแนนขั้นต่ำ', 1, usesSets),
                {
                  ...select(
                    'time_direction',
                    'เกณฑ์ตัดสินตามเวลา',
                    [
                      ['lowest_wins', 'เวลาน้อยสุดชนะ'],
                      ['highest_wins', 'เวลามากสุดชนะ'],
                    ],
                    true,
                  ),
                  visibleWhen: usesTime,
                },
                numberField('group_count', 'จำนวนกลุ่ม', 1, groupStage, 16),
                numberField('advance_per_group', 'จำนวนทีมเข้ารอบต่อกลุ่ม', 1, groupStage, 8),
                numberField('best_third_count', 'จำนวนทีมอันดับสามที่เข้ารอบ', 0, groupStage, 8),
                label('criteria', 'เกณฑ์ตัดสินเมื่อเสมอตามลำดับ (คั่นด้วยจุลภาค)', {
                  optional: true,
                  visibleWhen: leagueStage,
                  placeholder: 'points, head_to_head, goal_difference',
                }),
              ],
              summarize: (v) =>
                `${divisionFormats[v.format]} · ${divisionScores[v.scoreType]} · ${v.thirdPlace === 'shared' ? 'อันดับสามร่วม' : 'อันดับสามเดียว'}`,
              parse: (v, previous) => {
                const scoring = {
                  win_points: v.win_points,
                  draw_points: v.draw_points,
                  loss_points: v.loss_points,
                  allow_draw: v.allow_draw ? v.allow_draw === 'true' : undefined,
                  walkover_win_score: v.walkover_win_score,
                  walkover_loss_score: v.walkover_loss_score,
                  best_of: v.best_of ? Number(v.best_of) : undefined,
                  points_per_set: v.points_per_set,
                  win_by_margin: v.win_by_margin,
                  time_direction: v.time_direction || undefined,
                };
                const entered = Object.fromEntries(
                  Object.entries(scoring).filter(([, value]) => value !== undefined),
                );
                const qualification = {
                  group_count: v.group_count,
                  advance_per_group: v.advance_per_group,
                  best_third_count: v.best_third_count,
                };
                const criteria = textValue(v, 'criteria');
                return validateDivision({
                  ...named(v),
                  sportId: sport.id,
                  format: v.format,
                  scoreType: v.scoreType,
                  thirdPlace: v.thirdPlace,
                  scoringConfig: Object.keys(entered).length
                    ? {
                        ...entered,
                        schema_version: 1,
                      }
                    : undefined,
                  qualificationConfig: Object.values(qualification).some(
                    (value) => value !== undefined,
                  )
                    ? { ...qualification, schema_version: 1 }
                    : undefined,
                  tieBreakerRules: !leagueStage(v)
                    ? previous.tieBreakerRules
                    : criteria
                      ? {
                          schema_version: 1,
                          criteria: criteria.split(',').map((value) => value.trim()),
                        }
                      : previous.tieBreakerRules,
                });
              },
            }}
          />
        </div>
      );
    }
    case 'teams': {
      const academicIndividualIds = new Set(
        data.divisions
          .filter((division) =>
            data.sports.some(
              (sport) =>
                sport.id === division.sportId &&
                sport.competitionTrack === 'academic' &&
                sport.sportCategory === 'individual',
            ),
          )
          .map(({ id }) => id),
      );
      const listParticipants = adapter.listEntryParticipants;
      const eligibleDivisions = divisionOptions.filter(([id]) => {
        const division = data.divisions.find((row) => row.id === id);
        return data.sports.some(
          (sport) =>
            sport.id === division?.sportId &&
            (sport.sportCategory !== 'individual' ||
              (listParticipants && academicIndividualIds.has(id))),
        );
      });
      return (
        <TeamsWorkspace
          data={data}
          readOnly={common.readOnly}
          manage={manage}
          eligibleDivisionIds={new Set(eligibleDivisions.map(([id]) => id))}
          renderTeams={({ onEditingChange, extra }) => (
            <RecordEditor
              {...common}
              rows={data.teams}
              onEditingChange={onEditingChange}
              extra={extra}
              recordIcon={(team) => <TeamMark key={team.logoUrl} team={team} />}
              recordMeta={(team) => (
                <small className="text-xs text-muted-foreground">
                  สมัครแล้ว {data.entries.filter((entry) => entry.teamId === team.id).length} รุ่น
                </small>
              )}
              spec={{
                kind: 'teams',
                caption: data.event.teamLabel,
                defaults: { color: '#2563EB' },
                fields: [
                  label('name', `ชื่อ${data.event.teamLabel}`, { maxLength: 255 }),
                  label('abbreviation', 'ชื่อย่อ', { maxLength: 50, optional: true }),
                  label('color', 'สีทีม', { pattern: '#[A-Fa-f0-9]{6}', optional: true }),
                  label('logoUrl', 'โลโก้ทีม', { type: 'image', optional: true }),
                ],
                summarize: (v) => v.abbreviation,
                parse: (v, previous) => ({
                  ...validateTeam({ ...v, logoUrl: textValue(v, 'logoUrl') || undefined }, mode),
                  description: textValue(previous, 'description'),
                }),
              }}
            />
          )}
          renderEntries={({
            rows,
            defaultTeamId,
            defaultDivisionId,
            onEditingChange,
            filtered,
          }) => (
            <RecordEditor
              {...common}
              creationDisabled={!teamOptions.length || !eligibleDivisions.length}
              rows={rows}
              onEditingChange={onEditingChange}
              emptyMessage={filtered ? 'ไม่พบรายการสมัครตามตัวกรอง' : undefined}
              recordMeta={(entry) => (
                <div className="flex flex-wrap items-center gap-2">
                  <EntryStatus status={entry.status} />
                  {entry.groupName && <small>กลุ่ม {entry.groupName}</small>}
                  {entry.seedNumber && <small>ทีมวาง {entry.seedNumber}</small>}
                </div>
              )}
              spec={{
                kind: 'entries',
                caption: 'รายการสมัคร',
                defaults: {
                  status: 'active',
                  teamId: defaultTeamId,
                  divisionId: defaultDivisionId,
                },
                fields: [
                  {
                    ...select('teamId', data.event.teamLabel, teamOptions),
                    immutable: true,
                    controlsFields: true,
                  },
                  {
                    ...select('divisionId', 'รุ่นการแข่งขัน', eligibleDivisions),
                    immutable: true,
                    controlsFields: true,
                  },
                  label('groupName', 'ชื่อกลุ่ม', { optional: true, maxLength: 64 }),
                  label('seedNumber', 'หมายเลขทีมวาง', {
                    type: 'number',
                    min: 1,
                    max: 64,
                    optional: true,
                  }),
                  select('status', 'สถานะรายการสมัคร', Object.entries(entryStatuses)),
                ],
                formContent: (v) =>
                  v.divisionId ? (
                    <>
                      {listParticipants &&
                        academicIndividualIds.has(String(v.divisionId)) &&
                        (v.id ? (
                          <p>ผู้เข้าแข่งขัน · {String(v.name ?? '')}</p>
                        ) : (
                          <EntryParticipantField
                            slug={data.event.slug}
                            teamId={textValue(v, 'teamId')}
                            listParticipants={listParticipants}
                          />
                        ))}
                      <p className="vs-muted" role="status">
                        รายการสมัครที่ใช้งาน{' '}
                        {
                          data.entries.filter(
                            (entry) =>
                              entry.divisionId === v.divisionId &&
                              (entry.status ?? 'active') === 'active',
                          ).length
                        }{' '}
                        / {activeEntryLimit}
                      </p>
                    </>
                  ) : null,
                summarize: (v) =>
                  `${lookup(data.sports, data.divisions.find((division) => division.id === v.divisionId)?.sportId ?? '')} · ${lookup(data.divisions, v.divisionId)}`,
                parse: (v) => ({
                  ...validateEntry({
                    ...v,
                    athleteId: textValue(v, 'athleteId') || undefined,
                    groupName: textValue(v, 'groupName') || null,
                    seedNumber: v.seedNumber ?? null,
                  }),
                  name: lookup(data.teams, textValue(v, 'teamId')),
                }),
              }}
            />
          )}
        />
      );
    }
    case 'venues':
      return (
        <VenueWorkspace
          key={data.event.slug}
          data={data}
          adapter={adapter}
          refresh={refresh}
          readOnly={Boolean(common.readOnly)}
          real={mode === 'real'}
          renderEditor={({ rows, onEditingChange, extra, recordMeta }) => (
            <RecordEditor
              {...common}
              rows={rows}
              onEditingChange={onEditingChange}
              extra={extra}
              recordMeta={recordMeta}
              spec={{
                kind: 'venues',
                caption: 'สนาม',
                fields: [
                  label('name', 'ชื่อสนาม', { maxLength: 255 }),
                  label('notes', 'หมายเหตุ', { type: 'textarea', optional: true, maxLength: 2000 }),
                  label('latitude', 'ละติจูด', { type: 'number', min: -90, max: 90, optional: true }),
                  label('longitude', 'ลองจิจูด', {
                    type: 'number',
                    min: -180,
                    max: 180,
                    optional: true,
                  }),
                  label('mapUrl', 'ภาพแผนที่', { type: 'venue-map', optional: true }),
                ],
                summarize: (v) => v.notes,
                formContent: () => (
                  <p className="vs-muted">
                    {mode === 'real'
                      ? 'อัปโหลดภาพแผนที่สนาม (PNG/JPEG/WebP) หรือระบุ URL ส่วน QR ใช้แชร์ลิงก์หน้าสนามสาธารณะ'
                      : 'ภาพแผนที่เป็นตัวอย่างในโหมดจำลอง ส่วน QR ใช้แชร์ลิงก์หน้าสนามสาธารณะ'}
                  </p>
                ),
                parse: validateVenue,
              }}
            />
          )}
        />
      );
    case 'members':
      return (
        <MembersManagement
          data={data}
          adapter={adapter}
          refresh={refresh}
          readOnly={common.readOnly}
        />
      );
    default:
      return null;
  }
}
