import { slugSchema } from '@versport/shared';
import { z } from 'zod';

// Mirrors the reserved platform paths in apps/api/src/modules/events/constants.
const reservedSlugs = new Set([
  'admin',
  'api',
  'auth',
  'health',
  'metrics',
  'obs',
  'verify',
  'public',
  'login',
  'logout',
  'register',
  'activate',
  'reset-password',
  'static',
  'assets',
  'e',
  'system',
  'docs',
]);

const date = z
  .string()
  .refine((value) => {
    const parsed = new Date(value + 'T00:00:00.000Z');
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, 'วันที่ไม่ถูกต้อง')
  .nullable();

export const eventInput = z
  .object({
    institutionName: z.string().trim().min(2, 'กรอกชื่อสถาบันอย่างน้อย 2 ตัวอักษร').max(255),
    name: z.string().trim().min(2, 'กรอกชื่องานอย่างน้อย 2 ตัวอักษร').max(255),
    slug: z
      .string()
      .trim()
      .refine(
        (value) => slugSchema.safeParse(value).success,
        'ใช้ตัวอักษรอังกฤษพิมพ์เล็ก ตัวเลข หรือขีดกลาง 2–64 ตัวอักษร',
      )
      .refine((value) => !reservedSlugs.has(value), 'Slug นี้เป็นคำสงวน'),
    teamLabel: z.string().trim().min(1, 'กรอกคำเรียกทีม').max(100),
    isPublic: z.boolean(),
    startDate: date,
    endDate: date,
    initialEventAdminUserId: z.string().uuid().optional(),
  })
  .refine(({ startDate, endDate }) => !startDate || !endDate || startDate <= endDate, {
    path: ['endDate'],
    message: 'วันสิ้นสุดต้องตรงกับหรืออยู่หลังวันเริ่มต้น',
  });

export const userInput = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'กรอกชื่อผู้ใช้อย่างน้อย 3 ตัวอักษร')
    .max(64)
    .regex(/^[a-zA-Z0-9._-]+$/, 'ใช้ตัวอักษรอังกฤษ ตัวเลข จุด ขีดกลาง หรือขีดล่าง'),
  email: z.string().trim().email('กรอกอีเมลให้ถูกต้อง').max(254).toLowerCase(),
  fullName: z.string().trim().min(1, 'กรอกชื่อที่แสดง').max(255),
  sendActivationEmail: z.boolean(),
});
