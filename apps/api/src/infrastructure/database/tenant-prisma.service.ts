import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient, TenantPrismaClient, type TransactionClient } from '@versport/database';

/**
 * NestJS Injectable wrapper around TenantPrismaClient (Architectural Guardrail #3).
 * Ensures every tenant-scoped transaction sets `app.current_event_id` via SET LOCAL.
 */
@Injectable()
export class TenantPrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly prisma: PrismaClient;
  private readonly tenantClient: TenantPrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
    this.tenantClient = new TenantPrismaClient(this.prisma);
  }

  async onModuleInit(): Promise<void> {
    await this.prisma.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.prisma.$disconnect();
  }

  withTenant<T>(eventId: string, fn: (tx: TransactionClient) => Promise<T>): Promise<T> {
    return this.tenantClient.withTenant(eventId, fn);
  }

  get platform(): PrismaClient {
    return this.tenantClient.platform;
  }
}
