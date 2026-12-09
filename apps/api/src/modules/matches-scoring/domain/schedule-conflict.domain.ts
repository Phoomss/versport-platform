import { MatchStatus } from '@versport/database';

export interface SchedulableMatchSnapshot {
  id?: string;
  venueId: string | null;
  startAt: Date | null;
  durationMinutes: number;
  status: MatchStatus;
  teamIds: string[];
}

export interface ScheduleConflictDetail {
  type: 'venue' | 'team';
  conflictingMatchId: string;
  venueId?: string;
  teamId?: string;
  startAt: string;
  scheduledEndAt: string;
}

export function computeScheduledEndAt(startAt: Date | null, durationMinutes: number): Date | null {
  if (!startAt) return null;
  return new Date(startAt.getTime() + durationMinutes * 60_000);
}

export function intervalsOverlap(startA: Date, endA: Date, startB: Date, endB: Date): boolean {
  return startA < endB && startB < endA;
}

/**
 * Schedule Conflict Detector (FR-05.2, BR-006, DEC-BIZ-006).
 * Detects overlapping `[startAt, startAt + durationMinutes)` windows for the same venue
 * OR any participating team across all divisions in the event.
 */
export function findScheduleConflicts(
  candidate: SchedulableMatchSnapshot,
  existingMatches: Array<SchedulableMatchSnapshot & { id: string }>,
): ScheduleConflictDetail[] {
  if (
    !candidate.startAt ||
    candidate.status === MatchStatus.cancelled ||
    candidate.status === MatchStatus.postponed
  ) {
    return [];
  }

  const candidateEnd = computeScheduledEndAt(candidate.startAt, candidate.durationMinutes)!;
  const candidateTeams = new Set(candidate.teamIds);
  const conflicts: ScheduleConflictDetail[] = [];

  for (const other of existingMatches) {
    if (candidate.id && other.id === candidate.id) continue;
    if (
      !other.startAt ||
      other.status === MatchStatus.cancelled ||
      other.status === MatchStatus.postponed
    ) {
      continue;
    }

    const otherEnd = computeScheduledEndAt(other.startAt, other.durationMinutes)!;
    if (!intervalsOverlap(candidate.startAt, candidateEnd, other.startAt, otherEnd)) {
      continue;
    }

    if (candidate.venueId && other.venueId && candidate.venueId === other.venueId) {
      conflicts.push({
        type: 'venue',
        conflictingMatchId: other.id,
        venueId: other.venueId,
        startAt: other.startAt.toISOString(),
        scheduledEndAt: otherEnd.toISOString(),
      });
    }

    for (const teamId of other.teamIds) {
      if (candidateTeams.has(teamId)) {
        conflicts.push({
          type: 'team',
          conflictingMatchId: other.id,
          teamId,
          startAt: other.startAt.toISOString(),
          scheduledEndAt: otherEnd.toISOString(),
        });
      }
    }
  }

  return conflicts;
}
