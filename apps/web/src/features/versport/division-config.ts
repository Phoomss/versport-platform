import {
  qualificationConfigV1Schema,
  scoringConfigV1Schema,
  tieBreakerRulesV1Schema,
} from '@versport/shared';
import { z } from 'zod';
import { AdapterError } from './contracts';

const divisionSchema = z.object({
  id: z.string().min(1),
  sportId: z.string().min(1),
  name: z.string().trim().min(1).max(255),
  format: z.enum(['knockout', 'round_robin', 'group_knockout', 'ranking', 'esports']),
  scoreType: z.enum(['points', 'sets', 'time', 'esports']),
  thirdPlace: z.enum(['single', 'shared']),
  scoringConfig: scoringConfigV1Schema.nullish(),
  qualificationConfig: qualificationConfigV1Schema.nullish(),
  tieBreakerRules: tieBreakerRulesV1Schema.optional(),
});

export const defaultTieBreakers = tieBreakerRulesV1Schema.parse({
  schema_version: 1,
  criteria: ['points', 'head_to_head', 'goal_difference', 'goals_for', 'coin_toss'],
});

export function validateDivision(record: unknown) {
  const result = divisionSchema.safeParse(record);
  if (!result.success) {
    const field = result.error.issues[0]?.path.join('.') || 'division';
    throw new AdapterError('VALIDATION', `ข้อมูลรุ่นการแข่งขันไม่ถูกต้อง (${field})`);
  }
  return result.data;
}

export const divisionFormats = {
  knockout: 'แพ้คัดออก',
  round_robin: 'พบกันหมด',
  group_knockout: 'รอบกลุ่มและแพ้คัดออก',
  ranking: 'จัดอันดับคะแนน/เวลา',
  esports: 'อีสปอร์ต',
};
export const divisionScores = { points: 'แต้ม', sets: 'เซต', time: 'เวลา', esports: 'อีสปอร์ต' };
