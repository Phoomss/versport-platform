import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import type { ApiEnv } from '../../config/env.schema';

/**
 * Shared Redis 7+ Client Service (SRS-IF-SW-02 / CR-001).
 * Serves session revocation cache, rate-limit counters, one-time tokens, and BullMQ queues.
 */
@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;

  constructor(private readonly configService: ConfigService<ApiEnv, true>) {
    const redisUrl = this.configService.get('REDIS_URL', { infer: true });

    this.client = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
    });

    this.client.on('error', (err) => {
      this.logger.warn(`Redis connection error: ${err.message}`);
    });
  }

  get rawClient(): Redis {
    return this.client;
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client.status !== 'end') {
      await this.client.quit().catch(() => this.client.disconnect());
    }
  }

  async ping(): Promise<string> {
    return this.client.ping();
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<'OK' | null> {
    if (ttlSeconds !== undefined && ttlSeconds > 0) {
      return this.client.set(key, value, 'EX', ttlSeconds);
    }
    return this.client.set(key, value);
  }

  async setNx(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    const result = await this.client.set(key, value, 'EX', ttlSeconds, 'NX');
    return result === 'OK';
  }

  async getdel(key: string): Promise<string | null> {
    return this.client.getdel(key);
  }

  async del(...keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;
    return this.client.del(...keys);
  }

  /**
   * Atomically increments a counter and sets expiry on the first increment.
   * Returns `{ count, ttlSeconds }`.
   */
  async incrementWithWindow(
    key: string,
    windowSeconds: number,
  ): Promise<{ count: number; ttlSeconds: number }> {
    const count = await this.client.incr(key);
    if (count === 1) {
      await this.client.expire(key, windowSeconds);
      return { count, ttlSeconds: windowSeconds };
    }
    const ttl = await this.client.ttl(key);
    if (ttl < 0) {
      await this.client.expire(key, windowSeconds);
      return { count, ttlSeconds: windowSeconds };
    }
    return { count, ttlSeconds: ttl };
  }

  async ttl(key: string): Promise<number> {
    return this.client.ttl(key);
  }
}
