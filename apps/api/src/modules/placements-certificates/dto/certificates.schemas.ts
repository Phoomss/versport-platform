import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const certificateUuidParamSchema = uuidSchema;

export const revokeCertificateSchema = z
  .object({
    reason: z.string().trim().min(5).max(1000),
  })
  .strict();

export type RevokeCertificateInput = z.infer<typeof revokeCertificateSchema>;

export const listCertificatesQuerySchema = paginationQuerySchema.extend({
  divisionId: uuidSchema.optional(),
  teamId: uuidSchema.optional(),
  status: z.enum(['active', 'revoked']).optional(),
});

export type ListCertificatesQuery = z.infer<typeof listCertificatesQuerySchema>;

export class RevokeCertificateSwaggerDto {
  @ApiProperty({ example: 'Athlete disqualified following official committee review' })
  reason!: string;
}

export class ListCertificatesQuerySwaggerDto {
  @ApiPropertyOptional({ format: 'uuid' })
  divisionId?: string;

  @ApiPropertyOptional({ enum: ['active', 'revoked'] })
  status?: 'active' | 'revoked';
}
