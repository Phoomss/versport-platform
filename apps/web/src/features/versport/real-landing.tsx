'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { workspacePath } from './auth/membership';
import { useAuth } from './auth/provider';
import { listPublicEvents } from './public-event-api';
import { PublicDirectoryView, type PublicDirectoryFilter } from './public-supporting/directory';
import { eventFromThemeDto } from './theme';

function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}

export function RealLandingPortal() {
  const { profile } = useAuth();
  const params = useSearchParams();
  const searchQuery = (params.get('search') ?? '').slice(0, 100);
  const statusParam = params.get('status');
  const statusFilter: PublicDirectoryFilter =
    statusParam === 'active' || statusParam === 'archived' ? statusParam : 'all';
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 250);
  const pageParam = params.get('page') ?? '';
  const page =
    /^[1-9]\d*$/.test(pageParam) && Number.isSafeInteger(Number(pageParam)) ? Number(pageParam) : 1;
  const debouncing = searchQuery.trim() !== debouncedSearch;

  function updateFilters(
    changes: { search?: string; status?: PublicDirectoryFilter; page?: number },
    replace = false,
  ) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === '' || (key === 'status' && value === 'all') || (key === 'page' && value === 1))
        next.delete(key);
      else next.set(key, String(value));
    }
    const href = `${window.location.pathname}${next.size ? `?${next}` : ''}${window.location.hash}`;
    if (replace) window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
  }

  const queryStatus = statusFilter === 'all' ? undefined : statusFilter;

  const result = useQuery({
    queryKey: [
      'versport',
      'public',
      'events-directory',
      queryStatus ?? 'all',
      debouncedSearch,
      page,
    ],
    queryFn: ({ signal }) =>
      listPublicEvents(
        {
          status: queryStatus,
          search: debouncedSearch || undefined,
          page,
          limit: 100,
        },
        signal,
      ),
    placeholderData: keepPreviousData,
    enabled: !debouncing,
    staleTime: 30_000,
    retry: false,
  });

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
  const staffHref = profile
    ? profile.mustChangePassword
      ? '/me/account?change=1'
      : hasSingleWorkspace && profile.workspaces[0]
        ? workspacePath(profile.workspaces[0])
        : '/me/workspaces'
    : '/login';

  const staffLabel = profile
    ? hasSingleWorkspace
      ? 'เข้าพื้นที่ทำงาน'
      : 'ศูนย์รวมพื้นที่ทำงาน'
    : 'เข้าสู่ระบบเจ้าหน้าที่';

  const errorMessage = result.isError ? 'การเชื่อมต่ออาจขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง' : null;

  return (
    <PublicDirectoryView
      events={events}
      totalCount={result.data?.pagination.total ?? events.length}
      searchQuery={searchQuery}
      onSearchQueryChange={(value) => updateFilters({ search: value, page: 1 }, true)}
      statusFilter={statusFilter}
      onStatusFilterChange={(value) => updateFilters({ status: value, page: 1 })}
      onResetFilters={() => updateFilters({ search: '', status: 'all', page: 1 })}
      counts={
        !debouncing && !result.isPlaceholderData && !result.isError
          ? result.data?.counts
          : undefined
      }
      pagination={{
        page,
        totalPages: result.data?.pagination.totalPages ?? 0,
        disabled: result.isFetching || debouncing,
        onPageChange: (nextPage) => updateFilters({ page: nextPage }),
      }}
      loading={result.isPending && !result.data}
      fetching={result.isFetching || debouncing}
      error={errorMessage}
      onRetry={() => void result.refetch()}
      staffHref={staffHref}
      staffLabel={staffLabel}
    />
  );
}
