import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { type ListMediaQuery, listMediaQuerySchema } from '../dto/media.schemas';
import type { PaginatedMediaAssets } from '../interfaces/media.interfaces';
import { MediaService } from '../services/media.service';

@ApiTags('Public Media Gallery')
@Public()
@Controller('public/e/:slug/media')
export class PublicMediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Get()
  @ApiOperation({
    summary: 'List public event/match media gallery assets (Zero-Login, FR-02.2)',
  })
  @ApiResponse({ status: 200, description: 'Paginated public media assets returned' })
  listPublicMedia(
    @Param('slug') slug: string,
    @Query(new ZodValidationPipe(listMediaQuerySchema)) query: ListMediaQuery,
  ): Promise<PaginatedMediaAssets> {
    return this.mediaService.listPublicMedia(slug, query);
  }
}
