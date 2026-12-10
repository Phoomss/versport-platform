import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  type ListMatchesQuery,
  listMatchesQuerySchema,
  matchUuidParamSchema,
} from '../dto/matches-scoring.schemas';
import type { DivisionStandingsResponse } from '../interfaces/auto-scheduler.interfaces';
import type { MatchItem } from '../interfaces/matches-scoring.interfaces';
import { MatchesScoringService } from '../services/matches-scoring.service';
import { StandingsService } from '../services/standings.service';

@ApiTags('Public Matches & Brackets')
@Public()
@Controller('public/e/:slug')
export class PublicMatchesController {
  constructor(
    private readonly matchesScoringService: MatchesScoringService,
    private readonly standingsService: StandingsService,
  ) {}

  @Get('matches')
  @ApiOperation({
    summary:
      'Search & filter public match schedule by sport, division, team, venue, date, or status (Zero-Login, FR-05.4)',
  })
  @ApiResponse({ status: 200, description: 'Filtered public matches returned' })
  listPublicMatches(
    @Param('slug') slug: string,
    @Query(new ZodValidationPipe(listMatchesQuerySchema)) query: ListMatchesQuery,
  ): Promise<MatchItem[]> {
    return this.matchesScoringService.listPublicMatches(slug, query);
  }

  @Get('divisions/:divisionId/bracket')
  @ApiOperation({ summary: 'Get full public division bracket tree (Zero-Login, FR-08.1)' })
  @ApiResponse({ status: 200, description: 'Division bracket matches returned' })
  getDivisionBracket(
    @Param('slug') slug: string,
    @Param('divisionId', new ZodValidationPipe(matchUuidParamSchema)) divisionId: string,
  ): Promise<MatchItem[]> {
    return this.matchesScoringService.getPublicDivisionBracket(slug, divisionId);
  }

  @Get('divisions/:divisionId/standings')
  @ApiOperation({
    summary:
      'Get live public Round-Robin / Group Standings with Multi-Way Tie-Breaker & Redis caching (Zero-Login, FR-08.2)',
  })
  @ApiResponse({ status: 200, description: 'Division standings returned' })
  getDivisionStandings(
    @Param('slug') slug: string,
    @Param('divisionId', new ZodValidationPipe(matchUuidParamSchema)) divisionId: string,
  ): Promise<DivisionStandingsResponse> {
    return this.standingsService.getPublicDivisionStandings(slug, divisionId);
  }
}
