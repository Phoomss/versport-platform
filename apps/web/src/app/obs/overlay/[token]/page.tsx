import { ObsOverlay } from '@/features/versport/obs-overlay';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function ObsOverlayPage({ params }: { params: { token: string } }) {
  if (
    process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT !== 'real' ||
    !/^[a-zA-Z0-9_-]{16,128}$/.test(params.token)
  )
    return <main>ลิงก์ OBS ไม่พร้อมใช้งาน</main>;
  return <ObsOverlay key={params.token} token={params.token} />;
}
