import { z } from 'zod';
import { colorHexSchema } from './common.schema.js';

/**
 * JSONB Schemas with mandatory `schema_version` per DEC-TECH-005 & SRS-DATA-04.
 */

export const themeConfigV1Schema = z.object({
  schema_version: z.literal(1),
  primary_color: colorHexSchema.default('#1D4ED8'),
  secondary_color: colorHexSchema.default('#0F172A'),
  accent_color: colorHexSchema.default('#F59E0B'),
  background_color: colorHexSchema.default('#FFFFFF'),
  surface_color: colorHexSchema.default('#F8FAFC'),
  font_family: z.enum(['Sarabun', 'Prompt', 'Noto Sans Thai']).default('Prompt'),
});

export type ThemeConfigV1 = z.infer<typeof themeConfigV1Schema>;

export const tieBreakerRulesV1Schema = z.object({
  schema_version: z.literal(1),
  criteria: z
    .array(
      z.enum([
        'points',
        'head_to_head',
        'goal_difference',
        'goals_for',
        'set_ratio',
        'point_ratio',
        'fair_play',
        'coin_toss',
      ]),
    )
    .min(1),
});

export type TieBreakerRulesV1 = z.infer<typeof tieBreakerRulesV1Schema>;

export const scoreDetailV1Schema = z.object({
  schema_version: z.literal(1),
  score_type: z.enum(['points', 'sets', 'time', 'esports']),
  periods: z
    .array(
      z.object({
        label: z.string(),
        value: z.union([z.number(), z.string()]),
      }),
    )
    .optional(),
  metadata: z.record(z.unknown()).optional(),
});

export type ScoreDetailV1 = z.infer<typeof scoreDetailV1Schema>;
