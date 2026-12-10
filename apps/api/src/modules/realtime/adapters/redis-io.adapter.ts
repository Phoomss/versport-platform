import { type INestApplicationContext, Logger } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import type { Server, ServerOptions } from 'socket.io';

/**
 * Horizontal-scalable Socket.IO Redis Adapter (FR-07.1, SRS-IF-COM-02, DEC-TECH-002).
 * Uses the single shared Redis 7+ cluster for pub/sub fan-out across API replicas.
 */
export class RedisIoAdapter extends IoAdapter {
  private readonly adapterLogger = new Logger(RedisIoAdapter.name);
  private adapterConstructor: ReturnType<typeof createAdapter> | null = null;
  private pubClient: Redis | null = null;
  private subClient: Redis | null = null;

  constructor(
    app: INestApplicationContext,
    private readonly corsOrigins: string[],
  ) {
    super(app);
  }

  async connectToRedis(redisUrl: string): Promise<void> {
    this.pubClient = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
    });
    this.subClient = this.pubClient.duplicate();

    this.pubClient.on('error', (err) => {
      this.adapterLogger.warn(`Socket.IO Redis pubClient error: ${err.message}`);
    });
    this.subClient.on('error', (err) => {
      this.adapterLogger.warn(`Socket.IO Redis subClient error: ${err.message}`);
    });

    await Promise.all([this.pubClient.connect(), this.subClient.connect()]);
    this.adapterConstructor = createAdapter(this.pubClient, this.subClient);
    this.adapterLogger.log('Socket.IO Redis adapter connected');
  }

  override createIOServer(port: number, options?: ServerOptions): Server {
    const server = super.createIOServer(port, {
      ...options,
      cors: {
        origin: this.corsOrigins.length > 0 ? this.corsOrigins : true,
        credentials: true,
      },
      pingInterval: 25_000,
      pingTimeout: 20_000,
    }) as Server;

    if (this.adapterConstructor) {
      server.adapter(this.adapterConstructor);
    }

    return server;
  }

  async close(): Promise<void> {
    const clients = [this.pubClient, this.subClient].filter((c): c is Redis => c !== null);
    await Promise.all(
      clients.map((client) =>
        client.status !== 'end'
          ? client.quit().catch(() => {
              client.disconnect();
            })
          : Promise.resolve(),
      ),
    );
    this.pubClient = null;
    this.subClient = null;
  }
}
