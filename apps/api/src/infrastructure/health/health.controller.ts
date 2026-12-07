import { Controller, Get } from '@nestjs/common';

/**
 * Health & Readiness Probe (SRS-IF-API-05 / NFR-11)
 * TODO (Phase 1): Wire @nestjs/terminus DB + Redis indicators and prom-client /metrics.
 */
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      status: 'ok',
      service: 'versport-api',
      timestamp: new Date().toISOString(),
    };
  }
}
