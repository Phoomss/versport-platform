import { Prisma, PrismaClient } from '@prisma/client';

export type TransactionClient = Prisma.TransactionClient;

export interface TenantTransactionOptions {
  maxWait?: number;
  timeout?: number;
  isolationLevel?: Prisma.TransactionIsolationLevel;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Architectural Guardrail #3 (CR-001 / DEC-DB-001 Option A / DEC-SEC-006):
 * Wraps Prisma interactive `$transaction` and executes
 * `SELECT set_config('app.current_event_id', eventId, true)` (equivalent to SET LOCAL)
 * on every tenant-scoped operation so PostgreSQL RLS is enforced atomically.
 */
export class TenantPrismaClient {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Executes a callback inside an ACID transaction scoped to a single `eventId`.
   * PostgreSQL RLS uses `app.current_event_id` for the duration of this transaction only.
   */
  async withTenant<T>(
    eventId: string,
    fn: (tx: TransactionClient) => Promise<T>,
    options?: TenantTransactionOptions,
  ): Promise<T> {
    if (!eventId || !UUID_REGEX.test(eventId)) {
      throw new Error('TenantPrismaClient.withTenant requires a valid UUID eventId');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_event_id', ${eventId}, true)`;
      return fn(tx);
    }, options);
  }

  /**
   * Executes a lightweight database connectivity check (`SELECT 1`).
   */
  async ping(): Promise<boolean> {
    await this.prisma.$queryRaw`SELECT 1`;
    return true;
  }

  /**
   * Access raw PrismaClient ONLY for platform-level tables
   * (`users`, `refresh_tokens`, `events` lookup, platform rows in `audit_logs` / `idempotency_keys`).
   */
  get platform(): PrismaClient {
    return this.prisma;
  }
}
