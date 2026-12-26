'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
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
