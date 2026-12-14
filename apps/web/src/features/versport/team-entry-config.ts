import { colorHexSchema } from '@versport/shared';
import { z } from 'zod';
import { AdapterError } from './contracts';

export const entryStatuses = {
  active: 'เปิดใช้งาน',
  withdrawn: 'ถอนตัว',
  disqualified: 'ตัดสิทธิ์',
} as const;
export const activeEntryLimit = 32;

const mockLogoSchema = z.union([
  z
    .string()
    .url()
    .max(512)
    .refine((value) => value.startsWith('https://')),
  // The mock image picker stores validated local raster files as data URLs.
  z
    .string()
    .max(2_666_696)
    .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/),
]);

const teamSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(255),
  abbreviation: z.union([z.literal(''), z.string().trim().min(1).max(50)]),
  color: z.union([z.literal(''), colorHexSchema]),
  logoUrl: mockLogoSchema.optional(),
});

const entrySchema = z.object({
  id: z.string().min(1),
  teamId: z.string().min(1),
  divisionId: z.string().min(1),
  groupName: z.string().trim().min(1).max(64).nullish(),
  seedNumber: z.number().int().min(1).max(64).nullish(),
  status: z.enum(['active', 'withdrawn', 'disqualified']).optional(),
});

export function validateTeam(record: unknown) {
  const result = teamSchema.safeParse(record);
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
