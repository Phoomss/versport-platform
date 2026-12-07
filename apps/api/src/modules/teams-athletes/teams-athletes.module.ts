import { Module } from '@nestjs/common';

/**
 * Domain Module: Teams & Athletes (FR-03.*, FR-04.*, DEC-DB-004, DEC-BIZ-014)
 * Scope: Team management, Athlete registration with PDPA consent & UNIQUE(event_id, team_id, student_code),
 *        Signed JWT `e_id_qr_token` generation, Scorekeeper sport assignments.
 */
@Module({})
export class TeamsAthletesModule {}
