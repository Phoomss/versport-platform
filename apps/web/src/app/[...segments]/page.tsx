import { ScreenEntry } from '@/features/versport/screen-entry';

export default function Page({ params }: { params: { segments: string[] } }) {
  return <ScreenEntry parts={params.segments} />;
}
