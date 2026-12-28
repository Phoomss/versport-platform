import Link from 'next/link';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { ShadcnAlert } from '@/components/ui/alert';
import { ShadcnButton } from '@/components/ui/button';
import { apiTransportMode } from '../../../transport-config.mjs';
import { RealAuthScreen } from './real-auth-entry';
import { RealPublicEvent } from './real-public-entry';
import { resolveScreen } from './routes';

const DevelopmentScreen =
  process.env.NODE_ENV !== 'production' ? dynamic(() => import('./demo-app')) : null;

export function ScreenEntry({
  parts,
  persistentEvent,
}: {
  parts: string[];
  persistentEvent?: boolean;
}) {
  const route = resolveScreen(parts);
  if (!route) notFound();
  const mode = apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV);
  if (
    mode !== 'real' &&
    route.section === 'bracket' &&
    route.audience === 'public' &&
    !route.resourceId
  ) {
    notFound();
  }
  if (persistentEvent && mode !== 'disabled' && route.audience === 'public' && route.slug) {
    // Give the page segment a scroll target while the event shell stays in its layout.
    return <div aria-hidden="true" className="h-px -mb-px" />;
  }
  if (DevelopmentScreen && mode === 'mock') {
    return <DevelopmentScreen route={route} />;
  }
  if (mode === 'real' && route.audience === 'public' && route.slug) {
    return <RealPublicEvent key={route.slug} route={{ ...route, slug: route.slug }} />;
  }
  if (
    mode === 'real' &&
    (route.id === 'UX-PUB-01' ||
      route.audience === 'auth' ||
      route.audience === 'super-admin' ||
      route.audience === 'team-manager' ||
      route.audience === 'scorekeeper' ||
      route.audience === 'manage')
  ) {
    return <RealAuthScreen route={route} />;
  }
  return (
    <main
      id="main-content"
      className="mx-auto grid w-full max-w-[880px] content-start gap-4 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-6"
    >
      <header className="mb-2 flex flex-wrap items-center justify-between gap-2.5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap font-numeric text-[1.625rem] font-bold italic leading-none text-foreground"
        >
          <span aria-hidden="true">V</span> versport
        </Link>
      </header>
      <h1 className="text-2xl font-bold">{route.title}</h1>
      <ShadcnAlert variant="neutral" role="status">
        ส่วนนี้ยังไม่เปิดใช้งาน
      </ShadcnAlert>
      <div className="flex flex-wrap gap-2">
        {mode === 'real' && (
          <ShadcnButton asChild variant="default">
            <Link href="/login">เข้าสู่ระบบ</Link>
          </ShadcnButton>
        )}
        {mode === 'real' && route.audience !== 'public' && (
          <ShadcnButton asChild variant="outline">
            <Link href="/me/workspaces">พื้นที่ทำงานของฉัน</Link>
          </ShadcnButton>
        )}
        {route.section !== 'directory' && (
          <ShadcnButton asChild variant="outline">
            <Link href="/">กลับหน้าแรก</Link>
          </ShadcnButton>
        )}
      </div>
    </main>
  );
}
