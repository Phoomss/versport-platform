import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { HealthCheck, HealthCheckResult, HealthCheckService } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../../common/decorators';
import { DatabaseHealthIndicator } from '../database/database-health.indicator';
import { RedisHealthIndicator } from '../redis/redis-health.indicator';

/**
 * Health & Readiness Probe (SRS-IF-API-05 / NFR-08 / NFR-11)
 * Verifies PostgreSQL and Redis 7+ connectivity via @nestjs/terminus.
 */
@ApiTags('Health')
@Public()
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly databaseHealth: DatabaseHealthIndicator,
    private readonly redisHealth: RedisHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Check API liveness and PostgreSQL/Redis readiness (SRS-IF-API-05)' })
  @ApiResponse({ status: 200, description: 'All backing services are healthy' })
  @ApiResponse({ status: 503, description: 'One or more backing services are degraded' })
  check(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.databaseHealth.isHealthy('database'),
      () => this.redisHealth.isHealthy('redis'),
    ]);
  }
}
