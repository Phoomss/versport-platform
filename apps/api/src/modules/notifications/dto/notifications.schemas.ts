import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { notificationTypesSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const createSubscriptionSchema = z
  .object({
    channel: z.enum(['web_push', 'line']),
    teamId: uuidSchema.nullable().optional(),
    webPushEndpoint: z.string().url().max(2048).optional(),
    p256dh: z.string().trim().min(10).max(255).optional(),
    auth: z.string().trim().min(8).max(255).optional(),
    lineUserId: z.string().trim().min(5).max(128).optional(),
    notificationTypes: notificationTypesSchema.refine((arr) => arr.length > 0, {
      message: 'At least one notificationType must be selected',
    }),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.channel === 'web_push') {
      if (!data.webPushEndpoint || !data.p256dh || !data.auth) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['webPushEndpoint'],
          message: 'webPushEndpoint, p256dh, and auth are required for web_push subscriptions',
        });
      }
    } else if (data.channel === 'line' && !data.lineUserId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['lineUserId'],
        message: 'lineUserId is required for line subscriptions',
      });
    }
  });

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;

export const unsubscribeSchema = z
  .object({
    subscriptionId: uuidSchema.optional(),
    webPushEndpoint: z.string().url().max(2048).optional(),
    lineUserId: z.string().trim().min(5).max(128).optional(),
  })
  .strict()
  .refine((d) => Boolean(d.subscriptionId || d.webPushEndpoint || d.lineUserId), {
    message: 'Provide subscriptionId, webPushEndpoint, or lineUserId to unsubscribe',
  });

export type UnsubscribeInput = z.infer<typeof unsubscribeSchema>;

export class CreateSubscriptionSwaggerDto {
  @ApiProperty({ enum: ['web_push', 'line'] })
  channel!: 'web_push' | 'line';

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Optional team filter (null = all event teams)',
  })
  teamId?: string | null;

  @ApiPropertyOptional()
  webPushEndpoint?: string;

  @ApiPropertyOptional()
  p256dh?: string;

  @ApiPropertyOptional()
  auth?: string;

  @ApiPropertyOptional()
  lineUserId?: string;

  @ApiProperty({
    example: ['match_reminder_15m', 'match_postponed', 'result_official'],
    isArray: true,
  })
  notificationTypes!: string[];
}

export class UnsubscribeSwaggerDto {
  @ApiPropertyOptional({ format: 'uuid' })
  subscriptionId?: string;

  @ApiPropertyOptional()
  webPushEndpoint?: string;

  @ApiPropertyOptional()
  lineUserId?: string;
}
