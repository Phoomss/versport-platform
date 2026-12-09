import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { MetricsService } from './metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http' || !this.metricsService.isEnabled) {
      return next.handle();
    }

    const startedAt = process.hrtime.bigint();
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const record = (statusCode: number): void => {
      const durationSec = Number(process.hrtime.bigint() - startedAt) / 1e9;
      const routePath =
        (request.route as { path?: string } | undefined)?.path ?? request.path ?? 'unknown';
      this.metricsService.recordHttpRequest(request.method, routePath, statusCode, durationSec);
    };

    return next.handle().pipe(
      tap({
        next: () => record(response.statusCode),
        error: (err: { getStatus?: () => number }) => {
          const status = typeof err?.getStatus === 'function' ? err.getStatus() : 500;
          record(status);
        },
      }),
    );
  }
}
