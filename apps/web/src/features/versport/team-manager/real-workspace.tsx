'use client';

import { skipToken, useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { ShadcnButton } from '@/components/ui/button';
import {
  tenantListCertificatesApi,
  tenantListDisputesApi,
  tenantListTeamAthletesApi,
} from '../../../lib/api-event-admin-extended';
import { SessionGate } from '../auth/account';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import { AdapterError } from '../contracts';
import { TeamWorkspace } from '../team-workspace';
import { ThemeScope } from '../theme-scope';
import {
  TeamAlert,
  TeamError,
  TeamSkeleton,
  type TeamOperationalSummary,
} from './operation-ui';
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

  const opsKey = memberTeam ? [...key, 'operations', memberTeam.id] : [...key, 'operations'];
  const summaryEnabled = Boolean(workspace && memberTeam);

  const athletesSummary = useQuery({
    queryKey: [...opsKey, 'athletes', 'summary'],
    queryFn:
      workspace && memberTeam
        ? ({ signal }) =>
            request((token) =>
              tenantListTeamAthletesApi(
                token,
                slug,
                memberTeam.id,
                { page: 1, limit: 100 },
                signal,
              ),
            )
        : skipToken,
    enabled: summaryEnabled,
  });

  const disputesSummary = useQuery({
    queryKey: [...opsKey, 'disputes', 'summary'],
    queryFn:
      workspace && memberTeam
        ? ({ signal }) =>
            request((token) =>
              tenantListDisputesApi(
                token,
                slug,
                { teamId: memberTeam.id, page: 1, limit: 50 },
                signal,
              ),
            )
        : skipToken,
    enabled: summaryEnabled,
  });

  const certsSummary = useQuery({
    queryKey: [...opsKey, 'certificates', 'summary'],
    queryFn:
      workspace && memberTeam
        ? ({ signal }) =>
            request((token) =>
              tenantListCertificatesApi(
                token,
                slug,
                { teamId: memberTeam.id, page: 1, limit: 50 },
                signal,
              ),
            )
        : skipToken,
    enabled: summaryEnabled,
  });

  if (context.isPending)
    return (
      <ThemeScope
        theme={{ preset: 'Athletic', mode: 'light' }}
        className="min-h-dvh bg-background font-sans text-foreground"
      >
        <main id="main-content" className="mx-auto grid w-full max-w-4xl gap-4 px-4 py-8">
          <TeamSkeleton label="กำลังโหลดพื้นที่ผู้จัดการทีม…" />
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
        className="min-h-dvh bg-background font-sans text-foreground"
      >
        <main id="main-content" className="mx-auto grid w-full max-w-4xl gap-4 px-4 py-8">
          <h1 className="text-2xl font-bold">พื้นที่ผู้จัดการทีม</h1>
          <TeamError error={context.error} />
          <ShadcnButton
            type="button"
            variant="outline"
            className="justify-self-start"
            onClick={() => void context.refetch()}
          >
            <RefreshCw size={15} aria-hidden="true" />
            ลองอีกครั้ง
          </ShadcnButton>
        </main>
      </ThemeScope>
    );
  }
  if (requestedTeam !== null && !memberTeam) {
    return (
      <ThemeScope
        theme={{ preset: 'Athletic', mode: 'light' }}
        className="min-h-dvh bg-background font-sans text-foreground"
      >
        <main id="main-content" className="mx-auto grid w-full max-w-4xl gap-4 px-4 py-8">
          <h1 className="text-2xl font-bold">พื้นที่ผู้จัดการทีม</h1>
          <TeamAlert variant="error">คุณไม่ได้รับมอบหมายให้จัดการทีมนี้</TeamAlert>
          <ShadcnButton asChild variant="outline" className="justify-self-start">
            <Link href={pathname}>กลับพื้นที่ทีม</Link>
          </ShadcnButton>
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
      <TeamAlert>ข้อมูลการแข่งขันยังไม่เปิดเผยสำหรับงานนี้</TeamAlert>
    ) : competition.isError ? (
      <div className="grid gap-3">
        <TeamError error={competition.error} />
        <ShadcnButton
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => void competition.refetch()}
        >
          <RefreshCw size={15} aria-hidden="true" />
          ลองอีกครั้ง
        </ShadcnButton>
      </div>
    ) : competition.isPending ? (
      <TeamSkeleton label="กำลังโหลดข้อมูลการแข่งขันของทีม…" />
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
    key: opsKey,
    readOnly: event.status !== 'active',
    registrationClosed,
  };

  const scopedAthletes =
    athletesSummary.data?.items.filter(
      (a) => a.teamId === memberTeam?.id && a.eventId === context.data.scope.id,
    ) ?? [];
  const scopedDisputes =
    disputesSummary.data?.items.filter(
      (d) => d.teamId === memberTeam?.id && d.eventId === context.data.scope.id,
    ) ?? [];
  const scopedCerts =
    certsSummary.data?.items.filter(
      (c) => c.teamId === memberTeam?.id && c.eventId === context.data.scope.id,
    ) ?? [];

  const summary: TeamOperationalSummary | undefined = memberTeam
    ? {
        athletesTotal: athletesSummary.data?.pagination.total ?? scopedAthletes.length,
        athletesVerified: scopedAthletes.filter((a) => a.isVerified).length,
        athletesNeedsFix: scopedAthletes.filter((a) => !a.isVerified && Boolean(a.rejectionReason))
          .length,
        athletesPending: scopedAthletes.filter((a) => !a.isVerified && !a.rejectionReason).length,
        athletesActiveEid: scopedAthletes.filter((a) => a.hasActiveEid).length,
        disputesOpen: scopedDisputes.filter((d) => ['open', 'under_review'].includes(d.status))
          .length,
        disputesTotal: disputesSummary.data?.pagination.total ?? scopedDisputes.length,
        certificatesReady: scopedCerts.filter((c) => c.status === 'active' && c.pdfReady).length,
        certificatesTotal: certsSummary.data?.pagination.total ?? scopedCerts.length,
        loading:
          athletesSummary.isPending || disputesSummary.isPending || certsSummary.isPending,
      }
    : undefined;

  return (
    <TeamWorkspace
      key={teamId}
      registrationClosed={registrationClosed}
      summary={summary}
      renderOperations={
        teamScope
          ? ({
              tab,
              onTabChange,
              initialEntryId,
              clearInitialEntryId,
              initialDisputeMatchId,
              clearInitialDisputeMatchId,
            }) => (
              <TeamOperations
                scope={teamScope}
                competition={published}
                activeTab={tab}
                onTabChange={onTabChange}
                summary={summary}
                initialEntryId={initialEntryId}
                clearInitialEntryId={clearInitialEntryId}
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
