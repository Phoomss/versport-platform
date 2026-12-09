import { Injectable } from '@nestjs/common';
import { HealthIndicatorResult, HealthIndicatorService } from '@nestjs/terminus';
import { RedisService } from './redis.service';

/**
 * Terminus Health Indicator for Redis 7+ connectivity (SRS-IF-API-05 / NFR-11).
 */
@Injectable()
export class RedisHealthIndicator {
  constructor(
    private readonly healthIndicatorService: HealthIndicatorService,
    private readonly redisService: RedisService,
  ) {}

  async isHealthy(key = 'redis'): Promise<HealthIndicatorResult> {
    const indicator = this.healthIndicatorService.check(key);
    try {
      const pong = await this.redisService.ping();
      if (pong !== 'PONG') {
        return indicator.down({ message: `Unexpected Redis ping response: ${pong}` });
      }
      return indicator.up();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Redis connection failed';
      return indicator.down({ message });
    }
  }
}
