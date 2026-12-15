'use client';

import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Copy, ExternalLink, Plus, Settings } from 'lucide-react';
import { useAuthMode } from '../auth/provider';
import { StatusDotBadge } from '../control-ui';
import { Button, Skeleton } from '../primitives';
import { eventPath as tenantEventPath, type ScreenRoute } from '../routes';
import { Action, ErrorNotice } from '../ui';
import { AccountWorkspace } from './accounts';
import { PlatformAuditLogsWorkspace } from './audit-logs';
import type { SuperAdminAdapter } from './contracts';
import {
  EventDetail,
  EventForm,
  EventList,
  eventStatusTones,
  eventSubtitle,
} from './events';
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
  const mode = useAuthMode();
  const search = useSearchParams();
  const [cloneState, setCloneState] = useState<{ active: boolean; sourceId?: string }>({
    active: false,
  });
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
  if (cloneState.active || route.mode === 'new') {
    const isClone = cloneState.active;
    return (
      <PlatformLayout
        route={route}
        heading={isClone ? 'โคลนงานกีฬา' : 'สร้างงานกีฬา'}
        subtitle={
          isClone
            ? 'เลือกงานต้นแบบและโครงสร้างที่ต้องการคัดลอกเพื่อเริ่มต้นอย่างรวดเร็ว'
            : 'สร้างงานกีฬาฉบับร่างพร้อมกำหนดผู้ดูแลเริ่มต้น'
        }
        headerActions={
          isClone ? (
            <Button onClick={() => setCloneState({ active: false })}>
              <ArrowLeft size={15} aria-hidden="true" />
              กลับรายการงาน
            </Button>
          ) : (
            <Action href="/super-admin/events">
              <ArrowLeft size={15} aria-hidden="true" />
              กลับรายการงาน
            </Action>
          )
        }
      >
        <EventForm
          {...props}
          clone={isClone}
          initialSourceId={cloneState.sourceId}
          onCancel={isClone ? () => setCloneState({ active: false }) : undefined}
        />
      </PlatformLayout>
    );
  }
  if (route.resourceId) {
    const event = data.events.find(
      ({ id, slug }) => route.resourceId === id || route.resourceId === slug,
    );
    const canPreviewPublic =
      Boolean(event) && event!.isPublic && ['active', 'archived'].includes(event!.status);
    return (
      <PlatformLayout
        route={route}
        heading={event?.name ?? 'ไม่พบงานกีฬา'}
        subtitle={event && eventSubtitle(event)}
        headingMeta={
          event ? (
            <StatusDotBadge status={eventStatusTones[event.status]}>
              {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
            </StatusDotBadge>
          ) : undefined
        }
        headerActions={
          event ? (
            <>
              <Button onClick={() => setCloneState({ active: true, sourceId: event.id })}>
                <Copy size={15} aria-hidden="true" />
                โคลนจากงานนี้
              </Button>
              {canPreviewPublic && mode === 'real' && (
                <Action href={tenantEventPath(event.slug)}>
                  <ExternalLink size={15} aria-hidden="true" />
                  หน้าสาธารณะ
                </Action>
              )}
              {mode === 'real' && (
                <Action primary href={tenantEventPath(event.slug, '/manage')}>
                  <Settings size={15} aria-hidden="true" />
                  จัดการงาน
                </Action>
              )}
            </>
          ) : undefined
        }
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
      subtitle="จัดการงานกีฬา วงจรชีวิต และการเข้าถึงพื้นที่ควบคุมทุกสถาบัน"
      headerActions={
        <>
          <Button
            onClick={() => setCloneState({ active: true })}
            disabled={!data.events.length}
          >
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
      <EventList
        data={data}
        onClone={(sourceId) => setCloneState({ active: true, sourceId })}
      />
    </PlatformLayout>
  );
}
