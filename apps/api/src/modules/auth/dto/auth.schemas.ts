import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { z } from 'zod';
import { AUTH_LIMITS } from '../constants/auth.constants';

export const passwordPolicySchema = z
  .string()
  .min(
    AUTH_LIMITS.PASSWORD_MIN_LENGTH,
    `Password must be at least ${AUTH_LIMITS.PASSWORD_MIN_LENGTH} characters long`,
  )
  .max(
    AUTH_LIMITS.PASSWORD_MAX_LENGTH,
    `Password must not exceed ${AUTH_LIMITS.PASSWORD_MAX_LENGTH} characters`,
  )
  .refine((val) => val.trim().length >= AUTH_LIMITS.PASSWORD_MIN_LENGTH, {
    message: `Password must contain at least ${AUTH_LIMITS.PASSWORD_MIN_LENGTH} non-whitespace characters`,
  });

export const totpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'TOTP code must be a 6-digit numeric string');

const rawLoginSchema = z
  .object({
    identifier: z.string().trim().min(1).max(255).optional(),
    username: z.string().trim().min(1).max(255).optional(),
    email: z.string().trim().min(1).max(255).optional(),
    password: z.string().min(1, 'Password is required').max(AUTH_LIMITS.PASSWORD_MAX_LENGTH),
    totpCode: totpCodeSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.identifier && !data.username && !data.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['identifier'],
        message: 'Username or email identifier is required',
      });
    }
  });

export const loginSchema = rawLoginSchema.transform((data): LoginInput => ({
  identifier: (data.identifier ?? data.username ?? data.email) as string,
  password: data.password,
  ...(data.totpCode !== undefined ? { totpCode: data.totpCode } : {}),
}));

export interface LoginInput {
  identifier: string;
  password: string;
  totpCode?: string;
}

export const mfaVerifyLoginSchema = z.object({
  mfaToken: z.string().trim().min(16, 'Invalid MFA token').max(256),
  totpCode: totpCodeSchema,
});

export type MfaVerifyLoginInput = z.infer<typeof mfaVerifyLoginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Current password is required')
      .max(AUTH_LIMITS.PASSWORD_MAX_LENGTH),
    newPassword: passwordPolicySchema,
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ['newPassword'],
    message: 'New password must be different from current password',
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email address is required').max(255),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Invalid reset token').max(256),
  newPassword: passwordPolicySchema,
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const activateAccountSchema = z.object({
  token: z.string().trim().min(16, 'Invalid activation token').max(256),
  password: passwordPolicySchema,
});

export type ActivateAccountInput = z.infer<typeof activateAccountSchema>;

export const mfaEnableSchema = z.object({
  totpCode: totpCodeSchema,
});

export type MfaEnableInput = z.infer<typeof mfaEnableSchema>;

export const mfaDisableSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Current password is required')
    .max(AUTH_LIMITS.PASSWORD_MAX_LENGTH),
  totpCode: totpCodeSchema,
});

export type MfaDisableInput = z.infer<typeof mfaDisableSchema>;

// =============================================================================
// Swagger OpenAPI DTO classes (documentation only — validation uses Zod above)
// =============================================================================

export class LoginSwaggerDto {
  @ApiProperty({ example: 'superadmin', description: 'Username or email address' })
  identifier!: string;

  @ApiProperty({ example: 'Admin@Versport2026!', minLength: 10 })
  password!: string;

  @ApiPropertyOptional({
    example: '123456',
    description: 'Optional 6-digit TOTP code if MFA is enabled',
  })
  totpCode?: string;
}

export class MfaVerifyLoginSwaggerDto {
  @ApiProperty({ description: 'Temporary single-use MFA challenge token returned by /auth/login' })
  mfaToken!: string;

  @ApiProperty({ example: '123456', description: '6-digit TOTP authenticator code' })
  totpCode!: string;
}

export class ChangePasswordSwaggerDto {
  @ApiProperty({ example: 'OldPassword123!' })
  currentPassword!: string;

  @ApiProperty({ example: 'NewSecurePassword456!', minLength: 10 })
  newPassword!: string;
}

export class ForgotPasswordSwaggerDto {
  @ApiProperty({ example: 'admin@versport.local' })
  email!: string;
}

export class ResetPasswordSwaggerDto {
  @ApiProperty({ description: 'One-time password reset token from email (TTL <= 24h)' })
  token!: string;

  @ApiProperty({ example: 'NewSecurePassword456!', minLength: 10 })
  newPassword!: string;
}

export class ActivateAccountSwaggerDto {
  @ApiProperty({ description: 'One-time account activation token from email (TTL <= 24h)' })
  token!: string;

  @ApiProperty({ example: 'InitialSecurePassword456!', minLength: 10 })
  password!: string;
}

export class MfaEnableSwaggerDto {
  @ApiProperty({
    example: '123456',
    description: '6-digit TOTP code confirming authenticator setup',
  })
  totpCode!: string;
}

export class MfaDisableSwaggerDto {
  @ApiProperty({ example: 'Admin@Versport2026!' })
  currentPassword!: string;

  @ApiProperty({ example: '123456', description: 'Current 6-digit TOTP code' })
  totpCode!: string;
}
