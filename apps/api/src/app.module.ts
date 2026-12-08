import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validateApiEnv } from './config/env.schema';
import { DatabaseModule } from './infrastructure/database/database.module';
import { HealthModule } from './infrastructure/health/health.module';
import { RedisModule } from './infrastructure/redis/redis.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { DisputesModule } from './modules/disputes/disputes.module';
import { EntriesModule } from './modules/entries/entries.module';
import { EventsModule } from './modules/events/events.module';
import { MatchesScoringModule } from './modules/matches-scoring/matches-scoring.module';
import { NewsMediaModule } from './modules/news-media/news-media.module';
import { PlacementsCertificatesModule } from './modules/placements-certificates/placements-certificates.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { SportsDivisionsModule } from './modules/sports-divisions/sports-divisions.module';
import { TeamsAthletesModule } from './modules/teams-athletes/teams-athletes.module';
import { TenantContextModule } from './modules/tenant-context/tenant-context.module';
import { UsersModule } from './modules/users/users.module';
import { VenuesModule } from './modules/venues/venues.module';

/**
 * Root Application Module — NestJS Modular Monolith (SRS v1.1.0 §2.4)
 * Enforces strict boundaries across 13 Domain Modules (communicate via exported Public Services only).
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      validate: validateApiEnv,
    }),
    // Infrastructure
    DatabaseModule,
    RedisModule,
    StorageModule,
    HealthModule,
    // 13 Domain Modules (SRS 02 §2.4)
    AuthModule,
    TenantContextModule,
    UsersModule,
    EventsModule,
    VenuesModule,
    SportsDivisionsModule,
    TeamsAthletesModule,
    EntriesModule,
    MatchesScoringModule,
    RealtimeModule,
    DisputesModule,
    PlacementsCertificatesModule,
    NewsMediaModule,
    AuditModule,
  ],
})
export class AppModule {}
