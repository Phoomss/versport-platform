/**
 * Idempotent Database Seed Script (SRS-DATA-06, NFR-07 <= 15 min)
 * Run with: pnpm db:seed
 *
 * Uses TenantPrismaClient.withTenant() for all tenant-scoped tables so seeding
 * works cleanly under PostgreSQL FORCE ROW LEVEL SECURITY (`versport_app`).
 */
import {
  DivisionFormat,
  EventRole,
  EventStatus,
  type Prisma,
  PrismaClient,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
} from '@prisma/client';
import argon2 from 'argon2';
import { TenantPrismaClient } from '../src/tenant-prisma.service.js';
import { demoTeams, seedDemoCompetition } from './demo-competition.js';
import { seedSchoolSports } from './school-sports-seed.js';

const prisma = new PrismaClient();
const tenantClient = new TenantPrismaClient(prisma);

async function main(): Promise<void> {
  if (process.env.SEED_SCHOOL_SPORTS === 'true') {
    await seedSchoolSports(prisma);
    return;
  }
  console.log('[seed] Starting idempotent Versport database seed...');

  // 1. System Users across all roles (DEC-TECH-001 Argon2id / DEC-SEC-004 password >= 10 chars)
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin@Versport2026!';
  const staffPassword = process.env.SEED_STAFF_PASSWORD ?? 'Staff@Versport2026!';
  const [adminPasswordHash, staffPasswordHash] = await Promise.all([
    argon2.hash(adminPassword, { type: argon2.argon2id }),
    argon2.hash(staffPassword, { type: argon2.argon2id }),
  ]);

  const superAdmin = await prisma.user.upsert({
    where: { username: 'superadmin' },
    update: {},
    create: {
      username: 'superadmin',
      email: 'admin@versport.local',
      passwordHash: adminPasswordHash,
      fullName: 'Versport Super Administrator',
      isSuperAdmin: true,
      isActive: true,
      passwordChangedAt: new Date(),
    },
  });

  const eventAdmin = await prisma.user.upsert({
    where: { username: 'eventadmin' },
    update: {},
    create: {
      username: 'eventadmin',
      email: 'eventadmin@versport.local',
      passwordHash: staffPasswordHash,
      fullName: 'ผู้ดูแลงานกีฬา (Event Admin)',
      isSuperAdmin: false,
      isActive: true,
      passwordChangedAt: new Date(),
    },
  });

  const scorekeeper = await prisma.user.upsert({
    where: { username: 'scorekeeper' },
    update: {},
    create: {
      username: 'scorekeeper',
      email: 'scorekeeper@versport.local',
      passwordHash: staffPasswordHash,
      fullName: 'ผู้บันทึกคะแนน (Scorekeeper)',
      isSuperAdmin: false,
      isActive: true,
      passwordChangedAt: new Date(),
    },
  });

  const teamManager = await prisma.user.upsert({
    where: { username: 'teammanager' },
    update: {},
    create: {
      username: 'teammanager',
      email: 'teammanager@versport.local',
      passwordHash: staffPasswordHash,
      fullName: 'ผู้จัดการทีมสีแดง (Team Manager)',
      isSuperAdmin: false,
      isActive: true,
      passwordChangedAt: new Date(),
    },
  });

  // 2. Sample Active Event (Platform-level lookup table)
  const sampleEvent = await prisma.event.upsert({
    where: { slug: 'versport-demo' },
    update: {},
    create: {
      slug: 'versport-demo',
      institutionName: 'มหาวิทยาลัยราชภัฏนครปฐม',
      name: 'กีฬาสาธิต Versport ประจำปี 2569',
      description: 'งานแข่งขันกีฬาตัวอย่างสำหรับตรวจสอบโครงสร้างฐานข้อมูล Versport Platform',
      teamLabel: 'คณะสี',
      status: EventStatus.active,
      isPublic: true,
      timezone: 'Asia/Bangkok',
      startDate: new Date('2026-12-24T00:00:00.000Z'),
      endDate: new Date('2026-12-26T00:00:00.000Z'),
      approvedBy: superAdmin.id,
      approvedAt: new Date(),
      themeConfig: {
        schema_version: 1,
        primary_color: '#1D4ED8',
        secondary_color: '#0F172A',
        accent_color: '#F59E0B',
        background_color: '#FFFFFF',
        surface_color: '#F8FAFC',
        font_family: 'Prompt',
      },
    },
  });

  // 3. Tenant-Scoped Baseline Fixtures (executed inside RLS tenant transaction)
  const seedTenant = async (tx: Prisma.TransactionClient) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${sampleEvent.id}))`;
    const existingMembership = await tx.eventMembership.findFirst({
      where: {
        eventId: sampleEvent.id,
        userId: superAdmin.id,
        role: EventRole.event_admin,
      },
    });

    if (!existingMembership) {
      await tx.eventMembership.create({
        data: {
          eventId: sampleEvent.id,
          userId: superAdmin.id,
          role: EventRole.event_admin,
          isActive: true,
        },
      });
    }

    const mainVenue = await tx.venue.upsert({
      where: { qrCodeToken: 'seed_demo_venue_main_stadium_token_v1' },
      update: {},
      create: {
        eventId: sampleEvent.id,
        name: 'สนามกีฬากลาง',
        locationNote: 'สนามฟุตบอลหลัก อาคารพลศึกษา',
        mapLat: 13.8367,
        mapLng: 100.0256,
        qrCodeToken: 'seed_demo_venue_main_stadium_token_v1',
      },
    });

    let football = await tx.sport.findFirst({
      where: {
        eventId: sampleEvent.id,
        slug: 'football',
        deletedAt: null,
      },
    });

    if (!football) {
      football = await tx.sport.create({
        data: {
          eventId: sampleEvent.id,
          name: 'ฟุตบอล',
          slug: 'football',
          sportCategory: SportCategory.team,
          defaultVenueId: mainVenue.id,
          minAthletesPerTeam: 11,
          maxAthletesPerTeam: 23,
          defaultMatchDurationMin: 90,
          isActive: true,
        },
      });
    }

    const footballDivision = await tx.division.upsert({
      where: {
        sportId_name: {
          sportId: football.id,
          name: 'ชายทั่วไป',
        },
      },
      update: {},
      create: {
        eventId: sampleEvent.id,
        sportId: football.id,
        name: 'ชายทั่วไป',
        format: DivisionFormat.knockout,
        thirdPlaceRule: ThirdPlaceRule.single,
        scoreType: ScoreType.points,
        tieBreakerRules: {
          schema_version: 1,
          criteria: ['points', 'head_to_head', 'goal_difference', 'goals_for', 'coin_toss'],
        },
      },
    });

    const createdTeams = [];
    for (const team of demoTeams) {
      const record = await tx.team.upsert({
        where: {
          eventId_name: {
            eventId: sampleEvent.id,
            name: team.name,
          },
        },
        update: {},
        create: {
          eventId: sampleEvent.id,
          name: team.name,
          shortName: team.shortName,
          colorHex: team.colorHex,
        },
      });
      createdTeams.push(record);
    }

    const redTeam = createdTeams[0]!;

    const existingEventAdminMembership = await tx.eventMembership.findFirst({
      where: {
        eventId: sampleEvent.id,
        userId: eventAdmin.id,
        role: EventRole.event_admin,
      },
    });

    if (!existingEventAdminMembership) {
      await tx.eventMembership.create({
        data: {
          eventId: sampleEvent.id,
          userId: eventAdmin.id,
          role: EventRole.event_admin,
          isActive: true,
        },
      });
    }

    let scorekeeperMembership = await tx.eventMembership.findFirst({
      where: {
        eventId: sampleEvent.id,
        userId: scorekeeper.id,
        role: EventRole.scorekeeper,
      },
    });

    if (!scorekeeperMembership) {
      scorekeeperMembership = await tx.eventMembership.create({
        data: {
          eventId: sampleEvent.id,
          userId: scorekeeper.id,
          role: EventRole.scorekeeper,
          isActive: true,
        },
      });
    }

    await tx.scorekeeperAssignment.upsert({
      where: {
        membershipId_sportId: {
          membershipId: scorekeeperMembership.id,
          sportId: football.id,
        },
      },
      update: {},
      create: {
        eventId: sampleEvent.id,
        membershipId: scorekeeperMembership.id,
        sportId: football.id,
      },
    });

    const existingTeamManagerMembership = await tx.eventMembership.findFirst({
      where: {
        eventId: sampleEvent.id,
        userId: teamManager.id,
        role: EventRole.team_manager,
        teamId: redTeam.id,
      },
    });

    if (!existingTeamManagerMembership) {
      await tx.eventMembership.create({
        data: {
          eventId: sampleEvent.id,
          userId: teamManager.id,
          role: EventRole.team_manager,
          teamId: redTeam.id,
          isActive: true,
        },
      });
    }
    await seedDemoCompetition(tx, {
      eventId: sampleEvent.id,
      authorId: eventAdmin.id,
      scorekeeperId: scorekeeper.id,
      scorekeeperMembershipId: scorekeeperMembership.id,
      football: { id: football.id, venueId: mainVenue.id },
      footballDivisionId: footballDivision.id,
      teamIds: createdTeams.map(({ id }) => id),
    });
  };
  await tenantClient.withTenant(sampleEvent.id, seedTenant, { timeout: 30_000 });

  console.log(
    `[seed] Completed successfully (event=${sampleEvent.slug}, users=${[
      superAdmin.username,
      eventAdmin.username,
      scorekeeper.username,
      teamManager.username,
    ].join(',')}).`,
  );
}

main()
  .catch((error) => {
    if (process.env.SEED_SCHOOL_SPORTS === 'true') {
      // Prisma can include the failed insert's values in its error message.
      console.error(
        '[seed] School Sports failed:',
        error?.constructor === Error ? error.message : (error?.code ?? error?.name),
      );
    } else {
      console.error('[seed] Failed:', error);
    }
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
