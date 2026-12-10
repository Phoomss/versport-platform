import { Global, Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { RedisHealthIndicator } from './redis-health.indicator';
import { RedisThrottlerStorage } from './redis-throttler.storage';
import { RedisService } from './redis.service';

/**
 * Single Redis 7+ instance serving 4 roles (SRS-IF-SW-02 / CR-001):
 * 1) Real-time Socket.IO Pub/Sub (@socket.io/redis-adapter)
 * 2) Medal/Standings Cache + Invalidation
 * 3) Rate Limiting (@nestjs/throttler) + Token Revocation / One-Time Tokens
 * 4) BullMQ Job Queue Producer
 */
@Global()
@Module({
  imports: [TerminusModule],
  providers: [RedisService, RedisHealthIndicator, RedisThrottlerStorage],
  exports: [RedisService, RedisHealthIndicator, RedisThrottlerStorage],
})
export class RedisModule {}
