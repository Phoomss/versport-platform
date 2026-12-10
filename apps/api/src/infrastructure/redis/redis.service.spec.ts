import { ConfigService } from '@nestjs/config';
import { validateApiEnv } from '../../config/env.schema';
import { RedisService } from './redis.service';

describe('Config & RedisService', () => {
  describe('validateApiEnv', () => {
    it('parses valid environment config and normalizes COOKIE_SECURE', () => {
      const env = validateApiEnv({
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/versport',
        REDIS_URL: 'redis://localhost:6379/0',
        JWT_ACCESS_SECRET: 'access-secret-at-least-16-chars',
        JWT_REFRESH_SECRET: 'refresh-secret-at-least-16-chars',
        E_ID_JWT_SECRET: 'eid-secret-at-least-16-chars',
        COOKIE_SECURE: 'true',
      });

      expect(env.API_PORT).toBe(4000);
      expect(env.COOKIE_SECURE).toBe(true);
      expect(env.COOKIE_SAME_SITE).toBe('lax');
      expect(env.MFA_ISSUER).toBe('Versport');
    });

    it('accepts boolean COOKIE_SECURE directly', () => {
      const env = validateApiEnv({
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/versport',
        REDIS_URL: 'redis://localhost:6379/0',
        JWT_ACCESS_SECRET: 'access-secret-at-least-16-chars',
        JWT_REFRESH_SECRET: 'refresh-secret-at-least-16-chars',
        E_ID_JWT_SECRET: 'eid-secret-at-least-16-chars',
        COOKIE_SECURE: false,
      });

      expect(env.COOKIE_SECURE).toBe(false);
    });
  });

  describe('RedisService', () => {
    it('delegates key operations and windowed counters to underlying ioredis client', async () => {
      const config = new ConfigService({
        REDIS_URL: 'redis://localhost:6379/0',
      });
      const service = new RedisService(config as never);
      const client = service.rawClient;

      jest.spyOn(client, 'ping').mockResolvedValue('PONG');
      jest.spyOn(client, 'get').mockResolvedValue('val');
      jest.spyOn(client, 'set').mockResolvedValue('OK');
      jest.spyOn(client, 'getdel').mockResolvedValue('once');
      jest.spyOn(client, 'del').mockResolvedValue(1);
      jest.spyOn(client, 'incr').mockResolvedValueOnce(1).mockResolvedValueOnce(2);
      jest.spyOn(client, 'expire').mockResolvedValue(1);
      jest.spyOn(client, 'ttl').mockResolvedValue(42);
      jest.spyOn(client, 'quit').mockResolvedValue('OK');

      await expect(service.ping()).resolves.toBe('PONG');
      await expect(service.get('k')).resolves.toBe('val');
      await expect(service.set('k', 'v')).resolves.toBe('OK');
      await expect(service.set('k', 'v', 60)).resolves.toBe('OK');
      await expect(service.setNx('k', 'v', 60)).resolves.toBe(true);
      await expect(service.getdel('k')).resolves.toBe('once');
      await expect(service.del()).resolves.toBe(0);
      await expect(service.del('k')).resolves.toBe(1);
      await expect(service.ttl('k')).resolves.toBe(42);

      await expect(service.incrementWithWindow('rl:k', 900)).resolves.toEqual({
        count: 1,
        ttlSeconds: 900,
      });
      await expect(service.incrementWithWindow('rl:k', 900)).resolves.toEqual({
        count: 2,
        ttlSeconds: 42,
      });

      await service.onModuleDestroy();
    });
  });
});
