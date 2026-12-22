'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Building2,
  ChevronRight,
  ClipboardCheck,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trophy,
  UserCog,
  Users,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { workspaceDisplayTitle } from './auth/account';
import { workspacePath } from './auth/membership';
import { useAuth } from './auth/provider';
import { StatusDotBadge } from './control-ui';
import { Action, Brand } from './ui';

export function RealLandingPortal() {
  const { profile, state } = useAuth();
  const recovering = state.status === 'recovering';

  const primaryHref = profile
    ? profile.mustChangePassword
      ? '/me/account?change=1'
      : profile.isSuperAdmin
        ? '/super-admin/events'
        : profile.workspaces[0]
          ? workspacePath(profile.workspaces[0])
          : '/me/workspaces'
    : '/login';

  const primaryLabel = profile
    ? profile.mustChangePassword
      ? 'เปลี่ยนรหัสผ่านก่อนใช้งาน'
      : profile.isSuperAdmin
        ? 'เปิด Super Admin Control Panel'
        : profile.workspaces[0]
          ? 'เข้าสู่พื้นที่ทำงานของคุณ'
          : 'พื้นที่ทำงานของฉัน'
    : 'เข้าสู่ระบบ';

  const roleMeta = (audience: 'super-admin' | 'manage' | 'scorekeeper' | 'team-manager') => {
    switch (audience) {
      case 'super-admin':
        return { label: 'Super Admin', Icon: ShieldCheck, variant: 'finished' as const };
      case 'manage':
        return { label: 'Event Admin', Icon: Trophy, variant: 'live' as const };
      case 'scorekeeper':
        return { label: 'Scorekeeper', Icon: ClipboardCheck, variant: 'verified' as const };
      case 'team-manager':
        return { label: 'Team Manager', Icon: Users, variant: 'warning' as const };
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--background)] text-[var(--foreground)]">
      <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex min-h-[60px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <Brand />
          <div className="flex items-center gap-2">
            {profile ? (
              <>
                <Link
                  href="/me/account"
                  className="hidden min-h-[40px] items-center gap-2 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-accent sm:inline-flex"
                >
                  <UserCog size={15} aria-hidden="true" />
                  <span className="max-w-[160px] truncate">{profile.name}</span>
                </Link>
                <Action href={primaryHref} primary className="min-h-[40px] px-3.5 text-sm">
                  ไปที่ระบบจัดการ
                  <ArrowRight size={15} aria-hidden="true" />
                </Action>
              </>
            ) : (
              <>
                <Action href="/activate" className="hidden min-h-[40px] px-3.5 text-sm sm:inline-flex">
                  เปิดใช้งานบัญชี
                </Action>
                <Action href="/login" primary className="min-h-[40px] px-4 text-sm">
                  เข้าสู่ระบบ
                  <ArrowRight size={15} aria-hidden="true" />
                </Action>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto grid max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-10">
        {/* Hero Banner matching Versport Athletic Stadium design */}
        <section
          className="relative overflow-hidden rounded-3xl border border-border bg-[#0e140f] p-6 text-white shadow-xl sm:p-10 lg:p-12"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 12%, rgba(198, 244, 50, 0.26), transparent 46%), linear-gradient(180deg, rgba(12, 18, 13, 0.72) 0%, rgba(12, 18, 13, 0.58) 52%, rgba(12, 18, 13, 0.86) 100%), url('/images/auth-stadium.webp')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="relative z-10 grid max-w-2xl gap-4">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#c6f432]/40 bg-[#c6f432]/15 px-3.5 py-1 text-xs font-bold tracking-wider text-[#c6f432] backdrop-blur-sm">
              <Activity size={14} aria-hidden="true" />
              VERSPORT PLATFORM
            </span>
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              {profile ? `ยินดีต้อนรับกลับ, ${profile.name}` : 'เข้าใช้งานระบบจัดการแข่งขัน'}
            </h1>
            <p className="text-sm leading-relaxed text-white/85 sm:text-base">
              ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง ครบทั้ง Super Admin และ Event Admin
              ตั้งแต่ตั้งค่าธีม สนาม ชนิดกีฬา จัดตารางอัตโนมัติ เช็กชื่อ E-ID ตรวจรับรองผล ไปจนถึงออกเกียรติบัตร
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Action href={primaryHref} primary>
                {recovering ? 'กำลังตรวจสอบเซสชัน…' : primaryLabel}
                <ArrowRight size={17} aria-hidden="true" />
              </Action>
              {profile ? (
                <Link
                  href="/me/workspaces"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  เลือกพื้นที่ทำงานทั้งหมด
                </Link>
              ) : (
                <Link
                  href="/activate"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <Sparkles size={16} aria-hidden="true" className="text-[#c6f432]" />
                  เปิดใช้งานบัญชีใหม่
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* Signed-in user quick workspaces */}
        {profile && profile.workspaces.length > 0 && (
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <CardTitle>พื้นที่ทำงานของคุณ</CardTitle>
                <CardDescription>เลือกเข้าจัดการงานกีฬาหรือแพลตฟอร์มได้ทันที</CardDescription>
              </div>
              <Link
                href="/me/workspaces"
                className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
              >
                <span>ทั้งหมด ({profile.workspaces.length})</span>
                <ChevronRight size={14} aria-hidden="true" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {profile.workspaces.map((item) => {
                  const { label, Icon, variant } = roleMeta(item.audience);
                  const href = workspacePath(item);
                  const title = workspaceDisplayTitle(item);
                  return (
                    <Link
                      key={href}
                      href={href}
                      className="group flex min-h-[76px] items-center justify-between gap-3 rounded-2xl border border-border bg-background/60 p-4 transition-all hover:border-[#86b817] hover:bg-card hover:shadow-xs"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            item.audience === 'super-admin'
                              ? 'bg-[#111710] text-[#c6f432]'
                              : 'bg-accent text-accent-foreground'
                          }`}
                        >
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        <div className="grid min-w-0 gap-1">
                          <strong className="truncate text-sm font-bold text-foreground">
                            {title}
                          </strong>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                            <StatusDotBadge status={variant}>{label}</StatusDotBadge>
                            {item.institutionName && (
                              <span className="inline-flex min-w-0 items-center gap-1 truncate">
                                <Building2 size={11} className="shrink-0" aria-hidden="true" />
                                <span className="truncate">{item.institutionName}</span>
                              </span>
                            )}
                            {item.slug && (
                              <span className="font-mono text-[0.7rem]">/e/{item.slug}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        size={17}
                        aria-hidden="true"
                        className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      />
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Platform Capabilities Overview */}
        <section
          aria-label="ความสามารถหลักของระบบ"
          className="grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          <Card>
            <CardHeader>
              <span className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <CardTitle className="text-base">Platform Control (Super Admin)</CardTitle>
              <CardDescription>
                สร้าง โคลน และควบคุมวงจรชีวิตงานกีฬาทุกสถาบัน จัดการบัญชีผู้ใช้ รายงานรวม CSV/JSON และ Audit Logs
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <span className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Trophy size={20} aria-hidden="true" />
              </span>
              <CardTitle className="text-base">Event Control (Event Admin)</CardTitle>
              <CardDescription>
                ตั้งค่าธีม ข่าวสาร กีฬา รุ่น ทีม สนาม จัดตารางอัตโนมัติ ตรวจผล คำประท้วง นักกีฬา E-ID และออกเกียรติบัตร PDF
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <span className="mb-1 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Smartphone size={20} aria-hidden="true" />
              </span>
              <CardTitle className="text-base">พร้อมใช้งานทั้ง Web & Mobile</CardTitle>
              <CardDescription>
                รองรับการทำงานข้างสนามผ่านมือถือ (สแกน QR เช็กชื่อ, ตรวจคะแนน, ดูตาราง) พร้อมความปลอดภัย MFA และ HttpOnly Session
              </CardDescription>
            </CardHeader>
          </Card>
        </section>

        <footer className="pb-6 pt-2 text-center text-xs text-muted-foreground">
          © VERSPORT · ระบบบริหารจัดการแข่งขันกีฬามาตรฐานองค์กร
        </footer>
      </main>
    </div>
  );
}
