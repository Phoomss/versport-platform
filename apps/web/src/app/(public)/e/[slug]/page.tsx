import { ScreenEntry } from '@/features/versport/screen-entry';

export default function Page({ params }: { params: { slug: string } }) {
  return <ScreenEntry parts={['e', params.slug]} persistentEvent />;
}
