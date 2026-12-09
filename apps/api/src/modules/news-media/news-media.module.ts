import { Module } from '@nestjs/common';
import { TenantContextModule } from '../tenant-context/tenant-context.module';
import { PublicNewsController } from './controllers/public-news.controller';
import { TenantNewsController } from './controllers/tenant-news.controller';
import { NewsService } from './services/news.service';

/**
 * Domain Module: News & Media (FR-02.1, FR-02.2, FR-02.3, NFR-03, DEC-DB-003)
 * Phase 1 Scope: News CMS (Soft Delete, XSS sanitization, pinned/ticker, scheduled publishing)
 *                & cover image uploads with async WebP compression.
 * Phase 2 Scope: Event/Match Media Gallery (`media_assets`).
 */
@Module({
  imports: [TenantContextModule],
  controllers: [TenantNewsController, PublicNewsController],
  providers: [NewsService],
  exports: [NewsService],
})
export class NewsMediaModule {}
