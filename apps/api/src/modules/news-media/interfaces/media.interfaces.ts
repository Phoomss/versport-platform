import type { PaginatedResult } from '@versport/shared';

export interface MediaAssetItem {
  id: string;
  eventId: string;
  matchId: string | null;
  newsId: string | null;
  fileUrl: string;
  caption: string | null;
  category?: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  uploadedBy: string;
  createdAt: string;
}

export type PaginatedMediaAssets = PaginatedResult<MediaAssetItem>;
