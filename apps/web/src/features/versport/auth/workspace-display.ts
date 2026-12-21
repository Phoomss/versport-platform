import { ClipboardCheck, ShieldCheck, Trophy, Users } from 'lucide-react';
import type { Workspace } from '../contracts';

export const eventStatusTone: Record<
  NonNullable<Workspace['eventStatus']>,
  'neutral' | 'warning' | 'live' | 'danger' | 'finished'
> = {
  draft: 'neutral',
  pending: 'warning',
  active: 'live',
  suspended: 'danger',
  archived: 'finished',
};

export const eventStatusLabel: Record<NonNullable<Workspace['eventStatus']>, string> = {
  draft: 'Draft',
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
  archived: 'Archived',
};

export function roleMeta(audience: Workspace['audience']) {
  switch (audience) {
    case 'super-admin':
      return {
        label: 'Super Admin',
        desc: 'แพลตฟอร์มกลาง',
        cta: 'เปิดศูนย์ควบคุม',
        Icon: ShieldCheck,
        tone: 'finished' as const,
      };
    case 'manage':
      return {
        label: 'Event Admin',
        desc: 'จัดการงานกีฬา',
        cta: 'เข้าจัดการงานกีฬา',
        Icon: Trophy,
        tone: 'live' as const,
      };
    case 'scorekeeper':
      return {
        label: 'Scorekeeper',
        desc: 'บันทึกคะแนน',
        cta: 'เข้าบันทึกคะแนน',
        Icon: ClipboardCheck,
        tone: 'verified' as const,
      };
    case 'team-manager':
      return {
        label: 'Team Manager',
        desc: 'พื้นที่ทีม',
        cta: 'เปิดพื้นที่ทีม',
        Icon: Users,
        tone: 'warning' as const,
      };
  }
}

export function workspaceDisplayTitle(workspace: Workspace): string {
  if (workspace.audience === 'super-admin') return 'จัดการแพลตฟอร์มส่วนกลาง';
  if (workspace.eventName) return workspace.eventName;
  return (
    workspace.label.replace(/\s*·\s*(แอดมินงานกีฬา|ผู้บันทึกคะแนน|ผู้จัดการทีม).*$/, '').trim() ||
    workspace.label
  );
}

