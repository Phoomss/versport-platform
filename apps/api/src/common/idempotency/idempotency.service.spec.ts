import { ConflictException, UnprocessableEntityException } from '@nestjs/common';
import { generateUuidV7 } from '@versport/database';
import type { Request } from 'express';
import type { TenantPrismaService } from '../../infrastructure/database/tenant-prisma.service';
import { extractIdempotencyKey, IdempotencyService } from './idempotency.service';

interface InMemoryKeyRow {
  id: string;
  eventId: string | null;
  userId: string;
  clientRequestId: string;
  endpoint: string;
  requestHash: string;
  responseStatus: number | null;
  responseBody: unknown;
  expiresAt: Date;
}

describe('IdempotencyService (RULE-04, SRS-ERR-06, DEC-TECH-003)', () => {
  let service: IdempotencyService;
  let rows: Map<string, InMemoryKeyRow>;

  const userId = generateUuidV7();
  const eventId = generateUuidV7();

  beforeEach(() => {
    rows = new Map();
    const compositeKey = (u: string, c: string) => `${u}::${c}`;

    const mockPrisma = {
      platform: {
        idempotencyKey: {
          findUnique: jest.fn(
            async ({
              where,
            }: {
              where: { userId_clientRequestId: { userId: string; clientRequestId: string } };
            }) => {
              const k = compositeKey(
                where.userId_clientRequestId.userId,
                where.userId_clientRequestId.clientRequestId,
              );
              return rows.get(k) ?? null;
            },
          ),
          create: jest.fn(async ({ data }: { data: Omit<InMemoryKeyRow, 'id'> }) => {
            const k = compositeKey(data.userId, data.clientRequestId);
            if (rows.has(k)) {
              const err = new Error('Unique constraint') as Error & { code: string };
              err.code = 'P2002';
              throw err;
            }
            const created: InMemoryKeyRow = { id: generateUuidV7(), ...data };
            rows.set(k, created);
            return created;
          }),
          update: jest.fn(
            async ({
              where,
              data,
            }: {
              where: { id: string };
              data: { responseStatus: number; responseBody: unknown };
            }) => {
              for (const row of rows.values()) {
                if (row.id === where.id) {
                  row.responseStatus = data.responseStatus;
                  row.responseBody = data.responseBody;
                  return row;
                }
              }
              throw new Error('Not found');
            },
          ),
          delete: jest.fn(async ({ where }: { where: { id: string } }) => {
            for (const [k, row] of rows.entries()) {
              if (row.id === where.id) {
                rows.delete(k);
                return row;
              }
            }
            throw new Error('Not found');
          }),
        },
      },
    } as unknown as TenantPrismaService;

    service = new IdempotencyService(mockPrisma);
  });

  it('executes handler once and replays cached response on duplicate request regardless of key order', async () => {
    const handler = jest.fn(async () => ({
      statusCode: 200,
      body: { matchId: 'm-1', version: 2 },
    }));

    const first = await service.execute(
      {
        userId,
        eventId,
        clientRequestId: 'req-001',
        endpoint: 'PATCH /matches/m-1/score',
        payload: { scoreA: 3, scoreB: 1, version: 1 },
      },
      handler,
    );

    expect(first).toEqual({
      replayed: false,
      statusCode: 200,
      body: { matchId: 'm-1', version: 2 },
    });
    expect(handler).toHaveBeenCalledTimes(1);

    // Same payload with keys reordered should hit cache without executing handler
    const second = await service.execute(
      {
        userId,
        eventId,
        clientRequestId: 'req-001',
        endpoint: 'PATCH /matches/m-1/score',
        payload: { version: 1, scoreB: 1, scoreA: 3 },
      },
      handler,
    );

    expect(second).toEqual({
      replayed: true,
      statusCode: 200,
      body: { matchId: 'm-1', version: 2 },
    });
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('throws 409 IDEMPOTENCY_CONFLICT when the same key is reused with a different payload or endpoint', async () => {
    await service.execute(
      {
        userId,
        eventId,
        clientRequestId: 'req-002',
        endpoint: 'PATCH /matches/m-1/score',
        payload: { scoreA: 2 },
      },
      async () => ({ statusCode: 200, body: { ok: true } }),
    );

    await expect(
      service.execute(
        {
          userId,
          eventId,
          clientRequestId: 'req-002',
          endpoint: 'PATCH /matches/m-1/score',
          payload: { scoreA: 99 },
        },
        async () => ({ statusCode: 200, body: { ok: true } }),
      ),
    ).rejects.toThrow(ConflictException);
  });

  it('releases reservation on handler failure so client can retry safely', async () => {
    await expect(
      service.execute(
        {
          userId,
          eventId,
          clientRequestId: 'req-003',
          endpoint: 'POST /matches/m-1/submit',
          payload: { version: 1 },
        },
        async () => {
          throw new Error('Transient DB error');
        },
      ),
    ).rejects.toThrow('Transient DB error');

    expect(rows.size).toBe(0);

    const retry = await service.execute(
      {
        userId,
        eventId,
        clientRequestId: 'req-003',
        endpoint: 'POST /matches/m-1/submit',
        payload: { version: 1 },
      },
      async () => ({ statusCode: 200, body: { submitted: true } }),
    );
    expect(retry.replayed).toBe(false);
    expect(retry.body).toEqual({ submitted: true });
  });

  it('evicts expired keys and rejects invalid key lengths', async () => {
    rows.set(`${userId}::req-expired`, {
      id: generateUuidV7(),
      eventId,
      userId,
      clientRequestId: 'req-expired',
      endpoint: 'PATCH /matches/m-1/score',
      requestHash: 'old-hash',
      responseStatus: 200,
      responseBody: { stale: true },
      expiresAt: new Date(Date.now() - 10_000),
    });

    const fresh = await service.execute(
      {
        userId,
        eventId,
        clientRequestId: 'req-expired',
        endpoint: 'PATCH /matches/m-1/score',
        payload: { scoreA: 5 },
      },
      async () => ({ statusCode: 200, body: { fresh: true } }),
    );
    expect(fresh.replayed).toBe(false);
    expect(fresh.body).toEqual({ fresh: true });

    await expect(
      service.execute(
        {
          userId,
          clientRequestId: '   ',
          endpoint: 'POST /test',
          payload: {},
        },
        async () => ({ statusCode: 200, body: {} }),
      ),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('extracts Idempotency-Key from headers or client_request_id from body', () => {
    const reqWithHeader = {
      headers: { 'idempotency-key': '  hdr-key-1  ' },
    } as unknown as Request;
    expect(extractIdempotencyKey(reqWithHeader, { client_request_id: 'body-key' })).toBe(
      'hdr-key-1',
    );

    const reqWithoutHeader = { headers: {} } as unknown as Request;
    expect(extractIdempotencyKey(reqWithoutHeader, { client_request_id: 'body-key-2' })).toBe(
      'body-key-2',
    );
    expect(extractIdempotencyKey(reqWithoutHeader, {})).toBeNull();
  });
});
