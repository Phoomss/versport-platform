import type { PaginatedResult } from '@versport/shared';

export interface AthleteItem {
  id: string;
  eventId: string;
  teamId: string;
  teamName?: string;
  identifierType: string;
  studentCode: string;
  fullName: string;
  photoKey: string | null;
  photoSignedUrl: string | null;
  isVerified: boolean;
  rejectionReason: string | null;
  consentAt: string | null;
  anonymizedAt: string | null;
  hasActiveEid: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AthleteEidCard {
  athleteId: string;
  eventId: string;
  teamId: string;
  teamName: string;
  fullName: string;
  studentCode: string;
  photoSignedUrl: string | null;
  eIdQrToken: string;
}

export interface EidJwtPayload {
  sub: string; // athleteId
  eid: string; // eventId
  tid: string; // teamId
  jti: string;
  type: 'athlete_eid';
  iat?: number;
  exp?: number;
}

export interface BulkImportSkippedRow {
  rowIndex: number;
  studentCode: string;
  code: string;
  reason: string;
}

export interface BulkImportAthletesResult {
  mode: 'atomic' | 'partial';
  totalSubmitted: number;
  importedCount: number;
  skippedCount: number;
  imported: AthleteItem[];
  skipped: BulkImportSkippedRow[];
}

export type PaginatedAthletes = PaginatedResult<AthleteItem>;
