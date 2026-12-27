'use client';

import { useQuery } from '@tanstack/react-query';
import { workspacePath } from '../auth/membership';
import { useAuth } from '../auth/provider';
import type { EventData, VersportAdapter } from '../contracts';
import { PublicHomepage } from './homepage';
import type { HomeDetails } from './model';

function project(data: EventData): HomeDetails {
  const team = (id: string) => data.teams.find((row) => row.id === id);
  return {
    sports: data.sports.map(({ slug, name, imageUrl }) => ({ slug, name, image: imageUrl })),
    teamCount: data.teams.length,
    matches: data.matches.map((match) => {
      const division = data.divisions.find(({ id }) => id === match.divisionId);
      return {
        id: match.id,
        divisionId: match.divisionId,
        division: division?.name,
        sport: data.sports.find(({ id }) => id === division?.sportId)?.name,
        standings: Boolean(data.standingsByDivision?.[match.divisionId]),
        status: match.matchStatus,
        result: match.resultStatus,
        startsAt: match.startsAt,
        sides: match.rankedEntries?.length ? [] : [team(match.homeId), team(match.awayId)],
        score: match.scoreDisplay,
      };
    }),
    news: data.news.map((item) => ({
      slug: item.slug,
      title: item.name,
      category: item.category,
      summary: item.summary,
      image: item.coverUrl,
      pinned: item.pinned,
      publishedAt: item.publishedAt,
    })),
  };
}

export function MockLanding({ adapter }: { adapter: VersportAdapter }) {
  const { profile } = useAuth();
  const catalog = useQuery({
    queryKey: ['versport', 'mock', 'home-catalog'],
    queryFn: () => adapter.directory(),
  });
  const events = catalog.data ?? [];
  const details = useQuery({
    queryKey: ['versport', 'mock', 'home-details', events.map(({ slug }) => slug)],
    enabled: events.length > 0,
    queryFn: async () =>
      Object.fromEntries(
        await Promise.all(
          events.map(async ({ slug }) => [slug, project(await adapter.publicEvent(slug))] as const),
        ),
      ),
  });
  return (
    <PublicHomepage
      events={events}
      details={details.data ?? {}}
      loading={catalog.isPending}
      loadingDetails={events.length > 0 && details.isPending}
      catalogError={catalog.isError}
      detailsError={details.isError}
      staffHref={
        profile?.workspaces[0]
          ? workspacePath(profile.workspaces[0])
          : profile
            ? '/me/workspaces'
            : '/login'
      }
      staffLabel={profile ? 'เข้าสู่ระบบจัดการ' : 'เข้าสู่ระบบเจ้าหน้าที่'}
      retry={() => {
        void catalog.refetch();
        if (events.length) void details.refetch();
      }}
      readStandings={async (slug, divisionId) => {
        const rows = (await adapter.publicEvent(slug)).standingsByDivision?.[divisionId];
        return rows?.length ? [{ label: 'ทุกทีม', rows }] : [];
      }}
    />
  );
}
