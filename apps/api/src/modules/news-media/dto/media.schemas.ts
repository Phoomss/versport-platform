import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { mediaCategorySchema, paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const mediaUuidParamSchema = uuidSchema;

export const uploadMediaBodySchema = z.object({
  matchId: uuidSchema.optional(),
  newsId: uuidSchema.optional(),
  caption: z.string().trim().min(1).max(500).optional(),
  category: mediaCategorySchema.optional(),
});

export type UploadMediaInput = z.infer<typeof uploadMediaBodySchema>;

export const listMediaQuerySchema = paginationQuerySchema.extend({
  matchId: uuidSchema.optional(),
  newsId: uuidSchema.optional(),
});

export type ListMediaQuery = z.infer<typeof listMediaQuerySchema>;

export const listTenantMediaQuerySchema = listMediaQuerySchema
  .extend({
    category: mediaCategorySchema.optional(),
    uncategorized: z.literal('true').optional(),
  })
  .refine((query) => !query.category || !query.uncategorized, {
    path: ['category'],
    message: 'Select a category or uncategorized images',
  });

export type ListTenantMediaQuery = z.infer<typeof listTenantMediaQuerySchema>;

export const updateMediaCategorySchema = z
  .object({
    category: mediaCategorySchema.nullable(),
  })
  .strict();

export type UpdateMediaCategoryInput = z.infer<typeof updateMediaCategorySchema>;

export class UpdateMediaCategorySwaggerDto {
  @ApiProperty({ type: String, nullable: true, maxLength: 80, example: 'พิธีเปิด' })
  category!: string | null;
}

export class UploadMediaSwaggerDto {
  @ApiPropertyOptional({ format: 'uuid', description: 'Optional match ID to tag gallery photo' })
  matchId?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'Optional news ID to associate photo' })
  newsId?: string;

  @ApiPropertyOptional({ example: 'จังหวะทำประตูชัยรอบชิงชนะเลิศ' })
  caption?: string;

  @ApiPropertyOptional({ maxLength: 80, example: 'พิธีเปิด' })
  category?: string;
}
