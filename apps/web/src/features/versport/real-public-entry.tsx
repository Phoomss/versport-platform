'use client';

import dynamic from 'next/dynamic';

const RealPublicEvent = dynamic(
  () => import('./real-public-event').then((module) => module.RealPublicEvent),
  {
    ssr: false,
    loading: () => (
      <main id="main-content" className="vs-public vs-stack">
        <h1>งานกีฬา</h1>
        <div className="vs-notice" role="status">
          กำลังโหลดข้อมูลงานกีฬา
        </div>
      </main>
    ),
  },
);

export { RealPublicEvent };
