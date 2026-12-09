import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { colorHexSchema, paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const teamUuidParamSchema = uuidSchema;

export const createTeamSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    shortName: z.string().trim().min(1).max(50).nullable().optional(),
    colorHex: colorHexSchema.nullable().optional(),
    logoUrl: z.string().url().max(512).nullable().optional(),
  })
  .strict();

export type CreateTeamInput = z.infer<typeof createTeamSchema>;

export const updateTeamSchema = z
  .object({
    name: z.string().trim().min(1).max(255).optional(),
    shortName: z.string().trim().min(1).max(50).nullable().optional(),
    colorHex: colorHexSchema.nullable().optional(),
    logoUrl: z.string().url().max(512).nullable().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;

export const listTeamsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListTeamsQuery = z.infer<typeof listTeamsQuerySchema>;

export class CreateTeamSwaggerDto {
  @ApiProperty({ example: 'คณะวิทยาศาสตร์' })
  name!: string;

  @ApiPropertyOptional({ example: 'SCI' })
  shortName?: string | null;

  @ApiPropertyOptional({ example: '#1D4ED8' })
  colorHex?: string | null;
}

export class UpdateTeamSwaggerDto {
  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  shortName?: string | null;

  @ApiPropertyOptional({ example: '#DC2626' })
  colorHex?: string | null;
}
