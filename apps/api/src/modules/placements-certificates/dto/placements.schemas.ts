import { ApiProperty } from '@nestjs/swagger';
import { uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const placementUuidParamSchema = uuidSchema;
export const medalTypeSchema = z.enum(['gold', 'silver', 'bronze', 'none']);

export const placementEntryInputSchema = z
  .object({
    entryId: uuidSchema,
    rank: z.number().int().min(1).max(32),
    medalType: medalTypeSchema,
    points: z.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const upsertDivisionPlacementsSchema = z
  .object({
    placements: z.array(placementEntryInputSchema).min(1).max(32),
  })
  .strict();

export type UpsertDivisionPlacementsInput = z.infer<typeof upsertDivisionPlacementsSchema>;

export class UpsertDivisionPlacementsSwaggerDto {
  @ApiProperty({
    example: [
      { entryId: '00000000-0000-0000-0000-000000000001', rank: 1, medalType: 'gold', points: 10 },
      { entryId: '00000000-0000-0000-0000-000000000002', rank: 2, medalType: 'silver', points: 7 },
      { entryId: '00000000-0000-0000-0000-000000000003', rank: 3, medalType: 'bronze', points: 5 },
    ],
  })
  placements!: Array<{
    entryId: string;
    rank: number;
    medalType: 'gold' | 'silver' | 'bronze' | 'none';
    points?: number;
  }>;
}
