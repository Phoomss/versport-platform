import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PrismaClient,
  TenantPrismaClient,
  type TenantTransactionOptions,
  type TransactionClient,
} from '@versport/database';
import type { ApiEnv } from '../../config/env.schema';

/**
 * NestJS Injectable wrapper around TenantPrismaClient (Architectural Guardrail #3).
 * Connects via the non-superuser `DATABASE_URL` (`versport_app` — NOBYPASSRLS) and
 * ensures every tenant-scoped transaction sets `app.current_event_id` via SET LOCAL.
 */
@Injectable()
export class TenantPrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TenantPrismaService.name);
  private readonly prisma: PrismaClient;
  private readonly tenantClient: TenantPrismaClient;

  constructor(private readonly configService: ConfigService<ApiEnv, true>) {
    const databaseUrl = this.configService.get('DATABASE_URL', { infer: true });
    const nodeEnv = this.configService.get('NODE_ENV', { infer: true });

    this.prisma = new PrismaClient({
      datasources: {
        db: { url: databaseUrl },
      },
      log: nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
    });
    this.tenantClient = new TenantPrismaClient(this.prisma);
  }

  async onModuleInit(): Promise<void> {
    await this.prisma.$connect();
    this.logger.log('Connected to PostgreSQL via Prisma');
  }

  async onModuleDestroy(): Promise<void> {
    await this.prisma.$disconnect();
    this.logger.log('Disconnected from PostgreSQL');
  }

  withTenant<T>(
    eventId: string,
    fn: (tx: TransactionClient) => Promise<T>,
    options?: TenantTransactionOptions,
  ): Promise<T> {
    return this.tenantClient.withTenant(eventId, fn, options);
  }

  ping(): Promise<boolean> {
    return this.tenantClient.ping();
  }

  get platform(): PrismaClient {
    return this.tenantClient.platform;
  }
}
