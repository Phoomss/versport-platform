import { colorHexSchema } from '@versport/shared';
import { z } from 'zod';
import { AdapterError } from './contracts';

export const entryStatuses = {
  active: 'เปิดใช้งาน',
  withdrawn: 'ถอนตัว',
  disqualified: 'ตัดสิทธิ์',
} as const;
export const activeEntryLimit = 32;

const teamLogoSchema = z.union([
  z
    .string()
    .url()
    .max(512)
    .refine((value) => /^https?:\/\//i.test(value)),
  // Validated raster drafts stay local until the separate logo upload succeeds.
  z
    .string()
    .max(4 * Math.ceil((2 * 1024 * 1024) / 3) + 64)
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
]);

export function isFacultyLogoPath(value: string) {
  return /^\/logoBranchFaculty\/[a-z0-9_-]+(?:%20[a-z0-9_-]+)*\.(?:png|jpe?g|webp)$/i.test(value);
}

const teamSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(255),
  abbreviation: z.union([z.literal(''), z.string().trim().min(1).max(50)]),
  color: z.union([z.literal(''), colorHexSchema]),
  logoUrl: teamLogoSchema.optional(),
});

const mockTeamSchema = teamSchema.extend({
  logoUrl: teamLogoSchema.or(z.string().refine(isFacultyLogoPath)).optional(),
});

const entrySchema = z.object({
  id: z.string().min(1),
  teamId: z.string().min(1),
  divisionId: z.string().min(1),
  athleteId: z.string().uuid().optional(),
  groupName: z.string().trim().min(1).max(64).nullish(),
  seedNumber: z.number().int().min(1).max(64).nullish(),
  status: z.enum(['active', 'withdrawn', 'disqualified']).optional(),
});

export function validateTeam(record: unknown, mode: 'mock' | 'real' = 'real') {
  const result = (mode === 'mock' ? mockTeamSchema : teamSchema).safeParse(record);
  if (!result.success)
    throw new AdapterError(
      'VALIDATION',
      `ข้อมูลทีมไม่ถูกต้อง (${result.error.issues[0]?.path.join('.')})`,
    );
  return result.data;
}

export function validateEntry(record: unknown) {
  const result = entrySchema.safeParse(record);
  if (!result.success)
    throw new AdapterError(
      'VALIDATION',
      `ข้อมูลรายการสมัครไม่ถูกต้อง (${result.error.issues[0]?.path.join('.')})`,
    );
  return result.data;
}
