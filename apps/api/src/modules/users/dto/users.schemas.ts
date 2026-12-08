import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EVENT_ROLES, paginationQuerySchema, uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { passwordPolicySchema } from '../../auth/dto/auth.schemas';
import { USER_LIMITS } from '../constants/users.constants';

const usernameSchema = z
  .string()
  .trim()
  .min(
    USER_LIMITS.USERNAME_MIN_LENGTH,
    `Username must be at least ${USER_LIMITS.USERNAME_MIN_LENGTH} characters`,
  )
  .max(
    USER_LIMITS.USERNAME_MAX_LENGTH,
    `Username must not exceed ${USER_LIMITS.USERNAME_MAX_LENGTH} characters`,
  )
  .regex(
    /^[a-zA-Z0-9._-]+$/,
    'Username may only contain letters, digits, dots, underscores, and hyphens',
  );

const emailSchema = z
  .string()
  .trim()
  .email('Valid email address is required')
  .max(USER_LIMITS.EMAIL_MAX_LENGTH)
  .transform((v) => v.toLowerCase());

const fullNameSchema = z
  .string()
  .trim()
  .min(USER_LIMITS.FULL_NAME_MIN_LENGTH, 'Full name is required')
  .max(USER_LIMITS.FULL_NAME_MAX_LENGTH);

const eventRoleEnumSchema = z.enum([
  EVENT_ROLES.EVENT_ADMIN,
  EVENT_ROLES.TEAM_MANAGER,
  EVENT_ROLES.SCOREKEEPER,
]);

const optionalBooleanQuerySchema = z.preprocess((val) => {
  if (val === undefined || val === null || val === '') return undefined;
  if (val === true || val === 'true') return true;
  if (val === false || val === 'false') return false;
  return val;
}, z.boolean().optional());

// =============================================================================
// 1. Self Account Schemas (PERM-ACC-01)
// =============================================================================

export const updateSelfProfileSchema = z
  .object({
    fullName: fullNameSchema,
  })
  .strict();

export type UpdateSelfProfileInput = z.infer<typeof updateSelfProfileSchema>;

// =============================================================================
// 2. Platform User Management Schemas (PERM-ACC-03 / Super Admin)
// =============================================================================

export const listPlatformUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().max(120).optional(),
  isActive: optionalBooleanQuerySchema,
  isSuperAdmin: optionalBooleanQuerySchema,
  mustChangePassword: optionalBooleanQuerySchema,
});

export type ListPlatformUsersQuery = z.infer<typeof listPlatformUsersQuerySchema>;

export const createPlatformUserSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    fullName: fullNameSchema,
    isSuperAdmin: z.boolean().default(false),
    password: passwordPolicySchema.optional(),
    mustChangePassword: z.boolean().optional(),
    isActive: z.boolean().optional(),
    sendActivationEmail: z.boolean().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.password && data.isActive === true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['isActive'],
        message: 'Active account without activation flow requires an initial password',
      });
    }
  });

export type CreatePlatformUserInput = z.infer<typeof createPlatformUserSchema>;

export const updatePlatformUserSchema = z
  .object({
    username: usernameSchema.optional(),
    email: emailSchema.optional(),
    fullName: fullNameSchema.optional(),
    isSuperAdmin: z.boolean().optional(),
    mustChangePassword: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export type UpdatePlatformUserInput = z.infer<typeof updatePlatformUserSchema>;

export const updatePlatformUserStatusSchema = z
  .object({
    isActive: z.boolean(),
    reason: z.string().trim().min(3).max(USER_LIMITS.REASON_MAX_LENGTH).optional(),
  })
  .strict();

export type UpdatePlatformUserStatusInput = z.infer<typeof updatePlatformUserStatusSchema>;

// =============================================================================
// 3. Event Membership & Scorekeeper Sport Assignment Schemas (FR-13.1, FR-13.3)
// =============================================================================

export const listEventMembershipsQuerySchema = paginationQuerySchema.extend({
  role: eventRoleEnumSchema.optional(),
  isActive: optionalBooleanQuerySchema,
  teamId: uuidSchema.optional(),
  search: z.string().trim().max(120).optional(),
});

export type ListEventMembershipsQuery = z.infer<typeof listEventMembershipsQuerySchema>;

export const lookupEventUserSchema = z
  .object({
    email: emailSchema.optional(),
    username: usernameSchema.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const providedCount = (data.email ? 1 : 0) + (data.username ? 1 : 0);
    if (providedCount !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['email'],
        message: 'Provide exactly one exact-match identifier: either email or username',
      });
    }
  });

export type LookupEventUserInput = z.infer<typeof lookupEventUserSchema>;

const inviteNewUserPayloadSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    fullName: fullNameSchema,
  })
  .strict();

export const createEventMembershipSchema = z
  .object({
    userId: uuidSchema.optional(),
    email: emailSchema.optional(),
    username: usernameSchema.optional(),
    createUser: inviteNewUserPayloadSchema.optional(),
    role: eventRoleEnumSchema,
    teamId: uuidSchema.nullable().optional(),
    sportIds: z.array(uuidSchema).max(50).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const targetModes =
      (data.userId ? 1 : 0) +
      (data.email ? 1 : 0) +
      (data.username ? 1 : 0) +
      (data.createUser ? 1 : 0);

    if (targetModes !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['userId'],
        message: 'Provide exactly one user selector: userId, email, username, or createUser',
      });
    }

    if (data.role === EVENT_ROLES.TEAM_MANAGER && !data.teamId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['teamId'],
        message: 'teamId is required when role is team_manager',
      });
    }

    if (data.role !== EVENT_ROLES.TEAM_MANAGER && data.teamId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['teamId'],
        message: 'teamId is only allowed when role is team_manager',
      });
    }

    if (data.sportIds && data.sportIds.length > 0 && data.role !== EVENT_ROLES.SCOREKEEPER) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sportIds'],
        message: 'sportIds can only be assigned when role is scorekeeper',
      });
    }
  });

export type CreateEventMembershipInput = z.infer<typeof createEventMembershipSchema>;

export const updateEventMembershipSchema = z
  .object({
    role: eventRoleEnumSchema.optional(),
    teamId: uuidSchema.nullable().optional(),
    isActive: z.boolean().optional(),
    reason: z.string().trim().min(3).max(USER_LIMITS.REASON_MAX_LENGTH).optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.role !== undefined || data.teamId !== undefined || data.isActive !== undefined,
    {
      message: 'At least one of role, teamId, or isActive must be provided',
    },
  );

export type UpdateEventMembershipInput = z.infer<typeof updateEventMembershipSchema>;

export const assignScorekeeperSportsSchema = z
  .object({
    sportId: uuidSchema.optional(),
    sportIds: z.array(uuidSchema).min(1).max(50).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (!data.sportId && (!data.sportIds || data.sportIds.length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sportIds'],
        message: 'Provide sportId or a non-empty sportIds array',
      });
    }
  })
  .transform((data): { sportIds: string[] } => {
    const ids = data.sportIds ?? (data.sportId ? [data.sportId] : []);
    return { sportIds: Array.from(new Set(ids)) };
  });

export interface AssignScorekeeperSportsInput {
  sportIds: string[];
}

export const replaceScorekeeperSportsSchema = z
  .object({
    sportIds: z
      .array(uuidSchema)
      .max(50)
      .transform((ids) => Array.from(new Set(ids))),
  })
  .strict();

export type ReplaceScorekeeperSportsInput = z.infer<typeof replaceScorekeeperSportsSchema>;

export const uuidParamSchema = uuidSchema;

// =============================================================================
// Swagger OpenAPI DTO Classes
// =============================================================================

export class UpdateSelfProfileSwaggerDto {
  @ApiProperty({ example: 'สมชาย ใจดี' })
  fullName!: string;
}

export class CreatePlatformUserSwaggerDto {
  @ApiProperty({ example: 'eventadmin_nrru' })
  username!: string;

  @ApiProperty({ example: 'eventadmin@nrru.ac.th' })
  email!: string;

  @ApiProperty({ example: 'อาจารย์สมหมาย สุภาวงศ์' })
  fullName!: string;

  @ApiPropertyOptional({ default: false })
  isSuperAdmin?: boolean;

  @ApiPropertyOptional({
    minLength: 10,
    description: 'Optional initial password. Omit to create inactive account with 24h activation link.',
  })
  password?: string;

  @ApiPropertyOptional({ default: true })
  mustChangePassword?: boolean;

  @ApiPropertyOptional({ default: false })
  isActive?: boolean;

  @ApiPropertyOptional({ default: true })
  sendActivationEmail?: boolean;
}

export class UpdatePlatformUserSwaggerDto {
  @ApiPropertyOptional({ example: 'eventadmin_nrru' })
  username?: string;

  @ApiPropertyOptional({ example: 'eventadmin@nrru.ac.th' })
  email?: string;

  @ApiPropertyOptional({ example: 'อาจารย์สมหมาย สุภาวงศ์' })
  fullName?: string;

  @ApiPropertyOptional()
  isSuperAdmin?: boolean;

  @ApiPropertyOptional()
  mustChangePassword?: boolean;
}

export class UpdatePlatformUserStatusSwaggerDto {
  @ApiProperty({ example: false })
  isActive!: boolean;

  @ApiPropertyOptional({ example: 'Account suspended due to policy violation' })
  reason?: string;
}

export class LookupEventUserSwaggerDto {
  @ApiPropertyOptional({ example: 'scorekeeper@nrru.ac.th' })
  email?: string;

  @ApiPropertyOptional({ example: 'scorekeeper01' })
  username?: string;
}

export class CreateEventMembershipSwaggerDto {
  @ApiPropertyOptional({ format: 'uuid', description: 'Existing global user ID' })
  userId?: string;

  @ApiPropertyOptional({ example: 'scorekeeper@nrru.ac.th' })
  email?: string;

  @ApiPropertyOptional({ example: 'scorekeeper01' })
  username?: string;

  @ApiPropertyOptional({
    description: 'Create a new inactive account and send a 24h One-Time Activation Link',
    type: 'object',
    properties: {
      username: { type: 'string', example: 'sk_football_01' },
      email: { type: 'string', example: 'sk.football@nrru.ac.th' },
      fullName: { type: 'string', example: 'กรรมการสนามฟุตบอล 1' },
    },
  })
  createUser?: { username: string; email: string; fullName: string };

  @ApiProperty({ enum: ['event_admin', 'team_manager', 'scorekeeper'] })
  role!: 'event_admin' | 'team_manager' | 'scorekeeper';

  @ApiPropertyOptional({ format: 'uuid', nullable: true, description: 'Required for team_manager' })
  teamId?: string | null;

  @ApiPropertyOptional({
    type: [String],
    description: 'Optional initial sport UUIDs when role is scorekeeper',
  })
  sportIds?: string[];
}

export class UpdateEventMembershipSwaggerDto {
  @ApiPropertyOptional({ enum: ['event_admin', 'team_manager', 'scorekeeper'] })
  role?: 'event_admin' | 'team_manager' | 'scorekeeper';

  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  teamId?: string | null;

  @ApiPropertyOptional({ example: false })
  isActive?: boolean;

  @ApiPropertyOptional({ example: 'Reassigned after tournament day 1' })
  reason?: string;
}

export class AssignScorekeeperSportsSwaggerDto {
  @ApiPropertyOptional({ format: 'uuid' })
  sportId?: string;

  @ApiPropertyOptional({ type: [String] })
  sportIds?: string[];
}

export class ReplaceScorekeeperSportsSwaggerDto {
  @ApiProperty({ type: [String], description: 'Complete list of sport UUIDs to assign' })
  sportIds!: string[];
}
