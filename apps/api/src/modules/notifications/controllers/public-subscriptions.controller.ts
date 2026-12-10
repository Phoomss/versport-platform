import { Body, Controller, Delete, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import {
  type CreateSubscriptionInput,
  CreateSubscriptionSwaggerDto,
  createSubscriptionSchema,
  type UnsubscribeInput,
  UnsubscribeSwaggerDto,
  unsubscribeSchema,
} from '../dto/notifications.schemas';
import type { SubscriptionItem } from '../interfaces/notifications.interfaces';
import { NotificationsService } from '../services/notifications.service';

@ApiTags('Public Notifications')
@Public()
@Controller('public/e/:slug/subscriptions')
export class PublicSubscriptionsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiBody({ type: CreateSubscriptionSwaggerDto })
  @ApiOperation({
    summary:
      'Subscribe to Web Push or LINE OA notifications for an event/team (Zero-Login, FR-10.1)',
  })
  @ApiResponse({ status: 201, description: 'Subscription activated' })
  subscribe(
    @Param('slug') slug: string,
    @Body(new ZodValidationPipe(createSubscriptionSchema)) body: CreateSubscriptionInput,
  ): Promise<SubscriptionItem> {
    return this.notificationsService.subscribePublic(slug, body);
  }

  @Delete()
  @HttpCode(HttpStatus.OK)
  @ApiBody({ type: UnsubscribeSwaggerDto })
  @ApiOperation({ summary: 'Unsubscribe from event push/LINE notifications (Zero-Login)' })
  unsubscribe(
    @Param('slug') slug: string,
    @Body(new ZodValidationPipe(unsubscribeSchema)) body: UnsubscribeInput,
  ): Promise<{ unsubscribed: boolean; deactivatedCount: number }> {
    return this.notificationsService.unsubscribePublic(slug, body);
  }
}
