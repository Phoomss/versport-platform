import { ConflictException, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { Prisma, type TransactionClient } from '@versport/database';
import { ERROR_CODES } from '@versport/shared';
import { createHash } from 'node:crypto';
import type { Request } from 'express';
import { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';

export const DEFAULT_IDEMPOTENCY_TTL_SECONDS = 24 * 60 * 60; // 24 hours per RULE-04 / DEC-TECH-003

export interface IdempotencyExecutionInput {
  userId: string;
  eventId?: string | null;
  clientRequestId: string;
  endpoint: string;
  payload: unknown;
  ttlSeconds?: number;
}

export interface IdempotencyHandlerResult<T> {
  statusCode: number;
  body: T;
}

export interface IdempotencyExecutionOutput<T> {
  replayed: boolean;
  statusCode: number;
  body: T;
}

/**
 * Extracts `Idempotency-Key` from HTTP headers or falls back to `client_request_id` in request body.
 */
export function extractIdempotencyKey(request: Request, body?: unknown): string | null {
  const headerVal = request.headers['idempotency-key'];
  if (typeof headerVal === 'string' && headerVal.trim().length > 0) {
    return headerVal.trim();
  }
  if (Array.isArray(headerVal) && headerVal[0]?.trim()) {
    return headerVal[0].trim();
  }
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const candidate = (body as Record<string, unknown>).client_request_id;
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return null;
}

/**
 * Idempotency Service (RULE-04, SRS-IF-API-03, SRS-ERR-06, DEC-TECH-003).
 *
 * Prevents duplicate submissions from offline PWA queues or retries by keying on
 * `(user_id, client_request_id)` with a 24-hour TTL and SHA-256 request payload verification.
 */
@Injectable()
export class IdempotencyService {
  constructor(private readonly prisma: TenantPrismaService) {}

  computeRequestHash(payload: unknown): string {
    const canonical = this.canonicalize(payload);
    return createHash('sha256').update(canonical).digest('hex');
  }

  async execute<T>(
    input: IdempotencyExecutionInput,
    handler: () => Promise<IdempotencyHandlerResult<T>>,
  ): Promise<IdempotencyExecutionOutput<T>> {
    const key = input.clientRequestId.trim();
    if (!key || key.length > 128) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Idempotency-Key must be between 1 and 128 characters',
        details: [{ field: 'Idempotency-Key', message: 'Invalid length' }],
      });
    }

    const requestHash = this.computeRequestHash(input.payload);
    const ttlSeconds = input.ttlSeconds ?? DEFAULT_IDEMPOTENCY_TTL_SECONDS;
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlSeconds * 1000);

    // 1. Check for existing non-expired record (scoped to tenant RLS when eventId is provided)
    const existing = await this.withScope(input.eventId, (db) =>
      db.idempotencyKey.findUnique({
        where: {
          userId_clientRequestId: {
            userId: input.userId,
            clientRequestId: key,
          },
        },
      }),
    );

    if (existing) {
      if (existing.expiresAt > now) {
        return this.resolveExistingRecord<T>(existing, input.endpoint, requestHash);
      }
      // Expired key — clean up before reserving fresh entry
      await this.withScope(input.eventId, (db) =>
        db.idempotencyKey.delete({ where: { id: existing.id } }),
      ).catch(() => undefined);
    }

    // 2. Reserve key atomically before running handler
    let reservationId: string;
    try {
      const created = await this.withScope(input.eventId, (db) =>
        db.idempotencyKey.create({
          data: {
            eventId: input.eventId ?? null,
            userId: input.userId,
            clientRequestId: key,
            endpoint: input.endpoint,
            requestHash,
            responseStatus: null,
            responseBody: Prisma.JsonNull,
            expiresAt,
          },
        }),
      );
      reservationId = created.id;
    } catch (error) {
      if (this.isUniqueConstraintError(error)) {
        const raced = await this.withScope(input.eventId, (db) =>
          db.idempotencyKey.findUnique({
            where: {
              userId_clientRequestId: {
                userId: input.userId,
                clientRequestId: key,
              },
            },
          }),
        );
        if (raced) {
          return this.resolveExistingRecord<T>(raced, input.endpoint, requestHash);
        }
      }
      throw error;
    }

    // 3. Execute handler; release reservation if handler fails so caller can safely retry
    try {
      const result = await handler();

      await this.withScope(input.eventId, (db) =>
        db.idempotencyKey.update({
          where: { id: reservationId },
          data: {
            responseStatus: result.statusCode,
            responseBody: result.body as Prisma.InputJsonValue,
          },
        }),
      );

      return {
        replayed: false,
        statusCode: result.statusCode,
        body: result.body,
      };
    } catch (error) {
      await this.withScope(input.eventId, (db) =>
        db.idempotencyKey.delete({ where: { id: reservationId } }),
      ).catch(() => undefined);
      throw error;
    }
  }

  /**
   * Executes idempotency table operations within tenant RLS context when `eventId` is present
   * (`idempotency_keys` uses dual-scope PostgreSQL FORCE RLS: tenant rows require `app.current_event_id`).
   */
  private withScope<R>(
    eventId: string | null | undefined,
    fn: (db: Pick<TransactionClient, 'idempotencyKey'>) => Promise<R>,
  ): Promise<R> {
    if (eventId && typeof this.prisma.withTenant === 'function') {
      return this.prisma.withTenant(eventId, (tx) => fn(tx));
    }
    return fn(this.prisma.platform);
  }

  private resolveExistingRecord<T>(
    existing: {
      endpoint: string;
      requestHash: string;
      responseStatus: number | null;
      responseBody: Prisma.JsonValue | null;
    },
    endpoint: string,
    requestHash: string,
  ): IdempotencyExecutionOutput<T> {
    if (existing.endpoint !== endpoint || existing.requestHash !== requestHash) {
      throw new ConflictException({
        code: ERROR_CODES.IDEMPOTENCY_CONFLICT,
        message: 'Idempotency-Key was already used with a different request payload or endpoint',
      });
    }

    if (existing.responseStatus === null) {
      throw new ConflictException({
        code: ERROR_CODES.IDEMPOTENCY_CONFLICT,
        message: 'A request with this Idempotency-Key is currently being processed',
      });
    }

    return {
      replayed: true,
      statusCode: existing.responseStatus,
      body: existing.responseBody as T,
    };
  }

  private canonicalize(value: unknown): string {
    if (value === null || value === undefined) {
      return 'null';
    }
    if (typeof value !== 'object') {
      return JSON.stringify(value);
    }
    if (value instanceof Date) {
      return JSON.stringify(value.toISOString());
    }
    if (Array.isArray(value)) {
      return `[${value.map((item) => this.canonicalize(item)).join(',')}]`;
    }
    const obj = value as Record<string, unknown>;
    const sortedKeys = Object.keys(obj).sort();
    const pairs = sortedKeys
      .filter((k) => obj[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${this.canonicalize(obj[k])}`);
    return `{${pairs.join(',')}}`;
  }

  private isUniqueConstraintError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: string }).code === 'P2002'
    );
  }
}
