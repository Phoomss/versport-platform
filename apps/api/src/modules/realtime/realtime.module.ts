import { Module } from '@nestjs/common';

/**
 * Domain Module: Realtime (FR-07.1, FR-07.2, SRS-IF-COM-02, DEC-TECH-002)
 * Scope: @nestjs/websockets + Socket.IO Gateway + @socket.io/redis-adapter
 *        for <= 1s live scoreboard updates and OBS Browser Source overlays.
 */
@Module({})
export class RealtimeModule {}
