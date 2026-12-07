# 06 — Updated Cross-Domain Traceability Matrix (Working Copy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 4 — Updated Specification Working Copy (8-Layer End-to-End Traceability: Feature → FR → NFR → RBAC → BR → DB → API → Test)
> **วันที่จัดทำ:** 2026-12-07
> **Document Classification:** **WORKING COPY (DRAFT — NOT APPROVED BASELINE)**
> **Governance Notice (§4.4 & §5 Phase 4):** เอกสารนี้แยกส่วนที่ยืนยันจากต้นฉบับ (`CONFIRMED`) ออกจากข้อเสนอปรับปรุง (`PROPOSED`) และรายการที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างชัดเจน · **ไม่มีข้อเสนอใดที่ถูกถือว่าอนุมัติแล้ว** · ไฟล์ Excel ต้นฉบับไม่ถูกแก้ไข

---

## 1. การซ่อมแซม Broken Links จาก Baseline Audit

- **Traceability ผิดพลาด 4 จุด (`XDA-02`):** แก้ไขใน Working Copy (`CHG-107`): `FR-06.3 → NFR-04` (แทน `NFR-02`), ลบ `T03` ออกจาก `NFR-01`, ลบ `T09` ออกจาก `NFR-03`, เชื่อม `NFR-05 ↔ T09` สองทาง
- **Test Coverage (`XDA-03`):** ขยายจาก 10 Test Cases (ครอบคลุม 14/32 FR = 43.75%) เป็น **30 Test Scenarios (`T01`–`T30`, แยก `T03a/b`, `T05a/b`)** ครอบคลุม **43/43 FR (32 Original + 11 Proposed = 100%)** และ **14/14 NFR (100%)**
- **RBAC & DB Coverage (`XDA-04`, `XDA-05`):** ปิด 8 Orphan Permissions ด้วย `FR-13.1..16.1` และปิด 10 FR ขาด DB ด้วย 5 Proposed Tables + Column Additions
- **External Source Ref (`SRC-09`, `SRC-10`):** คงสถานะ **`NEEDS EVIDENCE`** สำหรับเอกสารภายนอก `A-F*`/`B-F*`/`A-D*`/`C06` จนกว่าเจ้าของโครงการจะส่งมอบ (`DEC-BIZ-019`)

## 2. Updated 8-Layer Traceability Matrix (32 Original FRs + 11 Proposed New FRs = 43 FRs)

| FR ID | Phase (Proposed) | NFR | RBAC Perm | Business Rules | DB Entities | Proposed API Group | Test Scenarios | Status |
|---|---|---|---|---|---|---|---|---|
| `FR-01.1` | Phase 1 | NFR-03, NFR-06 | PERM-EVT-01 | BR-001 | `events`, `event_memberships` | `/api/v1/admin/events` | T11 | **PENDING BUSINESS DECISION** |
| `FR-01.2` | Phase 1 | NFR-01, NFR-02, NFR-05 | PERM-EVT-02 | — | `events` | `/api/v1/e/:slug/settings` | T01 | **PENDING BUSINESS DECISION** |
| `FR-01.3` | Phase 1 | NFR-05 | — | — | `events`, `teams` | `Client/Theme Engine` | T09 | **PROPOSED** |
| `FR-02.1` | Phase 1 | NFR-03 | PERM-CMS-01 | — | `news` | `/api/v1/e/:slug/news` | T12 | **PENDING BUSINESS DECISION** |
| `FR-02.2` | Phase 2 | NFR-02 | PERM-CMS-01 | — | `news`, `media_assets` | `/api/v1/e/:slug/media & ticker` | T13 | **PENDING BUSINESS DECISION** |
| `FR-02.3` | Phase 1 | NFR-01, NFR-02 | PERM-PUB-01 | — | `news`, `media_assets` | `/api/v1/public/e/:slug/news` | T14 | **PROPOSED** |
| `FR-03.1` | Phase 1 | — | PERM-CMS-01 | — | `sports`, `venues` | `/api/v1/e/:slug/sports` | T15 | **PENDING BUSINESS DECISION** |
| `FR-03.2` | Phase 1 | — | PERM-CMS-01 | BR-002, BR-003 | `divisions` | `/api/v1/e/:slug/divisions` | T16 | **PENDING BUSINESS DECISION** |
| `FR-04.1` | Phase 1 | — | PERM-TEAM-01 | — | `teams`, `entries` | `/api/v1/e/:slug/teams & entries` | T17 | **PENDING BUSINESS DECISION** |
| `FR-04.2` | Phase 2 | NFR-03, NFR-10 | PERM-ATH-01 | BR-005 | `athletes`, `entry_athletes` | `/api/v1/e/:slug/athletes` | T02 | **PENDING BUSINESS DECISION** |
| `FR-04.3` | Phase 2 | — | PERM-EID-01 | — | `athletes` | `/api/v1/e/:slug/athletes/:id/eid` | T02 | **PENDING BUSINESS DECISION** |
| `FR-05.1` | Phase 1 | — | PERM-SCH-01 | — | `venues` | `/api/v1/e/:slug/venues` | T18 | **PENDING BUSINESS DECISION** |
| `FR-05.2` | Phase 1 | — | PERM-SCH-01 | BR-006 | `matches`, `venues` | `/api/v1/e/:slug/matches` | T03a | **PENDING BUSINESS DECISION** |
| `FR-05.3` | Phase 3 | — | PERM-SCH-01 | BR-004 | `matches`, `entries`, `venues` | `/api/v1/e/:slug/divisions/:id/auto-schedule` | T03b | **PENDING BUSINESS DECISION** |
| `FR-05.4` | Phase 1 | NFR-01, NFR-02 | PERM-PUB-01 | — | `matches`, `sports`, `teams`, `venues` | `/api/v1/public/e/:slug/matches` | T19 | **PROPOSED** |
| `FR-06.1` | Phase 2 | NFR-01 | PERM-MAT-01 | — | `match_rosters`, `athletes`, `entry_athletes` | `/api/v1/e/:slug/matches/:id/checkin` | T04 | **PENDING BUSINESS DECISION** |
| `FR-06.2` | Phase 1 | NFR-01 | PERM-MAT-02 | RULE-03, BR-002 | `matches`, `match_entries` | `/api/v1/e/:slug/matches/:id/score` | T04, T20 | **PENDING BUSINESS DECISION** |
| `FR-06.3` | Phase 2 | NFR-04 | PERM-MAT-02 | RULE-04 | `matches`, `match_entries`, `idempotency_keys` | `/api/v1/e/:slug/matches/:id/score (Idempotent)` | T10 | **PENDING TECHNICAL DECISION** |
| `FR-07.1` | Phase 2 | NFR-02, NFR-06 | PERM-PUB-01 | — | `matches`, `match_entries` | `WS/SSE /live/e/:slug` | T04 | **PENDING BUSINESS DECISION** |
| `FR-07.2` | Phase 2 | NFR-02 | PERM-OBS-01 | — | `matches`, `teams` | `/obs/overlay/:token` | T04 | **PENDING BUSINESS DECISION** |
| `FR-08.1` | Phase 1 | NFR-04 | PERM-MAT-03 | RULE-03, BR-007 | `matches`, `audit_logs` | `/api/v1/e/:slug/divisions/:id/bracket & unlock` | T05a, T07 | **PENDING BUSINESS DECISION** |
| `FR-08.2` | P1 (Proposed ← P3) | — | — | RULE-02, BR-003 | `match_entries`, `divisions`, `entries` | `/api/v1/public/e/:slug/divisions/:id/standings` | T21 | **PENDING BUSINESS DECISION** |
| `FR-08.3` | Phase 1 | NFR-04 | PERM-PLC-01 | RULE-02, BR-004 | `placements`, `teams` | `/api/v1/e/:slug/placements & medals` | T05a | **PENDING BUSINESS DECISION** |
| `FR-08.4` | Phase 3 | — | PERM-PLC-01, PERM-CRT-01, PERM-CRT-02 | — | `certificates`, `placements`, `entry_athletes` | `/api/v1/e/:slug/certificates` | T05b | **PENDING BUSINESS DECISION** |
| `FR-09.1` | Phase 2 | NFR-01 | PERM-PUB-01 | — | — (Client) | `Client localStorage` | T22 | **CONFIRMED** |
| `FR-09.2` | Phase 3 | — | PERM-PUB-01, PERM-CMS-01 | — | `matches`, `placements` | `Client Canvas + /public/assets` | T23 | **PENDING BUSINESS DECISION** |
| `FR-09.3` | Phase 1 | — | PERM-PUB-01 | — | `events`, `matches` | `Client Share + /about` | T24 | **PENDING BUSINESS DECISION** |
| `FR-10.1` | Phase 3 | NFR-14 | — | — | `push_subscriptions`, `notification_logs`, `matches` | `/api/v1/e/:slug/subscriptions` | T25 | **PENDING TECHNICAL DECISION** |
| `FR-11.1` | P1a/P3b (Proposed) | NFR-04 | PERM-AUD-01 | RULE-03 | `audit_logs` | `/api/v1/e/:slug/audit-logs` | T07 | **PENDING BUSINESS DECISION** |
| `FR-11.2` | Phase 3 | — | PERM-DSP-01 | BR-008 | `disputes`, `dispute_attachments` | `/api/v1/e/:slug/matches/:id/disputes` | T26 | **PENDING BUSINESS DECISION** |
| `FR-12.1` | Phase 1 | NFR-03 | PERM-ACC-01 | RULE-01 | `users`, `refresh_tokens`, `event_memberships` | `/api/v1/auth/*` | T06 | **PENDING BUSINESS DECISION** |
| `FR-12.2` | Phase 3 | — | PERM-PLC-01 | — | `placements`, `matches`, `match_entries` | `/api/v1/e/:slug/reports/export` | T27 | **PENDING BUSINESS DECISION** |
| `FR-13.1` *(NEW)* | P1 (NEW) | — | PERM-ACC-02, PERM-ACC-03 | — | `users`, `event_memberships` | `/api/v1/e/:slug/memberships & /admin/users` | T06 | **PENDING BUSINESS DECISION** |
| `FR-13.2` *(NEW)* | P1 (NEW) | NFR-03 | PERM-ACC-01 | — | `users`, `refresh_tokens` | `/api/v1/auth/password*` | T06 | **PENDING BUSINESS DECISION** |
| `FR-13.3` *(NEW)* | P1 (NEW) | — | PERM-ACC-02 | — | `scorekeeper_assignments`, `sports` | `/api/v1/e/:slug/scorekeepers/assignments` | T06 | **PROPOSED** |
| `FR-13.4` *(NEW)* | P1 (NEW) | — | PERM-EVT-01 | — | `events` | `/api/v1/admin/events/:id/status` | T11 | **PENDING BUSINESS DECISION** |
| `FR-14.1` *(NEW)* | P2 (NEW) | — | PERM-ATH-01, PERM-ATH-02 | — | `events`, `athletes` | `/api/v1/e/:slug/athletes/:id/verify` | T02 | **PENDING BUSINESS DECISION** |
| `FR-14.2` *(NEW)* | P1 (NEW) | — | PERM-TEAM-01 | — | `entries`, `matches` | `/api/v1/e/:slug/divisions/:id/entries & bracket` | T03a, T05a | **PENDING BUSINESS DECISION** |
| `FR-15.1` *(NEW)* | P1 (NEW) | — | PERM-MAT-02, PERM-MAT-03 | BR-007 | `matches`, `match_entries` | `/api/v1/e/:slug/matches/:id/verify` | T04, T07 | **PENDING BUSINESS DECISION** |
| `FR-15.2` *(NEW)* | P1 (NEW) | — | PERM-SCH-01, PERM-MAT-03 | BR-004 | `matches`, `match_entries`, `entries` | `/api/v1/e/:slug/matches/:id/exception & reschedule` | T28 | **PENDING BUSINESS DECISION** |
| `FR-15.3` *(NEW)* | P3 (NEW) | — | PERM-DSP-02 | BR-008 | `disputes`, `audit_logs` | `/api/v1/e/:slug/disputes/:id/resolve` | T26 | **PENDING BUSINESS DECISION** |
| `FR-15.4` *(NEW)* | P3 (NEW) | — | PERM-PLC-01, PERM-CRT-02 | — | `certificates` | `/api/v1/public/certificates/verify/:code` | T05b | **PENDING BUSINESS DECISION** |
| `FR-16.1` *(NEW)* | P3 (NEW) | — | PERM-PLT-01 | — | `events`, `matches`, `athletes` | `/api/v1/admin/reports/platform` | T29 | **PENDING BUSINESS DECISION** |

## 3. Proposed Expanded Test Scenarios Catalogue (`T01`–`T30`)

| Test ID | Scope / Type | Target FR / NFR | Status |
|---|---|---|---|
| `T01` | Multi-Tenant Branding & Theme Switch (Original) | `FR-01.2` | `CONFIRMED` *(Expand Pass Criteria)* |
| `T02` | Athlete Registration, Quota, Window, Verification & E-ID (Expanded) | `FR-04.2`, `FR-04.3`, `FR-14.1` | `PROPOSED` |
| `T03a` / `T03b` | Split T03: (a) Conflict Detection & Manual Bracket P1 · (b) Auto-Scheduler P3 | `FR-05.2`, `FR-14.2` / `FR-05.3` | `PROPOSED` |
| `T04` | QR Check-in, Score Entry, Live Score & OBS ≤1s (Expanded with FR-06.2/15.1) | `FR-06.1`, `FR-06.2`, `FR-07.1`, `FR-07.2`, `FR-15.1`, `NFR-01`, `NFR-02` | `PROPOSED` |
| `T05a` / `T05b` | Split T05: (a) Knockout + Shared 3rd + Medal Tally P1 · (b) E-Cert + Revocation P3 | `FR-08.1`, `FR-08.3` / `FR-08.4`, `FR-15.4` | `PROPOSED` |
| `T06` | Security Suite: Cross-Tenant IDOR, Object-Level IDOR, Account Escalation, Suspended User, Password/Scope | `FR-12.1`, `FR-13.1`, `FR-13.2`, `FR-13.3`, `NFR-03`, `RULE-01` | `PROPOSED` |
| `T07` | Bracket Lock, Admin Unlock Cascade, Certificate Revocation & Append-Only Audit Log | `FR-08.1`, `FR-11.1`, `FR-15.1`, `NFR-04`, `RULE-03` | `PROPOSED` |
| `T08` | Clean-Machine Docker/Migration/Seed Deployment ≤15 min (Original) | `NFR-07` | `CONFIRMED` |
| `T09` | Auto-Contrast ≥4.5:1 & Accessibility Check (Decoupled from Onboarding) | `FR-01.3`, `NFR-05` | `PROPOSED` |
| `T10` | Offline Queue Idempotency, 409 Conflict & 401 Re-Auth Sync (Expanded) | `FR-06.3`, `NFR-04`, `RULE-04` | `PROPOSED` |
| `T11`–`T29` *(NEW)* | Dedicated Positive + Negative Scenarios for 18 Previously Uncovered Original FRs + New FRs | `FR-01.1`, `02.1..02.3`, `03.1..03.2`, `04.1`, `05.1`, `05.4`, `06.2`, `08.2`, `09.1..09.3`, `10.1`, `11.2`, `12.2`, `13.4`, `15.2`, `15.3`, `16.1` | `PROPOSED` |
| `T30` *(NEW)* | Scalability, Capacity, Availability, Backup Restore & PDPA Compliance Suite | `NFR-06`, `NFR-08..14` | `PROPOSED` |
