import { Injectable } from '@nestjs/common';
import argon2 from 'argon2';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { passwordPolicySchema } from '../dto/auth.schemas';

/**
 * Cryptographic & Password Policy Service (DEC-TECH-001 Argon2id, DEC-SEC-004).
 */
@Injectable()
export class PasswordService {
  private dummyHashPromise: Promise<string> | null = null;

  async hashPassword(plainPassword: string): Promise<string> {
    return argon2.hash(plainPassword, {
      type: argon2.argon2id,
    });
  }

  async verifyPassword(hash: string, plainPassword: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, plainPassword);
    } catch {
      return false;
    }
  }

  /**
   * Executes a dummy Argon2id verification when a login identifier does not exist,
   * reducing timing discrepancies that could enable username/email enumeration.
   */
  async verifyDummyPassword(plainPassword: string): Promise<void> {
    if (!this.dummyHashPromise) {
      this.dummyHashPromise = argon2.hash('versport-dummy-timing-guard-secret', {
        type: argon2.argon2id,
      });
    }
    const dummyHash = await this.dummyHashPromise;
    await this.verifyPassword(dummyHash, plainPassword);
  }

  validatePolicy(plainPassword: string): { valid: boolean; errors: string[] } {
    const result = passwordPolicySchema.safeParse(plainPassword);
    if (result.success) {
      return { valid: true, errors: [] };
    }
    return {
      valid: false,
      errors: result.error.issues.map((issue) => issue.message),
    };
  }

  /**
   * Generates a CSPRNG URL-safe token (default 256-bit / 32 bytes).
   */
  generateSecureToken(byteLength = 32): string {
    return randomBytes(byteLength).toString('base64url');
  }

  /**
   * Computes a SHA-256 hex digest for storing tokens safely at rest.
   */
  hashToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }

  /**
   * Constant-time string comparison (hashes both inputs first to prevent length leakage).
   */
  timingSafeEqualStrings(a: string, b: string): boolean {
    const digestA = createHash('sha256').update(a).digest();
    const digestB = createHash('sha256').update(b).digest();
    return timingSafeEqual(digestA, digestB);
  }

  /**
   * Parses compact duration strings like `15m`, `7d`, `1h`, `900s`, or numeric seconds.
   */
  parseDurationToSeconds(duration: string, fallbackSeconds: number): number {
    const trimmed = duration.trim();
    const match = /^(\d+)([smhd])?$/i.exec(trimmed);
    if (!match) {
      return fallbackSeconds;
    }
    const value = Number(match[1]);
    if (!Number.isFinite(value) || value <= 0) {
      return fallbackSeconds;
    }
    const unit = (match[2] ?? 's').toLowerCase();
    switch (unit) {
      case 's':
        return value;
      case 'm':
        return value * 60;
      case 'h':
        return value * 60 * 60;
      case 'd':
        return value * 60 * 60 * 24;
      default:
        return fallbackSeconds;
    }
  }
}
