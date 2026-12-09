import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Counter, Histogram, Registry, collectDefaultMetrics } from 'prom-client';
import type { ApiEnv } from '../../config/env.schema';

/**
 * Prometheus Metrics Registry Service (SRS-IF-API-05, NFR-11, DEC-TECH-006).
 * Tracks HTTP latency histograms (for p95/p99 SLA alerting) and request/5xx counts.
 */
@Injectable()
export class MetricsService implements OnModuleInit {
  private readonly registry = new Registry();
  private readonly enabled: boolean;
  private readonly nodeEnv: ApiEnv['NODE_ENV'];
  private readonly httpRequestsTotal: Counter<'method' | 'route' | 'status_code'>;
  private readonly httpRequestDurationSeconds: Histogram<'method' | 'route' | 'status_code'>;

  constructor(private readonly configService: ConfigService<ApiEnv, true>) {
    this.enabled = this.configService.get('PROMETHEUS_ENABLED', { infer: true });
    this.nodeEnv = this.configService.get('NODE_ENV', { infer: true });

    this.httpRequestsTotal = new Counter({
      name: 'versport_http_requests_total',
      help: 'Total number of HTTP requests processed by Versport API',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.registry],
    });

    this.httpRequestDurationSeconds = new Histogram({
      name: 'versport_http_request_duration_seconds',
      help: 'HTTP request latency distribution in seconds (NFR-02 SLA: p95 <= 0.5s)',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
      registers: [this.registry],
    });
  }

  onModuleInit(): void {
    if (this.enabled && this.nodeEnv !== 'test') {
      collectDefaultMetrics({
        register: this.registry,
        prefix: 'versport_api_',
      });
    }
  }

  get isEnabled(): boolean {
    return this.enabled;
  }

  get contentType(): string {
    return this.registry.contentType;
  }

  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    durationSeconds: number,
  ): void {
    if (!this.enabled) return;
    const labels = {
      method: method.toUpperCase(),
      route,
      status_code: String(statusCode),
    };
    this.httpRequestsTotal.inc(labels, 1);
    this.httpRequestDurationSeconds.observe(labels, durationSeconds);
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }
}
