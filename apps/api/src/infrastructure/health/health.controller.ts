import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckResult, HealthCheckService } from '@nestjs/terminus';
import { Public } from '../../common/decorators';
import { DatabaseHealthIndicator } from '../database/database-health.indicator';

/**
 * Health & Readiness Probe (SRS-IF-API-05 / NFR-11)
 * Verifies PostgreSQL database connectivity via @nestjs/terminus.
 */
@Public()
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly databaseHealth: DatabaseHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check(): Promise<HealthCheckResult> {
    return this.health.check([() => this.databaseHealth.isHealthy('database')]);
  }
}
