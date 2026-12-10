import type { CertificateStatus, MedalType } from '@versport/database';
import type { PaginatedResult } from '@versport/shared';

export interface CertificateItem {
  id: string;
  eventId: string;
  placementId: string;
  divisionId?: string;
  teamId?: string;
  teamName?: string;
  athleteId: string | null;
  athleteName: string | null;
  rank?: number;
  medalType?: MedalType;
  verifyCode: string;
  pdfReady: boolean;
  status: CertificateStatus;
  issuedAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
}

export interface IssueCertificatesResult {
  divisionId: string;
  issuedCount: number;
  skippedExistingCount: number;
  certificates: CertificateItem[];
}

export interface CertificateDownloadResponse {
  certificateId: string;
  verifyCode: string;
  downloadUrl: string;
  expiresInSeconds: number;
}

/**
 * Strict PDPA Public Verification Whitelist (PERM-CRT-02, NFR-10, DEC-BIZ-014).
 * MUST NEVER expose studentCode, photoUrl, email, or other PII.
 */
export interface PublicCertificateVerification {
  status: 'VALID' | 'REVOKED';
  verifyCode: string;
  eventName: string;
  institutionName: string;
  fullName: string | null;
  teamName: string;
  sportName: string;
  divisionName: string;
  rank: number;
  medalType: MedalType;
  issuedAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
}

export type PaginatedCertificates = PaginatedResult<CertificateItem>;
