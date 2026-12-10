'use client';

import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AdapterError, type VersportAdapter } from './contracts';
import { AuthLoading, AuthScreen } from './auth';
import { Account, SessionGate } from './auth/account';
import { AuthProvider, useAuth } from './auth/provider';
import { ManageBracket, ManageResults, ManageSchedule, Scorekeeper } from './competition-screens';
import mockAdapter, { mockAuth } from './mock-adapter';
import { PublicEvent } from './public-screens';
import { Directory } from './public-supporting/directory';
import { eventPath, type ScreenRoute } from './routes';
import { PlatformScreens, SetupScreen } from './setup-screens';
import { ThemeStudio } from './theme-studio';
import { ManagementLayout, ScorekeeperLayout } from './layouts';
import { Skeleton } from './primitives';
import { ThemeScope } from './theme-scope';
import { Action, Brand, Empty, ErrorNotice, MatchCard, Notice, RecordLink } from './ui';

async function loadScreen(route: ScreenRoute, transport: VersportAdapter) {
  const slug = route.slug ?? '';
  switch (route.audience) {
    case 'auth':
      return { kind: 'auth' } as const;
    case 'super-admin':
      return { kind: 'super-admin', data: await transport.platform() } as const;
    case 'manage':
      return { kind: 'manage', data: await transport.management(slug) } as const;
    case 'scorekeeper':
      return { kind: 'scorekeeper', data: await transport.assigned(slug) } as const;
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
            route.audience === 'public' || route.audience === 'auth' ? 'sr-only' : 'vs-demo'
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
  return (
    <ScreenData
      key={route.audience === 'public' ? 'public' : state.epoch}
      route={route}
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
  route: ScreenRoute;
  adapter: VersportAdapter;
  epoch: number;
}) {
  const client = useQueryClient();
  const key = [
    'versport',
    route.audience === 'public' ? 'public' : 'private',
    route.audience,
    route.slug ?? '',
    route.audience === 'public' ? null : epoch,
  ];
  const result = useQuery({
    queryKey: key,
    queryFn: () => loadScreen(route, adapter),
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
  if (screen.kind === 'super-admin')
    return (
      <ManagementLayout route={route} title="Super Admin">
        <PlatformScreens route={route} data={screen.data} adapter={adapter} refresh={refresh} />
      </ManagementLayout>
    );
  const data = screen.data;
  const props = { route, data, adapter, refresh };
  if (screen.kind === 'scorekeeper' || screen.kind === 'team-manager')
    return (
      <ScorekeeperLayout event={data.event} title={route.title}>
        {screen.kind === 'scorekeeper' ? <Scorekeeper {...props} /> : <TeamWorkspace data={data} />}
      </ScorekeeperLayout>
    );
  return (
    <ManagementLayout route={route} title={data.event.title}>
      {['archived', 'suspended'].includes(data.event.status) && (
        <Notice kind="warning">พื้นที่นี้เปิดให้อ่านอย่างเดียว</Notice>
      )}
      {route.section === 'overview' ? (
        <Overview data={screen.data} />
      ) : route.section === 'theme' ? (
        <ThemeStudio event={data.event} adapter={adapter} refresh={refresh} />
      ) : route.section === 'schedule' ? (
        <ManageSchedule {...props} />
      ) : route.section === 'bracket' ? (
        <ManageBracket {...props} />
      ) : route.section === 'results' ? (
        <ManageResults {...props} />
      ) : (
        <SetupScreen {...props} data={screen.data} />
      )}
    </ManagementLayout>
  );
}

function Overview({ data }: { data: Awaited<ReturnType<VersportAdapter['management']>> }) {
  const manage = eventPath(data.event.slug, '/manage');
  return (
    <div className="vs-stack">
      <div className="vs-card vs-stack">
        <h2>งานกีฬา</h2>
        <p>
          {data.event.institution} · {data.event.title}
        </p>
        <div className="vs-actions">
          <Action href={manage + '/theme'} primary>
            อัตลักษณ์และธีม
          </Action>
          <Action href={manage + '/schedule'}>จัดตารางแข่งขัน</Action>
        </div>
      </div>
      <h2>ผลที่รอตรวจสอบ</h2>
      {data.matches.some((match) => match.resultStatus === 'submitted') ? (
        data.matches
          .filter((match) => match.resultStatus === 'submitted')
          .map((match) => (
            <RecordLink
              key={match.id}
              href={`${manage}/results/${match.id}`}
              title={match.id}
              description={match.round}
            />
          ))
      ) : (
        <Empty>ไม่มีผลที่รอตรวจสอบ</Empty>
      )}
    </div>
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
