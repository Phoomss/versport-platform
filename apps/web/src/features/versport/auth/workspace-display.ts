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
  draft: 'ฉบับร่าง',
  pending: 'รออนุมัติ',
  active: 'กำลังเปิดใช้งาน',
  suspended: 'ถูกระงับ',
  archived: 'เก็บถาวร',
};

export function roleMeta(audience: Workspace['audience']) {
  switch (audience) {
    case 'super-admin':
      return {
        label: 'Super Admin',
        thaiLabel: 'ผู้ดูแลแพลตฟอร์ม',
        desc: 'จัดการงานกีฬา บัญชีผู้ใช้ และรายงานส่วนกลาง',
        cta: 'เปิดศูนย์ควบคุม',
        Icon: ShieldCheck,
        tone: 'finished' as const,
      };
    case 'manage':
      return {
        label: 'Event Admin',
        thaiLabel: 'แอดมินงานกีฬา',
        desc: 'ตั้งค่างาน กีฬา ตารางแข่ง และรับรองผล',
        cta: 'เข้าจัดการงานกีฬา',
        Icon: Trophy,
        tone: 'live' as const,
      };
    case 'scorekeeper':
      return {
        label: 'Scorekeeper',
        thaiLabel: 'ผู้บันทึกคะแนน',
        desc: 'บันทึกคะแนนสดและส่งผลแมตช์ที่ได้รับมอบหมาย',
        cta: 'เข้าบันทึกคะแนน',
        Icon: ClipboardCheck,
        tone: 'verified' as const,
      };
    case 'team-manager':
      return {
        label: 'Team Manager',
        thaiLabel: 'ผู้จัดการทีม',
        desc: 'จัดการนักกีฬา E-ID รายชื่อตามรุ่น และติดตามผลทีม',
        cta: 'เปิดพื้นที่ทีม',
        Icon: Users,
        tone: 'warning' as const,
      };
  }
}

export function workspaceDisplayTitle(workspace: Workspace): string {
  if (workspace.audience === 'super-admin') return 'ศูนย์ควบคุมแพลตฟอร์มส่วนกลาง';
  if (workspace.eventName) return workspace.eventName;
  return (
    workspace.label.replace(/\s*·\s*(แอดมินงานกีฬา|ผู้บันทึกคะแนน|ผู้จัดการทีม).*$/, '').trim() ||
    workspace.label
  );
}
