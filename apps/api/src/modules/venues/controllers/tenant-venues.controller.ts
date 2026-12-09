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
  Query,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { EVENT_ROLES } from '@versport/shared';
import type { Request, Response } from 'express';
import { CurrentUser } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import type { UploadedFilePayload } from '../../events/interfaces/events.interfaces';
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
  type CreateVenueInput,
  CreateVenueSwaggerDto,
  createVenueSchema,
  type ListVenuesQuery,
  listVenuesQuerySchema,
  type UpdateVenueInput,
  UpdateVenueSwaggerDto,
  updateVenueSchema,
  venueUuidParamSchema,
} from '../dto/venues.schemas';
import type { PaginatedVenues, VenueItem } from '../interfaces/venues.interfaces';
import { VenuesService } from '../services/venues.service';

@ApiTags('Venues')
@ApiBearerAuth()
@EventRoles(EVENT_ROLES.EVENT_ADMIN)
@AllowSuperAdmin()
@UseGuards(EventSlugGuard, EventLifecycleGuard, EventRoleGuard)
@Controller('e/:slug/venues')
export class TenantVenuesController {
  constructor(private readonly venuesService: VenuesService) {}

  @Get()
  @ApiOperation({ summary: 'List venues in this event (PERM-SCH-01)' })
  @ApiResponse({ status: 200, description: 'Paginated venues returned' })
  async listVenues(
    @CurrentEvent() event: ResolvedEventContext,
    @Query(new ZodValidationPipe(listVenuesQuerySchema)) query: ListVenuesQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedVenues> {
    applyNoStoreHeaders(response);
    return this.venuesService.listVenues(event.id, query);
  }

  @Get(':venueId')
  @ApiOperation({ summary: 'Get single venue in this event' })
  async getVenue(
    @CurrentEvent() event: ResolvedEventContext,
    @Param('venueId', new ZodValidationPipe(venueUuidParamSchema)) venueId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<VenueItem> {
    applyNoStoreHeaders(response);
    return this.venuesService.getVenueById(event.id, venueId);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create venue with auto-generated 256-bit QR token (FR-05.1)' })
  @ApiBody({ type: CreateVenueSwaggerDto })
  @ApiResponse({ status: 201, description: 'Venue created' })
  async createVenue(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createVenueSchema)) body: CreateVenueInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<VenueItem> {
    applyNoStoreHeaders(response);
    return this.venuesService.createVenue(event.id, actor, body, extractRequestMetadata(request));
  }

  @Patch(':venueId')
  @ApiOperation({ summary: 'Update venue metadata and GPS coordinates' })
  @ApiBody({ type: UpdateVenueSwaggerDto })
  async updateVenue(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('venueId', new ZodValidationPipe(venueUuidParamSchema)) venueId: string,
    @Body(new ZodValidationPipe(updateVenueSchema)) body: UpdateVenueInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<VenueItem> {
    applyNoStoreHeaders(response);
    return this.venuesService.updateVenue(
      event.id,
      venueId,
      actor,
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':venueId/map-image')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload campus/venue map image (Magic Bytes + WebP compression)' })
  async uploadMapImage(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('venueId', new ZodValidationPipe(venueUuidParamSchema)) venueId: string,
    @UploadedFile() file: UploadedFilePayload | undefined,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<VenueItem> {
    applyNoStoreHeaders(response);
    return this.venuesService.uploadVenueMapImage(
      event.id,
      venueId,
      actor,
      file,
      extractRequestMetadata(request),
    );
  }

  @Post(':venueId/rotate-qr')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate 256-bit Venue QR token (DEC-SEC-005)' })
  async rotateQr(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('venueId', new ZodValidationPipe(venueUuidParamSchema)) venueId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<VenueItem> {
    applyNoStoreHeaders(response);
    return this.venuesService.rotateVenueQrToken(
      event.id,
      venueId,
      actor,
      extractRequestMetadata(request),
    );
  }

  @Delete(':venueId')
  @ApiOperation({ summary: 'Delete venue (blocked with 409 if referenced by matches/sports)' })
  async deleteVenue(
    @CurrentEvent() event: ResolvedEventContext,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('venueId', new ZodValidationPipe(venueUuidParamSchema)) venueId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ deleted: true; venueId: string }> {
    applyNoStoreHeaders(response);
    return this.venuesService.deleteVenue(
      event.id,
      venueId,
      actor,
      extractRequestMetadata(request),
    );
  }
}
