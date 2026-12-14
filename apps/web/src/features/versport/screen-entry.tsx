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

export function ScreenEntry({ parts }: { parts: string[] }) {
  const route = resolveScreen(parts);
  if (!route) notFound();
  const mode = apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV);
  if (DevelopmentScreen && mode === 'mock') {
    return <DevelopmentScreen route={route} />;
  }
  if (
    RealAuthScreen &&
    mode === 'real' &&
    (route.audience === 'auth' ||
      route.audience === 'super-admin' ||
      route.audience === 'manage')
  ) {
    return <RealAuthScreen route={route} />;
  }
  if (mode === 'real' && route.id === 'UX-PUB-01') {
    return (
      <main id="main-content" className="vs-public vs-stack vs-landing">
        <header className="vs-public-header">
          <Link href="/" className="vs-brand">
            <span className="vs-art vs-art-brand" aria-hidden="true" />
            versport
          </Link>
        </header>
        <section className="vs-hero">
          <span className="vs-art vs-art-speed-lines" aria-hidden="true" />
          <div className="vs-hero-content">
            <p className="vs-hero-event">VERSPORT PLATFORM</p>
            <div className="vs-hero-title">
              <div>GAME ON.</div>
              <span>MANAGE EASILY.</span>
            </div>
            <p>ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง รองรับทั้งเดสก์ท็อปและมือถือ</p>
          </div>
        </section>
        <section className="vs-card vs-stack vs-landing-card">
          <h1>เข้าใช้งานระบบจัดการแข่งขัน</h1>
          <p className="vs-muted">
            เข้าสู่ระบบเพื่อจัดการงานกีฬาในฐานะ Super Admin หรือ Event Admin รวมถึงตั้งค่าบัญชีและ MFA
          </p>
          <div className="vs-actions">
            <Link className="vs-button vs-primary" href="/login">
              เข้าสู่ระบบ
            </Link>
            <Link className="vs-button" href="/workspace">
              เลือกพื้นที่ทำงาน
            </Link>
          </div>
        </section>
      </main>
    );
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
