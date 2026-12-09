import { paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';

const optionalIsoDateSchema = z
  .string()
  .datetime({ offset: true })
  .transform((val) => new Date(val))
  .optional();

const baseAuditQueryFields = {
  action: z.string().trim().min(1).max(128).optional(),
  targetTable: z.string().trim().min(1).max(64).optional(),
  targetId: uuidSchema.optional(),
  userId: uuidSchema.optional(),
  from: optionalIsoDateSchema,
  to: optionalIsoDateSchema,
};

export const listTenantAuditLogsQuerySchema = paginationQuerySchema
  .extend(baseAuditQueryFields)
  .refine((data) => !data.from || !data.to || data.from <= data.to, {
    message: '`from` must be earlier than or equal to `to`',
    path: ['from'],
  });

export type ListTenantAuditLogsQuery = z.infer<typeof listTenantAuditLogsQuerySchema>;

export const listPlatformAuditLogsQuerySchema = paginationQuerySchema
  .extend({
    ...baseAuditQueryFields,
    eventId: uuidSchema.optional(),
    scope: z.enum(['all', 'platform', 'tenant']).default('all'),
  })
  .refine((data) => !data.from || !data.to || data.from <= data.to, {
    message: '`from` must be earlier than or equal to `to`',
    path: ['from'],
  });

export type ListPlatformAuditLogsQuery = z.infer<typeof listPlatformAuditLogsQuerySchema>;
