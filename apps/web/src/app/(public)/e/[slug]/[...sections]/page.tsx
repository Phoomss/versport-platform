import { ScreenEntry } from '@/features/versport/screen-entry';

export default function Page({ params }: { params: { slug: string; sections: string[] } }) {
  return <ScreenEntry parts={['e', params.slug, ...params.sections]} persistentEvent />;
}
