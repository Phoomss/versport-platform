import type { Session } from '../contracts';

export type AuthCode =
  | 'INVALID_CREDENTIALS'
  | 'RATE_LIMITED'
  | 'LOCKED'
  | 'SUSPENDED'
  | 'INVALID_TOTP'
  | 'LINK_INVALID'
  | 'SESSION_EXPIRED'
  | 'FORBIDDEN'
  | 'PASSWORD_POLICY'
  | 'MFA_ALREADY_ENABLED'
  | 'MFA_NOT_ENABLED'
  | 'MFA_SETUP_NOT_FOUND'
  | 'INVALID_EMAIL'
  | 'INVALID_PROFILE'
  | 'UNAVAILABLE';

export class AuthError extends Error {
  constructor(
    readonly code: AuthCode,
    readonly retryAfterSeconds?: number,
  ) {
    super(code);
    this.name = 'AuthError';
  }
}

export interface SessionGrant {
  profile: Session;
  expiresAt: number;
}

export interface MfaSetup {
  secret: string;
  otpauthUrl: string;
  issuer: string;
  expiresIn: number;
}

export type LoginOutcome =
  { kind: 'authenticated'; grant: SessionGrant } | { kind: 'mfa'; mfaToken: string };

export interface AuthAdapter {
  login(identifier: string, password: string): Promise<LoginOutcome>;
  verifyMfa(mfaToken: string, code: string): Promise<SessionGrant>;
  cancelMfa(): void;
  refresh(): Promise<SessionGrant>;
  revoke(all: boolean): Promise<void>;
  discard(): void;
  forgotPassword(email: string): Promise<void>;
  redeem(action: 'activate' | 'reset', token: string, newPassword: string): Promise<void>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  canBootstrap?(): boolean;
  updateProfile?(fullName: string): Promise<Pick<Session, 'name'>>;
  refreshWorkspaces?(): Promise<
    Pick<
      Session,
      | 'name'
      | 'isActive'
      | 'isSuperAdmin'
      | 'mfaEnabled'
      | 'lastLoginAt'
      | 'passwordChangedAt'
      | 'workspaces'
    >
  >;
  setupMfa?(): Promise<MfaSetup>;
  enableMfa?(code: string): Promise<void>;
  disableMfa?(currentPassword: string, code: string): Promise<void>;
}

export function validPassword(value: string) {
  return value.length <= 128 && value.trim().length >= 10;
}

export function validTotp(value: string) {
  return /^\d{6}$/.test(value);
}
