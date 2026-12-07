import { Global, Module } from '@nestjs/common';

/**
 * Single Redis 7+ instance serving 4 roles (SRS-IF-SW-02 / CR-001):
 * 1) Real-time Socket.IO Pub/Sub (@socket.io/redis-adapter)
 * 2) Medal/Standings Cache + Invalidation
 * 3) Rate Limiting (@nestjs/throttler) + Token Revocation
 * 4) BullMQ Job Queue Producer
 */
@Global()
@Module({})
export class RedisModule {}
