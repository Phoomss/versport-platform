'use client';

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ApiError } from '../../../lib/api-client';
import { Button } from '../primitives';
import { Notice } from '../ui';

export function usePublicContent<T>(
  key: readonly (string | number)[],
  load: (signal: AbortSignal) => Promise<T>,
  manualRefresh = false,
) {
  return useQuery({
    queryKey: ['versport', 'public-content', ...key],
    queryFn: ({ signal }) => load(signal),
    retry: false,
    ...(manualRefresh && {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retryOnMount: false,
      staleTime: 30_000,
    }),
    networkMode: 'always',
  });
}

export function ContentResult<T>({
  query,
  missing,
  children,
}: {
  query: UseQueryResult<T>;
  missing?: ReactNode;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending || query.isFetching) return <Notice>กำลังโหลดข้อมูล</Notice>;
  if (query.isError) {
    if (
      missing &&
      query.error instanceof ApiError &&
      [403, 404].includes(query.error.status ?? 0)
    ) {
      return missing;
    }
    return (
      <>
        <Notice kind="error">
          {query.error instanceof ApiError && query.error.kind === 'invalid-response'
            ? 'โหลดข้อมูลไม่สำเร็จ · ข้อมูลที่ได้รับไม่ถูกต้อง'
            : 'โหลดข้อมูลไม่สำเร็จ'}
        </Notice>
        <Button onClick={() => void query.refetch()}>ลองอีกครั้ง</Button>
      </>
    );
  }
  return children(query.data);
}
