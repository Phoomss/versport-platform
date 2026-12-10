import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { paginationQuerySchema, slugSchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const newsUuidParamSchema = uuidSchema;
export const newsStatusSchema = z.enum(['draft', 'scheduled', 'published', 'archived']);

const optionalPublishedAtSchema = z
  .string()
  .datetime({ offset: true })
  .transform((val) => new Date(val));

export const createNewsSchema = z
  .object({
    title: z.string().trim().min(2).max(255),
    slug: slugSchema,
    category: z.string().trim().min(1).max(64).default('general'),
    content: z.string().min(1).max(100_000),
    coverImage: z.string().url().max(512).nullable().optional(),
    isPinned: z.boolean().default(false),
    isTicker: z.boolean().default(false),
    tickerExpiresAt: optionalPublishedAtSchema.nullable().optional(),
    status: newsStatusSchema.default('draft'),
    publishedAt: optionalPublishedAtSchema.nullable().optional(),
  })
  .strict()
  .refine((data) => data.status !== 'scheduled' || data.publishedAt != null, {
    message: '`publishedAt` is required when news status is `scheduled`',
    path: ['publishedAt'],
  });

export type CreateNewsInput = z.infer<typeof createNewsSchema>;

export const updateNewsSchema = z
  .object({
    title: z.string().trim().min(2).max(255).optional(),
    slug: slugSchema.optional(),
    category: z.string().trim().min(1).max(64).optional(),
    content: z.string().min(1).max(100_000).optional(),
    coverImage: z.string().url().max(512).nullable().optional(),
    isPinned: z.boolean().optional(),
    isTicker: z.boolean().optional(),
    tickerExpiresAt: optionalPublishedAtSchema.nullable().optional(),
    status: newsStatusSchema.optional(),
    publishedAt: optionalPublishedAtSchema.nullable().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateNewsInput = z.infer<typeof updateNewsSchema>;

export const listAdminNewsQuerySchema = paginationQuerySchema.extend({
  status: newsStatusSchema.optional(),
  category: z.string().trim().min(1).max(64).optional(),
  isPinned: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  isTicker: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListAdminNewsQuery = z.infer<typeof listAdminNewsQuerySchema>;

export const listPublicNewsQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().min(1).max(64).optional(),
});

export type ListPublicNewsQuery = z.infer<typeof listPublicNewsQuerySchema>;

export class CreateNewsSwaggerDto {
  @ApiProperty({ example: 'ประกาศตารางแข่งรอบรองชนะเลิศฟุตบอล' })
  title!: string;

  @ApiProperty({ example: 'semifinal-football-schedule' })
  slug!: string;

  @ApiPropertyOptional({ example: 'announcement', default: 'general' })
  category?: string;

  @ApiProperty({ example: '<p>เริ่มแข่งขันเวลา <strong>15:00 น.</strong></p>' })
  content!: string;

  @ApiPropertyOptional({ default: false })
  isPinned?: boolean;

  @ApiPropertyOptional({ default: false })
  isTicker?: boolean;

  @ApiPropertyOptional({
    example: '2026-12-10T18:00:00Z',
    description: 'Optional auto-expiry timestamp for live ticker announcement',
  })
  tickerExpiresAt?: string | null;

  @ApiPropertyOptional({ enum: ['draft', 'scheduled', 'published', 'archived'], default: 'draft' })
  status?: 'draft' | 'scheduled' | 'published' | 'archived';

  @ApiPropertyOptional({ example: '2026-12-10T09:00:00Z' })
  publishedAt?: string | null;
}

export class UpdateNewsSwaggerDto {
  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional()
  content?: string;

  @ApiPropertyOptional()
  isPinned?: boolean;

  @ApiPropertyOptional({ enum: ['draft', 'scheduled', 'published', 'archived'] })
  status?: 'draft' | 'scheduled' | 'published' | 'archived';
}
