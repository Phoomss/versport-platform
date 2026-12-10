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

export type LoginOutcome =
  { kind: 'authenticated'; grant: SessionGrant } | { kind: 'mfa'; mfaToken: string };

// View-facing methods. A real transport still requires FE-OPEN-02/04 approval.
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
}

export function validPassword(value: string) {
  return value.length <= 128 && value.trim().length >= 10;
}

export function validTotp(value: string) {
  return /^\d{6}$/.test(value);
}
