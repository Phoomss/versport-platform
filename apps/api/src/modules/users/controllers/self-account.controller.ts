import { Body, Controller, Get, Patch, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AllowMustChangePassword, CurrentUser } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  UpdateSelfProfileInput,
  UpdateSelfProfileSwaggerDto,
  updateSelfProfileSchema,
} from '../dto/users.schemas';
import type { SafeUserSummary, UserEventMembershipSummary } from '../interfaces/users.interfaces';
import { PlatformUsersService } from '../services/platform-users.service';

/**
 * Self Account Controller (`/api/v1/users/me*` — PERM-ACC-01, UX-AUT-03).
 */
@ApiTags('Users (Self)')
@ApiBearerAuth()
@Controller('users')
export class SelfAccountController {
  constructor(private readonly platformUsersService: PlatformUsersService) {}

  @Get('me')
  @AllowMustChangePassword()
  @ApiOperation({ summary: 'Get authenticated user profile (PERM-ACC-01)' })
  @ApiResponse({ status: 200, description: 'Authenticated user profile returned' })
  async getMe(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SafeUserSummary> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.getSelfProfile(user.id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update authenticated user display name (PERM-ACC-01)' })
  @ApiBody({ type: UpdateSelfProfileSwaggerDto })
  @ApiResponse({ status: 200, description: 'Profile updated' })
  @ApiResponse({ status: 422, description: 'Validation failed' })
  async updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateSelfProfileSchema)) body: UpdateSelfProfileInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SafeUserSummary> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.updateSelfProfile(
      user.id,
      body,
      extractRequestMetadata(request),
    );
  }

  @Get('me/memberships')
  @AllowMustChangePassword()
  @ApiOperation({
    summary: 'List all active event memberships & assigned sports for the authenticated user',
  })
  @ApiResponse({ status: 200, description: 'Active event memberships returned' })
  async getMyMemberships(
    @CurrentUser() user: AuthenticatedUser,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ items: UserEventMembershipSummary[] }> {
    applyNoStoreHeaders(response);
    const items = await this.platformUsersService.listUserMembershipsAcrossEvents(user.id, {
      activeOnly: true,
    });
    return { items };
  }
}
