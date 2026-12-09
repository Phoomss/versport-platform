import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PrismaClient,
  TenantPrismaClient,
  type TenantTransactionOptions,
  type TransactionClient,
} from '@versport/database';

/**
 * Worker Database Service (SRS-IF-SW-01, Guardrail #3).
 * Provides both platform-level Prisma access and tenant-isolated `withTenant` transactions
 * inside the standalone NestJS worker process.
 */
@Injectable()
export class WorkerPrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WorkerPrismaService.name);
  private readonly prisma: PrismaClient;
  private readonly tenantClient: TenantPrismaClient;

  constructor(private readonly configService: ConfigService) {
    const databaseUrl = this.configService.get<string>('DATABASE_URL');
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');

    this.prisma = new PrismaClient({
      ...(databaseUrl ? { datasources: { db: { url: databaseUrl } } } : {}),
      log: nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
    });
    this.tenantClient = new TenantPrismaClient(this.prisma);
  }

  async onModuleInit(): Promise<void> {
    await this.prisma.$connect();
    this.logger.log('Worker connected to PostgreSQL via Prisma');
  }

  async onModuleDestroy(): Promise<void> {
    await this.prisma.$disconnect();
    this.logger.log('Worker disconnected from PostgreSQL');
  }

  withTenant<T>(
    eventId: string,
    fn: (tx: TransactionClient) => Promise<T>,
    options?: TenantTransactionOptions,
  ): Promise<T> {
    return this.tenantClient.withTenant(eventId, fn, options);
  }

  get platform(): PrismaClient {
    return this.tenantClient.platform;
  }
}
