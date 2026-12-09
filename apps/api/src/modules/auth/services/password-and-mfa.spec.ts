import { ConfigService } from '@nestjs/config';
import { authenticator } from 'otplib';
import type { RedisService } from '../../../infrastructure/redis/redis.service';
import { MfaService } from './mfa.service';
import { PasswordService } from './password.service';

describe('PasswordService & MfaService', () => {
  describe('PasswordService', () => {
    const service = new PasswordService();

    it('hashes and verifies passwords with Argon2id', async () => {
      const hash = await service.hashPassword('VersportSecure#2026');
      expect(hash).toMatch(/^\$argon2id\$/);
      await expect(service.verifyPassword(hash, 'VersportSecure#2026')).resolves.toBe(true);
      await expect(service.verifyPassword(hash, 'WrongPassword#2026')).resolves.toBe(false);
    });

    it('returns false on malformed password hashes instead of throwing', async () => {
      await expect(service.verifyPassword('not-an-argon2-hash', 'anything')).resolves.toBe(false);
    });

    it('executes dummy verification cleanly for timing-attack defense', async () => {
      await expect(service.verifyDummyPassword('any-candidate')).resolves.toBeUndefined();
    });

    it('enforces >= 10 char password policy (DEC-SEC-004)', () => {
      expect(service.validatePolicy('short99').valid).toBe(false);
      expect(service.validatePolicy('          ').valid).toBe(false);
      expect(service.validatePolicy('a'.repeat(129)).valid).toBe(false);
      expect(service.validatePolicy('ValidPass123!').valid).toBe(true);
    });

    it('generates high-entropy URL-safe tokens and hashes deterministically', () => {
      const tokenA = service.generateSecureToken(32);
      const tokenB = service.generateSecureToken(32);
      expect(tokenA).not.toBe(tokenB);
      expect(tokenA.length).toBeGreaterThanOrEqual(42);
      expect(service.hashToken(tokenA)).toHaveLength(64);
      expect(service.timingSafeEqualStrings(tokenA, tokenA)).toBe(true);
      expect(service.timingSafeEqualStrings(tokenA, tokenB)).toBe(false);
    });

    it('parses duration strings into seconds accurately', () => {
      expect(service.parseDurationToSeconds('15m', 60)).toBe(900);
      expect(service.parseDurationToSeconds('7d', 60)).toBe(604800);
      expect(service.parseDurationToSeconds('2h', 60)).toBe(7200);
      expect(service.parseDurationToSeconds('45s', 60)).toBe(45);
      expect(service.parseDurationToSeconds('120', 60)).toBe(120);
      expect(service.parseDurationToSeconds('invalid', 300)).toBe(300);
    });
  });

  describe('MfaService', () => {
    const store = new Map<string, string>();
    const mockRedis = {
      get: jest.fn(async (key: string) => store.get(key) ?? null),
      set: jest.fn(async (key: string, value: string) => {
        store.set(key, value);
        return 'OK' as const;
      }),
      setNx: jest.fn(async (key: string, value: string) => {
        if (store.has(key)) return false;
        store.set(key, value);
        return true;
      }),
      del: jest.fn(async (...keys: string[]) => {
        let count = 0;
        for (const k of keys) {
          if (store.delete(k)) count += 1;
        }
        return count;
      }),
    } as unknown as RedisService;

    const config = new ConfigService({
      MFA_ISSUER: 'Versport',
      JWT_ACCESS_SECRET: 'test-access-secret-key-minimum-32-chars!!',
    });

    const mfaService = new MfaService(config as never, mockRedis);

    beforeEach(() => {
      store.clear();
    });

    it('generates secret, encrypts/decrypts with AES-256-GCM, and rejects tampered ciphertext', () => {
      const { secret, otpauthUrl, issuer } = mfaService.generateSecret('admin@versport.local');
      expect(issuer).toBe('Versport');
      expect(otpauthUrl).toContain('otpauth://totp/');
      expect(otpauthUrl).toContain('Versport');

      const encrypted = mfaService.encryptSecret(secret);
      expect(encrypted.startsWith('enc:v1:')).toBe(true);
      expect(encrypted).not.toContain(secret);
      expect(mfaService.decryptSecret(encrypted)).toBe(secret);

      const tampered = `${encrypted.slice(0, -2)}AA`;
      expect(() => mfaService.decryptSecret(tampered)).toThrow();
    });

    it('verifies valid TOTP code once and blocks immediate replay within window', async () => {
      const { secret } = mfaService.generateSecret('admin@versport.local');
      const encrypted = mfaService.encryptSecret(secret);
      const validCode = authenticator.generate(secret);

      await expect(mfaService.verifyUserCode('user-1', encrypted, validCode)).resolves.toBe(true);
      // Same code replayed within window must fail
      await expect(mfaService.verifyUserCode('user-1', encrypted, validCode)).resolves.toBe(false);
      // Wrong format must fail
      await expect(mfaService.verifyUserCode('user-1', encrypted, 'abcdef')).resolves.toBe(false);
    });

    it('stores, retrieves, and clears pending MFA setup secrets encrypted in Redis', async () => {
      const { secret } = mfaService.generateSecret('admin@versport.local');
      await mfaService.storePendingSetup('user-2', secret);

      const rawRedisValue = store.get('auth:mfa:setup:user-2');
      expect(rawRedisValue?.startsWith('enc:v1:')).toBe(true);

      await expect(mfaService.getPendingSetup('user-2')).resolves.toBe(secret);
      await mfaService.clearPendingSetup('user-2');
      await expect(mfaService.getPendingSetup('user-2')).resolves.toBeNull();
    });
  });
});
