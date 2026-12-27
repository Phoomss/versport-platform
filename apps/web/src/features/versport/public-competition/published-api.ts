import { uuidSchema } from '@versport/shared';
import { z } from 'zod';
import { apiFetch } from '../../../lib/api-client';

type Scope = { id: string; slug: string };
const count = z.number().int().nonnegative();
const rank = z.number().int().positive();
const date = z.string().datetime();
const name = z.string().trim().min(1);
const entry = z.object({
  slot: rank,
  teamId: uuidSchema.optional(),
  scoreDisplay: z.string().max(200).nullable(),
  scoreNumeric: z.number().finite().nullable(),
});
const match = z.object({
  id: uuidSchema,
  eventId: uuidSchema,
  divisionId: uuidSchema,
  sportId: uuidSchema.optional(),
  venueId: uuidSchema.nullable(),
  roundNumber: count,
  matchNumber: count,
  stage: z.string().nullable(),
  groupName: z.string().nullable(),
  startAt: date.nullable(),
  updatedAt: date,
  status: z.enum(['scheduled', 'live', 'finished', 'postponed', 'cancelled']),
  resultStatus: z.enum([
    'pending',
    'live_provisional',
    'submitted',
    'verified',
    'official',
    'disputed',
  ]),
  isBye: z.boolean(),
  nextMatchId: uuidSchema.nullable(),
  nextSlot: rank.nullable(),
  loserNextMatchId: uuidSchema.nullable(),
  loserNextSlot: rank.nullable(),
  entries: z.array(entry),
});

type MatchFilters = Partial<{
  sportId: string;
  divisionId: string;
  teamId: string;
  venueId: string;
  status: z.infer<typeof match>['status'];
  date: string;
}>;

function read<T>(scope: Scope, path: string, schema: z.ZodType<T>, signal: AbortSignal) {
  return apiFetch(`/public/e/${scope.slug}/${path}`, {
    signal,
    decode: (data) => schema.parse(data),
  });
}

function matchRows(scope: Scope, filters: MatchFilters) {
  return z
    .array(match)
    .refine((rows) => new Set(rows.map(({ id }) => id)).size === rows.length)
    .refine((rows) =>
      rows.every(
        (row) =>
          row.eventId === scope.id &&
          (!filters.divisionId || filters.divisionId === row.divisionId) &&
          (!filters.sportId || filters.sportId === row.sportId) &&
          (!filters.venueId || filters.venueId === row.venueId) &&
          (!filters.status || filters.status === row.status) &&
          (!filters.date || row.startAt?.slice(0, 10) === filters.date) &&
          (!filters.teamId || row.entries.some(({ teamId }) => teamId === filters.teamId)),
      ),
    )
    .transform((rows) => rows.map(({ eventId: _scope, ...row }) => row));
}

export type PublishedMatch = z.output<ReturnType<typeof matchRows>>[number];

export function readMatches(scope: Scope, signal: AbortSignal, filters: MatchFilters = {}) {
  const query = new URLSearchParams(filters);
  return read(
    scope,
    query.size ? `matches?${query}` : 'matches',
    matchRows(scope, filters),
    signal,
  );
}

export function readBracket(scope: Scope, divisionId: string, signal: AbortSignal) {
  return read(scope, `divisions/${divisionId}/bracket`, matchRows(scope, { divisionId }), signal);
}

const freshness = { cached: z.boolean(), calculatedAt: date };
const format = z.enum(['round_robin', 'group_knockout']);
const standing = z.object({
  rank,
  teamId: uuidSchema.optional(),
  entryId: uuidSchema.optional(),
  teamName: name,
  played: count,
  won: count,
  drawn: count,
  lost: count,
  points: z.number().finite(),
  needsManualTieBreak: z.boolean(),
});
export function readStandings(scope: Scope, divisionId: string, signal: AbortSignal) {
  return read(
    scope,
    `divisions/${divisionId}/standings`,
    z.object({
      eventId: z.literal(scope.id),
      divisionId: z.literal(divisionId),
      format,
      ...freshness,
      groups: z.array(
        z.object({
          groupName: z.string().nullable(),
          rows: z.array(standing),
          hasManualTieBreak: z.boolean(),
        }),
      ),
    }),
    signal,
  );
}

export function readPlacements(scope: Scope, divisionId: string, signal: AbortSignal) {
  return read(
    scope,
    `divisions/${divisionId}/placements`,
    z.array(
      z.object({
        id: uuidSchema,
        eventId: z.literal(scope.id),
        divisionId: z.literal(divisionId),
        teamName: name.optional(),
        rank,
        medalType: z.enum(['gold', 'silver', 'bronze', 'none']),
        points: z.number().finite(),
      }),
    ),
    signal,
  );
}

export function readMedals(scope: Scope, signal: AbortSignal) {
  return read(
    scope,
    'medals',
    z.object({
      eventId: z.literal(scope.id),
      ...freshness,
      standings: z
        .array(
          z.object({
            rank,
            teamId: uuidSchema,
            teamName: name,
            gold: count,
            silver: count,
            bronze: count,
            totalPoints: z.number().finite(),
          }),
        )
        .refine((rows) => new Set(rows.map(({ teamId }) => teamId)).size === rows.length),
    }),
    signal,
  );
}
