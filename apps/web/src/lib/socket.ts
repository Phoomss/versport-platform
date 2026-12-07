import { io, type Socket } from 'socket.io-client';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'http://localhost:4000';

/**
 * Socket.IO Real-Time Client (SRS-IF-COM-02 / DEC-TECH-002)
 * Connects to NestJS WebSocket Gateway with auto-reconnect.
 * Pair with TanStack Query REST Polling Fallback when disconnected (SRS-ERR-12).
 */
export function createScoreboardSocket(namespace = '/scoreboard'): Socket {
  return io(`${WS_URL}${namespace}`, {
    transports: ['websocket', 'polling'],
    withCredentials: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 10000,
  });
}
