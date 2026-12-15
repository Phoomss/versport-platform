'use client';

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Copy, Plus } from 'lucide-react';
import { Button, Skeleton } from '../primitives';
import type { ScreenRoute } from '../routes';
import { Action, ErrorNotice } from '../ui';
import { AccountWorkspace } from './accounts';
import { PlatformAuditLogsWorkspace } from './audit-logs';
import type { SuperAdminAdapter } from './contracts';
import { EventDetail, EventForm, EventList, eventSubtitle } from './events';
import { PlatformReportsWorkspace } from './reports';
import { PlatformLayout } from './shell';
import './screens.css';

export function SuperAdminWorkspace({
  route,
  epoch,
  adapter,
}: {
  route: ScreenRoute;
  epoch: number;
  adapter: SuperAdminAdapter;
}) {
  const search = useSearchParams();
  const [clone, setClone] = useState(false);
  const result = useQuery({
    queryKey: ['versport', 'private', 'super-admin', epoch],
    queryFn: () => adapter.read(),
  });
  if (route.section === 'reports') {
    return <PlatformReportsWorkspace route={route} adapter={adapter} />;
  }
  if (result.isPending)
    return (
      <main id="main-content" className="vs-public">
        <Skeleton />
      </main>
    );
  if (result.isError)
    return (
      <PlatformLayout route={route}>
        <ErrorNotice error={result.error} />
        <div className="vs-actions">
          <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
        </div>
      </PlatformLayout>
    );
  const data = result.data;
  const props = {
    data,
    adapter,
    refresh: async () => {
      await result.refetch();
    },
  };
  if (route.section === 'audit-logs') {
    return <PlatformAuditLogsWorkspace route={route} data={data} adapter={adapter} />;
  }
  if (route.section === 'accounts') return <AccountWorkspace route={route} {...props} />;
  if (clone || route.mode === 'new')
    return (
      <PlatformLayout
        route={route}
        heading={clone ? 'โคลนงานกีฬา' : 'สร้างงานกีฬา'}
        subtitle={clone ? 'เลือกโครงสร้างที่ต้องการคัดลอก' : 'สร้างงานฉบับร่างพร้อมผู้ดูแลเริ่มต้น'}
      >
        <EventForm {...props} clone={clone} onCancel={clone ? () => setClone(false) : undefined} />
      </PlatformLayout>
    );
  if (route.resourceId) {
    const event = data.events.find(
      ({ id, slug }) => route.resourceId === id || route.resourceId === slug,
    );
    return (
      <PlatformLayout
        route={route}
        heading={event?.name ?? 'ไม่พบงานกีฬา'}
        subtitle={event && eventSubtitle(event)}
      >
        {event ? (
          <EventDetail {...props} event={event} created={search.get('created') === '1'} />
        ) : (
          <div className="vs-card vs-stack">
            <ErrorNotice error={new Error('งานกีฬานี้ไม่อยู่ในรายการ')} />
            <div className="vs-actions">
              <Action href="/super-admin/events">กลับรายการงาน</Action>
            </div>
          </div>
        )}
      </PlatformLayout>
    );
  }
  return (
    <PlatformLayout
      route={route}
      heading="งานกีฬา"
      subtitle="จัดการงานกีฬาและวงจรชีวิตระดับแพลตฟอร์ม"
      headerActions={
        <>
          <Button onClick={() => setClone(true)} disabled={!data.events.length}>
            <Copy size={16} aria-hidden="true" />
            โคลนงานเดิม
          </Button>
          <Action primary href="/super-admin/events/new" className="vs-btn-dark">
            <Plus size={17} aria-hidden="true" />
            สร้างงานใหม่
          </Action>
        </>
      }
    >
      <EventList data={data} />
    </PlatformLayout>
  );
}
