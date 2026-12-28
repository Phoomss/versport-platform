import type { Params } from 'nestjs-pino';
import type { ApiEnv } from '../../config/env.schema';
import { redactObsUrl } from './obs-redaction';

/**
 * Redaction paths enforced across all structured JSON logs (NFR-11, AC-NFR-11).
 * Guarantees zero leakage of bearer tokens, cookies, passwords, MFA secrets, or one-time tokens.
 */
export const PINO_REDACT_PATHS: string[] = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.headers["x-csrf-token"]',
  'res.headers["set-cookie"]',
  '*.password',
  '*.newPassword',
  '*.currentPassword',
  '*.passwordHash',
  '*.password_hash',
  '*.mfaSecret',
  '*.mfa_secret',
  '*.refreshToken',
  '*.refresh_token',
  '*.accessToken',
  '*.access_token',
  '*.token',
  '*.obsOverlayToken',
  '*.secret',
];

export function buildPinoHttpConfig(nodeEnv: ApiEnv['NODE_ENV'], logLevel: string): Params {
  return {
    pinoHttp: {
      level: nodeEnv === 'test' ? 'silent' : logLevel,
      autoLogging: nodeEnv !== 'test',
      redact: {
        paths: PINO_REDACT_PATHS,
        censor: '[REDACTED]',
      },
      customProps: (req) => ({
        request_id: req.headers['x-request-id'] ?? 'unknown',
      }),
      serializers: {
        req(req: {
          id?: string;
          method?: string;
          url?: string;
          headers?: Record<string, unknown>;
        }) {
          return {
            method: req.method,
            url: req.url && redactObsUrl(req.url),
            request_id: req.headers?.['x-request-id'],
          };
        },
      },
    },
  };
}
