import type { ThemeConfigV1 } from '@versport/shared';
import { slugSchema } from '@versport/shared';
import { z } from 'zod';
import type { SportEvent } from '../contracts';

// The studio's current preset, mode and assets are a frontend model (FE-OPEN-09).
export type ThemeDraft = Pick<
  SportEvent,
  | 'title'
  | 'institution'
  | 'description'
  | 'teamLabel'
  | 'theme'
  | 'visibility'
  | 'startsAt'
  | 'endsAt'
  | 'registrationOpenAt'
  | 'registrationCloseAt'
>;
export interface EventSettingsPatch {
  name?: string;
  institutionName?: string;
  description?: string | null;
  teamLabel?: string;
  isPublic?: boolean;
  startDate?: string | null;
  endDate?: string | null;
  registrationOpenAt?: string | null;
  registrationCloseAt?: string | null;
  themeConfig?: ThemeConfigV1;
}
export type EventAssetType =
  | 'logo'
  | 'hero_banner'
  | 'favicon'
  | 'social_card_logo'
  | 'social_card_bg';

export function invalidThemeDates(draft: ThemeDraft) {
  const { startsAt, endsAt, registrationOpenAt, registrationCloseAt } = draft;
  if (startsAt && endsAt && startsAt.slice(0, 10) > endsAt.slice(0, 10))
    return 'วันสิ้นสุดต้องตรงกับหรืออยู่หลังวันเริ่มต้น';
  if (registrationOpenAt && registrationCloseAt && registrationOpenAt > registrationCloseAt)
    return 'เวลาปิดรับสมัครต้องตรงกับหรืออยู่หลังเวลาเปิดรับสมัคร';
  return undefined;
}

export const newsStatuses = ['draft', 'scheduled', 'published', 'archived'] as const;
export type NewsStatus = (typeof newsStatuses)[number];

export const newsCommandSchema = z
  .object({
    title: z.string().trim().min(2, 'กรอกหัวข้อข่าวอย่างน้อย 2 ตัวอักษร').max(255),
    slug: z
      .string()
      .refine(
        (value) => slugSchema.safeParse(value).success,
        'Slug ต้องใช้อักษรอังกฤษตัวเล็ก ตัวเลข หรือขีดกลาง 2–64 ตัวอักษร',
      ),
    category: z.string().trim().min(1, 'ระบุหมวดหมู่').max(64),
    content: z.string().trim().min(1, 'ระบุเนื้อหาข่าว').max(100_000),
    isPinned: z.boolean(),
    isTicker: z.boolean().optional(),
    tickerExpiresAt: z.string().datetime({ offset: true }).nullable().optional(),
    status: z.enum(newsStatuses),
    publishedAt: z.string().datetime({ offset: true }).nullable(),
  })
  .refine(({ status, publishedAt }) => status !== 'scheduled' || publishedAt !== null, {
    path: ['publishedAt'],
    message: 'ระบุวันและเวลาสำหรับข่าวที่ตั้งเวลา',
  });

// This adapter uses the CMS field names and ISO timestamps. Body formatting
// and local file previews are editor data until the protected transport is approved.
export type NewsCommand = z.infer<typeof newsCommandSchema>;
