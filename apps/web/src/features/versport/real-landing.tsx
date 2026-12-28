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
<<<<<<< HEAD
=======

  useEffect(() => {
    if (!result.data || result.isPlaceholderData || debouncing) return;
    const lastPage = Math.max(1, result.data.pagination.totalPages);
    if (page <= lastPage) return;
    const next = new URLSearchParams(window.location.search);
    if (lastPage === 1) next.delete('page');
    else next.set('page', String(lastPage));
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${next.size ? `?${next}` : ''}${window.location.hash}`,
    );
  }, [result.data, result.isPlaceholderData, debouncing, page]);

  const events = useMemo(
    () => (result.data?.items ?? []).map((item) => eventFromThemeDto(item)),
    [result.data],
  );

  const hasSingleWorkspace =
    Boolean(profile) && !profile?.isSuperAdmin && profile?.workspaces.length === 1;
>>>>>>> origin/develop
  const staffHref = profile
    ? profile.mustChangePassword
      ? '/me/account?change=1'
      : hasSingleWorkspace && profile.workspaces[0]
        ? workspacePath(profile.workspaces[0])
        : '/me/workspaces'
    : '/login';

<<<<<<< HEAD
=======
  const staffLabel = profile
    ? hasSingleWorkspace
      ? 'เข้าพื้นที่ทำงาน'
      : 'ศูนย์รวมพื้นที่ทำงาน'
    : 'เข้าสู่ระบบเจ้าหน้าที่';

  const errorMessage = result.isError ? 'การเชื่อมต่ออาจขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง' : null;

>>>>>>> origin/develop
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
