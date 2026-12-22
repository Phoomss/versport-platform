'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PublicDirectoryFilter>('all');
  const debouncedSearch = useDebouncedValue(searchQuery.trim(), 250);
  const [pageSelection, setPageSelection] = useState({ page: 1, search: '', status: 'all' });
  const page =
    pageSelection.search === debouncedSearch && pageSelection.status === statusFilter
      ? pageSelection.page
      : 1;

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
    staleTime: 30_000,
    retry: false,
  });

  const events = useMemo(
    () => (result.data?.items ?? []).map((item) => eventFromThemeDto(item)),
    [result.data],
  );

  const staffHref = profile
    ? profile.mustChangePassword
      ? '/account?change=1'
      : profile.isSuperAdmin
        ? '/super-admin/events'
        : profile.workspaces[0]
          ? workspacePath(profile.workspaces[0])
          : '/workspace'
    : '/login';

  const staffLabel = profile ? 'เข้าสู่ระบบจัดการ' : 'เข้าสู่ระบบเจ้าหน้าที่';

  const errorMessage = result.isError
    ? result.error instanceof Error
      ? result.error.message
      : 'กรุณาลองใหม่อีกครั้งในภายหลัง'
    : null;

  return (
    <PublicDirectoryView
      events={events}
      totalCount={result.data?.pagination.total ?? events.length}
      searchQuery={searchQuery}
      onSearchQueryChange={(value) => {
        setPageSelection({ page: 1, search: value.trim(), status: statusFilter });
        setSearchQuery(value);
      }}
      statusFilter={statusFilter}
      onStatusFilterChange={(value) => {
        setPageSelection({ page: 1, search: debouncedSearch, status: value });
        setStatusFilter(value);
      }}
      pagination={{
        page,
        totalPages: result.data?.pagination.totalPages ?? 0,
        disabled: result.isFetching || searchQuery.trim() !== debouncedSearch,
        onPageChange: (nextPage) =>
          setPageSelection({ page: nextPage, search: debouncedSearch, status: statusFilter }),
      }}
      loading={result.isPending && !result.data}
      fetching={result.isFetching}
      error={errorMessage}
      onRetry={() => void result.refetch()}
      staffHref={staffHref}
      staffLabel={staffLabel}
    />
  );
}
