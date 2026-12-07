/**
 * Zero-Login E-Certificate Verification Page (SRS-IF-UI-05, FR-08.4, FR-15.4)
 * Route: /verify/:verifyCode (PDPA Whitelist only, displays VALID or REVOKED status clearly)
 */
export default function VerifyCertificatePage({ params }: { params: { verifyCode: string } }) {
  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="text-xl font-semibold">ตรวจสอบเกียรติบัตรอิเล็กทรอนิกส์</h1>
      <p className="mt-2 text-slate-600">รหัสตรวจสอบ: {params.verifyCode}</p>
    </main>
  );
}
