'use client';

import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { AdapterError, type VersportAdapter } from './contracts';
import { AuthLoading, AuthScreen } from './auth';
import { Account, LogoutActions, SessionGate } from './auth/account';
import { AuthProvider, useAuth } from './auth/provider';
import { Scorekeeper } from './competition-screens';
import { ManageResults, resultPageHeading } from './event-admin/results';
import { ManageBracket } from './event-admin/bracket';
import { ScheduleManagement } from './event-admin/schedule';
import mockAdapter, { mockAuth } from './mock-adapter';
import { PublicEvent } from './public-screens';
import { Directory } from './public-supporting/directory';
import type { ScreenRoute } from './routes';
import { ScoreEntry } from './score-entry';
import { TeamWorkspace } from './team-workspace';
import { SetupScreen } from './setup-screens';
import { SuperAdminWorkspace } from './super-admin';
import { createSuperAdminMock } from './super-admin/mock';
import { ThemeStudio } from './event-admin/theme-studio';
import { NewsManagement } from './event-admin/news';
import { Dashboard } from './event-admin/dashboard';
import { ManagePlacements } from './event-admin/placements';
import { EventAdminShell } from './event-admin/shell';
import { ScorekeeperLayout } from './layouts';
import { ScorekeeperRefreshButton } from './scorekeeper/header-actions';
import { Button, Skeleton } from './primitives';
import { Action, Brand, ErrorNotice } from './ui';

type CompetitionRoute = ScreenRoute & { audience: Exclude<ScreenRoute['audience'], 'super-admin'> };

async function loadScreen(route: CompetitionRoute, transport: VersportAdapter, teamId?: string) {
  const slug = route.slug ?? '';
  switch (route.audience) {
    case 'auth':
      return { kind: 'auth' } as const;
    case 'manage':
      return { kind: 'manage', data: await transport.management(slug) } as const;
    case 'scorekeeper':
      return {
        kind: 'scorekeeper',
        data: await transport.assigned(slug, route.resourceId),
      } as const;
    case 'team-manager':
      return { kind: 'team-manager', data: await transport.ownTeam(slug, teamId) } as const;
    case 'public':
      return slug
        ? ({ kind: 'public', data: await transport.publicEvent(slug) } as const)
        : ({ kind: 'directory', data: await transport.directory() } as const);
  }
}

function Loading() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[880px] px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4"
    >
      <Skeleton />
    </main>
  );
}

const superAdminMockAdapter = createSuperAdminMock(mockAuth.session);

export default function DemoApp({ route }: { route: ScreenRoute }) {
  return <VersportApp route={route} adapter={mockAdapter} demo />;
}

function VersportApp({
  route,
  adapter,
  demo,
}: {
  route: ScreenRoute;
  adapter: VersportAdapter;
  demo: boolean;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, gcTime: 0 },
          mutations: { retry: false, gcTime: 0 },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <a
        className="fixed left-4 top-0 z-50 -translate-y-[120%] bg-popover p-3 text-foreground focus:translate-y-0"
        href="#main-content"
      >
        ข้ามไปยังเนื้อหา
      </a>
      {demo && (
        <aside
          className={
            ['public', 'auth', 'super-admin'].includes(route.audience)
              ? 'sr-only'
              : 'bg-[var(--warning-surface)] px-4 py-1 text-center text-xs text-[var(--warning-text)]'
          }
          aria-label="สภาพแวดล้อม"
        >
          โหมดตัวอย่าง · ข้อมูลจำลอง
        </aside>
      )}
      <AuthProvider {...mockAuth}>
        <Suspense fallback={<Loading />}>
          <VersportScreen key={JSON.stringify(route)} route={route} adapter={adapter} />
        </Suspense>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function VersportScreen({ route, adapter }: { route: ScreenRoute; adapter: VersportAdapter }) {
  const { profile, state } = useAuth();
  const pathname = usePathname();
  if (route.audience === 'auth') return <AuthScreen route={route} />;
  if (route.audience !== 'public') {
    if (state.status === 'recovering') return <AuthLoading />;
    if (!profile) return <SessionGate pathname={pathname} />;
    if (profile.mustChangePassword) return <Account profile={profile} />;
    const assigned = profile.workspaces.some(
      (item) => item.slug === (route.slug ?? '') && item.audience === route.audience,
    );
    if (!assigned) return <SessionGate pathname={pathname} forbidden />;
  }
  if (route.audience === 'super-admin') {
    return (
      <SuperAdminWorkspace
        key={state.epoch}
        route={route}
        epoch={state.epoch}
        adapter={superAdminMockAdapter}
      />
    );
  }
  return (
    <ScreenData
      key={route.audience === 'public' ? 'public' : state.epoch}
      route={{ ...route, audience: route.audience }}
      adapter={adapter}
      epoch={state.epoch}
    />
  );
}

function ScreenData({
  route,
  adapter,
  epoch,
}: {
  route: CompetitionRoute;
  adapter: VersportAdapter;
  epoch: number;
}) {
  const client = useQueryClient();
  const params = useSearchParams();
  const teamId = route.audience === 'team-manager' ? (params.get('team') ?? undefined) : undefined;
  const scoreDetail = route.audience === 'scorekeeper' && route.section === 'score';
  const key = [
    'versport',
    route.audience === 'public' ? 'public' : 'private',
    route.audience,
    route.slug ?? '',
    route.audience === 'public' ? null : epoch,
    ...(route.audience === 'scorekeeper' ? [route.resourceId ?? null] : []),
    ...(route.audience === 'team-manager' ? [teamId ?? null] : []),
  ];
  const result = useQuery({
    queryKey: key,
    queryFn: () => loadScreen(route, adapter, teamId),
    refetchOnWindowFocus: !scoreDetail,
    refetchOnReconnect: !scoreDetail,
  });
  async function refresh() {
    await client.cancelQueries({ queryKey: ['versport'] });
    client.removeQueries({ queryKey: ['versport'], type: 'inactive' });
    await client.invalidateQueries({ queryKey: ['versport'] });
  }
  if (result.isPending) return <Loading />;
  if (result.isError)
    return (
      <main
        id="main-content"
        className="mx-auto grid w-full max-w-[880px] content-start gap-3 px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4"
      >
        <header className="mb-2 flex flex-wrap items-center justify-between gap-2.5">
          <Brand />
        </header>
        <h1>{route.title}</h1>
        <ErrorNotice error={result.error} />
        {(route.audience === 'manage' ||
          route.audience === 'scorekeeper' ||
          route.audience === 'team-manager') && (
          <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
        )}
        {route.audience === 'team-manager' && teamId !== undefined && (
          <Action href={`/e/${encodeURIComponent(route.slug ?? '')}/team-manager`}>กลับพื้นที่ทีม</Action>
        )}
        {result.error instanceof AdapterError && result.error.code === 'UNAUTHENTICATED' && (
          <Action href="/login" primary>
            เข้าสู่ระบบ
          </Action>
        )}
        <Action href={route.audience === 'public' ? '/' : '/me/workspaces'}>
          {route.audience === 'public' ? 'กลับรายการงาน' : 'พื้นที่ทำงานของฉัน'}
        </Action>
      </main>
    );
  const screen = result.data;
  if (screen.kind === 'auth') return <AuthScreen route={route} />;
  if (screen.kind === 'directory') return <Directory events={screen.data} />;
  if (screen.kind === 'public') return <PublicEvent route={route} data={screen.data} />;
  if (screen.kind === 'team-manager')
    return <TeamWorkspace key={teamId ?? ''} data={screen.data} />;
  const data = screen.data;
  const props = { route, data, adapter, refresh };
  if (screen.kind === 'scorekeeper' && scoreDetail) {
    return (
      <ScoreEntry
        data={data}
        adapter={adapter}
        scopeKey={`mock:${data.event.slug}:${epoch}`}
        publish={(latest) => {
          if (mockAuth.session.getSnapshot().epoch !== epoch) return;
          void client.invalidateQueries({ queryKey: ['versport'], refetchType: 'none' });
          client.setQueryData(key, { kind: 'scorekeeper', data: latest });
        }}
      />
    );
  }
  if (screen.kind === 'scorekeeper')
    return (
      <ScorekeeperLayout
        event={data.event}
        title={route.title}
        scorekeeperActions={<LogoutActions />}
        headerActions={
          <ScorekeeperRefreshButton
            onRefresh={() => void result.refetch()}
            refreshing={result.isFetching}
          />
        }
      >
        <Scorekeeper
          data={data}
          scopeKey={`mock:${data.event.slug}:${epoch}`}
          refreshing={result.isFetching}
          refresh={() => void result.refetch()}
          refreshedAt={result.dataUpdatedAt}
        />
      </ScorekeeperLayout>
    );
  if (route.section === 'theme') return <ThemeStudio {...props} event={screen.data.event} />;
  if (route.section === 'news') return <NewsManagement {...props} data={screen.data} />;
  if (route.section === 'schedule') return <ScheduleManagement {...props} />;
  return (
    <EventAdminShell
      route={route}
      event={data.event}
      heading={
        route.section === 'overview'
          ? 'ภาพรวมงานกีฬา'
          : route.section === 'placements'
            ? 'จัดการอันดับและรางวัล'
            : resultPageHeading(route)
      }
    >
      {route.section === 'overview' ? (
        <Dashboard data={screen.data} />
      ) : route.section === 'bracket' ? (
        <ManageBracket {...props} />
      ) : route.section === 'results' ? (
        <ManageResults {...props} />
      ) : route.section === 'placements' ? (
        <ManagePlacements {...props} data={screen.data} />
      ) : (
        <SetupScreen {...props} data={screen.data} />
      )}
    </EventAdminShell>
  );
}
