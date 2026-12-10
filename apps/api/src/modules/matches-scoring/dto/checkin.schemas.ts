import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const verifyQrCheckinSchema = z
  .object({
    token: z.string().trim().min(10).max(2048),
  })
  .strict();

export type VerifyQrCheckinInput = z.infer<typeof verifyQrCheckinSchema>;

export const confirmCheckinSchema = z
  .object({
    method: z.enum(['qr', 'manual']),
    token: z.string().trim().min(10).max(2048).optional(),
    athleteId: uuidSchema.optional(),
    studentCode: z.string().trim().min(1).max(64).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.method === 'qr' && !data.token) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['token'],
        message: 'Signed E-ID QR token is required when method is qr',
      });
    }
    if (data.method === 'manual' && !data.athleteId && !data.studentCode) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['athleteId'],
        message: 'Either athleteId or studentCode is required when method is manual',
      });
    }
  });

export type ConfirmCheckinInput = z.infer<typeof confirmCheckinSchema>;

export class VerifyQrCheckinSwaggerDto {
  @ApiProperty({ description: 'Signed Digital E-ID QR JWT scanned at venue' })
  token!: string;
}

export class ConfirmCheckinSwaggerDto {
  @ApiProperty({ enum: ['qr', 'manual'] })
  method!: 'qr' | 'manual';

  @ApiPropertyOptional({ description: 'Signed Digital E-ID QR JWT (when method=qr)' })
  token?: string;

  @ApiPropertyOptional({ format: 'uuid', description: 'Athlete UUID (when method=manual)' })
  athleteId?: string;

  @ApiPropertyOptional({ example: '660710001', description: 'Student code (when method=manual)' })
  studentCode?: string;
}
