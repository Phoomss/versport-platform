import { Injectable } from '@nestjs/common';
import { HealthIndicatorResult, HealthIndicatorService } from '@nestjs/terminus';
import { TenantPrismaService } from './tenant-prisma.service';

/**
 * Terminus Health Indicator for PostgreSQL connectivity via TenantPrismaService.
 */
@Injectable()
export class DatabaseHealthIndicator {
  constructor(
    private readonly healthIndicatorService: HealthIndicatorService,
    private readonly tenantPrisma: TenantPrismaService,
  ) {}

  async isHealthy(key = 'database'): Promise<HealthIndicatorResult> {
    const indicator = this.healthIndicatorService.check(key);
    try {
      await this.tenantPrisma.ping();
      return indicator.up();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Database connection failed';
      return indicator.down({ message });
    }
  }
}
