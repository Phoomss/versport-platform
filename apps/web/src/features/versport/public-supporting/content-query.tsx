'use client';

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { AlertTriangle, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { ShadcnAlert } from '@/components/ui/alert';
import { ShadcnButton } from '@/components/ui/button';
import { ApiError } from '../../../lib/api-client';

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
  if (query.isPending || query.isFetching)
    return (
      <ShadcnAlert variant="neutral" role="status">
        <Info className="h-[18px] w-[18px]" aria-hidden="true" />
        <div className="min-w-0 flex-1">กำลังโหลดข้อมูล</div>
      </ShadcnAlert>
    );
  if (query.isError) {
    if (
      missing &&
      query.error instanceof ApiError &&
      [403, 404].includes(query.error.status ?? 0)
    ) {
      return missing;
    }
    return (
      <div className="grid gap-3">
        <ShadcnAlert variant="error" role="alert">
          <AlertTriangle className="h-[18px] w-[18px]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            {query.error instanceof ApiError && query.error.kind === 'invalid-response'
              ? 'โหลดข้อมูลไม่สำเร็จ · ข้อมูลที่ได้รับไม่ถูกต้อง'
              : 'โหลดข้อมูลไม่สำเร็จ'}
          </div>
        </ShadcnAlert>
        <ShadcnButton
          type="button"
          variant="outline"
          className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
          onClick={() => void query.refetch()}
        >
          ลองอีกครั้ง
        </ShadcnButton>
      </div>
    );
  }
  return children(query.data);
}
