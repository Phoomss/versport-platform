# Release Notes — APPROVED SRS BASELINE v1.0.0

> **Release Date:** `2026-12-07` · **Status:** **`APPROVED SRS BASELINE (v1.0.0)`** · **Tag:** `srs-baseline-v1.0.0`

## Highlights of Baseline v1.0.0
1. **All 8 Mandatory Release Gates Passed (`8 / 8 PASS`):** ผ่านการตรวจสอบ Source Integrity, 4/4 Critical Decisions, 32/32 Remaining Decisions (รวม `DEC-BIZ-019` Waiver และ `NFRA-09` 8/8 Env Specs), 14/14 Measurable NFRs, 134/134 Audit Findings Closure (`130 VERIFIED` + `4 CONFIRMED` Non-Defect, `0` Open), IEEE 29148 Quality, Cross-Domain Consistency และ 8-Link Traceability
2. **4 Critical Architecture & Business Decisions Locked (`Option A`):**
   - `DEC-DB-001`: `event_id NOT NULL` ใน 7 ตารางลูก + Composite Tenant FK + PostgreSQL RLS (`app.current_event_id`) + Layer 4.5
   - `DEC-SEC-001`: Global `users` + Tenant Membership Boundary + One-Time Activation/Reset Token (`<= 24h`)
   - `DEC-BIZ-007`: 6-State Result Approval (`pending → live_provisional → submitted → verified → official` + `disputed`) พร้อมป้ายผลไม่เป็นทางการบน Live/OBS
   - `DEC-BIZ-009`: Controlled Cascade Reset + Auto-Revoke E-Certificate ใน ACID Transaction เดียวพร้อม Double Confirmation + Impact Preview + `audit_logs.reason`
3. **Finalized Tech Stack, Data & Security Standards:** Node.js 20 LTS (TS + NestJS/Express), Prisma ORM, PostgreSQL 16 (`UUID v7`), Redis 7+, WebSocket + Redis Pub/Sub (+ Polling Fallback), `Argon2id`, 15m Access / 7d Refresh Rotation, Transactional Outbox (Web Push VAPID + LINE Messaging API — LINE Notify Excluded), `UNIQUE(event_id, team_id, student_code)`, 5 Match States (`scheduled|live|finished|postponed|cancelled`) + `duration_minutes`
4. **Approved Measurable NFR Targets:** WCAG 2.1 Level AA, `500` concurrent users (`<= 5` events, `<= 20` live matches), `99.5%` competition-day uptime, WAL `RPO <= 15m / RTO <= 60m`, `365`-day PDPA retention, `>= 70%` Core Logic coverage, `T08 <= 15m` on `2 vCPU / 4 GB RAM / >= 50 Mbps`
5. **Approved Baseline Package Structure:** `SRS_BASELINE/00_Governance/` (12 files), `SRS_BASELINE/01_SRS/` (10 files), `SRS_BASELINE/02_Appendices/` (4 files), `VERSION.md`, `RELEASE_NOTES.md`, `SHA256_MANIFEST.txt`, `BASELINE_ESTABLISHMENT_REPORT.md`
