import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { authenticator } from 'otplib';
import type { ApiEnv } from '../../../config/env.schema';
import { RedisService } from '../../../infrastructure/redis/redis.service';
import { AUTH_LIMITS, AUTH_REDIS_KEYS } from '../constants/auth.constants';

const ENCRYPTED_PREFIX = 'enc:v1:';

/**
 * TOTP Multi-Factor Authentication Service (DEC-SEC-004, AC-SEC-03).
 * Encrypts TOTP secrets at rest with AES-256-GCM and guards against code replay via Redis.
 */
@Injectable()
export class MfaService {
  private readonly totp = authenticator.clone({ window: 1 });
  private readonly issuer: string;
  private readonly encryptionKey: Buffer;

  constructor(
    private readonly configService: ConfigService<ApiEnv, true>,
    private readonly redis: RedisService,
  ) {
    this.issuer = this.configService.get('MFA_ISSUER', { infer: true });
    const rawKeyMaterial =
      this.configService.get('MFA_ENCRYPTION_KEY', { infer: true }) ??
      this.configService.get('JWT_ACCESS_SECRET', { infer: true });
    this.encryptionKey = createHash('sha256')
      .update(`versport-mfa-secret-key:${rawKeyMaterial}`)
      .digest();
  }

  getIssuer(): string {
    return this.issuer;
  }

  generateSecret(accountLabel: string): { secret: string; otpauthUrl: string; issuer: string } {
    const secret = this.totp.generateSecret(20);
    const otpauthUrl = this.totp.keyuri(accountLabel, this.issuer, secret);
    return { secret, otpauthUrl, issuer: this.issuer };
  }

  encryptSecret(plainSecret: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.encryptionKey, iv);
    const ciphertext = Buffer.concat([cipher.update(plainSecret, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${ENCRYPTED_PREFIX}${iv.toString('base64url')}.${authTag.toString('base64url')}.${ciphertext.toString('base64url')}`;
  }

  decryptSecret(storedSecret: string): string {
    if (!storedSecret.startsWith(ENCRYPTED_PREFIX)) {
      return storedSecret;
    }
    const payload = storedSecret.slice(ENCRYPTED_PREFIX.length);
    const parts = payload.split('.');
    if (parts.length !== 3) {
      throw new Error('Malformed encrypted MFA secret');
    }
    const [ivB64, tagB64, cipherB64] = parts as [string, string, string];
    const iv = Buffer.from(ivB64, 'base64url');
    const authTag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(cipherB64, 'base64url');

    const decipher = createDecipheriv('aes-256-gcm', this.encryptionKey, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString('utf8');
  }

  verifyRawCode(plainSecret: string, code: string): boolean {
    const normalized = code.trim();
    if (!/^\d{6}$/.test(normalized)) {
      return false;
    }
    return this.totp.verify({ token: normalized, secret: plainSecret });
  }

  /**
   * Verifies a user's TOTP code against their encrypted stored secret and enforces
   * single-use replay prevention within the active TOTP window.
   */
  async verifyUserCode(userId: string, storedSecret: string, code: string): Promise<boolean> {
    let plainSecret: string;
    try {
      plainSecret = this.decryptSecret(storedSecret);
    } catch {
      return false;
    }

    const normalized = code.trim();
    if (!this.verifyRawCode(plainSecret, normalized)) {
      return false;
    }

    // Prevent replay of the exact same 6-digit TOTP code within the 90s drift window
    try {
      const replayKey = AUTH_REDIS_KEYS.MFA_REPLAY(userId, normalized);
      const acquired = await this.redis.setNx(
        replayKey,
        '1',
        AUTH_LIMITS.MFA_REPLAY_GUARD_TTL_SECONDS,
      );
      if (!acquired) {
        return false;
      }
    } catch {
      // If Redis is temporarily unreachable, fail-open only for replay dedup since TOTP itself passed
    }

    return true;
  }

  async storePendingSetup(userId: string, plainSecret: string): Promise<void> {
    const encrypted = this.encryptSecret(plainSecret);
    await this.redis.set(
      AUTH_REDIS_KEYS.MFA_SETUP(userId),
      encrypted,
      AUTH_LIMITS.MFA_SETUP_TTL_SECONDS,
    );
  }

  async getPendingSetup(userId: string): Promise<string | null> {
    const encrypted = await this.redis.get(AUTH_REDIS_KEYS.MFA_SETUP(userId));
    if (!encrypted) return null;
    try {
      return this.decryptSecret(encrypted);
    } catch {
      return null;
    }
  }

  async clearPendingSetup(userId: string): Promise<void> {
    await this.redis.del(AUTH_REDIS_KEYS.MFA_SETUP(userId));
  }
}
