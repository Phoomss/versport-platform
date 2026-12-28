'use client';

import { skipToken, useQuery } from '@tanstack/react-query';
import { usePathname, useSearchParams } from 'next/navigation';
import { SessionGate } from '../auth/account';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import { AdapterError } from '../contracts';
import { Button, Skeleton } from '../primitives';
import { TeamWorkspace } from '../team-workspace';
import { ThemeScope } from '../theme-scope';
import { Action, ErrorNotice, Notice } from '../ui';
import { TeamOperations } from './operations';
import { loadPublishedTeamCompetition, loadTeamContext } from './real-adapter';

export function RealTeamManagerWorkspace({
  slug,
  epoch,
  request,
}: {
  slug: string;
  epoch: number;
  request: AuthorizedRequestFn;
}) {
  const pathname = usePathname();
  const requestedTeam = useSearchParams().get('team');
  const key = ['versport', 'private', 'team-manager', epoch, slug];
  const context = useQuery({
    queryKey: [...key, 'context'],
    queryFn: ({ signal }) => loadTeamContext(request, slug, signal),
  });
  const workspace = context.isSuccess ? context.data : undefined;
  const teamOptions = Array.from(workspace?.teams.values() ?? []);
  const teamId = requestedTeam ?? teamOptions[0]?.id;
  const memberTeam = teamId === undefined ? undefined : workspace?.teams.get(teamId);
  const isPublished =
    workspace?.event.visibility === 'public' &&
    ['active', 'archived'].includes(workspace.event.status);
  const competition = useQuery({
    queryKey: [...key, 'published', workspace?.scope.id, memberTeam?.id],
    queryFn:
      workspace && memberTeam && isPublished
        ? ({ signal }) => loadPublishedTeamCompetition(workspace.scope, memberTeam.id, signal)
        : skipToken,
  });

  if (context.isPending)
    return (
      <ThemeScope
        theme={{ preset: 'Athletic', mode: 'light' }}
        className="vs-surface min-h-dvh bg-background text-foreground"
      >
        <main id="main-content" className="vs-public">
          <Skeleton />
        </main>
      </ThemeScope>
    );
  if (context.isError) {
    const code = context.error instanceof AdapterError ? context.error.code : undefined;
    if (code === 'FORBIDDEN' || code === 'NOT_FOUND')
      return <SessionGate pathname={pathname} forbidden />;
    if (code === 'UNAUTHENTICATED') return <SessionGate pathname={pathname} />;
    return (
      <ThemeScope
        theme={{ preset: 'Athletic', mode: 'light' }}
        className="vs-surface min-h-dvh bg-background text-foreground"
      >
        <main id="main-content" className="vs-public vs-stack">
          <h1>พื้นที่ผู้จัดการทีม</h1>
          <ErrorNotice error={context.error} />
          <Button onClick={() => void context.refetch()}>ลองอีกครั้ง</Button>
        </main>
      </ThemeScope>
    );
  }
  if (requestedTeam !== null && !memberTeam) {
    return (
      <ThemeScope
        theme={{ preset: 'Athletic', mode: 'light' }}
        className="vs-surface min-h-dvh bg-background text-foreground"
      >
        <main id="main-content" className="vs-public vs-stack">
          <h1>พื้นที่ผู้จัดการทีม</h1>
          <Notice kind="error">คุณไม่ได้รับมอบหมายให้จัดการทีมนี้</Notice>
          <Action href={pathname}>กลับพื้นที่ทีม</Action>
        </main>
      </ThemeScope>
    );
  }

  const published = isPublished && competition.isSuccess ? competition.data : undefined;
  const team =
    published?.team ??
    (memberTeam && {
      id: memberTeam.id,
      name: memberTeam.name,
      abbreviation: memberTeam.shortName ?? '',
      color: '',
      description: '',
    });
  const competitionState =
    memberTeam &&
    (!isPublished ? (
      <Notice>ข้อมูลการแข่งขันยังไม่เปิดเผยสำหรับงานนี้</Notice>
    ) : competition.isError ? (
      <div className="vs-stack">
        <ErrorNotice error={competition.error} />
        <Button onClick={() => void competition.refetch()}>ลองอีกครั้ง</Button>
      </div>
    ) : competition.isPending ? (
      <Skeleton />
    ) : undefined);
  const event = context.data.event;
  const now = Date.now();
  const registrationClosed = Boolean(
    (event.registrationOpenAt && Date.parse(event.registrationOpenAt) > now) ||
      (event.registrationCloseAt && Date.parse(event.registrationCloseAt) < now),
  );
  const teamScope = memberTeam && {
    slug,
    request,
    eventId: context.data.scope.id,
    teamId: memberTeam.id,
    key: [...key, 'operations', memberTeam.id],
    readOnly: event.status !== 'active',
    registrationClosed,
  };

  return (
    <TeamWorkspace
      key={teamId}
      registrationClosed={registrationClosed}
      renderOperations={
        teamScope
          ? ({ tab, onTabChange, initialDisputeMatchId, clearInitialDisputeMatchId }) => (
              <TeamOperations
                scope={teamScope}
                competition={published}
                activeTab={tab}
                onTabChange={onTabChange}
                initialDisputeMatchId={initialDisputeMatchId}
                clearInitialDisputeMatchId={clearInitialDisputeMatchId}
              />
            )
          : undefined
      }
      data={{
        event: context.data.event,
        teamOptions,
        teams: team ? [team] : [],
        entries: published?.entries ?? [],
        divisions: published?.divisions ?? [],
        sports: published?.sports ?? [],
        venues: published?.venues ?? [],
        opponents: published?.opponents ?? {},
        matches: published?.matches ?? [],
        placements: published?.placements ?? [],
        medals: published?.medals ?? [],
      }}
      standings={published?.standings}
      competitionState={competitionState}
    />
  );
}
