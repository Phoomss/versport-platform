import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  competitionTrackSchema,
  type CompetitionTrack,
  paginationQuerySchema,
  qualificationConfigV1Schema,
  scoringConfigV1Schema,
  slugSchema,
  tieBreakerRulesV1Schema,
  uuidSchema,
} from '@versport/shared';
import { z } from 'zod';

export const sportUuidParamSchema = uuidSchema;

export const sportCategorySchema = z.enum(['team', 'individual']);
export const divisionFormatSchema = z.enum([
  'knockout',
  'round_robin',
  'group_knockout',
  'ranking',
  'esports',
]);
export const thirdPlaceRuleSchema = z.enum(['single', 'shared']);
export const scoreTypeSchema = z.enum(['points', 'sets', 'time', 'esports']);

export const createSportSchema = z
  .object({
    name: z.string().trim().min(2).max(255),
    slug: slugSchema,
    sportCategory: sportCategorySchema.default('team'),
    competitionTrack: competitionTrackSchema.default('sport'),
    iconUrl: z.string().url().max(512).nullable().optional(),
    coverImage: z.string().url().max(512).nullable().optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    rulesContent: z.string().max(50_000).nullable().optional(),
    rulebookUrl: z.string().url().max(512).nullable().optional(),
    defaultVenueId: uuidSchema.nullable().optional(),
    contactInfo: z.string().trim().max(255).nullable().optional(),
    minAthletesPerTeam: z.number().int().min(1).max(200).nullable().optional(),
    maxAthletesPerTeam: z.number().int().min(1).max(200).nullable().optional(),
    defaultMatchDurationMin: z.number().int().min(5).max(480).default(60),
    isActive: z.boolean().default(true),
  })
  .strict()
  .refine(
    (data) =>
      data.minAthletesPerTeam == null ||
      data.maxAthletesPerTeam == null ||
      data.minAthletesPerTeam <= data.maxAthletesPerTeam,
    {
      message: '`minAthletesPerTeam` must be less than or equal to `maxAthletesPerTeam`',
      path: ['maxAthletesPerTeam'],
    },
  );

export type CreateSportInput = z.infer<typeof createSportSchema>;

export const updateSportSchema = z
  .object({
    name: z.string().trim().min(2).max(255).optional(),
    slug: slugSchema.optional(),
    sportCategory: sportCategorySchema.optional(),
    competitionTrack: competitionTrackSchema.optional(),
    iconUrl: z.string().url().max(512).nullable().optional(),
    coverImage: z.string().url().max(512).nullable().optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    rulesContent: z.string().max(50_000).nullable().optional(),
    rulebookUrl: z.string().url().max(512).nullable().optional(),
    defaultVenueId: uuidSchema.nullable().optional(),
    contactInfo: z.string().trim().max(255).nullable().optional(),
    minAthletesPerTeam: z.number().int().min(1).max(200).nullable().optional(),
    maxAthletesPerTeam: z.number().int().min(1).max(200).nullable().optional(),
    defaultMatchDurationMin: z.number().int().min(5).max(480).optional(),
    isActive: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateSportInput = z.infer<typeof updateSportSchema>;

export const listSportsQuerySchema = paginationQuerySchema.extend({
  category: sportCategorySchema.optional(),
  competitionTrack: competitionTrackSchema.optional(),
  includeInactive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .default('true'),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListSportsQuery = z.infer<typeof listSportsQuerySchema>;

export const createDivisionSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    format: divisionFormatSchema,
    thirdPlaceRule: thirdPlaceRuleSchema.default('single'),
    scoreType: scoreTypeSchema.default('points'),
    tieBreakerRules: tieBreakerRulesV1Schema.optional(),
    scoringConfig: scoringConfigV1Schema.nullable().optional(),
    qualificationConfig: qualificationConfigV1Schema.nullable().optional(),
  })
  .strict();

export type CreateDivisionInput = z.infer<typeof createDivisionSchema>;

export const updateDivisionSchema = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    format: divisionFormatSchema.optional(),
    thirdPlaceRule: thirdPlaceRuleSchema.optional(),
    scoreType: scoreTypeSchema.optional(),
    tieBreakerRules: tieBreakerRulesV1Schema.optional(),
    scoringConfig: scoringConfigV1Schema.nullable().optional(),
    qualificationConfig: qualificationConfigV1Schema.nullable().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateDivisionInput = z.infer<typeof updateDivisionSchema>;

export class CreateSportSwaggerDto {
  @ApiProperty({ example: 'ฟุตบอล' })
  name!: string;

  @ApiProperty({ example: 'football' })
  slug!: string;

  @ApiPropertyOptional({ enum: ['team', 'individual'], default: 'team' })
  sportCategory?: 'team' | 'individual';

  @ApiPropertyOptional({ enum: competitionTrackSchema.options, default: 'sport' })
  competitionTrack?: CompetitionTrack;

  @ApiPropertyOptional({ format: 'uuid' })
  defaultVenueId?: string | null;

  @ApiPropertyOptional({ example: 11 })
  minAthletesPerTeam?: number | null;

  @ApiPropertyOptional({ example: 22 })
  maxAthletesPerTeam?: number | null;

  @ApiPropertyOptional({ example: 90, default: 60 })
  defaultMatchDurationMin?: number;
}

export class UpdateSportSwaggerDto {
  @ApiPropertyOptional({ enum: competitionTrackSchema.options })
  competitionTrack?: CompetitionTrack;

  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  isActive?: boolean;

  @ApiPropertyOptional()
  rulesContent?: string | null;
}

export class CreateDivisionSwaggerDto {
  @ApiProperty({ example: 'ชาย ทั่วไป' })
  name!: string;

  @ApiProperty({ enum: ['knockout', 'round_robin', 'group_knockout', 'ranking', 'esports'] })
  format!: 'knockout' | 'round_robin' | 'group_knockout' | 'ranking' | 'esports';

  @ApiPropertyOptional({ enum: ['single', 'shared'], default: 'single' })
  thirdPlaceRule?: 'single' | 'shared';

  @ApiPropertyOptional({ enum: ['points', 'sets', 'time', 'esports'], default: 'points' })
  scoreType?: 'points' | 'sets' | 'time' | 'esports';
}

export class UpdateDivisionSwaggerDto {
  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional({ enum: ['single', 'shared'] })
  thirdPlaceRule?: 'single' | 'shared';
}
