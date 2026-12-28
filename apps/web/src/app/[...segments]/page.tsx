import type { Metadata } from 'next';
import { resolveScreen, routeRootInfo } from '@/features/versport/routes';
import { ScreenEntry } from '@/features/versport/screen-entry';

export function generateMetadata({ params }: { params: { segments: string[] } }): Metadata {
  const route = resolveScreen(params.segments);
  if (!route) {
    return { title: 'ไม่พบหน้า · Versport' };
  }
  return {
    title: routeRootInfo(route).pageTitle,
  };
}

export default function Page({ params }: { params: { segments: string[] } }) {
  return <ScreenEntry parts={params.segments} />;
}
