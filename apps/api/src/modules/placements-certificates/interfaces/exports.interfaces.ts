export type ExportJobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface ExportJobRecord {
  jobId: string;
  eventId: string;
  format: 'xlsx' | 'pdf';
  sportId: string | null;
  status: ExportJobStatus;
  /** DEC-BIZ-011: True if any non-cancelled match in scope is not yet official */
  isDraft: boolean;
  fileKey: string | null;
  requestedByUserId: string;
  createdAt: string;
  completedAt: string | null;
  error: string | null;
}

export interface ExportJobResponse extends ExportJobRecord {
  downloadUrl: string | null;
  expiresInSeconds?: number;
}
