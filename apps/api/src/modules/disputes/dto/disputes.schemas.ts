import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const disputeUuidParamSchema = uuidSchema;
export const disputeStatusSchema = z.enum(['open', 'under_review', 'upheld', 'dismissed']);

export const createDisputeSchema = z
  .object({
    reason: z.string().trim().min(10).max(2000),
    teamId: uuidSchema.optional(),
  })
  .strict();

export type CreateDisputeInput = z.infer<typeof createDisputeSchema>;

export const reviewDisputeSchema = z
  .object({
    status: z.enum(['under_review', 'upheld', 'dismissed']),
    decisionNote: z.string().trim().max(2000).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const isFinalDecision = data.status === 'upheld' || data.status === 'dismissed';
    if (isFinalDecision && (!data.decisionNote || data.decisionNote.trim().length < 5)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['decisionNote'],
        message: 'A decisionNote (at least 5 characters) is mandatory when resolving a dispute',
      });
    }
  });

export type ReviewDisputeInput = z.infer<typeof reviewDisputeSchema>;

export const listDisputesQuerySchema = paginationQuerySchema.extend({
  status: disputeStatusSchema.optional(),
  matchId: uuidSchema.optional(),
  teamId: uuidSchema.optional(),
});

export type ListDisputesQuery = z.infer<typeof listDisputesQuerySchema>;

export class CreateDisputeSwaggerDto {
  @ApiProperty({ example: 'Scorekeeper recorded 2-1 instead of 2-2 in the final minute' })
  reason!: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Optional teamId (auto-resolved from Team Manager membership when omitted)',
  })
  teamId?: string;
}

export class ReviewDisputeSwaggerDto {
  @ApiProperty({ enum: ['under_review', 'upheld', 'dismissed'] })
  status!: 'under_review' | 'upheld' | 'dismissed';

  @ApiPropertyOptional({
    example: 'Reviewed official referee sheet and video evidence; match result upheld for unlock.',
    description: 'Mandatory when status is upheld or dismissed',
  })
  decisionNote?: string;
}
