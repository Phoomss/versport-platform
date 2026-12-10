import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const exportJobIdParamSchema = uuidSchema;

export const createExportSchema = z
  .object({
    format: z.enum(['xlsx', 'pdf']),
    sportId: uuidSchema.optional(),
  })
  .strict();

export type CreateExportInput = z.infer<typeof createExportSchema>;

export class CreateExportSwaggerDto {
  @ApiProperty({ enum: ['xlsx', 'pdf'] })
  format!: 'xlsx' | 'pdf';

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Optional sport filter; omit to export entire event',
  })
  sportId?: string;
}
