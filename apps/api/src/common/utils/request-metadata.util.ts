import type { Request } from 'express';

export interface RequestMetadata {
  ipAddress: string;
  userAgent: string | null;
}

/**
 * Extracts client IP (first X-Forwarded-For hop or socket address) and User-Agent
 * for append-only `audit_logs` records.
 */
export function extractRequestMetadata(request: Request): RequestMetadata {
  const forwardedFor = request.headers['x-forwarded-for'];
  const forwardedIp =
    typeof forwardedFor === 'string'
      ? forwardedFor.split(',')[0]?.trim()
      : Array.isArray(forwardedFor)
        ? forwardedFor[0]?.trim()
        : undefined;

  const ipAddress = forwardedIp || request.ip || request.socket?.remoteAddress || '127.0.0.1';
  const userAgent =
    typeof request.headers['user-agent'] === 'string' ? request.headers['user-agent'] : null;

  return { ipAddress, userAgent };
}

/**
 * Normalizes an IP header string into a clean PostgreSQL `INET`-safe value.
 */
export function normalizeIpAddress(rawIp?: string): string | null {
  if (!rawIp) return null;
  const candidate = rawIp.split(',')[0]?.trim() ?? '';
  if (!candidate) return null;
  const normalized = candidate.startsWith('::ffff:') ? candidate.slice(7) : candidate;
  if (/^[0-9a-fA-F:.]{2,45}$/.test(normalized)) {
    return normalized;
  }
  return null;
}
