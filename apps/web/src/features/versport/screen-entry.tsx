import Link from 'next/link';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { apiTransportMode } from '../../../transport-config.mjs';
import { RealAuthScreen } from './real-auth-entry';
import { RealPublicEvent } from './real-public-entry';
import { resolveScreen } from './routes';

const DevelopmentScreen =
  process.env.NODE_ENV !== 'production' ? dynamic(() => import('./demo-app')) : null;
<<<<<<< HEAD
=======
const RealAuthScreen =
  process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT === 'real'
    ? dynamic(() => import('./real-auth-app'))
    : null;
const RealPublicEvent = dynamic(() => import('./real-public-event'));
>>>>>>> origin/develop

export function ScreenEntry({ parts }: { parts: string[] }) {
  const route = resolveScreen(parts);
  if (!route) notFound();
  const mode = apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV);
  if (route.section === 'bracket' && route.audience === 'public' && !route.resourceId && mode !== 'real') notFound();
  if (DevelopmentScreen && mode === 'mock') {
    return <DevelopmentScreen route={route} />;
  }
<<<<<<< HEAD
  if (mode === 'real' && route.audience === 'public' && route.slug) {
    return <RealPublicEvent key={route.slug} route={{ ...route, slug: route.slug }} />;
  }
  if (mode === 'real' && route.audience === 'auth') {
=======
  if (mode === 'real' && route.audience === 'public' && ['home', 'news', 'sports'].includes(route.section) && route.slug) {
    return <RealPublicEvent key={`${route.slug}:${route.section}:${route.resourceId ?? ''}`} route={route} slug={route.slug} />;
  }
  if (
    RealAuthScreen &&
    mode === 'real' &&
    (route.id === 'UX-PUB-01' ||
      route.audience === 'auth' ||
      route.audience === 'super-admin' ||
      route.audience === 'team-manager' ||
      route.audience === 'manage')
  ) {
>>>>>>> origin/develop
    return <RealAuthScreen route={route} />;
  }
  const realDirectory = mode === 'real' && route.id === 'UX-PUB-01';
  return (
    <main id="main-content" className="vs-public vs-stack">
      <header className="vs-public-header mb-2 flex flex-wrap items-center justify-between gap-2.5">
        <Link href="/" className="vs-brand">
          <span aria-hidden="true">V</span> versport
        </Link>
      </header>
      <h1>{route.title}</h1>
      <div className="vs-notice" role="status">
        {realDirectory
          ? 'รายการงานกีฬายังไม่เปิดให้บริการ กรุณาเปิดลิงก์ของงานกีฬาโดยตรง'
          : 'ส่วนนี้ยังไม่เปิดใช้งาน'}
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
      {!realDirectory && route.section !== 'directory' && (
        <Link className="vs-button" href="/">
          กลับหน้าแรก
        </Link>
      )}
    </main>
  );
}
