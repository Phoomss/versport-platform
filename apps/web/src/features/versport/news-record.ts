import { stripHtmlTags } from '@versport/shared';
import type { TenantNewsItemDto } from '../../lib/api-event-admin';
import type { SetupRecords } from './contracts';

export function toNewsRecord(dto: TenantNewsItemDto): SetupRecords['news'] {
  const firstLine = dto.content.split(/\r?\n/).find((line) => line.trim()) ?? '';
  return {
    id: dto.id,
    name: dto.title,
    slug: dto.slug,
    category: dto.category,
    summary: stripHtmlTags(firstLine).slice(0, 160),
    body: dto.content,
    coverUrl: dto.coverImage ?? undefined,
    status: dto.status,
    publishedAt: dto.publishedAt ?? '',
    pinned: dto.isPinned,
    isTicker: dto.isTicker,
    tickerExpiresAt: dto.tickerExpiresAt,
  };
}
