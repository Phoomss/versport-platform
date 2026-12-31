# ภาคผนวก ง — บันทึกสรุปการตัดสินใจทั้ง 36 ข้อ (เวอร์ชัน 1.1.0 · อัปเดตตาม CR-001)

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **เวอร์ชันเอกสาร:** **`v1.1.0-RC`** *(ปรับปรุงจาก `v1.0.0` ภายใต้คำขอเปลี่ยนแปลง `CR-001`)*
> **สถานะเอกสาร:** **`PENDING APPROVAL (CR-001)`** *(รอลงนามรับรอง `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` · ชุด `SRS_BASELINE/` v1.0.0 เดิมยังคงถูกแช่แข็งไม่ถูกแก้ไขทับ)*
> **ชุดเทคโนโลยีมาตรฐาน (`CR-001`):** **Backend: `NestJS` (Node.js 20 LTS / TypeScript) · Frontend: `Next.js 14+` (React 18+ / TypeScript / PWA)**
> **ผู้จัดทำ:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **วันที่จัดทำ:** `2026-12-07`

---

> Snapshot แช่แข็งจากหลักฐานอนุมัติลงนามจริง `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b6019935b0e8902395a483d8aac046b827fcb4fb53b263127cee53f`)

## ง.1 การตัดสินใจระดับวิกฤต 4 ข้อ (อนุมัติแล้ว)
— 4 Critical Decisions Formal Approval (`BLK-01`–`BLK-04` · Unblocks GATE 1)

### B.1 `DEC-DB-001` — Database-Level Multi-Tenant Isolation (`DBA-03` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/01_DEC-DB-001_Tenant_Isolation.md`
- **Selected Option:** `Option A` (`event_id NOT NULL` in 7 child tables + Composite Tenant FK + PostgreSQL RLS + Layer 4.5)
- **Decision Rationale:** ป้องกันข้อมูลรั่วหรือปนข้ามสถาบันแบบ Defense-in-Depth ทั้งระดับฐานข้อมูล (Composite FK + RLS) และระดับ Application (Layer 4.5) สอดคล้องกับ `RULE-01`
- **Conditions / Limitations:** ต้องตั้งค่า `app.current_event_id` ใน DB session ทุก Request ที่ผ่าน Middleware ชั้นที่ 2
- **Approver Name:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ
- **Approver Position:** Full-Stack Developer / Acting Database & Security Architect
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B1`
- **Approval Status:** `APPROVED`

### B.2 `DEC-SEC-001` — Event Admin Permissions on Shared User Accounts (`RBA-08` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/02_DEC-SEC-001_Event_Admin_Permissions.md`
- **Selected Option:** `Option A` (Keep Global `users` + Enforce Tenant Membership Boundary + Self-Service One-Time Activation/Reset Link)
- **Decision Rationale:** รองรับให้ 1 บัญชีเข้าร่วมได้หลายงานกีฬา (เช่น มรน. และ พ.จ.น.ก.) โดยจำกัดสิทธิ์ Event Admin ไว้เฉพาะ `event_memberships` ของงานตนเอง ห้ามแก้ไขบัญชีกลางของผู้อื่น
- **Conditions / Limitations:** ลิงก์ Activation/Reset ต้องเป็น One-Time Token อายุไม่เกิน 24 ชั่วโมง
- **Approver Name:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ
- **Approver Position:** Full-Stack Developer / Acting Security Architect
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B2`
- **Approval Status:** `APPROVED`

### B.3 `DEC-BIZ-007` — Result Approval Workflow & Provisional Display (`BRA-02` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/04_DEC-BIZ-007_Result_Approval.md`
- **Selected Option:** `Option A` (6-State Admin Verify: `pending → live_provisional → submitted → verified → official` + `disputed`)
- **Decision Rationale:** แสดงผลสดกลางสนาม (`live_provisional`) ได้ทันทีพร้อมป้าย "ผลไม่เป็นทางการ" และต้องผ่านการยืนยัน (`verified`/`official`) ก่อนคำนวณเหรียญและออกเกียรติบัตร
- **Conditions / Limitations:** หน้าสาธารณะและ OBS Overlay ต้องแสดงสถานะผลไม่เป็นทางการอย่างชัดเจนก่อนถึงสถานะ `official`
- **Approver Name:** นายสมหมาย สุภาวงศ์
- **Approver Position:** Full-Stack Developer / Acting Business Owner & Sports Director
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B3`
- **Approval Status:** `APPROVED`

### B.4 `DEC-BIZ-009` — Unlock Cascade Policy & Certificate Revocation (`BRA-02` CRITICAL)
- **Reference:** `remediation/06_Critical_Decision_Review/03_DEC-BIZ-009_Unlock_Cascade.md`
- **Selected Option:** `Option A` (Controlled Cascade Reset + Revoke Issued Certificates in Single ACID Transaction + Mandatory `audit_logs.reason`)
- **Decision Rationale:** รักษาความสอดคล้องของสาย Bracket, ตารางเหรียญ และเกียรติบัตร 100% เมื่อปลดล็อกแก้ผลย้อนหลัง โดยเพิกถอน E-Certificate เดิมอัตโนมัติใน ACID Transaction เดียวกันพร้อมบันทึกเหตุผล
- **Conditions / Limitations:** ต้องยืนยันสองชั้น (Double Confirmation) พร้อมแสดงรายการแมตช์และเกียรติบัตรที่จะได้รับผลกระทบก่อนรัน Cascade Reset
- **Approver Name:** นายสมหมาย สุภาวงศ์
- **Approver Position:** Full-Stack Developer / Acting Business Owner & Sports Director
- **Approval Date:** `2026-12-07`
- **Approval Evidence / Reference:** `VERSPORT-DEC-2026-12-07-B4`
- **Approval Status:** `APPROVED`

## ง.2 การตัดสินใจเพิ่มเติม 31 ข้อ (อนุมัติแล้ว + อัปเดต `DEC-TECH-001` ตาม `CR-001`)
— 31 Remaining Decisions Closure (`BLK-06`–`BLK-10` · Unblocks GATE 2)

| # | Decision ID | Subject | Required Owner Role | Selected Option / Resolution | Disposition | Approver Name & Position | Approval Date | Evidence Ref | Conditions / Milestone |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | `DEC-BIZ-001` | Individual Sports, Multi-Entry per Team & Ranking Format Scope | Business Owner / Sports Director | รองรับทั้งกีฬาทีม (1 entry/team) และกีฬาบุคคล/ranking (multi-entry/team ผ่าน `entries`) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C01` | Phase 1 (Team), Phase 2 (Individual) |
| 2 | `DEC-BIZ-002` | Multi-Sport Score Types & Winner Determination Rules | Sports Director | รองรับ `points` (มากชนะ), `sets` (ชนะเซตมากสุด), `time` (เวลาน้อยชนะ), `esports` (BO3/BO5) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C02` | กำหนดต่อรุ่นใน `divisions` |
| 3 | `DEC-BIZ-003` | Round Robin Points, Tie-Breaker Rules & Group Qualification | Sports Director | ชนะ 3 / เสมอ 1 / แพ้ 0 (ปรับได้ใน JSONB); Tie-breaker: คะแนน → H2H → ผลต่าง → ได้มากสุด → จับฉลาก | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C03` | Phase 3 Auto-Standings |
| 4 | `DEC-BIZ-004` | Competition Exceptions, Knockout Draw, Seeding/Bye & Medal Ordering | Business Owner / Sports Director | รองรับ `walkover`, `dq`, `cancelled`; Bye วางให้ Seed ต้น; เรียงเหรียญแบบ Olympic (ทอง→เงิน→ทองแดง) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C04` | Phase 1 |
| 5 | `DEC-BIZ-005` | Registration Window, Eligibility, Multi-Role & Duplicate Athlete Rules | Business Owner | กำหนดวันปิดรับสมัครใน `events`; ห้ามลงซ้ำข้ามทีมในงานเดียวกัน; เช็กโควตานักกีฬาต่อชนิดกีฬา | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C05` | Phase 2 |
| 6 | `DEC-BIZ-006` | Match 5-Status Lifecycle, Schedule Duration & Conflict Policy | Sports Director | 5 สถานะ (`scheduled`, `live`, `finished`, `postponed`, `cancelled`); เพิ่ม `duration_minutes` เพื่อเตือนตารางชน | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C06` | Phase 1 |
| 7 | `DEC-BIZ-008` | Segregation of Duties (Maker-Checker) for Result Verification | Business Owner | แยกผู้กรอก (`Scorekeeper`) กับผู้ยืนยัน (`Event Admin`); Event Admin กรอกและยืนยันเองได้พร้อมบันทึก `audit_logs` | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C07` | Phase 1 |
| 8 | `DEC-BIZ-010` | Event Onboarding Model, Event Lifecycle & Scorekeeper Scope | Product Owner | Super Admin อนุมัติสร้างงาน `/e/:slug`; สถานะ `draft→active→archived`; มอบหมาย Scorekeeper ระดับ `sport_id` | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C08` | Phase 1 |
| 9 | `DEC-BIZ-011` | Dispute Workflow, SLA Window, Freeze Policy & Official Report | Business Owner / Sports Director | Team Manager ยื่น Dispute ใน 30 นาทีหลัง `verified`; ระงับออก E-Cert จนกว่าจะตัดสิน; Export PDF/XLSX | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C09` | Phase 3 |
| 10 | `DEC-BIZ-012` | Undefined User Groups (PR, OBS Crew, Executives) & Token Authority | Product Owner / Business Owner | PR/ผู้บริหารใช้หน้าสาธารณะและโหลด Social Card; OBS Crew ใช้ Read-Only `obs_overlay_token` ที่ Event Admin รีเซ็ตได้ | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C10` | Phase 2 |
| 11 | `DEC-BIZ-013` | Secondary Feature Scope: Theme Preview, Deletion, Venue QR & Dev Page | Product Owner | Team Manager ดูตัวอย่างธีมแบบ Read-Only; ลบข่าว/สื่อ/กีฬาแบบ Soft Delete; เปิดใช้ Venue QR และหน้าผู้พัฒนา | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C11` | Phase 1–2 |
| 12 | `DEC-BIZ-014` | PDPA Privacy Policy, Data Retention, Public E-Cert & Media Consent | Business Owner / DPO | เก็บข้อมูลส่วนบุคคล 365 วันหลังปิดงานแล้ว Anonymize; หน้าตรวจ E-Cert ไม่แสดงรหัสนักศึกษาเต็ม; บังคับ Consent | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C12` | Phase 2–3 |
| 13 | `DEC-BIZ-015` | Phase Re-Alignment, Roadmap Correction & MoSCoW Priority | Product Owner / PM | ยึด 3 Phases (Phase 1 Core = Must, Phase 2 Live/PWA/E-ID = Should, Phase 3 Auto-Schedule/PR/E-Cert = Could) | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C13` | ตรงตาม Roadmap |
| 14 | `DEC-BIZ-016` | Performance Workload Model, Capacity Targets & Max Team Limits | Business Owner / Infra Lead | รองรับ 500 concurrent users/แพลตฟอร์ม, สูงสุด 5 active events, สูงสุด 32 ทีมต่อรุ่น (ค่าเริ่มต้น 4–6 ทีม) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C14` | สอดคล้อง `NFR-06` |
| 15 | `DEC-BIZ-017` | Availability SLA, Backup RPO/RTO & Disaster Recovery Policy | Business Owner / Infra Lead | Uptime วันแข่ง >= 99.5%; WAL Backup RPO <= 15 นาที / RTO <= 60 นาที | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C15` | สอดคล้อง `NFR-08`, `NFR-09` |
| 16 | `DEC-BIZ-018` | Usability Acceptance Criteria, WCAG, Browser & Localization | Product Owner / QA Lead | WCAG 2.1 AA; iOS Safari 16+, Android Chrome 110+, Desktop/OBS ล่าสุด; ภาษาไทย (พ.ศ.) เป็นหลัก | `APPROVED` | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` | `VERSPORT-DEC-C16` | สอดคล้อง `NFR-05`, `NFR-12` |
| 17 | `DEC-TECH-001` | Backend Runtime, Architecture, ORM & Password Hashing Standardization | Solution Architect | **Node.js 20 LTS (TypeScript + `NestJS` Modular Monolith + Standalone Worker ใน `pnpm`/`Turborepo` Monorepo)** *(ล็อกตัด Express และไม่แยก Microservices ตาม `CR-001`)*, Prisma ORM (`TenantPrismaService` RLS), `PDFKit`/`pdf-lib` (ตัด Puppeteer), `sharp`, `exceljs`, และ `Argon2id` (`argon2`) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C17` | Phase 1 |
| 18 | `DEC-TECH-002` | Real-Time Transport Protocol (WebSocket vs SSE) | Solution Architect | ล็อกใช้ **WebSocket (`@nestjs/websockets` + Socket.IO + `@socket.io/redis-adapter`)** + `socket.io-client` สำหรับ Live Scoreboard & OBS Overlay พร้อม REST Polling Fallback (`TanStack Query`) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C18` | Phase 2 |
| 19 | `DEC-TECH-003` | Offline Sync Conflict Resolution, Re-Auth & Optimistic Locking | Solution / DB Architect | ใช้ `Serwist` + `Dexie.js` (IndexedDB Queue), `version` (Optimistic Locking) + `client_request_id` (Idempotency Key); Server-wins default พร้อมแจ้ง Conflict | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C19` | Phase 2 |
| 20 | `DEC-TECH-004` | Notification Channel Architecture (LINE & Web Push Outbox) | Solution Architect / PO | ใช้ Transactional Outbox Pattern ผ่าน **`@nestjs/bullmq` บน `Redis 7+`** ใน `apps/worker` ส่งผ่าน `web-push` (VAPID) และ `@line/bot-sdk` (LINE Messaging API) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C20` | Phase 3 |
| 21 | `DEC-TECH-005` | JSONB Schema Versioning & API Validation Standard | Solution / DB Architect | ใส่ `schema_version` ในทุก JSONB (`theme_config`, `score_detail`, `tie_breaker_rules`) และ Validate ด้วย **`nestjs-zod` + `Zod` Schema ร่วมใน `packages/shared`** | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C21` | Phase 1 |
| 22 | `DEC-TECH-006` | Monitoring, Alerting & Maintainability Engineering Standards | Solution Architect | `nestjs-pino`, `@nestjs/terminus` (`/health`), `prom-client`, `@sentry/nestjs`, `Jest` + `@nestjs/testing` + `Supertest`, `Playwright` + `@axe-core/playwright`, `k6`, ESLint + Prettier + `GitHub Actions` CI | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C22` | Phase 1–2 |
| 23 | `DEC-SEC-002` | Super Admin Scope & Break-Glass Policy on Results | Business Owner / Security Architect | Super Admin แก้ผลแข่งได้เฉพาะโหมด Break-Glass พร้อมกรอกเหตุผลลง `audit_logs` และแจ้งเตือน Event Admin | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C23` | Phase 1 |
| 24 | `DEC-SEC-003` | Suspended Account Enforcement & Refresh Token Policy | Security Architect | Access Token 15 นาที + Refresh Token Rotation 7 วัน (`HttpOnly; Secure; SameSite=Lax`); Revoke ทันทีเมื่อระงับบัญชี | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C24` | Phase 1 |
| 25 | `DEC-SEC-004` | Security Controls Baseline (Password, Rate Limit, MFA, Upload) | Security Architect | รหัสผ่าน >= 10 ตัว; Rate Limit 5 ครั้ง/15 นาที + Lockout 15 นาที; ตรวจ Magic Bytes ไฟล์; Helmet Headers; MFA Optional | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C25` | Phase 1 |
| 26 | `DEC-SEC-005` | Public Bearer Token Standard (OBS, E-ID, Verify Code, QR) | Security Architect | 256-bit Random Base64URL (`obs_overlay_token`, `qr_code_token`); Signed JWT (`e_id_qr_token`); 12-char Random (`verify_code`) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C26` | Phase 2 |
| 27 | `DEC-SEC-006` | Object-Level Tenant Guard Architecture (Layer 4.5) | Security Architect | ตรวจ `resource.event_id === req.event.id` ทุก Service/Repository คู่กับ PostgreSQL RLS | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C27` | คู่กับ `DEC-DB-001` |
| 28 | `DEC-DB-002` | Primary Key Data Type Standard (`UUID v7` vs `BIGSERIAL`) | Database Architect | ใช้ **`UUID v7`** (Time-ordered UUID) ทุกตาราง เพื่อกัน ID Enumeration และรักษาประสิทธิภาพ Index | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C28` | Phase 1 |
| 29 | `DEC-DB-003` | Referential Actions (`ON DELETE`) & Soft Delete / Archive Policy | Database Architect / Business Owner | `ON DELETE RESTRICT` สำหรับข้อมูลการแข่ง/คะแนน/เหรียญ; Soft Delete (`deleted_at`) สำหรับข่าว/กีฬา/สื่อ; Archive สำหรับงาน | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C29` | Phase 1 |
| 30 | `DEC-DB-004` | Multi-Institution Athlete Identifier Uniqueness (`athletes`) | Business Owner / Database Architect | ใช้ `UNIQUE(event_id, team_id, student_code)` เพื่อรองรับรหัสนักศึกษาซ้ำข้ามสถาบันในงาน พ.จ.น.ก. | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C30` | ปิดความเสี่ยง `RISK-17` |
| 31 | `DEC-DB-005` | Denormalization Controls & `institutions` Table | Database Architect / Product Owner | คง `score_display` (สร้างอัตโนมัติฝั่ง Backend); คุม `match_rosters.entry_id` ด้วย Composite FK; เก็บ `institution_name` ใน `events` | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C31` | Phase 1–2 |

## ง.3 ข้อยกเว้นเอกสารภายนอก `DEC-BIZ-019` (อนุมัติแล้ว)
— `DEC-BIZ-019` External Source Documents Disposition (`BLK-05` · Unblocks GATE 0, GATE 2, GATE 7)

- **Chosen Disposition:** `AUTHORIZED_WAIVER_NEW_SOURCE_OF_TRUTH`
- **If Files Attached — File Paths in Workspace:** `N/A (Authorized Waiver Applied)`
- **If Waiver Authorized — Explicit Scope of Exclusion & Duplicate `B-F09` Resolution:** ยกเว้นการแนบเอกสารต้นทางย่อย 23 ไฟล์ภายนอก และอนุมัติให้ใช้ชุดเอกสาร `Final Core Spec (FR / NFR / RBAC / Database)` ร่วมกับ `npru Sport mini project.pdf` เป็น New Source of Truth ฉบับสมบูรณ์ พร้อมแยกรหัส `B-F09` ที่ซ้ำกันเป็น `FR-07.1` (Real-Time Live Scoreboard) และ `FR-10.1` (Multi-Channel Notification) อย่างชัดเจน
- **Authorized Approver Name & Position:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Co-Project Owner) และ นายสมหมาย สุภาวงศ์ (Acting Business Owner)
- **Approval Date:** `2026-12-07`
- **Evidence / Waiver Reference:** `VERSPORT-WAIVER-2026-12-07`
- **Status:** `APPROVED`
