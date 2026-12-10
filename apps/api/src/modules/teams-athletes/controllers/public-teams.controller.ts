import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import type { TeamItem } from '../interfaces/teams.interfaces';
import { TeamsService } from '../services/teams.service';

@ApiTags('Public Teams')
@Public()
@Controller('public/e/:slug/teams')
export class PublicTeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get()
  @ApiOperation({ summary: 'List public teams in an event (Zero-Login)' })
  @ApiResponse({ status: 200, description: 'Teams list returned' })
  listPublicTeams(@Param('slug') slug: string): Promise<TeamItem[]> {
    return this.teamsService.listPublicTeamsBySlug(slug);
  }
}
