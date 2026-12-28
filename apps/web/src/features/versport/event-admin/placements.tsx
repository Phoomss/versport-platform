'use client';

import { useMutation } from '@tanstack/react-query';
import { Award, Trophy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAuthMode } from '../auth/provider';
import {
  AdapterError,
  type ManagementData,
  type MedalType,
  type PlacementInput,
  type VersportAdapter,
} from '../contracts';
import { EmptyPanel, StatStrip, StatusDotBadge, TableCard } from '../control-ui';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { MedalTable } from '../public-competition/medals';
import { eventPath } from '../routes';
import { Action, ErrorNotice, Notice } from '../ui';
import {
  medalForRank,
  medalLabels,
  placementEntryId,
  placementReadiness,
  validatePlacementInputs,
} from './placement-model';
import { isReadonly } from './shell';

type Placement = ManagementData['placements'][number];
type DraftRow = PlacementInput & { key: number };

export function ManagePlacements(props: {
  data: ManagementData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  return <PlacementsWorkspace key={props.data.event.slug} {...props} />;
}

function PlacementsWorkspace({
  data,
  adapter,
  refresh,
}: {
  data: ManagementData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const [sportId, setSportId] = useState(data.sports[0]?.id ?? '');
  const [divisionId, setDivisionId] = useState('');
  const [editing, setEditing] = useState(false);
  const sport = data.sports.find(({ id }) => id === sportId) ?? data.sports[0];
  const divisions = data.divisions.filter(({ sportId }) => sportId === sport?.id);
  const division = divisions.find(({ id }) => id === divisionId) ?? divisions[0];
  const { event } = data;
  return (
    <div className="grid content-start gap-3">
      <p className="max-w-2xl text-sm text-muted-foreground">
        เลือกรุ่น → ตรวจว่าประกาศผลครบ → จัดอันดับและเหรียญ → ตรวจชุดอันดับก่อนยืนยัน
        ตารางเหรียญจะอัปเดตหลังบันทึกสำเร็จ
      </p>
      <StatStrip
        label="ภาพรวมอันดับรางวัล"
        items={[
          {
            key: 'divisions',
            label: 'รุ่นทั้งหมด',
            value: data.divisions.length,
            icon: Award,
            caption: 'ในงานนี้',
          },
          {
            key: 'ready',
            label: 'รุ่นที่มีผลทางการครบ',
            value: data.divisions.filter((d) => placementReadiness(data.matches, d.id).ready)
              .length,
            icon: Trophy,
            tone: 'live',
            caption: 'ตรวจรายการสมัครก่อนจัดอันดับ',
          },
          {
            key: 'saved',
            label: 'รุ่นที่บันทึกอันดับแล้ว',
            value: new Set(data.placements.map((p) => p.divisionId)).size,
            icon: Award,
            caption: 'มีอันดับรางวัลที่บันทึกในรุ่นแล้ว',
          },
        ]}
      />
      <TableCard className="p-5">
        <div className="grid content-start gap-3" aria-label="เลือกรุ่นสำหรับจัดอันดับ">
          {sport ? (
            <div className="grid grid-cols-1 items-start gap-3 min-[601px]:grid-cols-2">
              <FormField label="ชนิดกีฬา">
                <Select
                  disabled={editing}
                  value={sport.id}
                  onChange={(e) => {
                    setSportId(e.target.value);
                    setDivisionId('');
                  }}
                >
                  {data.sports.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="รุ่นการแข่งขัน">
                <Select
                  value={division?.id ?? ''}
                  disabled={!divisions.length || editing}
                  onChange={(e) => setDivisionId(e.target.value)}
                >
                  {!divisions.length && <option value="">ยังไม่มีรุ่นการแข่งขัน</option>}
                  {divisions.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
          ) : (
            <EmptyPanel
              icon={Award}
              title="ยังไม่มีชนิดกีฬา"
              description="เพิ่มชนิดกีฬาและรุ่นการแข่งขันก่อนเพื่อจัดอันดับและสรุปเหรียญรางวัล"
            />
          )}
          {division && (
            <DivisionPlacements
              key={division.id}
              {...{ division, data, adapter, refresh }}
              onEditingChange={setEditing}
            />
          )}
        </div>
      </TableCard>
      <TableCard className="p-5">
        <div className="grid content-start gap-3" aria-label="สรุปเหรียญรางวัล">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-foreground">ตารางสรุปเหรียญรางวัล</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Action href={eventPath(event.slug, '/manage/results')}>ตรวจรับรองผล</Action>
              {event.visibility === 'public' && ['active', 'archived'].includes(event.status) && (
                <Action href={eventPath(event.slug, '/medals')}>ดูตารางเหรียญสาธารณะ</Action>
              )}
            </div>
          </div>
          {data.medals.length ? (
            <MedalTable rows={data.medals} label={event.teamLabel} showPoints />
          ) : (
            <EmptyPanel
              icon={Trophy}
              title="ยังไม่มีทีมสำหรับสรุปเหรียญ"
              description="เมื่อเพิ่มทีมและบันทึกอันดับรางวัล ตารางเหรียญจะคำนวณให้อัตโนมัติ"
            />
          )}
        </div>
      </TableCard>
    </div>
  );
}

function DivisionPlacements({
  division,
  data,
  adapter,
  refresh,
  onEditingChange,
}: {
  division: ManagementData['divisions'][number];
  data: ManagementData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
  onEditingChange: (value: boolean) => void;
}) {
  const mode = useAuthMode();
  const [original, setOriginal] = useState<Placement[]>();
  const [draft, setDraft] = useState<DraftRow[]>([]);
  const [validation, setValidation] = useState<AdapterError>();
  const [confirmation, setConfirmation] = useState<PlacementInput[]>();
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const writeLock = useRef(false);
  useEffect(() => {
    onEditingChange(Boolean(original));
  }, [original, onEditingChange]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const nextKey = useRef(0);
  const editButton = useRef<HTMLButtonElement>(null);
  const entries = data.entries.filter(({ divisionId }) => divisionId === division.id);
  const current = data.placements
    .filter(({ divisionId }) => divisionId === division.id)
    .sort((a, b) => a.rank - b.rank);
  const entryName = (id: string) => entries.find((entry) => entry.id === id)?.name ?? id;
  const placementName = (row: Placement) =>
    data.teams.find(({ id }) => id === row.teamId)?.name ?? row.name;
  const { event } = data;
  const readiness = placementReadiness(data.matches, division.id);
  const readonly = isReadonly(event) || event.status === 'pending';
  const canEdit = readiness.ready && !readonly && entries.length > 0;
  const save = useMutation({
    retry: false,
    onSettled: () => {
      writeLock.current = false;
    },
    mutationFn: (request: { input: PlacementInput[]; original: Placement[] }) =>
      adapter.replacePlacements(event.slug, division.id, request.input, request.original),
    async onSuccess() {
      await refresh();
      setConfirmation(undefined);
      setOriginal(undefined);
      setSaved(true);
      setDirty(false);
      requestAnimationFrame(() => editButton.current?.focus());
    },
  });
  const omitted = original?.filter(
    (row) => !confirmation?.some(({ entryId }) => entryId === placementEntryId(row, entries)),
  );

  function openEditor() {
    setDirty(false);
    save.reset();
    setOriginal(current);
    setSaved(false);
    setValidation(undefined);
    setDraft(
      current.map((row) => ({
        key: nextKey.current++,
        entryId: placementEntryId(row, entries) ?? '',
        rank: row.rank,
        medalType: row.medalType ?? medalForRank(row.rank),
        points: row.points ?? 0,
      })),
    );
  }

  function updateRow(key: number, patch: Partial<PlacementInput>) {
    setDirty(true);
    setValidation(undefined);
    setDraft((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function review() {
    if (!canEdit || save.isPending) return;
    setValidation(undefined);
    try {
      setConfirmation(
        validatePlacementInputs(
          draft.map(({ entryId, rank, medalType, points }) => ({
            entryId,
            rank,
            medalType,
            points,
          })),
          division.thirdPlace,
          entries,
        ),
      );
      save.reset();
    } catch (error) {
      if (!(error instanceof AdapterError)) throw error;
      setValidation(error);
    }
  }

  function cancelEdit() {
    if (save.isPending) return;
    setOriginal(undefined);
    setDirty(false);
    setDiscard(false);
    requestAnimationFrame(() => editButton.current?.focus());
  }

  return (
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
        <h2 className="text-base font-bold text-foreground">{division.name}</h2>
        <StatusDotBadge status={readiness.ready ? 'live' : 'warning'}>
          {readiness.ready ? 'พร้อมบันทึกอันดับ' : 'รอผลอย่างเป็นทางการ'}
        </StatusDotBadge>
      </div>
      <p className="text-sm text-muted-foreground">
        {division.thirdPlace === 'shared' ? 'อันดับ 3 ร่วมได้สูงสุด 2 รายการ' : 'อันดับ 3 ได้ 1 รายการ'}
        {' · '}
        {readiness.official}/{readiness.total} แมตช์มีผลอย่างเป็นทางการ
      </p>
      {event.status === 'pending' && <Notice kind="warning">งานรออนุมัติ เปิดให้อ่านอย่างเดียว</Notice>}
      {!readiness.ready && (
        <Notice kind="warning">
          {readiness.total
            ? 'ประกาศผลอย่างเป็นทางการให้ครบทุกแมตช์ที่ไม่ยกเลิกก่อนบันทึกอันดับ'
            : 'ต้องมีอย่างน้อยหนึ่งแมตช์ที่ไม่ยกเลิกก่อนบันทึกอันดับ'}
        </Notice>
      )}
      <div className="flex flex-wrap gap-2">
        <Action href={eventPath(event.slug, '/manage/results')}>ตรวจและประกาศผลแมตช์</Action>
        <Action href={eventPath(event.slug, `/manage/bracket/${encodeURIComponent(division.id)}`)}>
          ดูสายของรุ่นนี้
        </Action>
      </div>
      {current.length ? (
        <ul
          className="flex list-none flex-wrap gap-x-5 gap-y-3 [&>li]:flex [&>li]:flex-wrap [&>li]:items-center [&>li]:gap-x-2.5 [&>li]:gap-y-1.5"
          aria-label="อันดับที่บันทึกแล้ว"
        >
          {current.map((row) => (
            <li key={row.id}>
              {row.rank} · {placementName(row)} ·{' '}
              {medalLabels[row.medalType ?? medalForRank(row.rank)]} · {row.points ?? 0} คะแนน
            </li>
          ))}
        </ul>
      ) : (
        <EmptyPanel
          icon={Award}
          title="ยังไม่มีอันดับที่บันทึกสำหรับรุ่นนี้"
          description="เมื่อมีผลอย่างเป็นทางการครบทุกแมตช์ที่ไม่ยกเลิกแล้ว จึงบันทึกอันดับรางวัลได้"
        />
      )}
      {!entries.length && <EmptyPanel icon={Award} title="ยังไม่มีรายการสมัครในรุ่นนี้" />}
      {saved && <Notice kind="success">บันทึกอันดับและอัปเดตตารางเหรียญแล้ว</Notice>}
      {!original ? (
        <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
          <Button ref={editButton} primary disabled={!canEdit} onClick={openEditor}>
            บันทึกอันดับรางวัล
          </Button>
        </div>
      ) : (
        <form
          className="grid content-start gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            review();
          }}
        >
          <h3>บันทึกอันดับรางวัล</h3>
          <p className="text-sm text-muted-foreground">
            ระบบเลือกเหรียญตามอันดับให้ ตรวจทีมและคะแนนให้ครบก่อนยืนยัน หากต้องการเปลี่ยนรุ่น
            ให้บันทึกหรือยกเลิกแบบร่างนี้ก่อน
          </p>
          {validation && <ErrorNotice error={validation} />}
          <fieldset
            disabled={!canEdit || save.isPending}
            className="m-0 grid min-w-0 content-start gap-3 border-0 p-0"
          >
            <legend>รายการอันดับของรุ่น</legend>
            <div className="grid grid-cols-1 items-start gap-3 min-[601px]:grid-cols-2">
              {draft.map((row, index) => {
                const fieldError = (field: string) =>
                  validation?.fields?.includes(`${index}.${field}`)
                    ? validation.message
                    : undefined;
                return (
                  <fieldset
                    className="m-0 grid min-w-0 content-start gap-3 border-0 p-0"
                    key={row.key}
                  >
                    <legend>รายการ {index + 1}</legend>
                    <FormField label="รายการสมัคร" error={fieldError('entryId')}>
                      <Select
                        value={row.entryId}
                        onChange={(e) => updateRow(row.key, { entryId: e.target.value })}
                      >
                        <option value="">เลือกรายการสมัคร</option>
                        {entries
                          .filter((entry) => entry.status === 'active' || entry.id === row.entryId)
                          .map((entry) => (
                            <option key={entry.id} value={entry.id}>
                              {entry.name}
                            </option>
                          ))}
                      </Select>
                    </FormField>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] items-start gap-3">
                      <FormField label="อันดับ" error={fieldError('rank')}>
                        <Input
                          type="number"
                          min={1}
                          max={32}
                          value={Number.isNaN(row.rank) ? '' : row.rank}
                          onChange={(e) =>
                            updateRow(row.key, {
                              rank: e.currentTarget.valueAsNumber,
                              medalType: medalForRank(e.currentTarget.valueAsNumber),
                            })
                          }
                        />
                      </FormField>
                      <FormField label="เหรียญ" error={fieldError('medalType')}>
                        <Select
                          value={row.medalType}
                          onChange={(e) =>
                            updateRow(row.key, { medalType: e.target.value as MedalType })
                          }
                        >
                          {Object.entries(medalLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </Select>
                      </FormField>
                      <FormField label="คะแนน" error={fieldError('points')}>
                        <Input
                          type="number"
                          min={0}
                          max={1000}
                          value={row.points ?? ''}
                          onChange={(e) =>
                            updateRow(row.key, {
                              points:
                                e.currentTarget.value === ''
                                  ? undefined
                                  : e.currentTarget.valueAsNumber,
                            })
                          }
                        />
                      </FormField>
                    </div>
                    <div>
                      <Button
                        onClick={() => {
                          setDirty(true);
                          setValidation(undefined);
                          setDraft((rows) => rows.filter(({ key }) => key !== row.key));
                        }}
                      >
                        นำรายการ {index + 1} ออกจากแบบร่าง
                      </Button>
                    </div>
                  </fieldset>
                );
              })}
            </div>
            <Notice kind="warning">ตรวจรายการสมัคร อันดับ และเหรียญตามกติกาของรุ่น</Notice>
            <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
              <Button
                onClick={() => {
                  setDirty(true);
                  let rank = 1;
                  while (draft.some((row) => row.rank === rank) && rank < 32) rank++;
                  const key = nextKey.current++;
                  setDraft((rows) => [
                    ...rows,
                    { key, entryId: '', rank, medalType: medalForRank(rank), points: 0 },
                  ]);
                }}
                disabled={draft.length >= 32}
              >
                เพิ่มรายการอันดับ
              </Button>
              <Button primary type="submit">
                {mode === 'real' ? 'ตรวจอันดับ' : 'ตรวจอันดับ (จำลอง)'}
              </Button>
            </div>
          </fieldset>
          <div>
            <Button
              disabled={save.isPending}
              onClick={() => (dirty ? setDiscard(true) : cancelEdit())}
            >
              ยกเลิก
            </Button>
          </div>
        </form>
      )}
      {confirmation && original && (
        <Dialog
          title="ยืนยันอันดับรางวัล"
          closeDisabled={save.isPending}
          onClose={() => setConfirmation(undefined)}
        >
          <p className="font-semibold">
            {data.sports.find((s) => s.id === division.sportId)?.name} · {division.name}
          </p>
          <ul aria-label="อันดับที่จะบันทึก">
            {confirmation.map((row) => (
              <li key={row.entryId}>
                {row.rank} · {entryName(row.entryId)} · {medalLabels[row.medalType]} · {row.points}{' '}
                คะแนน
              </li>
            ))}
          </ul>
          {!!omitted?.length && (
            <Notice kind="warning">
              <div>
                อันดับเดิมที่จะถูกนำออก
                <ul>
                  {omitted.map((row) => (
                    <li key={row.id}>
                      {row.rank} · {placementName(row)}
                    </li>
                  ))}
                </ul>
              </div>
            </Notice>
          )}
          <p>ระบบจะใช้อันดับชุดนี้แทนชุดเดิมของรุ่นและอัปเดตตารางเหรียญ</p>
          {save.isError && <ErrorNotice error={save.error} />}
          <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
            <Button
              primary
              disabled={!canEdit || save.isPending}
              onClick={() => {
                if (!writeLock.current && canEdit) {
                  writeLock.current = true;
                  save.mutate({ input: confirmation, original });
                }
              }}
            >
              {save.isPending ? 'กำลังบันทึกอันดับ…' : mode === 'real' ? 'ยืนยันการบันทึก' : 'ยืนยัน (จำลอง)'}
            </Button>
            <Button disabled={save.isPending} onClick={() => setConfirmation(undefined)}>
              กลับไปแก้ไข
            </Button>
          </div>
        </Dialog>
      )}
      {discard && (
        <Dialog title="ยังไม่ได้บันทึกอันดับรางวัล" onClose={() => setDiscard(false)}>
          <p>ชุดอันดับที่แก้ไขจะหายไปหากยกเลิกตอนนี้</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setDiscard(false)}>แก้ไขต่อ</Button>
            <Button onClick={cancelEdit}>ทิ้งการแก้ไข</Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
