import {
  Controller,
  Get,
  Headers,
  NotFoundException,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiExcludeEndpoint, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ERROR_CODES } from '@versport/shared';
import { timingSafeEqual } from 'node:crypto';
import type { Response } from 'express';
import { Public } from '../../common/decorators';
import type { ApiEnv } from '../../config/env.schema';
import { MetricsService } from './metrics.service';

/**
 * Prometheus Scrape Endpoint (`/metrics` — SRS-IF-API-05, NFR-11).
 * Optionally protected by `METRICS_TOKEN` Bearer header in production.
 */
@ApiTags('Metrics')
@Public()
@SkipThrottle()
@Controller('metrics')
export class MetricsController {
  private readonly metricsToken: string | undefined;

  constructor(
    private readonly metricsService: MetricsService,
    private readonly configService: ConfigService<ApiEnv, true>,
  ) {
    this.metricsToken = this.configService.get('METRICS_TOKEN', { infer: true });
  }

  @Get()
  @ApiExcludeEndpoint()
  async scrape(
    @Headers('authorization') authHeader: string | undefined,
    @Res() response: Response,
  ): Promise<void> {
    if (!this.metricsService.isEnabled) {
      throw new NotFoundException({
        code: 'METRICS_DISABLED',
        message: 'Prometheus metrics endpoint is disabled',
      });
    }

    if (this.metricsToken) {
      const provided = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const expectedBuf = Buffer.from(this.metricsToken, 'utf8');
      const providedBuf = Buffer.from(provided, 'utf8');
      const isMatch =
        expectedBuf.length === providedBuf.length && timingSafeEqual(expectedBuf, providedBuf);

      if (!isMatch) {
        throw new UnauthorizedException({
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Invalid metrics scrape token',
        });
      }
    }

    const payload = await this.metricsService.getMetrics();
    response.setHeader('Content-Type', this.metricsService.contentType);
    response.status(200).send(payload);
  }
}
