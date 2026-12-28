import { z } from 'zod';
import { Card } from '@/components/ui/card';
import { internalApiOrigin } from '../../../transport-config.mjs';

const certificate = z.object({
  verifyCode: z.string(),
  status: z.enum(['VALID', 'REVOKED']),
  eventName: z.string(),
  institutionName: z.string(),
  fullName: z.string().nullable(),
  teamName: z.string(),
  sportName: z.string(),
  divisionName: z.string(),
  rank: z.number().int(),
  issuedAt: z.string().datetime(),
  revokedAt: z.string().datetime().nullable(),
});
const date = (iso: string) =>
  new Intl.DateTimeFormat('th-TH', { dateStyle: 'long', timeZone: 'Asia/Bangkok' }).format(
    new Date(iso),
  );

async function verify(code: string) {
  if (!/^[A-Z0-9]{8,32}$/.test(code)) return null;
  if (process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT !== 'real') return;
  try {
    const origin = internalApiOrigin(
      process.env.VERSPORT_API_INTERNAL_ORIGIN,
      process.env.NODE_ENV,
    );
    const response = await fetch(`${origin}/verify/${code}`, {
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 404) return null;
    if (!response.ok) return;
    const item = certificate.parse(await response.json());
    if (item.verifyCode === code) return item;
  } catch {
    // A service error cannot establish that a certificate is invalid.
  }
  return undefined;
}

export async function CertificateVerification({ code }: { code: string }) {
  const item = await verify(code);
  return (
    <main className="mx-auto max-w-xl px-4 py-12">
      <Card className="grid gap-5 p-6 [overflow-wrap:anywhere]">
        <h1 className="text-2xl font-bold">ตรวจสอบเกียรติบัตร</h1>
        {item ? (
          <>
            <p
              role="status"
              className={
                item.status === 'VALID'
                  ? 'font-bold text-[var(--success-text)]'
                  : 'font-bold text-destructive'
              }
            >
              {item.status === 'VALID' ? 'เกียรติบัตรถูกต้อง · VALID' : 'เพิกถอนแล้ว · REVOKED'}
              {item.revokedAt && ' · ' + date(item.revokedAt)}
            </p>
            <div>
              <h2 className="text-xl font-semibold">{item.fullName || item.teamName}</h2>
              {item.fullName && <p>{item.teamName}</p>}
            </div>
            <div>
              <p>
                {item.eventName} · {item.institutionName}
              </p>
              <p>
                {item.sportName} · {item.divisionName} · อันดับ {item.rank}
              </p>
            </div>
            <p className="border-t pt-4 text-sm text-muted-foreground">
              ออกเมื่อ {date(item.issuedAt)} · รหัส {item.verifyCode}
            </p>
          </>
        ) : item === null ? (
          <p role="alert">ไม่พบเกียรติบัตร กรุณาตรวจสอบรหัสหรือสแกน QR อีกครั้ง</p>
        ) : (
          <p role="alert">ยังตรวจสอบไม่ได้ กรุณาลองใหม่อีกครั้งในภายหลัง</p>
        )}
      </Card>
    </main>
  );
}
