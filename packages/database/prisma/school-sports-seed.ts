import { randomBytes } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import { TenantPrismaClient } from '../src/tenant-prisma.service.js';
import {
  school,
  schoolAnnouncements,
  schoolAssets,
  schoolAthletes,
  schoolDivisions,
  schoolEntries,
  schoolId,
  schoolMatches,
  schoolMemberships,
  schoolPlacements,
  schoolSports,
  schoolTeams,
  schoolVenues,
} from './school-sports-data.js';

const token = () => randomBytes(32).toString('base64url');

export async function seedSchoolSports(prisma: PrismaClient) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('School Sports fixtures are restricted to local development.');
  }
  const expectedDemoId = process.env.SEED_SCHOOL_EXPECTED_DEMO_ID;
  const expectedCluster = process.env.SEED_SCHOOL_EXPECTED_CLUSTER_ID;
  const [database] = await prisma.$queryRaw<{ cluster: string }[]>`
    SELECT system_identifier::text AS cluster FROM pg_control_system()
  `;
  const demo = await prisma.event.findUnique({
    where: { slug: 'versport-demo' },
    select: { id: true },
  });
  if (
    !expectedCluster ||
    database?.cluster !== expectedCluster ||
    !expectedDemoId ||
    demo?.id !== expectedDemoId
  ) {
    throw new Error(
      'The seed database does not match the verified local cluster and API demo event.',
    );
  }
  const eventId = school.id;
  const tenants = new TenantPrismaClient(prisma);
  const inserted = await tenants.withTenant(
    eventId,
    async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${eventId}))`;
      const existing = await tx.event.findUnique({
        where: { slug: school.slug },
        select: { id: true },
      });
      if (existing) {
        if (existing.id !== eventId)
          throw new Error('School Sports slug is already owned by another event.');
        return false;
      }

      const assetBase = process.env.S3_PUBLIC_BASE_URL?.replace(/\/+$/, '');
      const assetUrl = (key: string) => `${assetBase}/${key}`;
      const checkBase = process.env.SEED_SCHOOL_ASSET_CHECK_BASE?.replace(/\/+$/, '') ?? assetBase;
      if (
        !assetBase ||
        !(
          await Promise.all(
            [schoolAssets.banner, ...schoolAssets.teams].map(
              async ({ key }) =>
                (
                  await fetch(`${checkBase}/${key}`, {
                    method: 'HEAD',
                    signal: AbortSignal.timeout(5000),
                  })
                ).ok,
            ),
          )
        ).every(Boolean)
      ) {
        throw new Error('Upload the School Sports public assets before creating the event.');
      }

      const accounts = await tx.user.findMany({
        where: {
          username: { in: ['superadmin', 'eventadmin', 'scorekeeper', 'teammanager'] },
          isActive: true,
        },
        select: { id: true, username: true },
      });
      const accountIds = new Map(accounts.map(({ username, id }) => [username, id]));
      const authorId = accountIds.get('eventadmin');
      const reporterId = accountIds.get('scorekeeper');
      const approverId = accountIds.get('superadmin');
      if (!authorId || !reporterId || !approverId || !accountIds.has('teammanager')) {
        throw new Error('Run the approved local demo seed before adding School Sports.');
      }

      const schoolManagerId = schoolId(11);
      const existingManager = await tx.user.findUnique({
        where: { username: 'schoolmanager' },
        select: { id: true },
      });
      if (existingManager && existingManager.id !== schoolManagerId) {
        throw new Error('The schoolmanager username is already in use.');
      }
      if (!existingManager) {
        const password = process.env.SEED_SCHOOL_STAFF_PASSWORD;
        if (!password || password.trim().length < 12) {
          throw new Error('Set a local SEED_SCHOOL_STAFF_PASSWORD of at least 12 characters.');
        }
        await tx.user.create({
          data: {
            id: schoolManagerId,
            username: 'schoolmanager',
            email: 'schoolmanager@versport.local',
            fullName: 'ผู้จัดการคณะสีสาธิต',
            isActive: true,
            passwordChangedAt: new Date(),
            passwordHash: await argon2.hash(password, { type: argon2.argon2id }),
          },
        });
      }
      accountIds.set('schoolmanager', schoolManagerId);

      const { theme, startDate, endDate, ...event } = school;
      await tx.event.create({
        data: {
          ...event,
          status: 'active',
          isPublic: true,
          timezone: 'Asia/Bangkok',
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          approvedBy: approverId,
          approvedAt: new Date('2026-12-23T02:00:00Z'),
          heroBannerUrl: assetUrl(schoolAssets.banner.key),
          themeConfig: theme,
        },
      });
      await tx.team.createMany({
        data: schoolTeams.map(({ id, name, shortName, colorHex }, i) => ({
          id,
          eventId,
          name,
          shortName,
          colorHex,
          logoUrl: assetUrl(schoolAssets.teams[i]!.key),
        })),
      });
      await tx.venue.createMany({
        data: schoolVenues.map(({ id, name, notes }) => ({
          id,
          eventId,
          name,
          locationNote: notes,
          qrCodeToken: token(),
        })),
      });
      await tx.sport.createMany({
        data: schoolSports.map((sport) => ({
          id: sport.id,
          eventId,
          name: sport.name,
          slug: sport.slug,
          sportCategory: sport.category === 'individual' ? 'individual' : 'team',
          defaultVenueId: sport.venueId,
          defaultMatchDurationMin: sport.duration,
          minAthletesPerTeam: sport.roster,
          maxAthletesPerTeam: 16,
        })),
      });
      await tx.division.createMany({
        data: schoolDivisions.map((division) => ({
          id: division.id,
          eventId,
          sportId: schoolSports[division.sport]!.id,
          name: division.name,
          format: division.format,
          scoreType: division.scoreType,
          scoringConfig: division.scoringConfig ?? undefined,
        })),
      });
      await tx.athlete.createMany({
        data: schoolAthletes.map((athlete) => ({
          ...athlete,
          eventId,
          isVerified: true,
          consentAt: new Date('2026-12-22T02:00:00Z'),
          eIdQrToken: token(),
        })),
      });
      await tx.entry.createMany({
        data: schoolEntries.map(({ athleteIds, individual, ...entry }) => ({
          ...entry,
          eventId,
          athleteId: individual ? athleteIds[0] : null,
        })),
      });
      await tx.entryAthlete.createMany({
        data: schoolEntries.flatMap(({ id, athleteIds }) =>
          athleteIds.map((athleteId) => ({ eventId, entryId: id, athleteId })),
        ),
      });
      const memberships = schoolMemberships.map(({ account, role, teamId }, i) => ({
        id: schoolId(12, i),
        eventId,
        userId: accountIds.get(account)!,
        role,
        teamId,
      }));
      await tx.eventMembership.createMany({ data: memberships });
      const scoringMembership = memberships.find(({ role }) => role === 'scorekeeper')!;
      await tx.scorekeeperAssignment.createMany({
        data: schoolSports.map(({ id }) => ({
          eventId,
          membershipId: scoringMembership.id,
          sportId: id,
        })),
      });

      // Create downstream bracket nodes first so each link has an existing target.
      for (const match of [...schoolMatches].reverse()) {
        await tx.match.create({
          data: {
            eventId,
            id: match.id,
            divisionId: match.divisionId,
            venueId: match.venueId,
            matchNumber: match.number,
            roundNumber: match.round,
            stage: match.stage,
            startAt: new Date(match.startAt),
            scheduledEndAt: new Date(match.endAt),
            durationMinutes: match.duration,
            status: match.status,
            resultStatus: match.result,
            nextMatchId: match.nextMatchId,
            nextSlot: match.nextMatchId ? match.number : null,
            loserNextMatchId: match.loserNextMatchId,
            loserNextSlot: match.loserNextMatchId ? match.number : null,
            obsOverlayToken: token(),
            reportedBy: match.result === 'pending' ? null : reporterId,
            verifiedBy: match.result === 'official' ? authorId : null,
            verifiedAt: match.result === 'official' ? new Date(match.endAt) : null,
            officializedAt: match.result === 'official' ? new Date(match.endAt) : null,
          },
        });
      }
      await tx.matchEntry.createMany({
        data: schoolMatches.flatMap((match) =>
          match.participants.map(({ entryId, slot, score, rank, periods }) => ({
            eventId,
            matchId: match.id,
            entryId,
            slot,
            scoreNumeric: score,
            scoreDisplay: score?.toString(),
            rankPosition: rank,
            outcome: rank === undefined ? null : rank === 1 ? ('win' as const) : ('loss' as const),
            scoreDetail:
              score === undefined
                ? undefined
                : {
                    schema_version: 1,
                    score_type: schoolDivisions[match.division]!.scoreType,
                    ...(periods && { periods }),
                  },
          })),
        ),
      });
      await tx.placement.createMany({
        data: schoolPlacements.map((placement) => ({ ...placement, eventId })),
      });
      await tx.news.createMany({
        data: schoolAnnouncements.map(({ publishedAt, ...article }) => ({
          ...article,
          eventId,
          authorId,
          status: 'published',
          publishedAt: new Date(publishedAt),
        })),
      });
      return true;
    },
    { timeout: 30_000 },
  );

  console.log(
    `[seed] ${school.slug}: ${inserted ? 'created' : 'already initialized; preserved existing data'}.`,
  );
}
