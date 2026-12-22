'use client';

import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { Suspense, useMemo, useState, type ReactNode } from 'react';
import { adminListEventsApi } from '../../lib/api-super-admin';
import { AdminEventsProvider, type SwitcherEventOption } from './admin-events-context';
import { AuthLoading, AuthScreen } from './auth';
import { Account, SessionGate } from './auth/account';
import { AuthProvider, useAuth } from './auth/provider';
import { getRealAuth, type AuthorizedRequestFn } from './auth/real-adapter';
import { AdapterError } from './contracts';
import { AthletesManagement } from './event-admin/athletes';
import { TenantAuditLogs } from './event-admin/audit-logs';
import { AutoScheduleAndStandings } from './event-admin/auto-schedule';
import { ManageBracket } from './event-admin/bracket';
import { CertificatesManagement } from './event-admin/certificates';
import { MatchCheckinManagement } from './event-admin/checkin';
import { Dashboard, DashboardHeaderActions, DashboardHeaderMeta } from './event-admin/dashboard';
import { DisputesManagement } from './event-admin/disputes';
import { OfficialExports } from './event-admin/exports';
import { MediaGalleryManagement } from './event-admin/media';
import { NewsManagement } from './event-admin/news';
import { ManagePlacements } from './event-admin/placements';
import {
  createRealEventAdminAdapter,
  type RealEventAdminAdapter,
} from './event-admin/real-adapter';
import { ManageResults } from './event-admin/results';
import { ScheduleManagement } from './event-admin/schedule';
import { EventAdminShell } from './event-admin/shell';
import { ThemeStudio } from './event-admin/theme-studio';
import { Button, Skeleton } from './primitives';
import { RealLandingPortal } from './real-landing';
import type { ScreenRoute } from './routes';
import { SetupScreen } from './setup-screens';
import { SuperAdminWorkspace } from './super-admin';
import type { SuperAdminAdapter } from './super-admin/contracts';
import { createRealSuperAdminAdapter } from './super-admin/real-adapter';
import { ThemeScope } from './theme-scope';
import { createRealScorekeeperAdapter } from './scorekeeper/real-adapter';
import { RealScorekeeperWorkspace } from './scorekeeper/workspace';
import { Action, Brand, ErrorNotice, Hero } from './ui';

function Loading() {
  return (
    <main id="main-content" className="vs-public">
      <Skeleton />
    </main>
  );
}

export default function RealAuthApp({ route }: { route: ScreenRoute }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, gcTime: 0 },
          mutations: { retry: false, gcTime: 0 },
        },
      }),
  );
  const auth = useMemo(() => getRealAuth(), []);
  const superAdminAdapter = useMemo(() => createRealSuperAdminAdapter(auth.request), [auth]);
  const eventAdminAdapter = useMemo(() => createRealEventAdminAdapter(auth.request), [auth]);

  return (
    <QueryClientProvider client={client}>
      <a className="vs-skip" href="#main-content">
        ข้ามไปยังเนื้อหา
      </a>
      <AuthProvider adapter={auth.adapter} session={auth.session} mode="real">
        <RealSwitcherEventsBoundary request={auth.request}>
          <Suspense fallback={<AuthLoading />}>
            <RealScreen
              key={JSON.stringify(route)}
              route={route}
              request={auth.request}
              superAdminAdapter={superAdminAdapter}
              eventAdminAdapter={eventAdminAdapter}
            />
          </Suspense>
        </RealSwitcherEventsBoundary>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function RealSwitcherEventsBoundary({
  request,
  children,
}: {
  request: AuthorizedRequestFn;
  children: ReactNode;
}) {
  const { profile, state } = useAuth();
  const isSuperAdmin = Boolean(profile?.isSuperAdmin && !profile.mustChangePassword);

  const superAdminEvents = useQuery({
    queryKey: ['versport', 'private', 'super-admin', 'switcher-events', state.epoch],
    queryFn: async (): Promise<SwitcherEventOption[]> => {
      const res = await request((token) => adminListEventsApi(token, { page: 1, limit: 100 }));
      return res.items.map((ev) => ({
        id: ev.id,
        slug: ev.slug,
        name: ev.name,
        status: ev.status,
        institutionName: ev.institutionName,
        visibility: ev.isPublic ? 'public' : 'private',
        startDate: ev.startDate,
        endDate: ev.endDate,
      }));
    },
    enabled: isSuperAdmin && state.status === 'ready',
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });

  const options = useMemo<readonly SwitcherEventOption[]>(() => {
    if (isSuperAdmin) {
      if (superAdminEvents.data?.length) return superAdminEvents.data;
    }
    if (!profile) return [];
    const seen = new Set<string>();
    const fromWorkspaces: SwitcherEventOption[] = [];
    for (const item of profile.workspaces) {
      if (item.audience === 'manage' && item.slug && !seen.has(item.slug)) {
        seen.add(item.slug);
        fromWorkspaces.push({
          id: item.slug,
          slug: item.slug,
          name: item.eventName ?? item.label.replace(/\s*·\s*แอดมินงานกีฬา$/, ''),
          status: item.eventStatus ?? 'active',
          institutionName: item.institutionName,
        });
      }
    }
    return fromWorkspaces;
  }, [isSuperAdmin, superAdminEvents.data, profile]);

  return (
    <AdminEventsProvider
      value={{
        events: options,
        loading: isSuperAdmin && superAdminEvents.isPending,
        error: isSuperAdmin && superAdminEvents.isError,
      }}
    >
      {children}
    </AdminEventsProvider>
  );
}

function RealScreen({
  route,
  request,
  superAdminAdapter,
  eventAdminAdapter,
}: {
  route: ScreenRoute;
  request: AuthorizedRequestFn;
  superAdminAdapter: SuperAdminAdapter;
  eventAdminAdapter: RealEventAdminAdapter;
}) {
  const { profile, state } = useAuth();
  const pathname = usePathname();
  const scorekeeperAdapter = useMemo(() => createRealScorekeeperAdapter(request), [request]);

  if (route.id === 'UX-PUB-01') {
    return <RealLandingPortal />;
  }

  if (route.audience === 'auth') {
    return <AuthScreen route={route} />;
  }

  if (state.status === 'recovering') {
    return <AuthLoading />;
  }
  if (!profile) {
    return <SessionGate pathname={pathname} />;
  }
  if (profile.mustChangePassword) {
    return <Account profile={profile} />;
  }

  if (route.audience === 'super-admin') {
    if (!profile.isSuperAdmin) {
      return <SessionGate pathname={pathname} forbidden />;
    }
    return (
      <SuperAdminWorkspace
        key={state.epoch}
        route={route}
        epoch={state.epoch}
        adapter={superAdminAdapter}
      />
    );
  }

  if (route.audience === 'scorekeeper') {
    if (
      !route.slug ||
      !profile.workspaces.some(
        (item) => item.slug === route.slug && item.audience === 'scorekeeper',
      )
    ) {
      return <SessionGate pathname={pathname} forbidden />;
    }
    return (
      <RealScorekeeperWorkspace
        key={`${route.slug}:${state.epoch}`}
        route={route}
        adapter={scorekeeperAdapter}
        epoch={state.epoch}
      />
    );
  }

  if (route.audience === 'manage') {
    const slug = route.slug ?? '';
    const assigned =
      Boolean(profile.isSuperAdmin) ||
      profile.workspaces.some((item) => item.slug === slug && item.audience === 'manage');
    if (!assigned) {
      return <SessionGate pathname={pathname} forbidden />;
    }
    return (
      <RealEventAdminScreen
        key={`${slug}:${state.epoch}`}
        route={route}
        slug={slug}
        epoch={state.epoch}
        request={request}
        adapter={eventAdminAdapter}
      />
    );
  }

  if (
    route.audience === 'team-manager' &&
    route.slug &&
    (profile.isSuperAdmin ||
      profile.workspaces.some(
        (item) => item.slug === route.slug && item.audience === 'team-manager',
      ))
  ) {
    return (
      <RealThemeScreen
        route={route}
        slug={route.slug}
        epoch={state.epoch}
        adapter={eventAdminAdapter}
        readOnly
      />
    );
  }

  return <SessionGate pathname={pathname} forbidden />;
}

function RealEventAdminScreen({
  route,
  slug,
  epoch,
  request,
  adapter,
}: {
  route: ScreenRoute;
  slug: string;
  epoch: number;
  request: AuthorizedRequestFn;
  adapter: RealEventAdminAdapter;
}) {
  if (route.section === 'theme') {
    return <RealThemeScreen route={route} slug={slug} epoch={epoch} adapter={adapter} />;
  }
  if (route.section === 'news') {
    return <RealNewsScreen route={route} slug={slug} epoch={epoch} adapter={adapter} />;
  }
  return (
    <RealManagementScreen
      route={route}
      slug={slug}
      epoch={epoch}
      request={request}
      adapter={adapter}
    />
  );
}

function RealThemeScreen({
  route,
  slug,
  epoch,
  adapter,
  readOnly = false,
}: {
  route: ScreenRoute;
  slug: string;
  epoch: number;
  adapter: RealEventAdminAdapter;
  readOnly?: boolean;
}) {
  const client = useQueryClient();
  const result = useQuery({
    queryKey: ['versport', 'private', 'theme', slug, epoch],
    queryFn: () => adapter.themeSettings(slug),
  });
  if (result.data) {
    if (readOnly)
      return (
        <main id="main-content" className="vs-public vs-stack">
          <header className="vs-public-header mb-2 flex flex-wrap items-center justify-between gap-2.5">
            <Brand />
          </header>
          <h1>ตัวอย่างธีมงาน</h1>
          <p className="vs-muted">ธีมที่บันทึกแล้ว · อ่านอย่างเดียว</p>
          <ThemeScope theme={result.data.theme} className="vs-preview-phone vs-surface" preview>
            {result.data.theme.assets?.logo && (
              <img src={result.data.theme.assets.logo.src} alt="" width={30} height={30} />
            )}
            <Hero event={result.data} profile="preview" />
            <p>
              คำเรียกทีม <strong>{result.data.teamLabel}</strong>
            </p>
          </ThemeScope>
          <Action href="/me/workspaces">กลับไปเลือกพื้นที่ทำงาน</Action>
        </main>
      );
    return (
      <ThemeStudio
        route={route}
        event={result.data}
        adapter={adapter}
        refresh={async () => {
          await client.invalidateQueries({ queryKey: ['versport', 'private', 'manage', slug] });
        }}
      />
    );
  }
  if (result.isPending) return <Loading />;
  return (
    <main id="main-content" className="vs-public vs-stack">
      <h1>{route.title}</h1>
      <ErrorNotice error={result.error} />
      <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
    </main>
  );
}

function RealNewsScreen({
  route,
  slug,
  epoch,
  adapter,
}: {
  route: ScreenRoute;
  slug: string;
  epoch: number;
  adapter: RealEventAdminAdapter;
}) {
  const client = useQueryClient();
  const key = ['versport', 'private', 'news', slug, epoch];
  const result = useQuery({ queryKey: key, queryFn: () => adapter.newsWorkspace(slug) });
  if (result.data)
    return (
      <NewsManagement
        data={result.data}
        route={route}
        adapter={adapter}
        refresh={async () => {
          await Promise.all([
            client.invalidateQueries({ queryKey: key }),
            client.invalidateQueries({ queryKey: ['versport', 'private', 'manage', slug] }),
          ]);
        }}
      />
    );
  if (result.isPending) return <Loading />;
  return (
    <main id="main-content" className="vs-public vs-stack">
      <h1>{route.title}</h1>
      <ErrorNotice error={result.error} />
      <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
    </main>
  );
}

function RealManagementScreen({
  route,
  slug,
  epoch,
  request,
  adapter,
}: {
  route: ScreenRoute;
  slug: string;
  epoch: number;
  request: AuthorizedRequestFn;
  adapter: RealEventAdminAdapter;
}) {
  const client = useQueryClient();
  const key = ['versport', 'private', 'manage', slug, epoch];
  const result = useQuery({
    queryKey: key,
    queryFn: () => adapter.management(slug),
  });

  async function refresh() {
    await client.cancelQueries({ queryKey: ['versport', 'private', 'manage', slug] });
    client.removeQueries({
      queryKey: ['versport', 'private', 'manage', slug],
      type: 'inactive',
    });
    await client.invalidateQueries({ queryKey: ['versport', 'private', 'manage', slug] });
  }

  if (result.isPending) return <Loading />;
  if (result.isError) {
    return (
      <main id="main-content" className="vs-public vs-stack">
        <header className="vs-public-header mb-2 flex flex-wrap items-center justify-between gap-2.5">
          <Brand />
        </header>
        <h1>{route.title}</h1>
        <ErrorNotice error={result.error} />
        <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
        {result.error instanceof AdapterError && result.error.code === 'UNAUTHENTICATED' && (
          <Action href="/login" primary>
            เข้าสู่ระบบ
          </Action>
        )}
        <Action href="/me/workspaces">พื้นที่ทำงานของฉัน</Action>
      </main>
    );
  }

  const data = result.data;
  const props = { route, data, adapter, refresh };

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
      headingMeta={
        route.section === 'overview' ? <DashboardHeaderMeta event={data.event} /> : undefined
      }
      headerActions={
        route.section === 'overview' ? <DashboardHeaderActions event={data.event} /> : undefined
      }
    >
      {route.section === 'overview' ? (
        <Dashboard data={data} headerManaged />
      ) : route.section === 'bracket' ? (
        <ManageBracket {...props} />
      ) : route.section === 'results' ? (
        <ManageResults {...props} />
      ) : route.section === 'placements' ? (
        <ManagePlacements {...props} />
      ) : route.section === 'auto-schedule' ? (
        <AutoScheduleAndStandings data={data} request={request} refresh={refresh} />
      ) : route.section === 'athletes' ? (
        <AthletesManagement data={data} request={request} />
      ) : route.section === 'checkin' ? (
        <MatchCheckinManagement data={data} request={request} />
      ) : route.section === 'disputes' ? (
        <DisputesManagement data={data} request={request} refresh={refresh} />
      ) : route.section === 'certificates' ? (
        <CertificatesManagement data={data} request={request} />
      ) : route.section === 'exports' ? (
        <OfficialExports data={data} request={request} />
      ) : route.section === 'media' ? (
        <MediaGalleryManagement data={data} request={request} />
      ) : route.section === 'audit-logs' ? (
        <TenantAuditLogs data={data} request={request} />
      ) : (
        <SetupScreen {...props} />
      )}
    </EventAdminShell>
  );
}
