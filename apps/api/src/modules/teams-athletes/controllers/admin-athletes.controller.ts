import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Response } from 'express';
import { CurrentUser } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  AllowSuperAdmin,
  CurrentEvent,
  EventRoles,
} from '../../tenant-context/decorators/tenant-context.decorators';
import { EventLifecycleGuard } from '../../tenant-context/guards/event-lifecycle.guard';
import { EventRoleGuard } from '../../tenant-context/guards/event-role.guard';
import { EventSlugGuard } from '../../tenant-context/guards/event-slug.guard';
import type {
  ResolvedEventContext,
  TenantAuthenticatedRequest,
} from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  athleteUuidParamSchema,
  type BulkVerifyAthletesInput,
  BulkVerifyAthletesSwaggerDto,
  bulkVerifyAthletesSchema,
  type ListAthletesQuery,
  listAthletesQuerySchema,
  type RejectAthleteInput,
  RejectAthleteSwaggerDto,
  rejectAthleteSchema,
} from '../dto/athletes.schemas';
import type {
  AthleteEidCard,
  AthleteItem,
  PaginatedAthletes,
} from '../interfaces/athletes.interfaces';
import { AthletesService } from '../services/athletes.service';

@ApiTags('Athletes (Admin Verification)')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/athletes')
export class AdminAthletesController {
  constructor(private readonly athletesService: AthletesService) {}

  @Get()
  @ApiOperation({ summary: 'List all athletes across teams in event with verification filters' })
  async listAllAthletes(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listAthletesQuerySchema)) query: ListAthletesQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedAthletes> {
    applyNoStoreHeaders(response);
    return this.athletesService.listAthletes(event.id, query);
  }

  @Get(':athleteId')
  @ApiOperation({ summary: 'Get athlete detail (Event Admin)' })
  async getAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteItem> {
    applyNoStoreHeaders(response);
    return this.athletesService.getAthleteById(event.id, athleteId);
  }

  @Patch(':athleteId/verify')
  @ApiOperation({
    summary: 'Verify athlete and issue Signed Digital E-ID QR JWT (FR-04.3, FR-14.1)',
  })
  @ApiResponse({ status: 200, description: 'Athlete verified and E-ID issued' })
  async verifyAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteItem> {
    applyNoStoreHeaders(response);
    return this.athletesService.verifyAthlete(
      event.id,
      athleteId,
      actor,
      extractRequestMetadata(request),
    );
  }

  @Post('bulk-verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Bulk verify multiple athletes and issue Signed Digital E-IDs' })
  @ApiBody({ type: BulkVerifyAthletesSwaggerDto })
  async bulkVerifyAthletes(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(bulkVerifyAthletesSchema)) body: BulkVerifyAthletesInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ verifiedCount: number; athleteIds: string[] }> {
    applyNoStoreHeaders(response);
    return this.athletesService.bulkVerifyAthletes(
      event.id,
      body.athleteIds,
      actor,
      extractRequestMetadata(request),
    );
  }

  @Patch(':athleteId/reject')
  @ApiOperation({ summary: 'Reject athlete verification with mandatory reason and revoke E-ID' })
  @ApiBody({ type: RejectAthleteSwaggerDto })
  async rejectAthlete(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @Body(new ZodValidationPipe(rejectAthleteSchema)) body: RejectAthleteInput,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteItem> {
    applyNoStoreHeaders(response);
    return this.athletesService.rejectAthlete(
      event.id,
      athleteId,
      actor,
      body.reason,
      extractRequestMetadata(request),
    );
  }

  @Post(':athleteId/e-id/reissue')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reissue Digital E-ID Signed JWT (revokes previous QR immediately)' })
  async reissueAthleteEid(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('athleteId', new ZodValidationPipe(athleteUuidParamSchema)) athleteId: string,
    @Req() request: TenantAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AthleteEidCard> {
    applyNoStoreHeaders(response);
    return this.athletesService.reissueAthleteEid(
      event.id,
      athleteId,
      actor,
      extractRequestMetadata(request),
    );
  }
}
