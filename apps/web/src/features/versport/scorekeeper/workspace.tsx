'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { liveQuery } from 'dexie';
import { offlineDb, scoreScope } from '@/lib/offline-db';
import { Action, Notice } from '../ui';
import type { Match } from '../contracts';
import { useAuth } from '../auth/provider';
import { LogoutActions } from '../auth/account';
import { Scorekeeper } from '../competition-screens';
import { ScorekeeperLayout } from '../layouts';
import type { ScreenRoute } from '../routes';
import { ScoreEntry } from '../score-entry';
import { eventPath } from '../routes';
import { ScorekeeperFeedback } from './feedback';
import { ScorekeeperRefreshButton } from './header-actions';
import type { ScorekeeperAdapter } from './real-adapter';

export function RealScorekeeperWorkspace({
  route,
  adapter,
  epoch,
}: {
  route: ScreenRoute;
  adapter: ScorekeeperAdapter;
  epoch: number;
}) {
  const client = useQueryClient();
  const { session } = useAuth();
  const slug = route.slug!;
  const scopeKey = `real:${slug}:${epoch}`;
  const detail = route.section === 'score';
  const key = ['versport', 'private', 'scorekeeper', slug, epoch, route.resourceId ?? null];
  const result = useQuery({
    queryKey: key,
    queryFn: () => adapter.assigned(slug, route.resourceId),
    refetchOnWindowFocus: !detail,
    refetchOnReconnect: !detail,
    retry: false,
  });
  if (result.isPending) return <ScorekeeperFeedback loading />;
  if (result.isError)
    return (
      <ScorekeeperFeedback
        error={result.error}
        retry={() => void result.refetch()}
        retrying={result.isFetching}
        back={detail ? eventPath(slug, '/scorekeeper') : undefined}
      />
    );
  const data = result.data;
  if (detail)
    return (
      <ScoreEntry
        key={JSON.stringify([scopeKey, data.scorekeeperMembershipId, route.resourceId])}
        data={data}
        adapter={adapter}
        scopeKey={scopeKey}
        publish={(latest) => {
          if (session.getSnapshot().epoch !== epoch) return;
          void client.invalidateQueries({
            queryKey: ['versport', 'private', 'scorekeeper', slug],
            refetchType: 'none',
          });
          client.setQueryData(key, latest);
        }}
      />
    );
  return (
    <ScorekeeperLayout
      event={data.event}
      title="แมตช์ที่ได้รับมอบหมาย"
      scorekeeperActions={<LogoutActions />}
      headerActions={
        <ScorekeeperRefreshButton
          onRefresh={() => void result.refetch()}
          refreshing={result.isFetching}
        />
      }
    >
      {data.scorekeeperMembershipId && (
        <PendingScores
          key={data.scorekeeperMembershipId}
          membership={data.scorekeeperMembershipId}
          slug={slug}
          matches={data.matches}
        />
      )}
      <Scorekeeper
        data={data}
        scopeKey={scopeKey}
        refreshing={result.isFetching}
        refresh={() => void result.refetch()}
        refreshedAt={result.dataUpdatedAt}
      />
    </ScorekeeperLayout>
  );
}

function PendingScores({
  membership,
  slug,
  matches,
}: {
  membership: string;
  slug: string;
  matches: Match[];
}) {
  const [pending, setPending] = useState<string[]>([]);
  useEffect(() => {
    const scopes = matches.map((match) => scoreScope(membership, slug, match.id));
    const query = liveQuery(async () => {
      const rows = await offlineDb.scoreQueue.where('scope').anyOf(scopes).toArray();
      return [
        ...new Set(rows.filter((item) => item.expiresAt > Date.now()).map((item) => item.matchId)),
      ];
    }).subscribe({ next: setPending, error: () => setPending([]) });
    return () => query.unsubscribe();
  }, [matches, membership, slug]);
  const available = matches.filter((match) => pending.includes(match.id));
  if (!available.length) return null;
  return (
    <Notice kind="warning">
      มีคะแนนรอซิงค์หรือตรวจสอบ เปิดแมตช์เมื่อออนไลน์ภายใน 24 ชั่วโมง
      <div className="flex flex-wrap gap-2">
        {available.map((match) => (
          <Action key={match.id} href={eventPath(slug, '/scorekeeper/matches/' + match.id)}>
            แมตช์ที่ {match.matchNumber} · {match.round}
          </Action>
        ))}
      </div>
    </Notice>
  );
}
