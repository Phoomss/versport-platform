import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Request, Response } from 'express';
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
import type { ResolvedEventContext } from '../../tenant-context/interfaces/tenant-context.interfaces';
import {
  AssignScorekeeperSportsSwaggerDto,
  assignScorekeeperSportsSchema,
  CreateEventMembershipSwaggerDto,
  createEventMembershipSchema,
  ListEventMembershipsQuery,
  listEventMembershipsQuerySchema,
  LookupEventUserInput,
  LookupEventUserSwaggerDto,
  lookupEventUserSchema,
  ReplaceScorekeeperSportsInput,
  ReplaceScorekeeperSportsSwaggerDto,
  replaceScorekeeperSportsSchema,
  UpdateEventMembershipSwaggerDto,
  updateEventMembershipSchema,
  uuidParamSchema,
} from '../dto/users.schemas';
import type {
  AssignedSportSummary,
  CreateEventMembershipResult,
  EventMembershipItem,
  EventUserLookupResponse,
  PaginatedResponse,
} from '../interfaces/users.interfaces';
import { EventMembershipsService } from '../services/event-memberships.service';

/**
 * Event-Scoped Membership & Scorekeeper Sport Assignment Controller
 * (`/api/v1/e/:slug/memberships*` — FR-13.1, FR-13.3, PERM-ACC-02, DEC-SEC-001 Option A).
 *
 * Protected by Layer 2 (`EventSlugGuard`, `EventLifecycleGuard`) + Layer 3 (`EventRoleGuard`).
 */
@ApiTags('Event Memberships & Scorekeeper Assignments')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/memberships')
export class EventMembershipsController {
  private readonly createMembershipPipe = new ZodValidationPipe(createEventMembershipSchema);
  private readonly updateMembershipPipe = new ZodValidationPipe(updateEventMembershipSchema);
  private readonly assignSportsPipe = new ZodValidationPipe(assignScorekeeperSportsSchema);

  constructor(private readonly eventMembershipsService: EventMembershipsService) {}

  @Get()
  @ApiOperation({ summary: 'List memberships scoped to this event (PERM-ACC-02)' })
  @ApiResponse({ status: 200, description: 'Paginated event memberships returned' })
  async listMemberships(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listEventMembershipsQuerySchema)) query: ListEventMembershipsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedResponse<EventMembershipItem>> {
    applyNoStoreHeaders(response);
    return this.eventMembershipsService.listMemberships(event.id, query);
  }

  @Post('lookup')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Exact-match lookup of a global user by email or username (rate-limited, anti-enumeration)',
  })
  @ApiBody({ type: LookupEventUserSwaggerDto })
  @ApiResponse({ status: 200, description: 'Lookup result returned' })
  @ApiResponse({ status: 429, description: 'Lookup rate limit exceeded' })
  async lookupUser(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(lookupEventUserSchema)) body: LookupEventUserInput,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventUserLookupResponse> {
    applyNoStoreHeaders(response);
    return this.eventMembershipsService.lookupUserByExactIdentifier(event.id, actor, body);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary:
      'Add an existing user or invite a new user (24h One-Time Activation Link) into this event',
  })
  @ApiBody({ type: CreateEventMembershipSwaggerDto })
  @ApiResponse({ status: 201, description: 'Event membership created' })
  @ApiResponse({ status: 403, description: 'Forbidden role escalation or cross-tenant reference' })
  @ApiResponse({ status: 409, description: 'Duplicate membership or existing username/email' })
  @ApiResponse({ status: 422, description: 'Validation failed' })
  async createMembership(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body() rawBody: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CreateEventMembershipResult> {
    applyNoStoreHeaders(response);
    const metadata = extractRequestMetadata(request);

    // Explicitly detect forbidden password/global-status fields before schema validation
    if (
      rawBody &&
      typeof rawBody === 'object' &&
      !Array.isArray(rawBody) &&
      !('createUser' in rawBody)
    ) {
      const candidate = rawBody as Record<string, unknown>;
      const forbiddenOnLink = Object.keys(candidate).filter((k) =>
        [
          'password',
          'newPassword',
          'passwordHash',
          'password_hash',
          'isSuperAdmin',
          'is_super_admin',
          'userIsActive',
          'user_is_active',
        ].includes(k),
      );
      if (forbiddenOnLink.length > 0) {
        await this.eventMembershipsService.assertNoForbiddenGlobalUserFields(
          rawBody,
          event.id,
          actor,
          metadata,
        );
      }
    }

    const body = this.createMembershipPipe.transform(rawBody, {
      type: 'body',
    }) as ReturnType<typeof createEventMembershipSchema.parse>;

    return this.eventMembershipsService.createMembership(event.id, actor, body, metadata);
  }

  @Get(':membershipId')
  @ApiOperation({ summary: 'Get a single membership in this event' })
  @ApiResponse({ status: 200, description: 'Membership returned' })
  @ApiResponse({ status: 404, description: 'Membership not found in this event' })
  async getMembership(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventMembershipItem> {
    applyNoStoreHeaders(response);
    return this.eventMembershipsService.getMembershipById(event.id, membershipId);
  }

  @Patch(':membershipId')
  @ApiOperation({
    summary:
      'Update membership role/team/isActive in this event (never mutates global user credentials)',
  })
  @ApiBody({ type: UpdateEventMembershipSwaggerDto })
  @ApiResponse({ status: 200, description: 'Membership updated' })
  @ApiResponse({ status: 403, description: 'Forbidden global account mutation or role escalation' })
  @ApiResponse({ status: 404, description: 'Membership not found in this event' })
  async updateMembership(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @Body() rawBody: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventMembershipItem> {
    applyNoStoreHeaders(response);
    const metadata = extractRequestMetadata(request);

    // AC-FR-33 / AC-SEC-05: Reject Event Admin attempts to mutate global user credentials/status with 403
    await this.eventMembershipsService.assertNoForbiddenGlobalUserFields(
      rawBody,
      event.id,
      actor,
      metadata,
      membershipId,
    );

    const body = this.updateMembershipPipe.transform(rawBody, {
      type: 'body',
    }) as ReturnType<typeof updateEventMembershipSchema.parse>;

    return this.eventMembershipsService.updateMembership(
      event.id,
      actor,
      membershipId,
      body,
      metadata,
    );
  }

  @Delete(':membershipId')
  @ApiOperation({
    summary:
      'Deactivate (soft-revoke) a membership in this event via event_memberships.is_active=false',
  })
  @ApiResponse({ status: 200, description: 'Membership deactivated' })
  @ApiResponse({ status: 403, description: 'Forbidden to deactivate event_admin or Super Admin' })
  async deactivateMembership(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventMembershipItem> {
    applyNoStoreHeaders(response);
    return this.eventMembershipsService.deactivateMembership(
      event.id,
      actor,
      membershipId,
      extractRequestMetadata(request),
    );
  }

  // ===========================================================================
  // Scorekeeper Sport Assignments (FR-13.3, AC-FR-35)
  // ===========================================================================

  @Get(':membershipId/sports')
  @ApiOperation({ summary: 'List sports assigned to a scorekeeper membership (FR-13.3)' })
  @ApiResponse({ status: 200, description: 'Assigned sports returned' })
  async listScorekeeperSports(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ membershipId: string; items: AssignedSportSummary[] }> {
    applyNoStoreHeaders(response);
    return this.eventMembershipsService.listScorekeeperSports(event.id, membershipId);
  }

  @Post(':membershipId/sports')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Assign one or more sports to a scorekeeper in this event (FR-13.3)' })
  @ApiBody({ type: AssignScorekeeperSportsSwaggerDto })
  @ApiResponse({ status: 201, description: 'Sport(s) assigned' })
  @ApiResponse({ status: 403, description: 'Sport does not belong to this event' })
  @ApiResponse({ status: 409, description: 'Sport already assigned' })
  @ApiResponse({ status: 422, description: 'Membership is not a scorekeeper or invalid payload' })
  async assignScorekeeperSports(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @Body() rawBody: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ membershipId: string; items: AssignedSportSummary[] }> {
    applyNoStoreHeaders(response);
    const parsed = this.assignSportsPipe.transform(rawBody, { type: 'body' }) as {
      sportIds: string[];
    };
    return this.eventMembershipsService.assignScorekeeperSports(
      event.id,
      actor,
      membershipId,
      parsed.sportIds,
      extractRequestMetadata(request),
    );
  }

  @Put(':membershipId/sports')
  @ApiOperation({ summary: 'Atomically replace all assigned sports for a scorekeeper (FR-13.3)' })
  @ApiBody({ type: ReplaceScorekeeperSportsSwaggerDto })
  @ApiResponse({ status: 200, description: 'Assigned sports synchronized' })
  async replaceScorekeeperSports(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @Body(new ZodValidationPipe(replaceScorekeeperSportsSchema))
    body: ReplaceScorekeeperSportsInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ membershipId: string; items: AssignedSportSummary[] }> {
    applyNoStoreHeaders(response);
    return this.eventMembershipsService.replaceScorekeeperSports(
      event.id,
      actor,
      membershipId,
      body.sportIds,
      extractRequestMetadata(request),
    );
  }

  @Delete(':membershipId/sports/:sportId')
  @ApiOperation({ summary: 'Revoke a sport assignment from a scorekeeper (FR-13.3)' })
  @ApiResponse({ status: 200, description: 'Sport assignment revoked' })
  @ApiResponse({ status: 404, description: 'Assignment not found' })
  async revokeScorekeeperSport(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @Param('sportId', new ZodValidationPipe(uuidParamSchema)) sportId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true; membershipId: string; revokedSportId: string }> {
    applyNoStoreHeaders(response);
    return this.eventMembershipsService.revokeScorekeeperSport(
      event.id,
      actor,
      membershipId,
      sportId,
      extractRequestMetadata(request),
    );
  }
}
