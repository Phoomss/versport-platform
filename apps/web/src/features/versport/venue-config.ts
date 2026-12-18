import { z } from 'zod';
import { AdapterError } from './contracts';

export const venueMapMaxBytes = 2 * 1024 * 1024;

const remoteImage = z
  .string()
  .max(512)
  .url()
  .pipe(
    z.string().refine((value) => {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password;
    }),
  );
const mockMapImage = z
  .string()
  .max(Math.ceil(venueMapMaxBytes / 3) * 4 + 'data:image/jpeg;base64,'.length)
  .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/);

const venueSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().trim().min(2).max(255),
    notes: z
      .string()
      .trim()
      .max(2000)
      .nullish()
      .transform((value) => value ?? ''),
    latitude: z
      .number()
      .min(-90)
      .max(90)
      .nullish()
      .transform((value) => value ?? null),
    longitude: z
      .number()
      .min(-180)
      .max(180)
      .nullish()
      .transform((value) => value ?? null),
    mapUrl: z
      .union([z.literal(''), remoteImage, mockMapImage])
      .nullish()
      .transform((value) => value ?? ''),
  })
  .strict();

export function validateVenue(input: unknown) {
  const result = venueSchema.safeParse(input);
  if (!result.success)
    throw new AdapterError(
      'VALIDATION',
      `ข้อมูลสนามไม่ถูกต้อง (${result.error.issues[0]?.path.join('.')})`,
    );
  if ((result.data.latitude === null) !== (result.data.longitude === null))
    throw new AdapterError('VALIDATION', 'กรอกละติจูดและลองจิจูดคู่กัน หรือล้างพิกัดทั้งสองช่อง');
  return result.data;
}
