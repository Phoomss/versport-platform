import { CertificateVerification } from '@/features/versport/certificate-verification';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'ตรวจสอบเกียรติบัตร | Versport',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default function VerifyCertificatePage({ params }: { params: { verifyCode: string } }) {
  return <CertificateVerification code={params.verifyCode.trim().toUpperCase()} />;
}
