import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { uuidSchema } from '@versport/shared';
import { z } from 'zod';

const isoDatetimeSchema = z
  .string()
  .datetime({ offset: true })
  .transform((val) => new Date(val));

export const venueWindowSchema = z
  .object({
    venueId: uuidSchema,
    startAt: isoDatetimeSchema,
    endAt: isoDatetimeSchema,
  })
  .strict()
  .refine((w) => w.endAt.getTime() > w.startAt.getTime(), {
    message: 'Venue window endAt must be strictly after startAt',
    path: ['endAt'],
  });

export const autoScheduleInputSchema = z
  .object({
    durationMinutes: z.number().int().min(5).max(480).optional(),
    minRestMinutes: z.number().int().min(0).max(480).default(30),
    doubleRoundRobin: z.boolean().default(false),
    replaceExisting: z.boolean().default(false),
    venueWindows: z.array(venueWindowSchema).max(100).default([]),
  })
  .strict();

export type AutoScheduleInput = z.infer<typeof autoScheduleInputSchema>;

export class VenueWindowSwaggerDto {
  @ApiProperty({ format: 'uuid' })
  venueId!: string;

  @ApiProperty({ example: '2026-12-15T09:00:00+07:00' })
  startAt!: string;

  @ApiProperty({ example: '2026-12-15T17:00:00+07:00' })
  endAt!: string;
}

export class AutoScheduleSwaggerDto {
  @ApiPropertyOptional({ example: 60, description: 'Override sport defaultMatchDurationMin' })
  durationMinutes?: number;

  @ApiPropertyOptional({ example: 30, default: 30 })
  minRestMinutes?: number;

  @ApiPropertyOptional({ default: false })
  doubleRoundRobin?: boolean;

  @ApiPropertyOptional({
    default: false,
    description: 'Replace existing unstarted scheduled matches in this division on commit',
  })
  replaceExisting?: boolean;

  @ApiPropertyOptional({ type: [VenueWindowSwaggerDto] })
  venueWindows?: VenueWindowSwaggerDto[];
}
