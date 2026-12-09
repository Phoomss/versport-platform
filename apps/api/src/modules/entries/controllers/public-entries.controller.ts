import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { entryUuidParamSchema } from '../dto/entries.schemas';
import type { EntryItem } from '../interfaces/entries.interfaces';
import { EntriesService } from '../services/entries.service';

@ApiTags('Public Entries')
@Public()
@Controller('public/e/:slug/divisions/:divisionId/entries')
export class PublicEntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  @ApiOperation({ summary: 'List enrolled teams/entries in a public division (Zero-Login)' })
  @ApiResponse({ status: 200, description: 'Entries list returned' })
  listPublicEntries(
    @Param('slug') slug: string,
    @Param('divisionId', new ZodValidationPipe(entryUuidParamSchema)) divisionId: string,
  ): Promise<EntryItem[]> {
    return this.entriesService.listPublicEntriesByDivision(slug, divisionId);
  }
}
