import type { DisputeStatus } from '@versport/database';
import type { PaginatedResult } from '@versport/shared';

export interface DisputeAttachmentItem {
  id: string;
  disputeId: string;
  fileKey: string;
  downloadSignedUrl: string | null;
  mimeType: string;
  fileSizeBytes: number;
  uploadedBy: string;
  createdAt: string;
}

export interface DisputeItem {
  id: string;
  eventId: string;
  matchId: string;
  teamId: string;
  teamName?: string;
  submittedBy: string;
  reason: string;
  status: DisputeStatus;
  reviewedBy: string | null;
  decisionNote: string | null;
  submittedAt: string;
  resolvedAt: string | null;
  attachments: DisputeAttachmentItem[];
  createdAt: string;
  updatedAt: string;
}

export type PaginatedDisputes = PaginatedResult<DisputeItem>;
