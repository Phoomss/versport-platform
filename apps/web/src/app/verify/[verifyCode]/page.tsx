import { notFound } from 'next/navigation';

export default function VerifyCertificatePage() {
  // FR-08.4 and FR-15.4 are gated until the Phase 3 verification contract is approved.
  notFound();
}
