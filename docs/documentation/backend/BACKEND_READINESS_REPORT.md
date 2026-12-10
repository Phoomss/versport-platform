# Versport Platform — Backend Production Readiness Report (SRS v1.1.0 / CR-001)

> **Scope:** Backend-Only (`packages/shared`, `packages/database`, `apps/api`, `apps/worker`, `tests/load`)
> **Architecture:** NestJS Modular Monolith (`15` Domain Modules) + Standalone BullMQ Worker (`5` Processors, `5` Schedulers) + PostgreSQL 16 RLS (`22` RLS-enforced tables) + Single Redis 7+ (`Cache + Socket.IO Adapter + Throttler + BullMQ`)

---

## 1. Delivered Phases & Git Branch Summary

| Phase / Sprint | Branch | Scope Delivered |
|---|---|---|
| **Sprint 0** | `feat/core-infra` | Shared schemas & XSS sanitizer, Global Audit, Storage (Magic Bytes + Rollback), BullMQ Producer, Idempotency, Pino/Health/Metrics/Sentry/Redis Throttler, EmailProcessor, IdempotencyCleanup |
| **Phase 1 — 1.1A** | `feat/events-management` | `EventsModule` (CRUD, Theme Studio, Clone, Lifecycle state machine, Public Profile) |
| **Phase 1 — 1.1B** | `feat/venues-sports-divisions` | `VenuesModule` & `SportsDivisionsModule` (CRUD, Rulebook PDF, Cover WebP, ON DELETE RESTRICT) |
| **Phase 1 — 1.2** | `feat/teams-entries-news` | `TeamsAthletesModule` (Teams), `EntriesModule` (<=32/division), `NewsMediaModule` (News CMS), Worker `MediaProcessor` (WebP <= 300KB) & `NewsPublisherScheduler` |
| **Phase 1 — 1.3** | `feat/matches-scoring-core` | Prisma migration (`verified_at`, `officialized_at`), `MatchesScoringModule` Core (Manual Bracket, Conflict Detector, Multi-Sport Validator, 6-State Machine + Optimistic Lock + Idempotency, ACID Auto-Advance, Exceptions, Unlock Impact Preview & Cascade) |
| **Phase 1 — 1.4** | `feat/placements-medal-tally` | `PlacementsCertificatesModule` Part A (Placements single/shared 3rd place + Dynamic Olympic Medal Tally + Redis Cache) |
| **Phase 2 — 2.1** | `feat/athletes-eid-checkin` | Prisma migration (`rejection_reason`, `ticker_expires_at`), Athlete PDPA/Window/BR-005, Admin Verify/Reject & Digital E-ID Signed JWT, `entry_athletes` Row-Lock Quota & Individual Sports, QR Match Roster Check-in |
| **Phase 2 — 2.2** | `feat/realtime-obs-gallery` | `RealtimeModule` (`RedisIoAdapter`, `LiveScoreGateway`, `RealtimePublisherService`, `GET /obs/overlay/:token`, REST `/live` Resync), Media Gallery (`media_assets`) & Live Ticker Auto-Expiry |
| **Phase 3 — 3.1** | `feat/auto-scheduler-standings` | `AutoSchedulerService` (`knockout`/`round_robin`/`group_knockout`/`ranking` + Constraint Solver, Preview/Commit) & `StandingsService` (Multi-Way Tie-Breaker Engine + Redis Cache) |
| **Phase 3 — 3.2** | `feat/disputes-certificates` | `DisputesModule` (30m window, private evidence, `FOR UPDATE` lock, review workflow), E-Certificates Issuance/Download/Revocation, `GET /verify/:verify_code` (PDPA Whitelist), Worker Zero-Chromium `CertificateProcessor` (`pdf-lib` + `fontkit`) |
| **Phase 3 — 3.3** | `feat/outbox-exports-pdpa` | `NotificationsModule` (Web Push/LINE OA + Transactional Outbox), Official Exports (`XLSX`/`PDF` + `DRAFT` banner), Super Admin Cross-Institution Reports, Worker `MatchReminderScheduler`, `OutboxPollerScheduler`, `NotificationProcessor`, `ExportProcessor`, `PdpaAnonymizerScheduler` |
| **Phase 4** | `chore/backend-hardening` | OpenAPI 3.1 Contract (`docs/documentation/backend/openapi.json` — **121 paths**), k6 500-VU Stress Script, Worker Unit Test Suite, Automated Security/RLS/Fuzzing/Concurrency Fault-Injection Suite |

---

## 2. Guardrails & NFR Compliance Checklist

- **Zero-Chromium Worker (`Guardrail #1`):** `CertificateProcessor` and `ExportProcessor` render PDFs strictly with `pdf-lib` + `@pdf-lib/fontkit` (zero Puppeteer/Chromium).
- **Single Redis 7+ (`Guardrail #2`):** Shared Redis powers Caching, `@socket.io/redis-adapter`, `@nestjs/throttler` (`RedisThrottlerStorage`), and BullMQ queues.
- **PostgreSQL 16 Row-Level Security (`DEC-DB-001`):** `ENABLE` + `FORCE ROW LEVEL SECURITY` verified across all 22 tenant/dual-scope tables; `REVOKE UPDATE, DELETE ON TABLE "audit_logs" FROM versport_app` verified.
- **PDPA Privacy (`DEC-BIZ-014`, `NFR-10`):**
  - Athlete registration requires explicit `consentAccepted: true` (`consentAt` timestamp).
  - Athlete photos, dispute evidence, E-Certificate PDFs, and Official Exports stored exclusively in `private` object storage with short-lived Presigned URLs (`300s`).
  - `GET /verify/:verify_code` enforces strict PDPA Whitelist (zero `studentCode`/`photoUrl`).
  - `PdpaAnonymizerScheduler` anonymizes athletes 365 days post-archive without altering Olympic Medal Tallies.
- **OpenAPI 3.1 Contract (`T08`, `NFR-07`):** Exported to `docs/documentation/backend/openapi.json` via `pnpm --filter @versport/api openapi:export`.

---

## 3. Operational Runbook Commands

```bash
# 1. Regenerate Prisma Client & deploy migrations
pnpm db:generate
pnpm db:migrate:deploy

# 2. Export OpenAPI 3.1 contract (121 paths)
pnpm --filter @versport/api openapi:export

# 3. Run full backend verification (API Jest + Coverage >= 70% + Worker Unit Tests)
pnpm format:check
pnpm --filter @versport/api lint && pnpm --filter @versport/worker lint
pnpm --filter @versport/api typecheck && pnpm --filter @versport/worker typecheck
pnpm --filter @versport/api build && pnpm --filter @versport/worker build
pnpm --filter @versport/api test:cov
pnpm --filter @versport/worker test

# 4. Run k6 500-VU Load & Stress Test (requires running API + seeded event)
API_BASE_URL=http://localhost:4000 EVENT_SLUGS=su-games-2026 k6 run tests/load/k6-scoreboard-stress.js

# 5. PostgreSQL Backup & Restore Drill (Target: RTO <= 60m, RPO <= 15m)
pg_dump --format=custom --no-owner "$DATABASE_URL" > versport_backup.dump
pg_restore --clean --if-exists --no-owner --dbname="$RESTORE_DATABASE_URL" versport_backup.dump
```
