export interface JwtAccessPayload {
  sub: string;
  username: string;
  email: string;
  isSuperAdmin: boolean;
  jti: string;
  iatMs: number;
  type: 'access';
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isSuperAdmin: boolean;
  isActive: boolean;
  mfaEnabled: boolean;
  mustChangePassword: boolean;
  jti: string;
  iatMs: number;
}

export interface UserAuthCacheState {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isSuperAdmin: boolean;
  isActive: boolean;
  mfaEnabled: boolean;
  mustChangePassword: boolean;
  /**
   * Any access token issued strictly before this epoch ms is treated as revoked.
   */
  tokenValidAfterMs: number;
}

export interface AuthUserProfile {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isSuperAdmin: boolean;
  isActive: boolean;
  mfaEnabled: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  passwordChangedAt: string | null;
}

export interface AuthSessionResponse {
  mfaRequired?: false;
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  csrfToken: string;
  user: AuthUserProfile;
}

export interface MfaChallengeResponse {
  mfaRequired: true;
  mfaToken: string;
  expiresIn: number;
}

export type LoginResult =
  | {
      kind: 'authenticated';
      response: AuthSessionResponse;
      refreshToken: string;
      refreshMaxAgeMs: number;
      csrfToken: string;
    }
  | {
      kind: 'mfa_required';
      response: MfaChallengeResponse;
    };

export interface RefreshResult {
  response: AuthSessionResponse;
  refreshToken: string;
  refreshMaxAgeMs: number;
  csrfToken: string;
}

export interface AuthRequestMetadata {
  ipAddress: string;
  userAgent: string | null;
}

export interface MfaSetupResponse {
  secret: string;
  otpauthUrl: string;
  issuer: string;
  expiresIn: number;
}
