'use client';

import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AdapterError, type VersportAdapter } from './contracts';
import { AuthLoading, AuthScreen } from './auth';
import { Account, LogoutActions, SessionGate } from './auth/account';
import { AuthProvider, useAuth } from './auth/provider';
import { Scorekeeper } from './competition-screens';
import { ManageResults } from './event-admin/results';
import { ManageBracket } from './event-admin/bracket';
import { ScheduleManagement } from './event-admin/schedule';
import mockAdapter, { mockAuth } from './mock-adapter';
import { PublicEvent } from './public-screens';
import { Directory } from './public-supporting/directory';
import { eventPath, type ScreenRoute } from './routes';
import { ScoreEntry } from './score-entry';
import { SetupScreen } from './setup-screens';
import { SuperAdminWorkspace } from './super-admin';
import { ThemeStudio } from './event-admin/theme-studio';
import { NewsManagement } from './event-admin/news';
import { Dashboard } from './event-admin/dashboard';
import { ManagePlacements } from './event-admin/placements';
import { EventAdminShell } from './event-admin/shell';
import { ScorekeeperLayout } from './layouts';
import { Button, Skeleton } from './primitives';
import { ThemeScope } from './theme-scope';
import { Action, Brand, Empty, ErrorNotice, MatchCard } from './ui';
import './event-admin/screens.css';

type CompetitionRoute = ScreenRoute & { audience: Exclude<ScreenRoute['audience'], 'super-admin'> };

async function loadScreen(route: CompetitionRoute, transport: VersportAdapter) {
  const slug = route.slug ?? '';
  switch (route.audience) {
    case 'auth':
      return { kind: 'auth' } as const;
    case 'manage':
      return { kind: 'manage', data: await transport.management(slug) } as const;
    case 'scorekeeper':
      return { kind: 'scorekeeper', data: await transport.assigned(slug, route.resourceId) } as const;
    case 'team-manager':
      return { kind: 'team-manager', data: await transport.ownTeam(slug) } as const;
    case 'public':
      return slug
        ? ({ kind: 'public', data: await transport.publicEvent(slug) } as const)
        : ({ kind: 'directory', data: await transport.directory() } as const);
  }
}

function Loading() {
  return (
    <main id="main-content" className="vs-public">
      <Skeleton />
    </main>
  );
}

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
      <a className="vs-skip" href="#main-content">
        ข้ามไปยังเนื้อหา
      </a>
      {demo && (
        <aside
          className={
            ['public', 'auth', 'super-admin'].includes(route.audience) ? 'sr-only' : 'vs-demo'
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
    return <SuperAdminWorkspace key={state.epoch} route={route} epoch={state.epoch} />;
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
  const scoreDetail = route.audience === 'scorekeeper' && route.section === 'score';
  const key = [
    'versport',
    route.audience === 'public' ? 'public' : 'private',
    route.audience,
    route.slug ?? '',
    route.audience === 'public' ? null : epoch,
    ...(route.audience === 'scorekeeper' ? [route.resourceId ?? null] : []),
  ];
  const result = useQuery({
    queryKey: key,
    queryFn: () => loadScreen(route, adapter),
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
      <main id="main-content" className="vs-public vs-stack">
        <header className="vs-public-header">
          <Brand />
        </header>
        <h1>{route.title}</h1>
        <ErrorNotice error={result.error} />
        {(route.audience === 'manage' || route.audience === 'scorekeeper') && (
          <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
        )}
        {result.error instanceof AdapterError && result.error.code === 'UNAUTHENTICATED' && (
          <Action href="/login" primary>
            เข้าสู่ระบบ
          </Action>
        )}
        <Action href={route.audience === 'public' ? '/' : '/workspace'}>
          {route.audience === 'public' ? 'กลับรายการงาน' : 'เลือกพื้นที่ทำงาน'}
        </Action>
      </main>
    );
  const screen = result.data;
  if (screen.kind === 'auth') return <AuthScreen route={route} />;
  if (screen.kind === 'directory') return <Directory events={screen.data} />;
  if (screen.kind === 'public') return <PublicEvent route={route} data={screen.data} />;
  const data = screen.data;
  const props = { route, data, adapter, refresh };
  if (screen.kind === 'scorekeeper' && scoreDetail) {
    return (
      <ScoreEntry
        data={data}
        adapter={adapter}
        publish={(latest) => {
          if (mockAuth.session.getSnapshot().epoch !== epoch) return;
          void client.invalidateQueries({ queryKey: ['versport'], refetchType: 'none' });
          client.setQueryData(key, { kind: 'scorekeeper', data: latest });
        }}
      />
    );
  }
  if (screen.kind === 'scorekeeper' || screen.kind === 'team-manager')
    return (
      <ScorekeeperLayout
        event={data.event}
        title={route.title}
        scorekeeperActions={screen.kind === 'scorekeeper' ? <LogoutActions /> : undefined}
      >
        {screen.kind === 'scorekeeper' ? <Scorekeeper data={data} /> : <TeamWorkspace data={data} />}
      </ScorekeeperLayout>
    );
  if (route.section === 'theme') return <ThemeStudio {...props} data={screen.data} />;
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
          : route.section === 'results' && route.resourceId
            ? `ตรวจผลการแข่งขัน ${route.resourceId}`
            : undefined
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

function TeamWorkspace({ data }: { data: Awaited<ReturnType<VersportAdapter['ownTeam']>> }) {
  const [preview, setPreview] = useState(false);
  return (
    <div className="vs-stack">
      {data.teams.length ? (
        data.teams.map((team) => (
          <section key={team.id} className="vs-card vs-stack">
            <h2>{team.name}</h2>
            <p>{team.description}</p>
          </section>
        ))
      ) : (
        <Empty>ยังไม่มีทีมที่ได้รับมอบหมาย</Empty>
      )}
      <button className="vs-button" onClick={() => setPreview(!preview)} aria-expanded={preview}>
        ดูธีมงาน
      </button>
      {preview && (
        <ThemeScope className="vs-card" theme={data.event.theme} preview>
          <p>
            {data.event.title} · {data.event.theme.preset} · {data.event.theme.mode}
          </p>
          <p>เปิดให้อ่านอย่างเดียว</p>
        </ThemeScope>
      )}
      <h2>ตารางของทีม</h2>
      {data.matches.length ? (
        data.matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            data={data}
            href={eventPath(data.event.slug, `/matches/${match.id}`)}
          />
        ))
      ) : (
        <Empty>ยังไม่มีการแข่งขันของทีม</Empty>
      )}
    </div>
  );
}
