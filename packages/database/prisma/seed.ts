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
  PrismaClient,
  ScoreType,
  SportCategory,
  ThirdPlaceRule,
} from '@prisma/client';
import argon2 from 'argon2';
import { TenantPrismaClient } from '../src/tenant-prisma.service.js';

const prisma = new PrismaClient();
const tenantClient = new TenantPrismaClient(prisma);

async function main(): Promise<void> {
  console.log('[seed] Starting idempotent Versport database seed...');

  // 1. Platform Super Admin (DEC-TECH-001 Argon2id / DEC-SEC-004 password >= 10 chars)
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin@Versport2026!';
  const passwordHash = await argon2.hash(adminPassword, {
    type: argon2.argon2id,
  });

  const superAdmin = await prisma.user.upsert({
    where: { username: 'superadmin' },
    update: {},
    create: {
      username: 'superadmin',
      email: 'admin@versport.local',
      passwordHash,
      fullName: 'Versport Super Administrator',
      isSuperAdmin: true,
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
  await tenantClient.withTenant(sampleEvent.id, async (tx) => {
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

    await tx.division.upsert({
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

    const sampleTeams = [
      { name: 'ทีมสีแดง', shortName: 'RED', colorHex: '#DC2626' },
      { name: 'ทีมสีน้ำเงิน', shortName: 'BLU', colorHex: '#2563EB' },
    ];

    for (const team of sampleTeams) {
      await tx.team.upsert({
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
    }
  });

  console.log(
    `[seed] Completed successfully (event=${sampleEvent.slug}, admin=${superAdmin.username}).`,
  );
}

main()
  .catch((error) => {
    console.error('[seed] Failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
