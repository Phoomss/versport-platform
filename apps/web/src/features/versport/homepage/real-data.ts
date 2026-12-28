import { getPublicSports, listPublicEvents } from '../public-event-api';
import { mapPublicEvent, type PublishedEvent } from '../public-event-profile';
import { readMatches, readStandings } from '../public-competition/published-api';
import { readNews, readTeams } from '../public-supporting/content-api';
import { publicImageSource } from '../public-supporting/components';
import type { HomeDetails, HomeTeam } from './model';

export async function readHomeCatalog(signal: AbortSignal) {
  const events = new Map<string, PublishedEvent>();
  for (let page = 1, pages = 1; page <= pages; page++) {
    const result = await listPublicEvents({ page, limit: 16 }, signal);
    if (page === 1) pages = result.pagination.totalPages;
    for (const profile of result.items) events.set(profile.slug, mapPublicEvent(profile));
  }
  return [...events.values()];
}

async function readEventDetails(event: PublishedEvent, signal: AbortSignal): Promise<HomeDetails> {
  const [sports, teams, matches, news] = await Promise.allSettled([
    getPublicSports(event.slug, event.id, undefined, signal),
    readTeams(event, signal),
    readMatches(event, signal),
    readNews(event, 1, '', signal, 6),
  ]);
  if (signal.aborted) throw signal.reason;

  const teamById = new Map<string, HomeTeam>(
    teams.status === 'fulfilled'
      ? teams.value.map(({ id, name, logoUrl }) => [
          id,
          {
            name,
            logoUrl: publicImageSource(logoUrl ?? undefined),
          },
        ])
      : [],
  );
  const divisionById = new Map(
    sports.status === 'fulfilled'
      ? sports.value.flatMap((sport) =>
          (sport.divisions ?? [])
            .filter((division) => division.eventId === event.id && division.sportId === sport.id)
            .map(
              (division) =>
                [
                  division.id,
                  { name: division.name, sport: sport.name, format: division.format },
                ] as const,
            ),
        )
      : [],
  );
  return {
    sports:
      sports.status === 'fulfilled'
        ? sports.value.map((entry) => ({
            name: entry.name,
            slug: entry.slug,
            image: publicImageSource(entry.coverImage ?? undefined),
          }))
        : undefined,
    teamCount: teams.status === 'fulfilled' ? teams.value.length : undefined,
    matches:
      matches.status === 'fulfilled'
        ? matches.value.map((match) => {
            const division = divisionById.get(match.divisionId);
            const paired =
              match.entries.length <= 2 && match.entries.every(({ slot }) => slot <= 2);
            const sides = [1, 2].map((slot) => match.entries.find((entry) => entry.slot === slot));
            const values = sides.map((entry) => entry?.scoreDisplay?.trim() || entry?.scoreNumeric);
            return {
              id: match.id,
              divisionId: match.divisionId,
              sport: division?.sport,
              division: division?.name,
              standings:
                division?.format === 'round_robin' || division?.format === 'group_knockout',
              status: match.status,
              result: match.resultStatus,
              startsAt: match.startAt,
              sides: paired ? sides.map((entry) => teamById.get(entry?.teamId ?? '')) : [],
              score: paired && values.every((value) => value != null) ? values.join(' : ') : null,
            };
          })
        : undefined,
    news:
      news.status === 'fulfilled'
        ? news.value.items.map((item) => ({
            slug: item.slug,
            title: item.title,
            category: item.category,
            summary: item.summary ?? '',
            image: publicImageSource(item.coverImage ?? undefined),
            publishedAt: item.publishedAt,
            pinned: item.isPinned,
          }))
        : undefined,
  };
}

export async function readHomeDetails(events: PublishedEvent[], signal: AbortSignal) {
  const details: Record<string, HomeDetails> = {};
  // Cap fan-out independently of the number of published events.
  for (let i = 0; i < events.length; i += 3) {
    await Promise.all(
      events.slice(i, i + 3).map(async (event) => {
        details[event.slug] = await readEventDetails(event, signal);
      }),
    );
  }
  return details;
}

export async function readHomeStandings(
  event: PublishedEvent,
  divisionId: string,
  signal: AbortSignal,
) {
  const table = await readStandings(event, divisionId, signal);
  return table.groups.map(({ groupName, rows }) => ({ label: groupName ?? 'ทุกทีม', rows }));
}
