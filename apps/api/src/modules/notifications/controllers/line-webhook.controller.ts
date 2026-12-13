import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  type RawBodyRequest,
  Req,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from '../../../common/decorators';
import { NotificationsService } from '../services/notifications.service';

interface LineWebhookPayload {
  destination?: string;
  events?: Array<{
    type?: string;
    source?: { type?: string; userId?: string };
  }>;
}

/**
 * LINE Messaging API Webhook Endpoint (FR-10.1, SRS-IF-INT-02).
 * Authenticated strictly via HMAC-SHA256 `X-Line-Signature` header over raw request bytes.
 */
@ApiTags('Webhooks')
@Public()
@Controller('webhooks/line')
export class LineWebhookController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiHeader({
    name: 'x-line-signature',
    required: true,
    description: 'Base64 HMAC-SHA256 digest of raw request body signed with LINE_CHANNEL_SECRET',
  })
  @ApiOperation({
    summary:
      'Receive LINE Messaging API webhook events (follow/unfollow) with HMAC-SHA256 verification',
  })
  @ApiResponse({ status: 200, description: 'Webhook processed' })
  @ApiResponse({ status: 401, description: 'Invalid or missing X-Line-Signature' })
  async receiveLineWebhook(
    @Req() request: RawBodyRequest<Request>,
    @Headers('x-line-signature') signature: string | undefined,
    @Body() body: LineWebhookPayload,
  ): Promise<{ ok: true; processedEvents: number; deactivatedSubscriptions: number }> {
    const rawBody = request.rawBody ?? Buffer.from(JSON.stringify(body ?? {}), 'utf8');
    return this.notificationsService.handleLineWebhook(rawBody, signature, body ?? {});
  }
}
