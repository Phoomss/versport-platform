import { type INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import {
  buildPaginationMeta,
  notificationTypesSchema,
  qualificationConfigV1Schema,
  sanitizeRichHtml,
  scoringConfigV1Schema,
  stripHtmlTags,
} from '@versport/shared';
import request from 'supertest';
import { GlobalExceptionFilter } from '../../common/filters/global-exception.filter';
import { RequestIdInterceptor } from '../../common/interceptors';
import type { ApiEnv } from '../../config/env.schema';
import { DatabaseModule } from '../database/database.module';
import { TenantPrismaService } from '../database/tenant-prisma.service';
import { HealthModule } from '../health/health.module';
import { MetricsModule } from '../metrics/metrics.module';
import { QueueProducerService } from '../queue/queue-producer.service';
import { RedisModule } from '../redis/redis.module';
import { RedisService } from '../redis/redis.service';
import { RedisThrottlerStorage } from '../redis/redis-throttler.storage';
import { redactObsUrl } from './obs-redaction';
import { buildPinoHttpConfig, PINO_REDACT_PATHS } from './pino.config';

describe('Core Infrastructure Observability, Health, Metrics, Throttler & Shared Utils', () => {
  let app: INestApplication;
  let dbHealthy = true;
  let redisHealthy = true;
  let redisCounters: Map<string, { count: number; ttl: number }>;
  let redisStrings: Map<string, string>;

  beforeAll(async () => {
    redisCounters = new Map();
    redisStrings = new Map();

    const mockPrisma = {
      ping: jest.fn(async () => {
        if (!dbHealthy) throw new Error('DB down');
        return true;
      }),
    };

    const mockRedis = {
      ping: jest.fn(async () => {
        if (!redisHealthy) throw new Error('Redis down');
        return 'PONG';
      }),
      incrementWithWindow: jest.fn(async (key: string, windowSeconds: number) => {
        const entry = redisCounters.get(key) ?? { count: 0, ttl: windowSeconds };
        entry.count += 1;
        redisCounters.set(key, entry);
        return { count: entry.count, ttlSeconds: entry.ttl };
      }),
      set: jest.fn(async (key: string, value: string) => {
        redisStrings.set(key, value);
        return 'OK';
      }),
      ttl: jest.fn(async (key: string) => (redisStrings.has(key) ? 30 : -2)),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [
            () => ({
              NODE_ENV: 'test',
              API_PORT: 4000,
              DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
              REDIS_URL: 'redis://localhost:6379/0',
              JWT_ACCESS_SECRET: 'test-access-secret-at-least-32-chars!!',
              JWT_ACCESS_EXPIRES_IN: '15m',
              JWT_REFRESH_SECRET: 'test-refresh-secret-at-least-32-chars!',
              JWT_REFRESH_EXPIRES_IN: '7d',
              E_ID_JWT_SECRET: 'test-eid-secret-at-least-32-chars!!!!',
              APP_BASE_URL: 'http://localhost:3000',
              CORS_ORIGINS: 'http://localhost:3000',
              COOKIE_SECURE: false,
              COOKIE_SAME_SITE: 'lax',
              MFA_ISSUER: 'Versport',
              S3_REGION: 'auto',
              S3_BUCKET_PUBLIC: 'versport-public',
              S3_BUCKET_PRIVATE: 'versport-private',
              S3_FORCE_PATH_STYLE: true,
              LOG_LEVEL: 'info',
              PROMETHEUS_ENABLED: true,
              METRICS_TOKEN: 'scrape-secret-token',
              THROTTLE_TTL_MS: 60000,
              THROTTLE_LIMIT: 120,
            }),
          ],
        }),
        DatabaseModule,
        RedisModule,
        HealthModule,
        MetricsModule,
      ],
    })
      .overrideProvider(TenantPrismaService)
      .useValue(mockPrisma)
      .overrideProvider(RedisService)
      .useValue(mockRedis)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1', { exclude: ['health', 'metrics'] });
    app.useGlobalInterceptors(new RequestIdInterceptor());
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    dbHealthy = true;
    redisHealthy = true;
    redisCounters.clear();
    redisStrings.clear();
  });

  it('redacts OBS paths from HTTP URLs and trace descriptions without changing ordinary routes', () => {
    expect(PINO_REDACT_PATHS).toContain('*.obsOverlayToken');
    expect(redactObsUrl('GET https://example.test/obs/overlay/sample-only?scale=1')).toBe(
      'GET https://example.test/obs/overlay/[REDACTED]?scale=1',
    );
    expect(redactObsUrl('/api/v1/e/demo/matches')).toBe('/api/v1/e/demo/matches');
  });

  it('reports PostgreSQL and Redis status on GET /health (200 healthy, 503 degraded)', async () => {
    const okRes = await request(app.getHttpServer()).get('/health').expect(200);
    expect(okRes.body.status).toBe('ok');
    expect(okRes.body.info.database.status).toBe('up');
    expect(okRes.body.info.redis.status).toBe('up');

    redisHealthy = false;
    const degradedRes = await request(app.getHttpServer()).get('/health').expect(503);
    expect(degradedRes.body.error.code).toBe('HTTP_503');
  });

  it('protects GET /metrics with METRICS_TOKEN and exposes Prometheus histograms/counters', async () => {
    await request(app.getHttpServer()).get('/metrics').expect(401);

    const res = await request(app.getHttpServer())
      .get('/metrics')
      .set('Authorization', 'Bearer scrape-secret-token')
      .expect(200);

    expect(res.text).toContain('versport_http_requests_total');
    expect(res.text).toContain('versport_http_request_duration_seconds');
  });

  it('tracks distributed rate-limit counters and block duration in RedisThrottlerStorage', async () => {
    const storage = app.get(RedisThrottlerStorage);
    const first = await storage.increment('client-ip-1', 60_000, 2, 30_000, 'default');
    expect(first.totalHits).toBe(1);
    expect(first.isBlocked).toBe(false);

    const second = await storage.increment('client-ip-1', 60_000, 2, 30_000, 'default');
    expect(second.totalHits).toBe(2);
    expect(second.isBlocked).toBe(false);

    const third = await storage.increment('client-ip-1', 60_000, 2, 30_000, 'default');
    expect(third.totalHits).toBe(3);
    expect(third.isBlocked).toBe(true);
    expect(third.timeToBlockExpire).toBe(30_000);
  });

  it('configures Pino redaction paths for all secrets and PII headers (NFR-11)', () => {
    expect(PINO_REDACT_PATHS).toContain('req.headers.authorization');
    expect(PINO_REDACT_PATHS).toContain('req.headers.cookie');
    expect(PINO_REDACT_PATHS).toContain('*.password');
    expect(PINO_REDACT_PATHS).toContain('*.mfaSecret');

    const prodConfig = buildPinoHttpConfig('production', 'info');
    expect((prodConfig.pinoHttp as { level: string }).level).toBe('info');
    const testConfig = buildPinoHttpConfig('test', 'debug');
    expect((testConfig.pinoHttp as { level: string }).level).toBe('silent');
  });

  it('skips BullMQ Redis connections cleanly in test environment inside QueueProducerService', async () => {
    const configService = {
      get: jest.fn((key: keyof ApiEnv) =>
        key === 'NODE_ENV' ? 'test' : 'redis://localhost:6379/0',
      ),
    } as unknown as ConfigService<ApiEnv, true>;
    const producer = new QueueProducerService(configService);
    const result = await producer.enqueueEmail('account-activation', {
      to: 'user@versport.local',
      fullName: 'Test User',
      activationUrl: 'http://localhost:3000/activate?token=abc',
      expiresInHours: 24,
    });
    expect(result).toEqual({ jobId: null, skipped: true });
    await producer.onModuleDestroy();
  });

  it('sanitizes XSS payloads and validates shared JSONB/pagination schemas', () => {
    const dirtyHtml =
      '<p onclick="alert(1)">ข่าว<strong>ด่วน</strong></p><script>evil()</script><a href="javascript:alert(1)">bad</a><a href="https://versport.app/news">ok</a><svg onload="alert(1)"></svg>';
    const clean = sanitizeRichHtml(dirtyHtml);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
    expect(clean).not.toContain('<svg');
    expect(clean).toContain('<p>ข่าว<strong>ด่วน</strong></p>');
    expect(clean).toContain('<a href="https://versport.app/news" rel="noopener noreferrer">ok</a>');
    expect(stripHtmlTags(dirtyHtml)).toBe('ข่าว ด่วน bad ok');

    expect(scoringConfigV1Schema.parse({ schema_version: 1 })).toMatchObject({
      win_points: 3,
      draw_points: 1,
      loss_points: 0,
    });
    expect(
      qualificationConfigV1Schema.parse({
        schema_version: 1,
        group_count: 2,
        advance_per_group: 2,
      }),
    ).toMatchObject({ best_third_count: 0 });
    expect(notificationTypesSchema.parse(['match_reminder_15m', 'result_official'])).toHaveLength(
      2,
    );
    expect(buildPaginationMeta(2, 20, 45)).toEqual({
      page: 2,
      limit: 20,
      total: 45,
      totalPages: 3,
    });
  });
});
