import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import type { SportItem } from '../interfaces/sports-divisions.interfaces';
import { SportsDivisionsService } from '../services/sports-divisions.service';

@ApiTags('Public Sports & Divisions')
@Public()
@Controller('public/e/:slug/sports')
export class PublicSportsDivisionsController {
  constructor(private readonly sportsDivisionsService: SportsDivisionsService) {}

  @Get()
  @ApiOperation({ summary: 'List active public sports and divisions for an event (Zero-Login)' })
  @ApiResponse({ status: 200, description: 'Active public sports returned' })
  listPublicSports(@Param('slug') slug: string): Promise<SportItem[]> {
    return this.sportsDivisionsService.listPublicSports(slug);
  }

  @Get(':sportSlug')
  @ApiOperation({ summary: 'Get public sport detail, rulebook, and divisions by slug' })
  @ApiResponse({ status: 200, description: 'Public sport returned' })
  @ApiResponse({ status: 404, description: 'Sport not found or inactive' })
  getPublicSport(
    @Param('slug') slug: string,
    @Param('sportSlug') sportSlug: string,
  ): Promise<SportItem> {
    return this.sportsDivisionsService.getPublicSportBySlug(slug, sportSlug);
  }
}
