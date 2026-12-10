import type { Response } from 'express';

/**
 * Enforces strict private no-store cache headers on protected API responses
 * (VERSPORT_FE_SPEC.md / OWASP session & PII cache protection).
 */
export function applyNoStoreHeaders(response: Response): void {
  response.setHeader('Cache-Control', 'private, no-store');
  response.setHeader('Pragma', 'no-cache');
}
