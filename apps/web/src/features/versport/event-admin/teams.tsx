'use client';

import { ArrowDown, ClipboardList, FilterX, ShieldCheck, Users, UserPlus } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { ManagementData, SetupRecords } from '../contracts';
import { StatStrip } from '../control-ui';
import { Button, FormField, Select } from '../primitives';
import { Action, Notice } from '../ui';
import { entryStatuses } from '../team-entry-config';

type Team = SetupRecords['teams'];
type Entry = SetupRecords['entries'];

export function TeamMark({ team }: { team: Team }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border-2 bg-muted text-sm font-bold text-foreground"
      style={{ borderColor: /^#[\da-f]{6}$/i.test(team.color) ? team.color : undefined }}
      aria-hidden="true"
    >
      {team.logoUrl && !failed ? (
        <img
          src={team.logoUrl}
          alt=""
          className="size-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        (team.abbreviation || team.name).slice(0, 2)
      )}
    </span>
  );
}

export function EntryStatus({ status }: { status: Entry['status'] }) {
  const value = status ?? 'active';
  return (
    <Badge variant={value === 'active' ? 'live' : value === 'withdrawn' ? 'warning' : 'danger'}>
      {entryStatuses[value]}
    </Badge>
  );
}

export function TeamsWorkspace({
  data,
  readOnly,
  manage,
  eligibleDivisionIds,
  renderTeams,
  renderEntries,
}: {
  data: ManagementData;
  readOnly: boolean;
  manage: string;
  eligibleDivisionIds: ReadonlySet<string>;
  renderTeams: (options: {
    onEditingChange: (editing: boolean) => void;
    extra: (team: Team) => ReactNode;
  }) => ReactNode;
  renderEntries: (options: {
    rows: Entry[];
    defaultTeamId: string;
    defaultDivisionId: string;
    filtered: boolean;
    onEditingChange: (editing: boolean) => void;
  }) => ReactNode;
}) {
  const [teamId, setTeamId] = useState('');
  const [sportId, setSportId] = useState('');
  const [divisionId, setDivisionId] = useState('');
  const [status, setStatus] = useState('');
  const [editingTeam, setEditingTeam] = useState(false);
  const [editingEntry, setEditingEntry] = useState(false);
  const eligibleDivisions = data.divisions.filter((division) =>
    eligibleDivisionIds.has(division.id),
  );
  const entries = data.entries.filter((entry) => eligibleDivisionIds.has(entry.divisionId));
  const visibleEntries = entries.filter(
    (entry) =>
      (!teamId || entry.teamId === teamId) &&
      (!divisionId || entry.divisionId === divisionId) &&
      (!sportId ||
        data.divisions.some(
          (division) => division.id === entry.divisionId && division.sportId === sportId,
        )) &&
      (!status || (entry.status ?? 'active') === status),
  );
  const team = data.teams.find((item) => item.id === teamId);
  const filtersActive = Boolean(teamId || sportId || divisionId || status);
  return (
    <div className="grid min-w-0 gap-6">
      <StatStrip
        label="ภาพรวมทีมและรายการสมัคร"
        items={[
          {
            key: 'teams',
            label: `${data.event.teamLabel}ทั้งหมด`,
            value: data.teams.length,
            icon: Users,
            caption: 'ข้อมูลประจำทีม',
          },
          {
            key: 'active',
            label: 'รายการสมัครที่ใช้งาน',
            value: entries.filter((item) => (item.status ?? 'active') === 'active').length,
            icon: ShieldCheck,
            tone: 'live',
            caption: 'เฉพาะรุ่นประเภททีม',
          },
          {
            key: 'unregistered',
            label: 'ยังไม่มีรายการสมัคร',
            value: data.teams.filter((team) => !entries.some((entry) => entry.teamId === team.id))
              .length,
            icon: UserPlus,
            caption: 'ตรวจทีมที่ยังไม่ได้ลงรุ่น',
          },
          {
            key: 'divisions',
            label: 'รุ่นที่เปิดให้ทีมสมัคร',
            value: eligibleDivisions.length,
            icon: ClipboardList,
            caption: 'เพิ่มรุ่นจากเมนูรุ่นการแข่งขัน',
          },
        ]}
      />
      {!readOnly && !editingTeam && !editingEntry && (
        <Card className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          <a
            href="#teams"
            className="flex min-h-11 items-center gap-3 rounded-xl p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-bold text-accent-foreground">
              1
            </span>
            <span>
              <strong className="block">เพิ่มข้อมูล{data.event.teamLabel}</strong>
              <span className="text-xs text-muted-foreground">ชื่อ ชื่อย่อ สี และโลโก้ที่ใช้ในงาน</span>
            </span>
          </a>
          <a
            href="#entries"
            className="flex min-h-11 items-center gap-3 rounded-xl p-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-bold text-accent-foreground">
              2
            </span>
            <span>
              <strong className="block">สมัครรุ่นการแข่งขัน</strong>
              <span className="text-xs text-muted-foreground">เลือกทีมและรุ่น แล้วกำหนดกลุ่มหรือทีมวาง</span>
            </span>
          </a>
        </Card>
      )}
      <section
        id="teams"
        hidden={editingEntry}
        className="grid min-w-0 scroll-mt-20 gap-3 [&[hidden]]:hidden"
        aria-labelledby="teams-heading"
      >
        <div>
          <h2 id="teams-heading" className="text-lg font-semibold">
            ข้อมูล{data.event.teamLabel}
          </h2>
          <p className="text-sm text-muted-foreground">เพิ่มข้อมูลทีมก่อนนำไปสมัครในรุ่นการแข่งขัน</p>
        </div>
        {renderTeams({
          onEditingChange: setEditingTeam,
          extra: (team) => (
            <Button
              onClick={() => {
                setTeamId(team.id);
                setSportId('');
                setDivisionId('');
                setStatus('');
                document
                  .getElementById('entries')
                  ?.scrollIntoView({ behavior: 'auto', block: 'start' });
              }}
              disabled={editingEntry}
              className="gap-1.5"
            >
              <ArrowDown size={14} aria-hidden="true" />
              ดูรายการสมัคร
            </Button>
          ),
        })}
      </section>
      <section
        id="entries"
        hidden={editingTeam}
        className="grid min-w-0 scroll-mt-20 gap-3 [&[hidden]]:hidden"
        aria-labelledby="entries-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="entries-heading" className="text-lg font-semibold">
              รายการสมัคร
            </h2>
            <p className="text-sm text-muted-foreground">
              รายการสมัครระบุทีม หรือผู้เข้าแข่งขันรายบุคคลตามรูปแบบของรุ่น
            </p>
          </div>
          <Action href={`${manage}/divisions`}>ดูรุ่นการแข่งขัน</Action>
        </div>
        {eligibleDivisions.length < data.divisions.length && (
          <Notice>รายการบุคคลลงสมัครได้ในรุ่นทักษะวิชาการที่เปิดรับผู้เข้าแข่งขัน</Notice>
        )}
        {!readOnly && (!data.teams.length || !eligibleDivisions.length) && (
          <Card className="grid gap-3 p-4">
            <p className="text-sm">เพิ่มทีมและรุ่นการแข่งขันที่รองรับก่อนลงสมัคร</p>
            <div className="flex flex-wrap gap-2">
              {!data.teams.length && <Action href="#teams">เพิ่มข้อมูลทีม</Action>}
              {!eligibleDivisions.length && (
                <Action href={`${manage}/divisions`}>เพิ่มรุ่นการแข่งขัน</Action>
              )}
            </div>
          </Card>
        )}
        {!editingEntry && (
          <Card className="grid gap-4 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <FormField label={`กรองตาม${data.event.teamLabel}`}>
                <Select value={teamId} onChange={(event) => setTeamId(event.target.value)}>
                  <option value="">ทุก{data.event.teamLabel}</option>
                  {data.teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="กรองตามชนิดกีฬา">
                <Select
                  value={sportId}
                  onChange={(event) => {
                    setSportId(event.target.value);
                    setDivisionId('');
                  }}
                >
                  <option value="">ทุกชนิดกีฬา</option>
                  {data.sports
                    .filter((sport) =>
                      eligibleDivisions.some((division) => division.sportId === sport.id),
                    )
                    .map((sport) => (
                      <option key={sport.id} value={sport.id}>
                        {sport.name}
                      </option>
                    ))}
                </Select>
              </FormField>
              <FormField label="กรองตามรุ่นการแข่งขัน">
                <Select value={divisionId} onChange={(event) => setDivisionId(event.target.value)}>
                  <option value="">ทุกรุ่นการแข่งขัน</option>
                  {eligibleDivisions
                    .filter((division) => !sportId || division.sportId === sportId)
                    .map((division) => (
                      <option key={division.id} value={division.id}>
                        {data.sports.find((sport) => sport.id === division.sportId)?.name} ·{' '}
                        {division.name}
                      </option>
                    ))}
                </Select>
              </FormField>
              <FormField label="กรองสถานะรายการสมัคร">
                <Select value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="">ทุกสถานะ</option>
                  {Object.entries(entryStatuses).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p role="status" className="text-sm text-muted-foreground">
                แสดง {visibleEntries.length} จาก {entries.length} รายการ
                {team ? ` · ${team.name}` : ''}
              </p>
              {filtersActive && (
                <Button
                  onClick={() => {
                    setTeamId('');
                    setSportId('');
                    setDivisionId('');
                    setStatus('');
                  }}
                >
                  <FilterX size={15} aria-hidden="true" />
                  ล้างตัวกรองรายการสมัคร
                </Button>
              )}
            </div>
          </Card>
        )}
        {renderEntries({
          rows: visibleEntries,
          defaultTeamId: teamId,
          defaultDivisionId: divisionId,
          filtered: filtersActive,
          onEditingChange: setEditingEntry,
        })}
        {!readOnly && !editingTeam && !editingEntry && entries.length > 0 && (
          <p className="text-sm text-muted-foreground">
            เมื่อข้อมูลสมัครพร้อมแล้ว ไปที่{' '}
            <a
              href={`${manage}/schedule`}
              className="inline-flex min-h-11 items-center font-semibold text-accent-foreground underline"
            >
              ตารางแข่งขัน
            </a>{' '}
            เพื่อจัดคู่แข่งขัน
          </p>
        )}
      </section>
    </div>
  );
}
