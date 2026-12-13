import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const athleteUuidParamSchema = uuidSchema;

export const createAthleteSchema = z
  .object({
    identifierType: z
      .enum(['student_code', 'national_id_last4', 'employee_code'])
      .default('student_code'),
    studentCode: z.string().trim().min(1).max(64),
    fullName: z.string().trim().min(2).max(255),
    consentAccepted: z.literal(true, {
      errorMap: () => ({ message: 'PDPA consent must be explicitly accepted (DEC-BIZ-014)' }),
    }),
  })
  .strict();

export type CreateAthleteInput = z.infer<typeof createAthleteSchema>;

export const updateAthleteSchema = z
  .object({
    identifierType: z.enum(['student_code', 'national_id_last4', 'employee_code']).optional(),
    studentCode: z.string().trim().min(1).max(64).optional(),
    fullName: z.string().trim().min(2).max(255).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdateAthleteInput = z.infer<typeof updateAthleteSchema>;

export const rejectAthleteSchema = z
  .object({
    reason: z.string().trim().min(3).max(1000),
  })
  .strict();

export type RejectAthleteInput = z.infer<typeof rejectAthleteSchema>;

export const bulkVerifyAthletesSchema = z
  .object({
    athleteIds: z.array(uuidSchema).min(1).max(100),
  })
  .strict();

export type BulkVerifyAthletesInput = z.infer<typeof bulkVerifyAthletesSchema>;

export const bulkImportAthletesSchema = z
  .object({
    mode: z.enum(['atomic', 'partial']).default('atomic'),
    athletes: z.array(createAthleteSchema).min(1).max(200),
  })
  .strict();

export type BulkImportAthletesInput = z.infer<typeof bulkImportAthletesSchema>;

export const listAthletesQuerySchema = paginationQuerySchema.extend({
  teamId: uuidSchema.optional(),
  isVerified: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().min(1).max(100).optional(),
});

export type ListAthletesQuery = z.infer<typeof listAthletesQuerySchema>;

export class CreateAthleteSwaggerDto {
  @ApiProperty({ example: '660710001' })
  studentCode!: string;

  @ApiProperty({ example: 'นายสมชาย ใจดี' })
  fullName!: string;

  @ApiPropertyOptional({
    enum: ['student_code', 'national_id_last4', 'employee_code'],
    default: 'student_code',
  })
  identifierType?: 'student_code' | 'national_id_last4' | 'employee_code';

  @ApiProperty({ example: true, description: 'Mandatory PDPA consent confirmation (DEC-BIZ-014)' })
  consentAccepted!: true;
}

export class UpdateAthleteSwaggerDto {
  @ApiPropertyOptional()
  studentCode?: string;

  @ApiPropertyOptional()
  fullName?: string;
}

export class RejectAthleteSwaggerDto {
  @ApiProperty({ example: 'รูปถ่ายไม่ชัดเจน กรุณาอัปโหลดรูปหน้าตรงใหม่' })
  reason!: string;
}

export class BulkVerifyAthletesSwaggerDto {
  @ApiProperty({ type: [String], format: 'uuid' })
  athleteIds!: string[];
}

export class BulkImportAthletesSwaggerDto {
  @ApiPropertyOptional({
    enum: ['atomic', 'partial'],
    default: 'atomic',
    description:
      'atomic rejects the entire batch on any conflict; partial imports valid rows and reports skipped duplicates',
  })
  mode?: 'atomic' | 'partial';

  @ApiProperty({ type: [CreateAthleteSwaggerDto] })
  athletes!: CreateAthleteSwaggerDto[];
}
