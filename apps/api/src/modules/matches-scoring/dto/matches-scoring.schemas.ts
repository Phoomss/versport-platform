import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { scoreDetailV1Schema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

export const matchUuidParamSchema = uuidSchema;

export const matchStatusSchema = z.enum([
  'scheduled',
  'live',
  'finished',
  'postponed',
  'cancelled',
]);

const optionalIsoDateTimeSchema = z
  .string()
  .datetime({ offset: true })
  .transform((val) => new Date(val));

export const matchSlotInputSchema = z.object({
  entryId: uuidSchema,
  slot: z.number().int().min(1).max(32),
});

export const createMatchSchema = z
  .object({
    divisionId: uuidSchema,
    venueId: uuidSchema.nullable().optional(),
    roundNumber: z.number().int().min(1).max(100),
    matchNumber: z.number().int().min(1).max(1000),
    stage: z.string().trim().min(1).max(64).nullable().optional(),
    groupName: z.string().trim().min(1).max(64).nullable().optional(),
    startAt: optionalIsoDateTimeSchema.nullable().optional(),
    durationMinutes: z.number().int().min(5).max(480).default(60),
    status: matchStatusSchema.default('scheduled'),
    isBye: z.boolean().default(false),
    nextMatchId: uuidSchema.nullable().optional(),
    nextSlot: z.number().int().min(1).max(32).nullable().optional(),
    loserNextMatchId: uuidSchema.nullable().optional(),
    loserNextSlot: z.number().int().min(1).max(32).nullable().optional(),
    entries: z.array(matchSlotInputSchema).max(32).default([]),
    overrideConflict: z.boolean().default(false),
    overrideReason: z.string().trim().min(3).max(1000).optional(),
  })
  .strict()
  .refine((data) => !data.overrideConflict || Boolean(data.overrideReason), {
    message: '`overrideReason` is required when `overrideConflict` is true',
    path: ['overrideReason'],
  });

export type CreateMatchInput = z.infer<typeof createMatchSchema>;

export const updateMatchSchema = z
  .object({
    venueId: uuidSchema.nullable().optional(),
    roundNumber: z.number().int().min(1).max(100).optional(),
    matchNumber: z.number().int().min(1).max(1000).optional(),
    stage: z.string().trim().min(1).max(64).nullable().optional(),
    groupName: z.string().trim().min(1).max(64).nullable().optional(),
    startAt: optionalIsoDateTimeSchema.nullable().optional(),
    durationMinutes: z.number().int().min(5).max(480).optional(),
    status: matchStatusSchema.optional(),
    isBye: z.boolean().optional(),
    nextMatchId: uuidSchema.nullable().optional(),
    nextSlot: z.number().int().min(1).max(32).nullable().optional(),
    loserNextMatchId: uuidSchema.nullable().optional(),
    loserNextSlot: z.number().int().min(1).max(32).nullable().optional(),
    entries: z.array(matchSlotInputSchema).max(32).optional(),
    overrideConflict: z.boolean().default(false),
    overrideReason: z.string().trim().min(3).max(1000).optional(),
  })
  .strict()
  .refine((data) => !data.overrideConflict || Boolean(data.overrideReason), {
    message: '`overrideReason` is required when `overrideConflict` is true',
    path: ['overrideReason'],
  });

export type UpdateMatchInput = z.infer<typeof updateMatchSchema>;

export const scoreEntryInputSchema = z.object({
  entryId: uuidSchema,
  scoreNumeric: z.number().min(0),
  scoreDisplay: z.string().trim().max(64).nullable().optional(),
  scoreDetail: scoreDetailV1Schema.nullable().optional(),
});

export const updateLiveScoreSchema = z
  .object({
    version: z.number().int().min(1),
    client_request_id: z.string().trim().min(1).max(128).optional(),
    entries: z.array(scoreEntryInputSchema).min(2).max(32),
  })
  .strict();

export type UpdateLiveScoreInput = z.infer<typeof updateLiveScoreSchema>;

export const submitMatchResultSchema = z
  .object({
    version: z.number().int().min(1),
    client_request_id: z.string().trim().min(1).max(128).optional(),
    entries: z.array(scoreEntryInputSchema).min(2).max(32),
  })
  .strict();

export type SubmitMatchResultInput = z.infer<typeof submitMatchResultSchema>;

export const scoreSyncOperationSchema = z
  .object({
    clientRequestId: z.string().trim().min(1).max(128),
    action: z.enum(['update_score', 'submit']),
    version: z.number().int().min(1),
    entries: z.array(scoreEntryInputSchema).min(2).max(32),
  })
  .strict();

export const syncScoreBatchSchema = z
  .object({
    operations: z.array(scoreSyncOperationSchema).min(1).max(50),
  })
  .strict();

export type ScoreSyncOperationInput = z.infer<typeof scoreSyncOperationSchema>;
export type SyncScoreBatchInput = z.infer<typeof syncScoreBatchSchema>;

export const verifyMatchResultSchema = z
  .object({
    version: z.number().int().min(1),
    client_request_id: z.string().trim().min(1).max(128).optional(),
    note: z.string().trim().max(1000).optional(),
  })
  .strict();

export type VerifyMatchResultInput = z.infer<typeof verifyMatchResultSchema>;

export const officializeMatchResultSchema = z
  .object({
    version: z.number().int().min(1),
    client_request_id: z.string().trim().min(1).max(128).optional(),
    note: z.string().trim().max(1000).optional(),
  })
  .strict();

export type OfficializeMatchResultInput = z.infer<typeof officializeMatchResultSchema>;

export const matchExceptionSchema = z
  .object({
    version: z.number().int().min(1),
    exceptionType: z.enum(['walkover', 'dq', 'cancelled', 'postponed']),
    winnerEntryId: uuidSchema.optional(),
    disqualifiedEntryId: uuidSchema.optional(),
    newStartAt: optionalIsoDateTimeSchema.nullable().optional(),
    newVenueId: uuidSchema.nullable().optional(),
    reason: z.string().trim().min(3).max(1000),
    overrideConflict: z.boolean().default(false),
  })
  .strict()
  .refine(
    (data) =>
      (data.exceptionType !== 'walkover' && data.exceptionType !== 'dq') ||
      Boolean(data.winnerEntryId),
    {
      message: '`winnerEntryId` is required for walkover or dq exceptions',
      path: ['winnerEntryId'],
    },
  );

export type MatchExceptionInput = z.infer<typeof matchExceptionSchema>;

export const unlockMatchCascadeSchema = z
  .object({
    version: z.number().int().min(1),
    confirmCascade: z.literal(true),
    expectedImpactHash: z.string().trim().length(16),
    reason: z.string().trim().min(5).max(1000),
    client_request_id: z.string().trim().min(1).max(128).optional(),
  })
  .strict();

export type UnlockMatchCascadeInput = z.infer<typeof unlockMatchCascadeSchema>;

export const listMatchesQuerySchema = z.object({
  sportId: uuidSchema.optional(),
  divisionId: uuidSchema.optional(),
  teamId: uuidSchema.optional(),
  venueId: uuidSchema.optional(),
  status: matchStatusSchema.optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format')
    .optional(),
});

export type ListMatchesQuery = z.infer<typeof listMatchesQuerySchema>;

// =============================================================================
// Swagger OpenAPI 3.1 DTOs
// =============================================================================

export class CreateMatchSwaggerDto {
  @ApiProperty({ format: 'uuid' })
  divisionId!: string;

  @ApiPropertyOptional({ format: 'uuid' })
  venueId?: string | null;

  @ApiProperty({ example: 1 })
  roundNumber!: number;

  @ApiProperty({ example: 1 })
  matchNumber!: number;

  @ApiPropertyOptional({ example: '2026-12-10T09:00:00Z' })
  startAt?: string | null;

  @ApiPropertyOptional({ default: 60 })
  durationMinutes?: number;
}

export class ScoreUpdateSwaggerDto {
  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty({
    example: [
      { entryId: '00000000-0000-0000-0000-000000000001', scoreNumeric: 2, scoreDisplay: '2' },
      { entryId: '00000000-0000-0000-0000-000000000002', scoreNumeric: 1, scoreDisplay: '1' },
    ],
  })
  entries!: Array<{ entryId: string; scoreNumeric: number; scoreDisplay?: string | null }>;
}

export class ScoreSyncOperationSwaggerDto {
  @ApiProperty({ example: 'offline-op-001' })
  clientRequestId!: string;

  @ApiProperty({ enum: ['update_score', 'submit'] })
  action!: 'update_score' | 'submit';

  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty({
    example: [
      { entryId: '00000000-0000-0000-0000-000000000001', scoreNumeric: 2, scoreDisplay: '2' },
      { entryId: '00000000-0000-0000-0000-000000000002', scoreNumeric: 1, scoreDisplay: '1' },
    ],
  })
  entries!: Array<{ entryId: string; scoreNumeric: number; scoreDisplay?: string | null }>;
}

export class SyncScoreBatchSwaggerDto {
  @ApiProperty({ type: [ScoreSyncOperationSwaggerDto] })
  operations!: ScoreSyncOperationSwaggerDto[];
}

export class VerifyMatchSwaggerDto {
  @ApiProperty({ example: 2 })
  version!: number;

  @ApiPropertyOptional()
  note?: string;
}

export class MatchExceptionSwaggerDto {
  @ApiProperty({ example: 1 })
  version!: number;

  @ApiProperty({ enum: ['walkover', 'dq', 'cancelled', 'postponed'] })
  exceptionType!: 'walkover' | 'dq' | 'cancelled' | 'postponed';

  @ApiProperty({ example: 'Team failed to appear within 15 minutes' })
  reason!: string;
}

export class UnlockMatchCascadeSwaggerDto {
  @ApiProperty({ example: 3 })
  version!: number;

  @ApiProperty({ example: true })
  confirmCascade!: true;

  @ApiProperty({ example: 'a1b2c3d4e5f60708' })
  expectedImpactHash!: string;

  @ApiProperty({ example: 'Committee upheld protest and ordered match replay' })
  reason!: string;
}
