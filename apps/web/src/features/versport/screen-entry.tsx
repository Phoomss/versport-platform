import Link from 'next/link';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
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
    <main id="main-content" className="vs-public vs-stack">
      <header className="vs-public-header mb-2 flex flex-wrap items-center justify-between gap-2.5">
        <Link href="/" className="vs-brand">
          <span aria-hidden="true">V</span> versport
        </Link>
      </header>
      <h1>{route.title}</h1>
      <div className="vs-notice" role="status">
        ส่วนนี้ยังไม่เปิดใช้งาน
      </div>
      {mode === 'real' && (
        <Link className="vs-button vs-primary" href="/login">
          เข้าสู่ระบบ
        </Link>
      )}
      {mode === 'real' && route.audience !== 'public' && (
        <Link className="vs-button" href="/me/workspaces">
          พื้นที่ทำงานของฉัน
        </Link>
      )}
      {route.section !== 'directory' && (
        <Link className="vs-button" href="/">
          กลับหน้าแรก
        </Link>
      )}
    </main>
  );
}
