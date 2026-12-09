import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { type ListPublicNewsQuery, listPublicNewsQuerySchema } from '../dto/news.schemas';
import type { NewsItem, PaginatedNews } from '../interfaces/news.interfaces';
import { NewsService } from '../services/news.service';

@ApiTags('Public News')
@Public()
@Controller('public/e/:slug')
export class PublicNewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get('news')
  @ApiOperation({
    summary:
      'List published public news sorted by pinned first (Zero-Login; never leaks draft/scheduled)',
  })
  @ApiResponse({ status: 200, description: 'Paginated published news returned' })
  listPublicNews(
    @Param('slug') slug: string,
    @Query(new ZodValidationPipe(listPublicNewsQuerySchema)) query: ListPublicNewsQuery,
  ): Promise<PaginatedNews> {
    return this.newsService.listPublicNews(slug, query);
  }

  @Get('news/:newsSlug')
  @ApiOperation({ summary: 'Get single published news article by slug (Zero-Login)' })
  @ApiResponse({ status: 200, description: 'Published news returned' })
  @ApiResponse({ status: 404, description: 'Article not found or not published' })
  getPublicNewsBySlug(
    @Param('slug') slug: string,
    @Param('newsSlug') newsSlug: string,
  ): Promise<NewsItem> {
    return this.newsService.getPublicNewsBySlug(slug, newsSlug);
  }

  @Get('tickers')
  @ApiOperation({ summary: 'List active published live ticker announcements (Zero-Login)' })
  @ApiResponse({ status: 200, description: 'Live ticker items returned' })
  listPublicTickers(@Param('slug') slug: string): Promise<NewsItem[]> {
    return this.newsService.listPublicTickers(slug);
  }
}
