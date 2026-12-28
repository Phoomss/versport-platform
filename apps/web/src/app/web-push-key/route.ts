export const dynamic = 'force-dynamic';

export function GET() {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  if (process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT !== 'real' || !publicKey)
    return new Response(null, { status: 503 });
  return Response.json({ publicKey }, { headers: { 'Cache-Control': 'no-store' } });
}
