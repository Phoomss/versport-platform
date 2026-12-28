'use client';

import {
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  KeyRound,
  Palette,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Session } from '../contracts';
import { EmptyPanel, StatusDotBadge } from '../control-ui';
import { dateLabel, timeLabel } from '../ui';
import { MfaManagementSection, ProfileNameEditor } from './account-security';
import { ConfirmedLogoutActions } from './logout-actions';
import { workspacePath } from './membership';
import { AppearanceOptions, PlatformLayout } from './platform-layout';
import {
  eventStatusLabel,
  eventStatusTone,
  roleMeta,
  workspaceDisplayTitle,
} from './workspace-display';

function AccountPanel({
  id,
  title,
  icon,
  children,
}: {
  id: string;
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="min-w-0 overflow-visible p-4 sm:p-6">
      <div role="region" aria-labelledby={id} className="grid min-w-0 gap-4">
        <h2 id={id} className="flex items-center gap-2.5 font-bold">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
            {icon}
          </span>
          {title}
        </h2>
        {children}
      </div>
    </Card>
  );
}

export function AccountOverview({ profile }: { profile: Session }) {
  const assignments = new Map<string, Session['workspaces']>();
  for (const workspace of profile.workspaces) {
    const group = assignments.get(workspace.slug) ?? [];
    group.push(workspace);
    assignments.set(workspace.slug, group);
  }
  const [copyStatus, setCopyStatus] = useState<'copied' | 'error'>();
  const name = profile.name.trim();
  const nameParts = (name || profile.email).split(/\s+/);
  const initials = (
    nameParts.length > 1
      ? nameParts
          .slice(0, 2)
          .map((part) => Array.from(part)[0])
          .join('')
      : Array.from(nameParts[0] ?? '')
          .slice(0, 2)
          .join('')
  ).toUpperCase();

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
  }

  return (
    <PlatformLayout
      heading="บัญชีและความปลอดภัย"
      sectionLabel="บัญชีและความปลอดภัย"
      subtitle="จัดการโปรไฟล์ ดูสิทธิ์การเข้าถึง และตั้งค่าความปลอดภัยของบัญชี"
      breadcrumbs={[
        { label: 'ศูนย์รวมพื้นที่ทำงาน', href: '/me/workspaces' },
        { label: 'บัญชีและความปลอดภัย' },
      ]}
    >
      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6">
        <div className="grid min-w-0 gap-4 lg:gap-6">
          <AccountPanel
            id="account-profile"
            title="โปรไฟล์"
            icon={<UserRound size={18} aria-hidden="true" />}
          >
            <div className="flex min-w-0 items-center gap-3 rounded-xl bg-muted/40 p-3 sm:p-4">
              <span
                className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
                aria-hidden="true"
              >
                {initials || <UserRound size={20} />}
              </span>
              <div className="min-w-0 [overflow-wrap:anywhere]">
                {name && <p className="font-bold">{name}</p>}
                <h3 className="text-sm font-medium text-muted-foreground">{profile.email}</h3>
                {profile.username && (
                  <p className="text-xs text-muted-foreground">@{profile.username}</p>
                )}
                {profile.isActive !== undefined && (
                  <div className="mt-1">
                    <StatusDotBadge status={profile.isActive ? 'live' : 'neutral'}>
                      {profile.isActive ? 'บัญชีเปิดใช้งาน' : 'บัญชีปิดใช้งาน'}
                    </StatusDotBadge>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <ShadcnButton type="button" variant="outline" onClick={() => void copyEmail()}>
                {copyStatus === 'copied' ? (
                  <Check size={15} aria-hidden="true" />
                ) : (
                  <Copy size={15} aria-hidden="true" />
                )}
                คัดลอกอีเมล
              </ShadcnButton>
              <span role="status" className="text-sm text-muted-foreground">
                {copyStatus === 'copied' && 'คัดลอกอีเมลแล้ว'}
                {copyStatus === 'error' && 'ไม่สามารถคัดลอกอีเมลได้'}
              </span>
            </div>
            <ProfileNameEditor profile={profile} />
          </AccountPanel>

          <AccountPanel
            id="account-access"
            title="สิทธิ์การเข้าถึง"
            icon={<ShieldCheck size={18} aria-hidden="true" />}
          >
            {profile.workspaces.length > 0 ? (
              <ul className="grid gap-3">
                {[...assignments].map(([slug, group]) => (
                  <li key={slug} className="rounded-xl border border-border">
                    <h3 className="border-b border-border px-3 py-2 text-sm font-bold [overflow-wrap:anywhere]">
                      {workspaceDisplayTitle(group[0]!)}
                    </h3>
                    <ul className="divide-y divide-border">
                      {group.map((item) => {
                        const { label, Icon, tone } = roleMeta(item.audience);
                        const href = workspacePath(item);
                        return (
                          <li key={href}>
                            <Link
                              href={href}
                              className="flex min-h-14 items-center gap-3 rounded-lg p-3 transition-colors hover:bg-muted/40"
                            >
                              <Icon
                                size={18}
                                className="shrink-0 text-accent-foreground"
                                aria-hidden="true"
                              />
                              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                  <StatusDotBadge status={tone}>{label}</StatusDotBadge>
                                  {item.eventStatus && (
                                    <StatusDotBadge status={eventStatusTone[item.eventStatus]}>
                                      {eventStatusLabel[item.eventStatus]}
                                    </StatusDotBadge>
                                  )}
                                </div>
                                {(item.institutionName || item.teamName) && (
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {[item.institutionName, ...(item.teamNames ?? [item.teamName])]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                )}
                              </div>
                              <ChevronRight
                                size={16}
                                className="shrink-0 text-muted-foreground"
                                aria-hidden="true"
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyPanel icon={ShieldCheck} title="ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย" />
            )}
            <ShadcnButton asChild variant="outline" className="justify-self-start">
              <Link href="/me/workspaces">
                ไปที่ศูนย์พื้นที่ทำงาน <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </ShadcnButton>
          </AccountPanel>
        </div>

        <div className="grid min-w-0 gap-4 lg:gap-6">
          <AccountPanel
            id="account-preferences"
            title="การแสดงผล"
            icon={<Palette size={18} aria-hidden="true" />}
          >
            <p className="text-sm text-muted-foreground">
              เลือกธีมสำหรับบัญชีและศูนย์พื้นที่ทำงานบนเบราว์เซอร์นี้
            </p>
            <AppearanceOptions />
          </AccountPanel>

          <AccountPanel
            id="account-security"
            title="ความปลอดภัย"
            icon={<KeyRound size={18} aria-hidden="true" />}
          >
            <div className="grid gap-3" role="group" aria-label="รหัสผ่านและเซสชัน">
              {(profile.lastLoginAt || profile.passwordChangedAt) && (
                <dl className="grid gap-3 rounded-xl bg-muted/40 p-3 text-sm">
                  {profile.lastLoginAt && (
                    <div>
                      <dt className="text-muted-foreground">เข้าสู่ระบบล่าสุด</dt>
                      <dd className="font-semibold">
                        {dateLabel(profile.lastLoginAt)} · {timeLabel(profile.lastLoginAt)} น.
                      </dd>
                    </div>
                  )}
                  {profile.passwordChangedAt && (
                    <div>
                      <dt className="text-muted-foreground">เปลี่ยนรหัสผ่านล่าสุด</dt>
                      <dd className="font-semibold">
                        {dateLabel(profile.passwordChangedAt)} ·{' '}
                        {timeLabel(profile.passwordChangedAt)} น.
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              <ShadcnButton asChild variant="default" className="justify-self-start">
                <Link href="/me/account?change=1">
                  <KeyRound size={16} aria-hidden="true" /> เปลี่ยนรหัสผ่าน
                </Link>
              </ShadcnButton>
              <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                <ConfirmedLogoutActions allDevices />
              </div>
            </div>
            <MfaManagementSection profile={profile} />
          </AccountPanel>
        </div>
      </div>
    </PlatformLayout>
  );
}
