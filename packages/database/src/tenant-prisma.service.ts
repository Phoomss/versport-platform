import { Prisma, PrismaClient } from '@prisma/client';

export type TransactionClient = Prisma.TransactionClient;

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
    options?: { maxWait?: number; timeout?: number; isolationLevel?: Prisma.TransactionIsolationLevel },
  ): Promise<T> {
    if (!eventId) {
      throw new Error('TenantPrismaClient.withTenant requires a non-empty eventId');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.current_event_id', ${eventId}, true)`;
      return fn(tx);
    }, options);
  }

  /**
   * Access raw PrismaClient ONLY for platform-level tables (users, refresh_tokens, events lookup).
   */
  get platform(): PrismaClient {
    return this.prisma;
  }
}
