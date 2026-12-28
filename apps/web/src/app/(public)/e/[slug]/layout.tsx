import type { ReactNode } from 'react';
import { PersistentPublicEvent } from '@/features/versport/persistent-public-event';
import { apiTransportMode } from '../../../../../transport-config.mjs';

export default function EventLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { slug: string };
}) {
  const mode = apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV);
  return (
    <>
      {children}
      {mode !== 'disabled' && <PersistentPublicEvent mode={mode} slug={params.slug} />}
    </>
  );
}
