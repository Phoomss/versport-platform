'use client';

import dynamic from 'next/dynamic';
import { ShadcnAlert } from '@/components/ui/alert';

const RealPublicEvent = dynamic(
  () => import('./real-public-event').then((module) => module.RealPublicEvent),
  {
    ssr: false,
    loading: () => (
      <main
        id="main-content"
        className="mx-auto grid w-full max-w-[880px] content-start gap-4 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-8"
      >
        <h1 className="text-2xl font-bold">งานกีฬา</h1>
        <ShadcnAlert variant="neutral" role="status">
          กำลังโหลดข้อมูลงานกีฬา
        </ShadcnAlert>
      </main>
    ),
  },
);

export { RealPublicEvent };
