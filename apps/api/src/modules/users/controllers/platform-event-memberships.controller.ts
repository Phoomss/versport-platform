import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ERROR_CODES } from '@versport/shared';
import type { Request, Response } from 'express';
import { CurrentUser, RequireSuperAdmin } from '../../../common/decorators';
import { SuperAdminGuard } from '../../../common/guards';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import { TenantContextService } from '../../tenant-context/services/tenant-context.service';
import {
  CreateEventMembershipInput,
  CreateEventMembershipSwaggerDto,
  createEventMembershipSchema,
  ListEventMembershipsQuery,
  listEventMembershipsQuerySchema,
  UpdateEventMembershipInput,
  UpdateEventMembershipSwaggerDto,
  updateEventMembershipSchema,
  uuidParamSchema,
} from '../dto/users.schemas';
import type {
  CreateEventMembershipResult,
  EventMembershipItem,
  PaginatedResponse,
} from '../interfaces/users.interfaces';
import { EventMembershipsService } from '../services/event-memberships.service';

/**
 * Platform Super Admin Event Membership Management Controller
 * (`/api/v1/admin/events/:eventId/memberships*` — FR-13.1, PERM-ACC-03, UX-SA-02).
 *
 * Allows Super Admins to appoint/manage `event_admin` (and other roles) by `eventId`.
 */
@ApiTags('Platform Event Memberships (Super Admin)')
@ApiBearerAuth()
@RequireSuperAdmin()
@UseGuards(SuperAdminGuard)
@Controller('admin/events/:eventId/memberships')
export class PlatformEventMembershipsController {
  constructor(
    private readonly tenantContextService: TenantContextService,
    private readonly eventMembershipsService: EventMembershipsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List memberships of an event (Super Admin)' })
  @ApiResponse({ status: 200, description: 'Paginated event memberships returned' })
  async listEventMemberships(
    @Param('eventId', new ZodValidationPipe(uuidParamSchema)) eventId: string,
    @Query(new ZodValidationPipe(listEventMembershipsQuerySchema)) query: ListEventMembershipsQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedResponse<EventMembershipItem>> {
    applyNoStoreHeaders(response);
    await this.assertEventExists(eventId);
    return this.eventMembershipsService.listMemberships(eventId, query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Appoint an Event Admin (or other role) for an event (Super Admin — FR-13.1)',
  })
  @ApiBody({ type: CreateEventMembershipSwaggerDto })
  @ApiResponse({ status: 201, description: 'Membership created' })
  async appointMember(
    @Param('eventId', new ZodValidationPipe(uuidParamSchema)) eventId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createEventMembershipSchema)) body: CreateEventMembershipInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CreateEventMembershipResult> {
    applyNoStoreHeaders(response);
    await this.assertEventExists(eventId);
    return this.eventMembershipsService.createMembership(
      eventId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':membershipId')
  @ApiOperation({ summary: 'Update any membership (including event_admin) in an event' })
  @ApiBody({ type: UpdateEventMembershipSwaggerDto })
  @ApiResponse({ status: 200, description: 'Membership updated' })
  async updateEventMembership(
    @Param('eventId', new ZodValidationPipe(uuidParamSchema)) eventId: string,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateEventMembershipSchema)) body: UpdateEventMembershipInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventMembershipItem> {
    applyNoStoreHeaders(response);
    await this.assertEventExists(eventId);
    return this.eventMembershipsService.updateMembership(
      eventId,
      actor,
      membershipId,
      body,
      extractRequestMetadata(request),
    );
  }

  @Delete(':membershipId')
  @ApiOperation({ summary: 'Deactivate a membership in an event (Super Admin)' })
  @ApiResponse({ status: 200, description: 'Membership deactivated' })
  async deactivateEventMembership(
    @Param('eventId', new ZodValidationPipe(uuidParamSchema)) eventId: string,
    @Param('membershipId', new ZodValidationPipe(uuidParamSchema)) membershipId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<EventMembershipItem> {
    applyNoStoreHeaders(response);
    await this.assertEventExists(eventId);
    return this.eventMembershipsService.deactivateMembership(
      eventId,
      actor,
      membershipId,
      extractRequestMetadata(request),
    );
  }

  private async assertEventExists(eventId: string): Promise<void> {
    const event = await this.tenantContextService.resolveEventById(eventId);
    if (!event) {
      throw new NotFoundException({
        code: ERROR_CODES.TENANT_ACCESS_DENIED,
        message: 'Event not found',
      });
    }
  }
}
