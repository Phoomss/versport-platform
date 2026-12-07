/**
 * Idempotent Database Seed Script (SRS-DATA-06, NFR-07 <= 15 min)
 * Run with: pnpm db:seed
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('[seed] Starting idempotent Versport seed...');
  // TODO (Phase 1): Seed initial Super Admin, sample Event, Venues, Sports, Divisions, Teams
  console.log('[seed] Completed successfully.');
}

main()
  .catch((error) => {
    console.error('[seed] Failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
