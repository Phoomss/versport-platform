import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { IdempotencyModule } from './common/idempotency/idempotency.module';
import { type ApiEnv, validateApiEnv } from './config/env.schema';
import { DatabaseModule } from './infrastructure/database/database.module';
import { HealthModule } from './infrastructure/health/health.module';
import { MetricsModule } from './infrastructure/metrics/metrics.module';
import { buildPinoHttpConfig } from './infrastructure/observability/pino.config';
import { QueueModule } from './infrastructure/queue/queue.module';
import { RedisThrottlerStorage } from './infrastructure/redis/redis-throttler.storage';
import { RedisModule } from './infrastructure/redis/redis.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { CompetitionModule } from './modules/competition/competition.module';
import { DisputesModule } from './modules/disputes/disputes.module';
import { EntriesModule } from './modules/entries/entries.module';
import { EventsModule } from './modules/events/events.module';
import { MatchesScoringModule } from './modules/matches-scoring/matches-scoring.module';
import { NewsMediaModule } from './modules/news-media/news-media.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { PlacementsCertificatesModule } from './modules/placements-certificates/placements-certificates.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { SportsDivisionsModule } from './modules/sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from './modules/teams-athletes/teams-athletes.module';
import { TenantContextModule } from './modules/tenant-context/tenant-context.module';
import { UsersModule } from './modules/users/users.module';
import { VenuesModule } from './modules/venues/venues.module';

/**
 * Root Application Module — NestJS Modular Monolith (SRS v1.1.0 §2.4)
 * Enforces strict boundaries across Domain Modules (communicate via exported Public Services only).
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      validate: validateApiEnv,
    }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService<ApiEnv, true>) =>
        buildPinoHttpConfig(
          configService.get('NODE_ENV', { infer: true }),
          configService.get('LOG_LEVEL', { infer: true }),
        ),
    }),
    // Infrastructure
    DatabaseModule,
    RedisModule,
    StorageModule,
    QueueModule,
    IdempotencyModule,
    MetricsModule,
    HealthModule,
    ThrottlerModule.forRootAsync({
      inject: [ConfigService, RedisThrottlerStorage],
      useFactory: (
        configService: ConfigService<ApiEnv, true>,
        redisStorage: RedisThrottlerStorage,
      ) => ({
        throttlers: [
          {
            name: 'default',
            ttl: configService.get('THROTTLE_TTL_MS', { infer: true }),
            limit: configService.get('THROTTLE_LIMIT', { infer: true }),
          },
        ],
        storage: redisStorage,
      }),
    }),
    // Domain Modules (SRS 02 §2.4)
    AuditModule,
    AuthModule,
    TenantContextModule,
    UsersModule,
    EventsModule,
    VenuesModule,
    SportsDivisionsModule,
    TeamsAthletesModule,
    EntriesModule,
    MatchesScoringModule,
    CompetitionModule,
    RealtimeModule,
    NotificationsModule,
    DisputesModule,
    PlacementsCertificatesModule,
    NewsMediaModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
