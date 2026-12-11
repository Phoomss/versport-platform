import { redirect } from 'next/navigation';
import { eventPath } from '@/features/versport/routes';

export const dynamic = 'force-dynamic';

export function GET(_: Request, { params }: { params: { slug: string } }) {
  redirect(eventPath(params.slug, '/manage'));
}
