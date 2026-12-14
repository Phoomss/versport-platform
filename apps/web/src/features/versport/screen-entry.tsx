import Link from 'next/link';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { apiTransportMode } from '../../../transport-config.mjs';
import { resolveScreen } from './routes';

const DevelopmentScreen =
  process.env.NODE_ENV !== 'production' ? dynamic(() => import('./demo-app')) : null;

export function ScreenEntry({ parts }: { parts: string[] }) {
  const route = resolveScreen(parts);
  if (!route) notFound();
  if (
    DevelopmentScreen &&
    apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV) === 'mock'
  ) {
    return <DevelopmentScreen route={route} />;
  }
  return (
    <main id="main-content" className="vs-public vs-stack">
      <header className="vs-public-header">
        <Link href="/" className="vs-brand">
          <span aria-hidden="true">V</span> versport
        </Link>
      </header>
      <h1>{route.title}</h1>
      <div className="vs-notice" role="status">
        ส่วนนี้ยังไม่เปิดใช้งาน
      </div>
      {route.section !== 'directory' && (
        <Link className="vs-button" href="/">
          กลับหน้าแรก
        </Link>
      )}
    </main>
  );
}
