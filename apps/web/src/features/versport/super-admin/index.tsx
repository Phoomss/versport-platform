'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Copy, Plus, Settings } from 'lucide-react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAuthMode } from '../auth/provider';
import { Button, Skeleton } from '../primitives';
import { eventPath as tenantEventPath, type ScreenRoute } from '../routes';
import { Action, ErrorNotice } from '../ui';
import { AccountWorkspace } from './accounts';
import { PlatformAuditLogsWorkspace } from './audit-logs';
import type { SuperAdminAdapter } from './contracts';
import { EventDetail, EventForm, EventList } from './events';
import { PlatformReportsWorkspace } from './reports';
import { PlatformLayout } from './shell';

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
  const client = useQueryClient();
  const queryKey = ['versport', 'private', 'super-admin', epoch] as const;
  const result = useQuery({
    queryKey,
    queryFn: () => adapter.read(),
  });
  if (route.section === 'reports') {
    return <PlatformReportsWorkspace route={route} adapter={adapter} />;
  }
  if (result.isPending)
    return (
      <main
        id="main-content"
        className="mx-auto w-full max-w-[880px] px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4"
      >
        <Skeleton />
      </main>
    );
  if (result.isError)
    return (
      <PlatformLayout route={route}>
        <ErrorNotice error={result.error} />
        <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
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
    return (
      <PlatformLayout
        route={route}
        heading={event?.name ?? 'ไม่พบงานกีฬา'}
        subtitle={event?.slug}
        headerActions={
          event ? (
            <>
              <Button onClick={() => setCloneState({ active: true, sourceId: event.id })}>
                <Copy size={15} aria-hidden="true" />
                โคลนจากงานนี้
              </Button>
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
          <EventDetail
            data={data}
            adapter={adapter}
            event={event}
            created={search.get('created') === '1'}
            onPublicationChange={async (updated) => {
              await client.cancelQueries({ queryKey, exact: true });
              client.setQueryData<typeof data>(
                queryKey,
                (snapshot) =>
                  snapshot && {
                    ...snapshot,
                    events: snapshot.events.map((item) =>
                      item.id === updated.id
                        ? { ...item, status: updated.status, isPublic: updated.isPublic }
                        : item,
                    ),
                  },
              );
              void client.invalidateQueries({
                queryKey: ['versport', 'private', 'super-admin', 'switcher-events'],
              });
              void client.invalidateQueries({
                queryKey: ['versport', 'private', 'manage', event.slug],
              });
              void client.invalidateQueries({
                queryKey: ['versport', 'public', 'event-data', event.slug],
              });
            }}
          />
        ) : (
          <Card className="grid content-start gap-3 p-4 [overflow-wrap:anywhere]">
            <ErrorNotice error={new Error('งานกีฬานี้ไม่อยู่ในรายการ')} />
            <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
              <Action href="/super-admin/events">กลับรายการงาน</Action>
            </div>
          </Card>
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
          <Button onClick={() => setCloneState({ active: true })} disabled={!data.events.length}>
            <Copy size={16} aria-hidden="true" />
            โคลนงานเดิม
          </Button>
          <ShadcnButton
            asChild
            variant="default"
            className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
          >
            <Link href="/super-admin/events/new">
              <Plus size={17} aria-hidden="true" />
              สร้างงานใหม่
            </Link>
          </ShadcnButton>
        </>
      }
    >
      <EventList data={data} onClone={(sourceId) => setCloneState({ active: true, sourceId })} />
    </PlatformLayout>
  );
}
