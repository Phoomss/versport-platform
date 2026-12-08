/**
 * User Management Constants, Limits, and Audit Actions
 * (SRS v1.1.0 FR-13.1, FR-13.3, PERM-ACC-01..03, DEC-SEC-001 Option A)
 */

export const USER_LIMITS = {
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 64,
  FULL_NAME_MIN_LENGTH: 1,
  FULL_NAME_MAX_LENGTH: 255,
  EMAIL_MAX_LENGTH: 255,
  REASON_MAX_LENGTH: 500,
  /**
   * Anti-enumeration rate limit for exact-match user lookup by Event Admins (DEC-SEC-001).
   */
  LOOKUP_MAX_ATTEMPTS: 20,
  LOOKUP_WINDOW_SECONDS: 15 * 60,
} as const;

export const USER_REDIS_KEYS = {
  LOOKUP_RL: (eventId: string, actorUserId: string) => `users:rl:lookup:${eventId}:${actorUserId}`,
} as const;

/**
 * Global `users` fields that an Event Admin is strictly forbidden from mutating
 * through event-scoped membership endpoints (DEC-SEC-001 Option A, AC-FR-33, AC-SEC-05).
 */
export const FORBIDDEN_EVENT_ADMIN_USER_FIELDS = new Set<string>([
  'password',
  'newPassword',
  'passwordHash',
  'password_hash',
  'email',
  'username',
  'fullName',
  'full_name',
  'isSuperAdmin',
  'is_super_admin',
  'userIsActive',
  'user_is_active',
  'mustChangePassword',
  'must_change_password',
]);

export const USER_AUDIT_ACTIONS = {
  // Self account (PERM-ACC-01)
  SELF_PROFILE_UPDATED: 'USER_SELF_PROFILE_UPDATED',

  // Platform user management (PERM-ACC-03)
  PLATFORM_USER_CREATED: 'USER_PLATFORM_CREATED',
  PLATFORM_USER_UPDATED: 'USER_PLATFORM_UPDATED',
  PLATFORM_USER_SUSPENDED: 'USER_PLATFORM_SUSPENDED',
  PLATFORM_USER_ACTIVATED: 'USER_PLATFORM_ACTIVATED',
  PLATFORM_USER_UNLOCKED: 'USER_PLATFORM_UNLOCKED',
  PLATFORM_USER_ACTIVATION_RESENT: 'USER_PLATFORM_ACTIVATION_RESENT',
  PLATFORM_USER_PASSWORD_RESET_SENT: 'USER_PLATFORM_PASSWORD_RESET_SENT',
  PLATFORM_USER_SESSIONS_REVOKED: 'USER_PLATFORM_SESSIONS_REVOKED',

  // Event membership management (PERM-ACC-02 / PERM-ACC-03)
  EVENT_USER_INVITED_AND_CREATED: 'USER_EVENT_INVITED_AND_CREATED',
  MEMBERSHIP_CREATED: 'EVENT_MEMBERSHIP_CREATED',
  MEMBERSHIP_UPDATED: 'EVENT_MEMBERSHIP_UPDATED',
  MEMBERSHIP_DEACTIVATED: 'EVENT_MEMBERSHIP_DEACTIVATED',
  MEMBERSHIP_REACTIVATED: 'EVENT_MEMBERSHIP_REACTIVATED',

  // Scorekeeper sport assignments (FR-13.3 / PERM-ACC-02)
  SCOREKEEPER_SPORT_ASSIGNED: 'SCOREKEEPER_SPORT_ASSIGNED',
  SCOREKEEPER_SPORTS_SYNCED: 'SCOREKEEPER_SPORTS_SYNCED',
  SCOREKEEPER_SPORT_REVOKED: 'SCOREKEEPER_SPORT_REVOKED',

  // Security denials (DEC-SEC-001 / AC-FR-33 / AC-SEC-05)
  SECURITY_ESCALATION_DENIED: 'SECURITY_USER_ESCALATION_DENIED',
  SECURITY_CROSS_TENANT_DENIED: 'SECURITY_CROSS_TENANT_USER_DENIED',
} as const;

export type UserAuditAction = (typeof USER_AUDIT_ACTIONS)[keyof typeof USER_AUDIT_ACTIONS];
