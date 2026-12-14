import Link from 'next/link';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { apiTransportMode } from '../../../transport-config.mjs';
import { resolveScreen } from './routes';

const DevelopmentScreen =
  process.env.NODE_ENV !== 'production' ? dynamic(() => import('./demo-app')) : null;

const RealPublicEvent =
  process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT === 'real'
    ? dynamic(() => import('./real-public-event').then((module) => module.RealPublicEvent))
    : null;

export function ScreenEntry({ parts }: { parts: string[] }) {
  const route = resolveScreen(parts);
  if (!route) notFound();
  const mode = apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV);
  if (DevelopmentScreen && mode === 'mock') {
    return <DevelopmentScreen route={route} />;
  }
  if (RealPublicEvent && route.audience === 'public' && route.slug) {
    return <RealPublicEvent key={route.slug} route={{ ...route, slug: route.slug }} />;
  }
  const realDirectory = mode === 'real' && route.id === 'UX-PUB-01';
  return (
    <main id="main-content" className="vs-public vs-stack">
      <header className="vs-public-header">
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
      {!realDirectory && route.section !== 'directory' && (
        <Link className="vs-button" href="/">
          กลับหน้าแรก
        </Link>
      )}
    </main>
  );
}
