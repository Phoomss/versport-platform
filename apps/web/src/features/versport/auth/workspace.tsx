'use client';

import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BarChart3, Building2, Calendar, ExternalLink, History, Plus, RefreshCw, ShieldCheck, Trophy, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnSelect } from '@/components/ui/select';
import { useAdminEventDirectory } from '../admin-events-context';
import type { Session, Workspace } from '../contracts';
import { EmptyPanel, SearchField, StatusDotBadge, TableToolbar } from '../control-ui';
import { eventPath } from '../routes';
import { dateLabel } from '../ui';
import { AuthAlert } from './forms';
import { ConfirmedLogoutActions } from './logout-actions';
import { workspacePath } from './membership';
import { PlatformLayout } from './platform-layout';
import { useAuth, useAuthMode } from './provider';
import { eventStatusLabel, eventStatusTone, roleMeta, workspaceDisplayTitle } from './workspace-display';

type EventAccess = {
  role: Workspace['audience'];
  href: string;
  membership?: Workspace;
};

type EventWorkspaces = {
  slug: string;
  title: string;
  institution?: string;
  status?: Workspace['eventStatus'];
  startDate?: string | null;
  endDate?: string | null;
  publicLink?: boolean;
  access: EventAccess[];
};

function EventWorkspaceCard({ event }: { event: EventWorkspaces }) {
  const eventDates = [event.startDate, event.endDate].flatMap((date) => date ? [dateLabel(date)] : []);
  return (
    <Card className="flex min-w-0 flex-col overflow-visible transition-[border-color,box-shadow] duration-150 hover:border-accent-foreground hover:shadow-md focus-within:border-accent-foreground focus-within:shadow-md motion-reduce:transition-none">
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
          <Trophy size={21} aria-hidden="true" />
        </span>
        <div className="grid min-w-0 flex-1 gap-1 [overflow-wrap:anywhere]">
          <h3 className="text-base font-bold sm:text-lg">{event.title}</h3>
          {event.institution && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Building2 size={14} className="shrink-0" aria-hidden="true" /> {event.institution}
            </p>
          )}
          {eventDates.length > 0 && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar size={14} className="shrink-0" aria-hidden="true" />
              {eventDates.join(' – ')}
            </p>
          )}
          {event.status && (
            <div>
              <StatusDotBadge status={eventStatusTone[event.status]}>{eventStatusLabel[event.status]}</StatusDotBadge>
            </div>
          )}
        </div>
      </div>
      <ul className="mt-auto divide-y divide-border border-t border-border">
        {event.access.map(({ role, href, membership }) => {
          const { label, cta, Icon, tone } = roleMeta(role);
          return (
            <li key={href} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
              <div className="grid min-w-0 gap-1 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap items-center gap-2">
                  <Icon size={16} className="shrink-0 text-accent-foreground" aria-hidden="true" />
                  <StatusDotBadge status={tone}>{label}</StatusDotBadge>
                  {!membership && <span className="text-xs text-muted-foreground">สิทธิ์ส่วนกลาง</span>}
                </div>
                {membership?.teamName && (
                  <p className="text-xs text-muted-foreground">{membership.teamNames?.join(' · ') ?? membership.teamName}</p>
                )}
                {Boolean(membership?.assignedSports?.length) && (
                  <p className="text-xs text-muted-foreground">{membership?.assignedSports?.join(' · ')}</p>
                )}
              </div>
              <ShadcnButton asChild variant="default" className="ml-auto">
                <Link href={href}>
                  {membership ? cta : 'เข้าจัดการงานกีฬา'} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </ShadcnButton>
            </li>
          );
        })}
      </ul>
      {event.publicLink && (
        <div className="border-t border-border px-4 py-2 sm:px-5">
          <ShadcnButton asChild variant="outline">
            <Link href={eventPath(event.slug)}>
              <ExternalLink size={15} aria-hidden="true" /> หน้าสาธารณะ
            </Link>
          </ShadcnButton>
        </div>
      )}
    </Card>
  );
}

export function WorkspaceScreen({ profile }: { profile: Session }) {
  const mode = useAuthMode();
  const auth = useAuth();
  const queryClient = useQueryClient();
  const directory = useAdminEventDirectory();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'synced' | 'error'>('idle');
  const canRefresh = mode === 'real' && Boolean(auth.adapter.refreshWorkspaces);
  const hasPlatformControl = Boolean(profile.isSuperAdmin) ||
    profile.workspaces.some((item) => item.audience === 'super-admin');

  const bySlug = new Map<string, EventWorkspaces>();
  const eventMeta = new Map(directory.events.map((item) => [item.slug, item]));
  for (const item of profile.workspaces) {
    if (item.audience === 'super-admin') continue;
    const meta = eventMeta.get(item.slug);
    const status = item.eventStatus ?? (meta?.visibility ? meta.status : undefined);
    const event = bySlug.get(item.slug) ?? {
      slug: item.slug,
      title: workspaceDisplayTitle(item),
      institution: item.institutionName ?? meta?.institutionName,
      status,
      startDate: meta?.startDate,
      endDate: meta?.endDate,
      publicLink: mode === 'real' && meta?.visibility !== 'private' &&
        (status === 'active' || status === 'archived'),
      access: [],
    };
    const href = workspacePath(item);
    if (!event.access.some((access) => access.href === href)) {
      event.access.push({ role: item.audience, href, membership: item });
    }
    bySlug.set(item.slug, event);
  }

  if (profile.isSuperAdmin && mode === 'real') {
    for (const item of directory.events) {
      if (!item.visibility) continue;
      const event = bySlug.get(item.slug) ?? {
        slug: item.slug,
        title: item.name,
        institution: item.institutionName,
        status: item.status,
        startDate: item.startDate,
        endDate: item.endDate,
        publicLink: item.visibility === 'public' &&
          (item.status === 'active' || item.status === 'archived'),
        access: [],
      };
      const href = eventPath(item.slug, '/manage');
      if (!event.access.some((access) => access.href === href)) {
        event.access.push({ role: 'super-admin', href });
      }
      bySlug.set(item.slug, event);
    }
  }

  const events = [...bySlug.values()];
  const roles = [...new Set(events.flatMap((event) => event.access.map(({ role }) => role)))];
  const statuses = [...new Set(events.flatMap(({ status }) => status ? [status] : []))];
  const query = search.trim().toLowerCase();
  const selectedRole = roles.some((role) => role === roleFilter) ? roleFilter : 'all';
  const selectedStatus = statuses.some((status) => status === statusFilter) ? statusFilter : 'all';
  const filteredEvents = events.flatMap((event) => {
    if (selectedStatus !== 'all' && selectedStatus !== event.status) return [];
    const eventMatches = [event.title, event.slug, event.institution, event.status && eventStatusLabel[event.status]]
      .some((value) => value?.toLowerCase().includes(query));
    const access = event.access.filter(({ role, membership }) =>
      (selectedRole === 'all' || selectedRole === role) &&
      (eventMatches || [
        roleMeta(role).label, roleMeta(role).desc, membership?.label, membership?.teamName,
        ...(membership?.teamNames ?? []),
        ...(membership?.assignedSports ?? []),
      ].some((value) => value?.toLowerCase().includes(query))),
    );
    return access.length ? [{ ...event, access }] : [];
  });

  function resetFilters() {
    setSearch('');
    setRoleFilter('all');
    setStatusFilter('all');
  }

  async function refreshWorkspaces() {
    if (refreshing || !auth.adapter.refreshWorkspaces) return;
    setRefreshing(true);
    setRefreshStatus('idle');
    try {
      const fresh = await auth.adapter.refreshWorkspaces();
      auth.session.updateProfile(fresh);
      if (fresh.isSuperAdmin) {
        await queryClient.invalidateQueries({
          queryKey: ['versport', 'private', 'super-admin', 'switcher-events'],
        }, { throwOnError: true });
      }
      setRefreshStatus('synced');
    } catch {
      setRefreshStatus('error');
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <PlatformLayout
      heading="พื้นที่ทำงานของฉัน"
      greeting={`สวัสดี ${profile.name.trim() || profile.email}`}
      subtitle={profile.email}
      actions={<ConfirmedLogoutActions />}
    >
      {hasPlatformControl && (
        <Card className="overflow-visible p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                <ShieldCheck size={21} aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-bold">ศูนย์ควบคุมแพลตฟอร์มส่วนกลาง</h2>
                <StatusDotBadge status="finished">Super Admin</StatusDotBadge>
              </div>
            </div>
            <ShadcnButton asChild variant="default">
              <Link href="/super-admin/events">
                เปิดศูนย์ควบคุม <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </ShadcnButton>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">
            <ShadcnButton asChild variant="outline">
              <Link href="/super-admin/events/new"><Plus size={16} aria-hidden="true" /> สร้างงานใหม่</Link>
            </ShadcnButton>
            <ShadcnButton asChild variant="outline">
              <Link href="/super-admin/accounts"><Users size={16} aria-hidden="true" /> บัญชีผู้ใช้และสิทธิ์</Link>
            </ShadcnButton>
            {mode === 'real' && (
              <>
                <ShadcnButton asChild variant="outline">
                  <Link href="/super-admin/reports"><BarChart3 size={16} aria-hidden="true" /> รายงานแพลตฟอร์ม</Link>
                </ShadcnButton>
                <ShadcnButton asChild variant="outline">
                  <Link href="/super-admin/audit-logs"><History size={16} aria-hidden="true" /> บันทึกเหตุการณ์</Link>
                </ShadcnButton>
              </>
            )}
          </div>
        </Card>
      )}

      <section aria-labelledby="event-workspaces" className="grid min-w-0 gap-3 sm:gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="event-workspaces" className="font-bold">พื้นที่ทำงานตามงานกีฬา</h2>
          {canRefresh && (
            <ShadcnButton type="button" variant="outline" onClick={() => void refreshWorkspaces()} disabled={refreshing}>
              <RefreshCw size={16} aria-hidden="true" className={refreshing ? 'motion-safe:animate-spin' : undefined} />
              {refreshing ? 'กำลังอัปเดต…' : 'รีเฟรชสิทธิ์'}
            </ShadcnButton>
          )}
        </div>
        {refreshStatus === 'synced' && <AuthAlert kind="success">อัปเดตสิทธิ์และพื้นที่ทำงานแล้ว</AuthAlert>}
        {refreshStatus === 'error' ? (
          <AuthAlert kind="error">ไม่สามารถรีเฟรชสิทธิ์ได้ กรุณาลองอีกครั้ง</AuthAlert>
        ) : directory.error && (
          <AuthAlert kind="error">โหลดรายการงานกีฬาของแพลตฟอร์มไม่สำเร็จ กรุณารีเฟรชสิทธิ์</AuthAlert>
        )}
        {directory.loading && (
          <p role="status" className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
            กำลังโหลดงานกีฬาของแพลตฟอร์ม…
          </p>
        )}
        {events.length > 0 && (
          <Card className="overflow-visible">
            <TableToolbar className="border-b-0" countText={`แสดง ${filteredEvents.length} จาก ${events.length} งาน`}>
              <SearchField
                label="ค้นหาพื้นที่ทำงาน"
                placeholder="ค้นหางานกีฬา สถาบัน บทบาท หรือทีม"
                value={search}
                onChange={setSearch}
              />
              {roles.length > 1 && (
                <ShadcnSelect
                  aria-label="กรองตามบทบาท"
                  className="w-full sm:w-auto"
                  value={selectedRole}
                  onChange={(event) => setRoleFilter(event.target.value)}
                >
                  <option value="all">ทุกบทบาท</option>
                  {roles.map((role) => <option key={role} value={role}>{roleMeta(role).label}</option>)}
                </ShadcnSelect>
              )}
              {statuses.length > 1 && (
                <ShadcnSelect
                  aria-label="กรองตามสถานะงานกีฬา"
                  className="w-full sm:w-auto"
                  value={selectedStatus}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">ทุกสถานะ</option>
                  {statuses.map((status) => <option key={status} value={status}>{eventStatusLabel[status]}</option>)}
                </ShadcnSelect>
              )}
              {(query || selectedRole !== 'all' || selectedStatus !== 'all') && (
                <ShadcnButton type="button" variant="outline" onClick={resetFilters}>ล้างตัวกรอง</ShadcnButton>
              )}
            </TableToolbar>
          </Card>
        )}
        {filteredEvents.length ? (
          <div className={`grid min-w-0 gap-3 sm:gap-4 ${events.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {filteredEvents.map((event) => <EventWorkspaceCard key={event.slug} event={event} />)}
          </div>
        ) : (events.length > 0 || (!directory.loading && !directory.error)) && (
          <Card className="p-4">
            <EmptyPanel
              icon={Trophy}
              title={events.length ? 'ไม่พบพื้นที่ทำงานตามเงื่อนไขที่เลือก' : 'ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย'}
              description={events.length
                ? 'ลองค้นหาด้วยคำอื่นหรือล้างตัวกรองเพื่อดูทุกงาน'
                : hasPlatformControl
                  ? 'คุณสามารถสร้างงานกีฬาใหม่จากศูนย์ควบคุมแพลตฟอร์ม'
                  : 'ติดต่อผู้ดูแลเพื่อขอสิทธิ์เข้าร่วมงานกีฬา'}
              action={events.length ? (
                <ShadcnButton type="button" variant="outline" onClick={resetFilters}>
                  ล้างตัวกรองทั้งหมด
                </ShadcnButton>
              ) : undefined}
            />
          </Card>
        )}
      </section>
    </PlatformLayout>
  );
}
