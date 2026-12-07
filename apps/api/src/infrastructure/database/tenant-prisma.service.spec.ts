import { ConfigService } from '@nestjs/config';
import { HealthIndicatorService } from '@nestjs/terminus';
import { TenantPrismaClient, generateUuidV7 } from '@versport/database';
import { DatabaseHealthIndicator } from './database-health.indicator';
import { TenantPrismaService } from './tenant-prisma.service';

describe('Database Infrastructure', () => {
  describe('TenantPrismaClient', () => {
    it('sets app.current_event_id via SET LOCAL inside a transaction for valid UUID', async () => {
      const executeRaw = jest.fn().mockResolvedValue(1);
      const mockTx = { $executeRaw: executeRaw };
      const mockPrisma = {
        $transaction: jest.fn(async (cb: (tx: typeof mockTx) => Promise<unknown>) => cb(mockTx)),
        $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
      };

      const client = new TenantPrismaClient(mockPrisma as never);
      const eventId = generateUuidV7();

      const result = await client.withTenant(eventId, async () => 'ok');

      expect(result).toBe('ok');
      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
      expect(executeRaw).toHaveBeenCalledTimes(1);
    });

    it('rejects empty or non-UUID eventId before starting a transaction', async () => {
      const mockPrisma = { $transaction: jest.fn() };
      const client = new TenantPrismaClient(mockPrisma as never);

      await expect(client.withTenant('', async () => 'nope')).rejects.toThrow(
        'TenantPrismaClient.withTenant requires a valid UUID eventId',
      );
      await expect(client.withTenant('not-a-uuid', async () => 'nope')).rejects.toThrow(
        'TenantPrismaClient.withTenant requires a valid UUID eventId',
      );
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('DatabaseHealthIndicator', () => {
    it('reports up when ping succeeds', async () => {
      const mockTenantPrisma = {
        ping: jest.fn().mockResolvedValue(true),
      } as unknown as TenantPrismaService;

      const indicator = new DatabaseHealthIndicator(
        new HealthIndicatorService(),
        mockTenantPrisma,
      );

      const res = await indicator.isHealthy('database');
      expect(res).toEqual({ database: { status: 'up' } });
    });

    it('reports down when ping fails', async () => {
      const mockTenantPrisma = {
        ping: jest.fn().mockRejectedValue(new Error('Connection refused')),
      } as unknown as TenantPrismaService;

      const indicator = new DatabaseHealthIndicator(
        new HealthIndicatorService(),
        mockTenantPrisma,
      );

      const res = await indicator.isHealthy('database');
      expect(res).toEqual({
        database: { status: 'down', message: 'Connection refused' },
      });
    });
  });

  describe('TenantPrismaService', () => {
    it('initializes with ConfigService DATABASE_URL', () => {
      const config = new ConfigService({
        DATABASE_URL: 'postgresql://versport_app:test@localhost:5432/versport?schema=public',
        NODE_ENV: 'test',
      });

      const service = new TenantPrismaService(config as never);
      expect(service.platform).toBeDefined();
    });
  });
});
