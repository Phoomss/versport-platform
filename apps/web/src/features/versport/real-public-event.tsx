'use client';

import Link from 'next/link';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { Suspense, useState } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnSkeleton } from '@/components/ui/skeleton';
import { loadPublicEventData } from './public-event-api';
import { useLiveScores } from './live-score';
import { PublicEvent } from './public-screens';
import type { ScreenRoute } from './routes';

export function RealPublicEvent({ route }: { route: ScreenRoute & { slug: string } }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchOnWindowFocus: true },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <Suspense fallback={<PublicEventLoadingShell />}>
        <RealPublicEventContent slug={route.slug} route={route} />
      </Suspense>
    </QueryClientProvider>
  );
}

function PublicEventLoadingShell() {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f8faf7] text-[#111710]">
      <header className="sticky top-0 z-30 border-b border-[#e5eae3] bg-white/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <ShadcnSkeleton className="h-6 w-44 rounded-lg bg-[#e8ede6]" />
          <ShadcnSkeleton className="hidden h-9 w-72 rounded-full bg-[#eef2ec] md:block" />
          <ShadcnSkeleton className="h-9 w-24 rounded-xl bg-[#eef2ec]" />
        </div>
      </header>
      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-7 sm:px-6 lg:px-8"
        role="status"
        aria-label="กำลังโหลดข้อมูลงานกีฬา"
      >
        <span className="sr-only">กำลังโหลดข้อมูลงานกีฬา</span>
        <ShadcnSkeleton className="h-44 rounded-3xl bg-white" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <ShadcnSkeleton className="h-72 rounded-2xl bg-white" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ShadcnSkeleton className="h-44 rounded-2xl bg-white" />
              <ShadcnSkeleton className="h-44 rounded-2xl bg-white" />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-4">
            <ShadcnSkeleton className="h-60 rounded-2xl bg-white" />
            <ShadcnSkeleton className="h-52 rounded-2xl bg-white" />
          </div>
        </div>
      </main>
    </div>
  );
}

function RealPublicEventContent({ slug, route }: { slug: string; route: ScreenRoute }) {
  const [joined, setJoined] = useState<string>();
  const result = useQuery({
    queryKey: ['versport', 'public', 'event-data', slug],
    queryFn: ({ signal }) => loadPublicEventData(slug, signal),
    structuralSharing: (old, fresh) => {
      // A REST snapshot can finish after a newer socket update.
      const previous = old as Awaited<ReturnType<typeof loadPublicEventData>> | undefined;
      const next = fresh as Awaited<ReturnType<typeof loadPublicEventData>>;
      if (previous?.event.id !== next.event.id) return next;
      const current = new Map(previous.matches.map((m) => [m.id, m]));
      return {
        ...next,
        matches: next.matches.map((m) => {
          const live = current.get(m.id);
          return live && live.version > m.version ? live : m;
        }),
      };
    },
    networkMode: 'always',
    staleTime: 15_000,
    refetchInterval: (query) =>
      query.state.data?.event.status === 'archived' ? false : joined ? 60_000 : 10_000,
    retry: false,
  });

  const activeEvent = result.data?.event.status === 'active' ? result.data.event.id : undefined;
  useLiveScores(slug, activeEvent, setJoined);
  const live = !!activeEvent && joined === activeEvent;
  const errorStatus = result.error && 'status' in result.error ? result.error.status : undefined;
  const missing = errorStatus === 404 || errorStatus === 403;
  if (missing || (result.isError && !result.isFetching && !result.data)) {
    return (
      <div className="flex min-h-[100dvh] flex-col bg-[#f8faf7] text-[#111710]">
        <main
          id="main-content"
          className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16"
        >
          <Card
            role="alert"
            className="flex w-full flex-col items-center gap-4 border-[#e2e7e0] bg-white px-6 py-10 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fee2e2] text-[#991b1b]">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-[#111710]">
                {missing ? 'ไม่พบหน้าเว็บงานกีฬา' : 'ไม่สามารถโหลดข้อมูลงานกีฬาได้'}
              </h1>
              <p className="text-sm text-[#525e55]">
                {missing
                  ? 'งานกีฬานี้อาจยังไม่เปิดให้เข้าชมหรือลิงก์ไม่ถูกต้อง'
                  : 'บริการอาจขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้ง'}
              </p>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2.5">
              {!missing && (
                <ShadcnButton
                  type="button"
                  variant="outline"
                  onClick={() => void result.refetch()}
                  className="rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710] hover:bg-[#f2f6f0]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>ลองอีกครั้ง</span>
                </ShadcnButton>
              )}
              <ShadcnButton
                asChild
                className="rounded-xl bg-[#44634f] text-sm font-semibold text-white hover:bg-[#385341]"
              >
                <Link href="/">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>กลับหน้ารายการงานกีฬา</span>
                </Link>
              </ShadcnButton>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  if (result.data) {
    return (
      <PublicEvent
        live={live}
        route={route}
        data={result.data}
        publishedEvent={result.data.event}
        onRetry={() => void result.refetch()}
        refreshing={result.isFetching}
        refreshError={result.isError}
        updatedAt={result.dataUpdatedAt}
      />
    );
  }

  return <PublicEventLoadingShell />;
}
