import type { NewsStatus } from '@versport/database';
import type { PaginatedResult } from '@versport/shared';

export interface NewsAuthorSummary {
  id: string;
  username: string;
  fullName: string;
}

export interface NewsItem {
  id: string;
  eventId: string;
  authorId: string;
  author: NewsAuthorSummary | null;
  title: string;
  slug: string;
  category: string;
  content: string;
  coverImage: string | null;
  isPinned: boolean;
  isTicker: boolean;
  tickerExpiresAt: string | null;
  status: NewsStatus;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PaginatedNews = PaginatedResult<NewsItem>;
