'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense, useMemo, useState } from 'react';
import { AuthLoading, AuthScreen } from './auth';
import { AuthProvider } from './auth/provider';
import { getRealAuth } from './auth/real-adapter';
import type { ScreenRoute } from './routes';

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

  return (
    <QueryClientProvider client={client}>
      <a className="vs-skip" href="#main-content">
        ข้ามไปยังเนื้อหา
      </a>
      <AuthProvider adapter={auth.adapter} session={auth.session} mode="real">
        <Suspense fallback={<AuthLoading />}>
          <AuthScreen key={JSON.stringify(route)} route={route} />
        </Suspense>
      </AuthProvider>
    </QueryClientProvider>
  );
}
