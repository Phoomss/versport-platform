import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  paginationQuerySchema,
  slugSchema,
  themeConfigV1Schema,
  uuidSchema,
} from '@versport/shared';
import { z } from 'zod';
import { EVENT_ASSET_TYPES } from '../constants/events.constants';

const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format')
  .transform((val) => new Date(`${val}T00:00:00.000Z`));

const isoDateTimeTransformSchema = z
  .string()
  .datetime({ offset: true })
  .transform((val) => new Date(val));

const nullableUrlSchema = z.string().url().max(512).nullable();

export const eventStatusSchema = z.enum(['draft', 'pending', 'active', 'suspended', 'archived']);
export const publicEventStatusSchema = z.enum(['active', 'archived']);
export const eventAssetTypeSchema = z.enum(EVENT_ASSET_TYPES);
export const eventUuidParamSchema = uuidSchema;

export const createEventSchema = z
  .object({
    slug: slugSchema,
    institutionName: z.string().trim().min(2).max(255),
    name: z.string().trim().min(2).max(255),
    description: z.string().trim().max(5000).nullable().optional(),
    teamLabel: z.string().trim().min(1).max(100).default('ทีม'),
    isPublic: z.boolean().default(true),
    startDate: dateOnlySchema.nullable().optional(),
    endDate: dateOnlySchema.nullable().optional(),
    timezone: z.string().trim().min(1).max(64).default('Asia/Bangkok'),
    registrationOpenAt: isoDateTimeTransformSchema.nullable().optional(),
    registrationCloseAt: isoDateTimeTransformSchema.nullable().optional(),
    themeConfig: themeConfigV1Schema.optional(),
    initialEventAdminUserId: uuidSchema.optional(),
  })
  .strict()
  .refine((data) => !data.startDate || !data.endDate || data.startDate <= data.endDate, {
    message: '`startDate` must be earlier than or equal to `endDate`',
    path: ['endDate'],
  })
  .refine(
    (data) =>
      !data.registrationOpenAt ||
      !data.registrationCloseAt ||
      data.registrationOpenAt <= data.registrationCloseAt,
    {
      message: '`registrationOpenAt` must be earlier than or equal to `registrationCloseAt`',
      path: ['registrationCloseAt'],
    },
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const cloneEventSchema = z
  .object({
    slug: slugSchema,
    institutionName: z.string().trim().min(2).max(255).optional(),
    name: z.string().trim().min(2).max(255),
    description: z.string().trim().max(5000).nullable().optional(),
    teamLabel: z.string().trim().min(1).max(100).optional(),
    isPublic: z.boolean().optional(),
    startDate: dateOnlySchema.nullable().optional(),
    endDate: dateOnlySchema.nullable().optional(),
    registrationOpenAt: isoDateTimeTransformSchema.nullable().optional(),
    registrationCloseAt: isoDateTimeTransformSchema.nullable().optional(),
    initialEventAdminUserId: uuidSchema.optional(),
    includeVenues: z.boolean().default(true),
    includeSportsAndDivisions: z.boolean().default(true),
    includeTheme: z.boolean().default(true),
  })
  .strict()
  .refine((data) => !data.startDate || !data.endDate || data.startDate <= data.endDate, {
    message: '`startDate` must be earlier than or equal to `endDate`',
    path: ['endDate'],
  })
  .refine(
    (data) =>
      !data.registrationOpenAt ||
      !data.registrationCloseAt ||
      data.registrationOpenAt <= data.registrationCloseAt,
    {
      message: '`registrationOpenAt` must be earlier than or equal to `registrationCloseAt`',
      path: ['registrationCloseAt'],
    },
  );

export type CloneEventInput = z.infer<typeof cloneEventSchema>;

export const updateEventStatusSchema = z
  .object({
    status: eventStatusSchema,
    reason: z.string().trim().min(1).max(1000).optional(),
  })
  .strict();

export type UpdateEventStatusInput = z.infer<typeof updateEventStatusSchema>;

export const listPlatformEventsQuerySchema = paginationQuerySchema.extend({
  status: eventStatusSchema.optional(),
  isPublic: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListPlatformEventsQuery = z.infer<typeof listPlatformEventsQuerySchema>;

export const listPublicEventsQuerySchema = paginationQuerySchema.extend({
  status: publicEventStatusSchema.optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListPublicEventsQuery = z.infer<typeof listPublicEventsQuerySchema>;

/**
 * Tenant Event Settings Update Schema (FR-01.2, PERM-EVT-02).
 * Strictly prohibits mutating `slug`, `status`, `event_id`, or `approvedBy`.
 */
export const updateEventSettingsSchema = z
  .object({
    name: z.string().trim().min(2).max(255).optional(),
    institutionName: z.string().trim().min(2).max(255).optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    teamLabel: z.string().trim().min(1).max(100).optional(),
    isPublic: z.boolean().optional(),
    startDate: dateOnlySchema.nullable().optional(),
    endDate: dateOnlySchema.nullable().optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    registrationOpenAt: isoDateTimeTransformSchema.nullable().optional(),
    registrationCloseAt: isoDateTimeTransformSchema.nullable().optional(),
    themeConfig: themeConfigV1Schema.optional(),
    logoUrl: nullableUrlSchema.optional(),
    heroBannerUrl: nullableUrlSchema.optional(),
    faviconUrl: nullableUrlSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateEventSettingsInput = z.infer<typeof updateEventSettingsSchema>;

// =============================================================================
// Swagger OpenAPI 3.1 DTOs
// =============================================================================

export class CreateEventSwaggerDto {
  @ApiProperty({ example: 'su-games-2569' })
  slug!: string;

  @ApiProperty({ example: 'มหาวิทยาลัยศิลปากร' })
  institutionName!: string;

  @ApiProperty({ example: 'กีฬาภายในศิลปากรเกมส์ ครั้งที่ 45' })
  name!: string;

  @ApiPropertyOptional({ example: 'ทีม' })
  teamLabel?: string;

  @ApiPropertyOptional({ default: true })
  isPublic?: boolean;

  @ApiPropertyOptional({ example: '2026-11-10' })
  startDate?: string | null;

  @ApiPropertyOptional({ example: '2026-11-15' })
  endDate?: string | null;

  @ApiPropertyOptional({ format: 'uuid' })
  initialEventAdminUserId?: string;
}

export class CloneEventSwaggerDto {
  @ApiProperty({ example: 'su-games-2570' })
  slug!: string;

  @ApiProperty({ example: 'กีฬาภายในศิลปากรเกมส์ ครั้งที่ 46' })
  name!: string;

  @ApiPropertyOptional({ default: true })
  includeVenues?: boolean;

  @ApiPropertyOptional({ default: true })
  includeSportsAndDivisions?: boolean;

  @ApiPropertyOptional({ default: true })
  includeTheme?: boolean;

  @ApiPropertyOptional({ format: 'uuid' })
  initialEventAdminUserId?: string;
}

export class UpdateEventStatusSwaggerDto {
  @ApiProperty({ enum: ['draft', 'pending', 'active', 'suspended', 'archived'] })
  status!: 'draft' | 'pending' | 'active' | 'suspended' | 'archived';

  @ApiPropertyOptional({ example: 'Approved for official launch' })
  reason?: string;
}

export class UpdateEventSettingsSwaggerDto {
  @ApiPropertyOptional({ example: 'กีฬาภายในประจำปี 2569' })
  name?: string;

  @ApiPropertyOptional({ example: 'คณะ' })
  teamLabel?: string;

  @ApiPropertyOptional()
  isPublic?: boolean;

  @ApiPropertyOptional({
    example: {
      schema_version: 1,
      primary_color: '#1D4ED8',
      secondary_color: '#0F172A',
      accent_color: '#F59E0B',
      background_color: '#FFFFFF',
      surface_color: '#F8FAFC',
      font_family: 'Prompt',
    },
  })
  themeConfig?: Record<string, unknown>;
}
