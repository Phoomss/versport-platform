/**
 * Authentication Constants & Error Codes (SRS v1.1.0 §8, DEC-SEC-001/003/004)
 */

export const AUTH_COOKIES = {
  REFRESH_TOKEN: 'versport_refresh_token',
  CSRF_TOKEN: 'versport_csrf_token',
} as const;

export const AUTH_HEADERS = {
  CSRF_TOKEN: 'x-csrf-token',
} as const;

export const AUTH_LIMITS = {
  PASSWORD_MIN_LENGTH: 10, // DEC-SEC-004 / NFR-03
  PASSWORD_MAX_LENGTH: 128,
  LOGIN_MAX_ATTEMPTS: 5, // DEC-SEC-004: 5 attempts / 15 minutes
  LOGIN_WINDOW_SECONDS: 15 * 60,
  ACCOUNT_LOCKOUT_SECONDS: 15 * 60, // DEC-SEC-004: 15-minute lockout
  IP_LOGIN_MAX_ATTEMPTS: 25, // Broader IP cap across multiple accounts
  FORGOT_PASSWORD_MAX_ATTEMPTS: 5,
  FORGOT_PASSWORD_WINDOW_SECONDS: 15 * 60,
  MFA_VERIFY_MAX_ATTEMPTS: 5,
  MFA_VERIFY_WINDOW_SECONDS: 15 * 60,
  RESET_TOKEN_TTL_SECONDS: 60 * 60, // 1 hour (<= 24h per DEC-SEC-001)
  ACTIVATION_TOKEN_TTL_SECONDS: 24 * 60 * 60, // 24 hours (<= 24h per DEC-SEC-001)
  MAX_ONE_TIME_TOKEN_TTL_SECONDS: 24 * 60 * 60,
  MFA_CHALLENGE_TTL_SECONDS: 5 * 60, // 5 minutes
  MFA_SETUP_TTL_SECONDS: 10 * 60, // 10 minutes
  MFA_REPLAY_GUARD_TTL_SECONDS: 90, // Covers +-1 30s TOTP step
  USER_STATE_CACHE_TTL_SECONDS: 15 * 60, // Matches Access Token 15m TTL
} as const;

export const AUTH_REDIS_KEYS = {
  USER_STATE: (userId: string) => `auth:user_state:${userId}`,
  LOGIN_RL_PAIR: (ip: string, identifierHash: string) => `auth:rl:login:${ip}:${identifierHash}`,
  LOGIN_RL_IP: (ip: string) => `auth:rl:login_ip:${ip}`,
  FORGOT_RL_IP: (ip: string) => `auth:rl:forgot_ip:${ip}`,
  FORGOT_RL_EMAIL: (emailHash: string) => `auth:rl:forgot_email:${emailHash}`,
  MFA_RL_CHALLENGE: (challengeHash: string) => `auth:rl:mfa:${challengeHash}`,
  RESET_TOKEN: (tokenHash: string) => `auth:token:reset:${tokenHash}`,
  ACTIVATION_TOKEN: (tokenHash: string) => `auth:token:activate:${tokenHash}`,
  MFA_CHALLENGE: (tokenHash: string) => `auth:mfa:challenge:${tokenHash}`,
  MFA_SETUP: (userId: string) => `auth:mfa:setup:${userId}`,
  MFA_REPLAY: (userId: string, code: string) => `auth:mfa:used:${userId}:${code}`,
} as const;

export const AUTH_ERROR_CODES = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ACCOUNT_SUSPENDED: 'ACCOUNT_SUSPENDED',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_REVOKED: 'TOKEN_REVOKED',
  TOKEN_REUSE_DETECTED: 'TOKEN_REUSE_DETECTED',
  CSRF_INVALID: 'CSRF_INVALID',
  MFA_REQUIRED: 'MFA_REQUIRED',
  INVALID_MFA_CODE: 'INVALID_MFA_CODE',
  MFA_ALREADY_ENABLED: 'MFA_ALREADY_ENABLED',
  MFA_NOT_ENABLED: 'MFA_NOT_ENABLED',
  MFA_SETUP_NOT_FOUND: 'MFA_SETUP_NOT_FOUND',
  PASSWORD_CHANGE_REQUIRED: 'PASSWORD_CHANGE_REQUIRED',
  PASSWORD_REUSE_NOT_ALLOWED: 'PASSWORD_REUSE_NOT_ALLOWED',
} as const;

export const AUTH_AUDIT_ACTIONS = {
  LOGIN_SUCCESS: 'AUTH_LOGIN_SUCCESS',
  LOGIN_FAILED: 'AUTH_LOGIN_FAILED',
  LOGIN_LOCKED: 'AUTH_LOGIN_LOCKED',
  LOGIN_SUSPENDED: 'AUTH_LOGIN_SUSPENDED',
  LOGIN_MFA_CHALLENGED: 'AUTH_LOGIN_MFA_CHALLENGED',
  REFRESH_ROTATED: 'AUTH_REFRESH_ROTATED',
  REFRESH_REUSE_DETECTED: 'AUTH_REFRESH_REUSE_DETECTED',
  LOGOUT: 'AUTH_LOGOUT',
  LOGOUT_ALL: 'AUTH_LOGOUT_ALL',
  PASSWORD_CHANGED: 'AUTH_PASSWORD_CHANGED',
  PASSWORD_RESET_REQUESTED: 'AUTH_PASSWORD_RESET_REQUESTED',
  PASSWORD_RESET_COMPLETED: 'AUTH_PASSWORD_RESET_COMPLETED',
  ACCOUNT_ACTIVATED: 'AUTH_ACCOUNT_ACTIVATED',
  MFA_ENABLED: 'AUTH_MFA_ENABLED',
  MFA_DISABLED: 'AUTH_MFA_DISABLED',
} as const;

export type AuthAuditAction = (typeof AUTH_AUDIT_ACTIONS)[keyof typeof AUTH_AUDIT_ACTIONS];
