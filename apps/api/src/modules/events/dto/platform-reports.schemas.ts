import { ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';

export const platformReportQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  status: z.enum(['draft', 'pending', 'active', 'suspended', 'archived']).optional(),
});

export type PlatformReportQuery = z.infer<typeof platformReportQuerySchema>;

export const platformReportExportSchema = z
  .object({
    year: z.number().int().min(2000).max(2100).optional(),
    status: z.enum(['draft', 'pending', 'active', 'suspended', 'archived']).optional(),
    format: z.enum(['json', 'csv']).default('csv'),
  })
  .strict();

export type PlatformReportExportInput = z.infer<typeof platformReportExportSchema>;

export class PlatformReportExportSwaggerDto {
  @ApiPropertyOptional({ example: 2026 })
  year?: number;

  @ApiPropertyOptional({ enum: ['draft', 'pending', 'active', 'suspended', 'archived'] })
  status?: 'draft' | 'pending' | 'active' | 'suspended' | 'archived';

  @ApiPropertyOptional({ enum: ['json', 'csv'], default: 'csv' })
  format?: 'json' | 'csv';
}
