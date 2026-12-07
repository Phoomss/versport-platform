import { Module } from '@nestjs/common';

/**
 * Domain Module: Matches & Scoring (FR-05.*, FR-06.*, FR-07.*, DEC-BIZ-006/007/009, RULE-04)
 * Scope: Bracket & schedule generation, conflict detection, QR roster check-in,
 *        Live scoring (Optimistic Locking + Idempotency), Verify/Officialize,
 *        Unlock Cascade ACID transaction, OBS overlay tokens.
 */
@Module({})
export class MatchesScoringModule {}
