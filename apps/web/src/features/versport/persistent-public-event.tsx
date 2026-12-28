'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { RealPublicEvent } from './real-public-entry';
import { resolveScreen } from './routes';

const MockPublicEvent =
  process.env.NODE_ENV !== 'production' ? dynamic(() => import('./demo-app')) : null;

export function PersistentPublicEvent({ mode, slug }: { mode: 'mock' | 'real'; slug: string }) {
  const pathname = usePathname();
  const parts = pathname.split('/').filter(Boolean);
  const route = resolveScreen(parts);
  if (
    route?.audience !== 'public' ||
    route.slug !== slug ||
    (mode === 'mock' && route.section === 'bracket' && !route.resourceId)
  )
    return null;

  return mode === 'real' ? (
    <RealPublicEvent key={slug} route={{ ...route, slug }} />
  ) : (
    MockPublicEvent && <MockPublicEvent key={slug} route={route} />
  );
}
