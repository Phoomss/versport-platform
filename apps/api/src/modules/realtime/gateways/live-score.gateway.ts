import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import {
  eventRoom,
  matchRoom,
  obsRoom,
  publicAudienceRoom,
} from '../interfaces/realtime.interfaces';
import { LiveStateService } from '../services/live-state.service';
import { RealtimePublisherService } from '../services/realtime-publisher.service';

interface JoinEventPayload {
  slug?: string;
  eventId?: string;
}

interface JoinMatchPayload {
  slug: string;
  matchId: string;
}

interface JoinObsPayload {
  token: string;
}

/**
 * Live Scoreboard & OBS Real-Time Gateway (FR-07.1, FR-07.2, SRS-IF-COM-02, NFR-02).
 *
 * Enforces room-level access verification before joining:
 * - Public event/match rooms verify `event.isPublic === true` & active/archived lifecycle
 * - OBS rooms verify active 256-bit `obsOverlayToken` (revoked on token rotation)
 * - Returns immediate Resync Payload on `join:match` and `join:obs` for reconnect recovery
 */
@WebSocketGateway({
  namespace: '/live',
  cors: { origin: true, credentials: true },
})
export class LiveScoreGateway implements OnGatewayInit {
  private readonly logger = new Logger(LiveScoreGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly liveStateService: LiveStateService,
    private readonly publisher: RealtimePublisherService,
  ) {}

  afterInit(server: Server): void {
    this.publisher.attachServer(server);
    this.logger.log('LiveScoreGateway initialized on namespace /live');
  }

  @SubscribeMessage('join:event')
  async handleJoinEvent(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: JoinEventPayload,
  ): Promise<Record<string, unknown>> {
    try {
      const event = await this.liveStateService.resolvePublicEvent({
        slug: body?.slug,
        eventId: body?.eventId,
      });
      await this.registerAudience(client, event.id);
      const room = eventRoom(event.id);
      await client.join(room);
      return {
        ok: true,
        room,
        eventId: event.id,
        slug: event.slug,
        serverTime: new Date().toISOString(),
      };
    } catch (error) {
      return this.formatErrorAck(error, 'EVENT_ACCESS_DENIED');
    }
  }

  @SubscribeMessage('leave:event')
  async handleLeaveEvent(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { eventId?: string },
  ): Promise<Record<string, unknown>> {
    if (body?.eventId) {
      await client.leave(eventRoom(body.eventId));
    }
    return { ok: true };
  }

  @SubscribeMessage('join:match')
  async handleJoinMatch(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: JoinMatchPayload,
  ): Promise<Record<string, unknown>> {
    try {
      if (!body?.slug || !body?.matchId) {
        return {
          ok: false,
          error: { code: 'VALIDATION_FAILED', message: 'slug and matchId are required' },
        };
      }
      const resync = await this.liveStateService.getPublicLiveMatch(body.slug, body.matchId);
      await this.registerAudience(client, resync.eventId);
      const room = matchRoom(resync.matchId);
      await client.join(room);
      await client.join(eventRoom(resync.eventId));
      return {
        ok: true,
        room,
        resync,
      };
    } catch (error) {
      return this.formatErrorAck(error, 'MATCH_ACCESS_DENIED');
    }
  }

  @SubscribeMessage('leave:match')
  async handleLeaveMatch(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { matchId?: string },
  ): Promise<Record<string, unknown>> {
    if (body?.matchId) {
      await client.leave(matchRoom(body.matchId));
    }
    return { ok: true };
  }

  @SubscribeMessage('join:obs')
  async handleJoinObs(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: JoinObsPayload,
  ): Promise<Record<string, unknown>> {
    try {
      if (!body?.token) {
        return {
          ok: false,
          error: { code: 'OBS_TOKEN_INVALID', message: 'OBS overlay token is required' },
        };
      }
      const resync = await this.liveStateService.getObsOverlayByToken(body.token);
      const room = obsRoom(body.token.trim());
      await client.join(room);
      return {
        ok: true,
        room,
        resync,
      };
    } catch (error) {
      return this.formatErrorAck(error, 'OBS_TOKEN_INVALID');
    }
  }

  @SubscribeMessage('ping:heartbeat')
  handleHeartbeat(): { ok: true; pong: true; serverTime: string } {
    return {
      ok: true,
      pong: true,
      serverTime: new Date().toISOString(),
    };
  }

  private async registerAudience(client: Socket, eventId: string) {
    const room = publicAudienceRoom(eventId);
    await client.join(room);
    try {
      // Visibility may have changed while the initial read was in flight.
      await this.liveStateService.resolvePublicEvent({ eventId });
    } catch (error) {
      await client.leave(room);
      throw error;
    }
  }

  private formatErrorAck(error: unknown, fallbackCode: string): Record<string, unknown> {
    if (error && typeof error === 'object' && 'getResponse' in error) {
      const response = (error as { getResponse: () => unknown }).getResponse();
      if (response && typeof response === 'object') {
        const res = response as { code?: string; message?: string };
        return {
          ok: false,
          error: {
            code: res.code ?? fallbackCode,
            message: res.message ?? 'Access denied',
          },
        };
      }
    }
    return {
      ok: false,
      error: {
        code: fallbackCode,
        message: error instanceof Error ? error.message : 'Access denied',
      },
    };
  }
}
