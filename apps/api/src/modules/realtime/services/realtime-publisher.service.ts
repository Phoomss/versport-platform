import { Injectable, Logger } from '@nestjs/common';
import type { Server } from 'socket.io';
import {
  eventRoom,
  type MatchRealtimeEventPayload,
  matchRoom,
  type MedalUpdatedPayload,
  obsRoom,
  publicAudienceRoom,
  REALTIME_EVENTS,
  type TickerUpdatedPayload,
} from '../interfaces/realtime.interfaces';

/**
 * Post-Commit Real-Time Event Publisher (FR-07.1, FR-07.2, BR-007).
 *
 * Domain services call this service strictly AFTER PostgreSQL transactions commit
 * so subscribers never observe uncommitted or rolled-back score states.
 */
@Injectable()
export class RealtimePublisherService {
  private readonly logger = new Logger(RealtimePublisherService.name);
  private server: Server | null = null;

  attachServer(server: Server): void {
    this.server = server;
    this.logger.log('RealtimePublisherService attached to Socket.IO /live server');
  }

  revokePublicAudience(eventId: string): void {
    this.server?.in(publicAudienceRoom(eventId)).disconnectSockets(true);
  }

  emitMatchScoreUpdated(payload: MatchRealtimeEventPayload): void {
    this.emitToMatchRooms(REALTIME_EVENTS.MATCH_SCORE_UPDATED, payload);
  }

  emitMatchStatusChanged(payload: MatchRealtimeEventPayload): void {
    this.emitToMatchRooms(REALTIME_EVENTS.MATCH_STATUS_CHANGED, payload);
  }

  emitMatchResultVerified(payload: MatchRealtimeEventPayload): void {
    this.emitToMatchRooms(REALTIME_EVENTS.MATCH_RESULT_VERIFIED, payload);
  }

  emitMedalUpdated(payload: MedalUpdatedPayload): void {
    if (!this.server) return;
    this.server.to(eventRoom(payload.eventId)).emit(REALTIME_EVENTS.MEDAL_UPDATED, payload);
  }

  emitTickerUpdated(payload: TickerUpdatedPayload): void {
    if (!this.server) return;
    this.server.to(eventRoom(payload.eventId)).emit(REALTIME_EVENTS.TICKER_UPDATED, payload);
  }

  /**
   * Immediately notifies and disconnects any OBS clients subscribed to a rotated token room.
   */
  revokeObsRoom(oldToken: string, matchId: string): void {
    if (!this.server || !oldToken) return;
    const room = obsRoom(oldToken);
    this.server.to(room).emit(REALTIME_EVENTS.OBS_TOKEN_ROTATED, {
      matchId,
      revokedAt: new Date().toISOString(),
    });
    const roomOperator = this.server.in(room);
    if (typeof roomOperator?.disconnectSockets === 'function') {
      roomOperator.disconnectSockets(true);
    }
  }

  private emitToMatchRooms(eventName: string, payload: MatchRealtimeEventPayload): void {
    if (!this.server) return;
    const targets = [eventRoom(payload.eventId), matchRoom(payload.matchId)];
    const { obsOverlayToken, ...update } = payload;
    if (obsOverlayToken) targets.push(obsRoom(obsOverlayToken));
    this.server.to(targets).emit(eventName, update);
  }
}
