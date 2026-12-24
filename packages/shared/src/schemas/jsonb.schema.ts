import { z } from 'zod';
import { colorHexSchema } from './common.schema.js';

/**
 * JSONB Schemas with mandatory `schema_version` per DEC-TECH-005 & SRS-DATA-04.
 */

const socialCardAssetUrlSchema = z
  .string()
  .trim()
  .max(512)
  .refine(
    (value) =>
      value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/'),
    'Asset URL must be a valid HTTP(S) URL or root-relative path',
  )
  .nullable();

export const socialCardConfigV1Schema = z.object({
  logo_url: socialCardAssetUrlSchema.optional(),
  background_url: socialCardAssetUrlSchema.optional(),
  background_mode: z.enum(['auto', 'custom', 'hero_banner', 'solid']).default('auto'),
  background_color: colorHexSchema.optional(),
  accent_color: colorHexSchema.optional(),
  background_blur: z.number().int().min(0).max(24).default(8),
  overlay_opacity: z.number().int().min(0).max(90).default(62),
  header_title: z.string().trim().max(120).optional(),
  header_subtitle: z.string().trim().max(120).optional(),
  banner_label: z.string().trim().max(80).optional(),
  footer_tagline: z.string().trim().max(120).optional(),
  show_event_logo: z.boolean().default(true),
  show_team_logos: z.boolean().default(true),
  show_venue: z.boolean().default(true),
  show_versport_badge: z.boolean().default(true),
});

export type SocialCardConfigV1 = z.infer<typeof socialCardConfigV1Schema>;

export const themeConfigV1Schema = z.object({
  schema_version: z.literal(1),
  primary_color: colorHexSchema.default('#1D4ED8'),
  secondary_color: colorHexSchema.default('#0F172A'),
  accent_color: colorHexSchema.default('#F59E0B'),
  background_color: colorHexSchema.default('#FFFFFF'),
  surface_color: colorHexSchema.default('#F8FAFC'),
  font_family: z.enum(['Sarabun', 'Prompt', 'Noto Sans Thai']).default('Prompt'),
  social_card: socialCardConfigV1Schema.optional(),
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

/**
 * Division Scoring Rules JSONB Schema (BR-002, BR-003, DEC-BIZ-002/003, DEC-TECH-005).
 */
export const scoringConfigV1Schema = z.object({
  schema_version: z.literal(1),
  win_points: z.number().int().min(0).default(3),
  draw_points: z.number().int().min(0).default(1),
  loss_points: z.number().int().min(0).default(0),
  allow_draw: z.boolean().default(true),
  walkover_win_score: z.number().nonnegative().optional(),
  walkover_loss_score: z.number().nonnegative().optional(),
  best_of: z.union([z.literal(1), z.literal(3), z.literal(5), z.literal(7)]).optional(),
  points_per_set: z.number().int().positive().optional(),
  win_by_margin: z.number().int().positive().optional(),
  time_direction: z.enum(['lowest_wins', 'highest_wins']).optional(),
});

export type ScoringConfigV1 = z.infer<typeof scoringConfigV1Schema>;

/**
 * Group-to-Knockout Qualification JSONB Schema (FR-03.2, FR-05.3, DEC-TECH-005).
 */
export const qualificationConfigV1Schema = z.object({
  schema_version: z.literal(1),
  group_count: z.number().int().min(1).max(16),
  advance_per_group: z.number().int().min(1).max(8),
  best_third_count: z.number().int().min(0).max(8).default(0),
});

export type QualificationConfigV1 = z.infer<typeof qualificationConfigV1Schema>;

/**
 * Push / LINE Subscription Notification Types Schema (FR-10.1, DEC-TECH-004).
 */
export const NOTIFICATION_EVENT_TYPES = [
  'match_reminder_15m',
  'match_postponed',
  'result_official',
  'dispute_resolved',
] as const;

export type NotificationEventType = (typeof NOTIFICATION_EVENT_TYPES)[number];

export const notificationTypesSchema = z.array(z.enum(NOTIFICATION_EVENT_TYPES)).default([]);

export type NotificationTypes = z.infer<typeof notificationTypesSchema>;
