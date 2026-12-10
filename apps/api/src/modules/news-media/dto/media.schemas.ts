import { ApiPropertyOptional } from '@nestjs/swagger';
import { paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const mediaUuidParamSchema = uuidSchema;

export const uploadMediaBodySchema = z.object({
  matchId: uuidSchema.optional(),
  newsId: uuidSchema.optional(),
  caption: z.string().trim().min(1).max(500).optional(),
});

export type UploadMediaInput = z.infer<typeof uploadMediaBodySchema>;

export const listMediaQuerySchema = paginationQuerySchema.extend({
  matchId: uuidSchema.optional(),
  newsId: uuidSchema.optional(),
});

export type ListMediaQuery = z.infer<typeof listMediaQuerySchema>;

export class UploadMediaSwaggerDto {
  @ApiPropertyOptional({ format: 'uuid', description: 'Optional match ID to tag gallery photo' })
  matchId?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'Optional news ID to associate photo' })
  newsId?: string;

  @ApiPropertyOptional({ example: 'จังหวะทำประตูชัยรอบชิงชนะเลิศ' })
  caption?: string;
}
