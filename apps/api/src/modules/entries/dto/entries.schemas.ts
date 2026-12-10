import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const entryUuidParamSchema = uuidSchema;
export const entryStatusSchema = z.enum(['active', 'withdrawn', 'disqualified']);
export const entryAthleteStatusSchema = z.enum(['active', 'withdrawn', 'disqualified']);

export const createEntrySchema = z
  .object({
    teamId: uuidSchema,
    athleteId: uuidSchema.nullable().optional(),
    groupName: z.string().trim().min(1).max(64).nullable().optional(),
    seedNumber: z.number().int().min(1).max(64).nullable().optional(),
    status: entryStatusSchema.default('active'),
  })
  .strict();

export type CreateEntryInput = z.infer<typeof createEntrySchema>;

export const updateEntrySchema = z
  .object({
    groupName: z.string().trim().min(1).max(64).nullable().optional(),
    seedNumber: z.number().int().min(1).max(64).nullable().optional(),
    status: entryStatusSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateEntryInput = z.infer<typeof updateEntrySchema>;

export const listEntriesQuerySchema = z.object({
  groupName: z.string().trim().min(1).max(64).optional(),
  status: entryStatusSchema.optional(),
});

export type ListEntriesQuery = z.infer<typeof listEntriesQuerySchema>;

export const addEntryAthleteSchema = z
  .object({
    athleteId: uuidSchema,
    roleInEntry: z.string().trim().min(1).max(64).nullable().optional(),
  })
  .strict();

export type AddEntryAthleteInput = z.infer<typeof addEntryAthleteSchema>;

export const updateEntryAthleteSchema = z
  .object({
    roleInEntry: z.string().trim().min(1).max(64).nullable().optional(),
    status: entryAthleteStatusSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateEntryAthleteInput = z.infer<typeof updateEntryAthleteSchema>;

export class CreateEntrySwaggerDto {
  @ApiProperty({ format: 'uuid' })
  teamId!: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Required for individual sports (sportCategory=individual)',
  })
  athleteId?: string | null;

  @ApiPropertyOptional({ example: 'Group A' })
  groupName?: string | null;

  @ApiPropertyOptional({ example: 1 })
  seedNumber?: number | null;
}

export class UpdateEntrySwaggerDto {
  @ApiPropertyOptional({ example: 'Group B' })
  groupName?: string | null;

  @ApiPropertyOptional({ example: 2 })
  seedNumber?: number | null;

  @ApiPropertyOptional({ enum: ['active', 'withdrawn', 'disqualified'] })
  status?: 'active' | 'withdrawn' | 'disqualified';
}

export class AddEntryAthleteSwaggerDto {
  @ApiProperty({ format: 'uuid' })
  athleteId!: string;

  @ApiPropertyOptional({ example: 'Captain' })
  roleInEntry?: string | null;
}

export class UpdateEntryAthleteSwaggerDto {
  @ApiPropertyOptional({ example: 'Substitute' })
  roleInEntry?: string | null;

  @ApiPropertyOptional({ enum: ['active', 'withdrawn', 'disqualified'] })
  status?: 'active' | 'withdrawn' | 'disqualified';
}
