import Link from 'next/link';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { apiTransportMode } from '../../../transport-config.mjs';
import { resolveScreen } from './routes';

const DevelopmentScreen =
  process.env.NODE_ENV !== 'production' ? dynamic(() => import('./demo-app')) : null;
const RealAuthScreen =
  process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT === 'real'
    ? dynamic(() => import('./real-auth-app'))
    : null;
const RealPublicEvent = dynamic(() => import('./real-public-event'));

export function ScreenEntry({ parts }: { parts: string[] }) {
  const route = resolveScreen(parts);
  if (!route) notFound();
  const mode = apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV);
  if (DevelopmentScreen && mode === 'mock') {
    return <DevelopmentScreen route={route} />;
  }
  if (
    mode === 'real' &&
    route.audience === 'public' &&
    ['home', 'news', 'sports'].includes(route.section) &&
    route.slug
  ) {
    return (
      <RealPublicEvent
        key={`${route.slug}:${route.section}:${route.resourceId ?? ''}`}
        route={route}
        slug={route.slug}
      />
    );
  }
  if (
    RealAuthScreen &&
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
        <Link className="vs-button" href="/workspace">
          เลือกพื้นที่ทำงาน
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
