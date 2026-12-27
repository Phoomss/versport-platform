'use client';

import { useQuery } from '@tanstack/react-query';
import { workspacePath } from './auth/membership';
import { useAuth } from './auth/provider';
import { PublicHomepage } from './homepage/homepage';
import { readHomeCatalog, readHomeDetails, readHomeStandings } from './homepage/real-data';

export function RealLandingPortal() {
  const { profile } = useAuth();
  const catalog = useQuery({
    queryKey: ['versport', 'public', 'home-catalog'],
    queryFn: ({ signal }) => readHomeCatalog(signal),
    staleTime: 30_000,
  });
  const events = catalog.isError ? [] : (catalog.data ?? []);
  const details = useQuery({
    queryKey: ['versport', 'public', 'home-details', events.map(({ id, slug }) => [id, slug])],
    queryFn: ({ signal }) => readHomeDetails(events, signal),
    enabled: events.length > 0,
    staleTime: 30_000,
  });
  const staffHref = profile
    ? profile.mustChangePassword
      ? '/me/account?change=1'
      : profile.isSuperAdmin
        ? '/super-admin/events'
        : profile.workspaces[0]
          ? workspacePath(profile.workspaces[0])
          : '/me/workspaces'
    : '/login';

  return (
    <PublicHomepage
      events={events}
      details={details.data ?? {}}
      loading={catalog.isPending}
      loadingDetails={events.length > 0 && details.isPending}
      catalogError={catalog.isError}
      detailsError={details.isError}
      staffHref={staffHref}
      staffLabel={profile ? 'เข้าสู่ระบบจัดการ' : 'เข้าสู่ระบบเจ้าหน้าที่'}
      retry={() => {
        void catalog.refetch();
        if (events.length) void details.refetch();
      }}
      readStandings={(slug, divisionId, signal) => {
        const event = events.find((item) => item.slug === slug);
        if (!event) throw new Error('ไม่พบงานกีฬาที่เผยแพร่');
        return readHomeStandings(event, divisionId, signal);
      }}
    />
  );
}
