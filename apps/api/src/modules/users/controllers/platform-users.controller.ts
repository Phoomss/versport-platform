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
import type { Request, Response } from 'express';
import { CurrentUser, RequireSuperAdmin } from '../../../common/decorators';
import { SuperAdminGuard } from '../../../common/guards';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { applyNoStoreHeaders } from '../../../common/utils/no-store.util';
import { extractRequestMetadata } from '../../../common/utils/request-metadata.util';
import type { AuthenticatedUser } from '../../auth/interfaces/auth.interfaces';
import {
  CreatePlatformUserInput,
  CreatePlatformUserSwaggerDto,
  createPlatformUserSchema,
  ListPlatformUsersQuery,
  listPlatformUsersQuerySchema,
  UpdatePlatformUserInput,
  UpdatePlatformUserStatusInput,
  UpdatePlatformUserStatusSwaggerDto,
  UpdatePlatformUserSwaggerDto,
  updatePlatformUserSchema,
  updatePlatformUserStatusSchema,
  uuidParamSchema,
} from '../dto/users.schemas';
import type {
  CreatePlatformUserResult,
  PaginatedResponse,
  PlatformUserDetail,
  SafeUserSummary,
} from '../interfaces/users.interfaces';
import { PlatformUsersService } from '../services/platform-users.service';

/**
 * Platform Account Management Controller (`/api/v1/admin/users*`).
 * Strictly restricted to Super Admins (`ROLE-05` / `PERM-ACC-03` / `DEC-SEC-001`).
 */
@ApiTags('Platform Users (Super Admin)')
@ApiBearerAuth()
@RequireSuperAdmin()
@UseGuards(SuperAdminGuard)
@Controller('admin/users')
export class PlatformUsersController {
  constructor(private readonly platformUsersService: PlatformUsersService) {}

  @Get()
  @ApiOperation({ summary: 'List global platform user accounts with filters and pagination' })
  @ApiResponse({ status: 200, description: 'Paginated user list returned' })
  @ApiResponse({ status: 403, description: 'Super admin privileges required' })
  async listUsers(
    @Query(new ZodValidationPipe(listPlatformUsersQuerySchema)) query: ListPlatformUsersQuery,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PaginatedResponse<SafeUserSummary>> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.listUsers(query);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a global platform user (direct password or 24h One-Time Activation link)',
  })
  @ApiBody({ type: CreatePlatformUserSwaggerDto })
  @ApiResponse({ status: 201, description: 'Platform user created' })
  @ApiResponse({ status: 409, description: 'Duplicate username or email' })
  @ApiResponse({ status: 422, description: 'Validation failed' })
  async createUser(
    @CurrentUser() actor: AuthenticatedUser,
    @Body(new ZodValidationPipe(createPlatformUserSchema)) body: CreatePlatformUserInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CreatePlatformUserResult> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.createUser(actor.id, body, extractRequestMetadata(request));
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Get global user details including all event memberships' })
  @ApiResponse({ status: 200, description: 'User details returned' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUser(
    @Param('userId', new ZodValidationPipe(uuidParamSchema)) userId: string,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PlatformUserDetail> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.getUserById(userId);
  }

  @Patch(':userId')
  @ApiOperation({ summary: 'Update global user attributes (Super Admin only)' })
  @ApiBody({ type: UpdatePlatformUserSwaggerDto })
  @ApiResponse({ status: 200, description: 'User updated' })
  @ApiResponse({ status: 409, description: 'Duplicate username/email or last super admin guard' })
  async updateUser(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('userId', new ZodValidationPipe(uuidParamSchema)) userId: string,
    @Body(new ZodValidationPipe(updatePlatformUserSchema)) body: UpdatePlatformUserInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SafeUserSummary> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.updateUser(
      actor.id,
      userId,
      body,
      extractRequestMetadata(request),
    );
  }

  @Patch(':userId/status')
  @ApiOperation({
    summary: 'Suspend or reactivate a global account (immediate session revocation on suspend)',
  })
  @ApiBody({ type: UpdatePlatformUserStatusSwaggerDto })
  @ApiResponse({ status: 200, description: 'User status updated' })
  @ApiResponse({ status: 409, description: 'Cannot suspend self or last active super admin' })
  async updateUserStatus(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('userId', new ZodValidationPipe(uuidParamSchema)) userId: string,
    @Body(new ZodValidationPipe(updatePlatformUserStatusSchema))
    body: UpdatePlatformUserStatusInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: SafeUserSummary; revokedSessions: number }> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.updateUserStatus(
      actor.id,
      userId,
      body,
      extractRequestMetadata(request),
    );
  }

  @Post(':userId/unlock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Unlock an account locked by repeated failed login attempts' })
  @ApiResponse({ status: 200, description: 'Account unlocked' })
  async unlockUser(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('userId', new ZodValidationPipe(uuidParamSchema)) userId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SafeUserSummary> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.unlockUser(actor.id, userId, extractRequestMetadata(request));
  }

  @Post(':userId/resend-activation')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a fresh One-Time Activation Link (TTL <= 24h)' })
  @ApiResponse({ status: 200, description: 'Activation link queued' })
  @ApiResponse({ status: 409, description: 'Account already activated' })
  async resendActivation(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('userId', new ZodValidationPipe(uuidParamSchema)) userId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true; expiresIn: number }> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.resendActivation(
      actor.id,
      userId,
      extractRequestMetadata(request),
    );
  }

  @Post(':userId/send-password-reset')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a One-Time Password Reset Link (TTL <= 24h) to an active user' })
  @ApiResponse({ status: 200, description: 'Password reset link queued' })
  @ApiResponse({ status: 409, description: 'Account is inactive' })
  async sendPasswordReset(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('userId', new ZodValidationPipe(uuidParamSchema)) userId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true; expiresIn: number }> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.sendPasswordReset(
      actor.id,
      userId,
      extractRequestMetadata(request),
    );
  }

  @Post(':userId/revoke-sessions')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Force-revoke all active Access and Refresh tokens for a user' })
  @ApiResponse({ status: 200, description: 'All sessions revoked' })
  async revokeSessions(
    @CurrentUser() actor: AuthenticatedUser,
    @Param('userId', new ZodValidationPipe(uuidParamSchema)) userId: string,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true; revokedSessions: number }> {
    applyNoStoreHeaders(response);
    return this.platformUsersService.revokeAllSessions(
      actor.id,
      userId,
      extractRequestMetadata(request),
    );
  }
}
