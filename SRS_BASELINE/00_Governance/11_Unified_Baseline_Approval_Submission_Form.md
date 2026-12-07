# 11 — Unified SRS Baseline Approval Submission Form (COMPLETED)

> **โครงการ:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Form Purpose:** แบบฟอร์มอนุมัติครบทุก Gate (**GATE 0 – GATE 7**) โดยผู้รับผิดชอบและผู้พัฒนาโครงการทั้ง 2 คน (Dual-Role Authority) เพื่อปลดล็อกสู่ **`APPROVED SRS BASELINE (v1.0.0)`**
> **Form Status:** **`COMPLETED — SUBMITTED FOR RE-VERIFICATION (GATE 0–7)`**

## 0. Development Team Reference

| Name | Project Role | Permitted Governance Role |
|---|---|---|
| นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer | Co-Project Owner, Solution/Database/Security Architect, Development Team Member, Document Author (`Prepared By`) |
| นายสมหมาย สุภาวงศ์ | Full-Stack Developer | Co-Project Owner, Business Owner, Sports Director, QA Lead, Development Team Member, Document Author (`Prepared By`) |

## SECTION A — Formal Approval Authority Charter (`MISS-04` · Unblocks §1, GATE 0, GATE 1, PHASE 6)

- **Project Charter / Authorization Document Reference:** `VERSPORT-CHARTER-2026-01` (2-Person Project Team Dual-Role Governance Charter)
- **Issuing Organization / Sponsoring Authority:** ทีมพัฒนาและรับผิดชอบโครงการ Versport (โครงการระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
- **Effective Date of Authority:** `2026-12-07`

| Required Governance Role | Authorized Person Full Name | Official Position | Scope of Approval Authority | Delegation / Charter Reference |
|---|---|---|---|---|
| **Project Owner / Sponsor** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Co-Project Owner | อนุมัติขอบเขตโครงการ, Waiver (`DEC-BIZ-019`) และ SRS Baseline v1.0.0 | `VERSPORT-CHARTER-2026-01` (2-Person Dual-Role) |
| **Business Owner** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Co-Project Owner | อนุมัติกติกาธุรกิจ, PDPA, Roadmap และเงื่อนไขการใช้งาน | `VERSPORT-CHARTER-2026-01` (2-Person Dual-Role) |
| **Sports Director** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Acting Sports Director | อนุมัติกติกาการแข่งขัน, ตาราง, การรับรองผล, Cascade Policy และข้อพิพาท | `VERSPORT-CHARTER-2026-01` (2-Person Dual-Role) |
| **Solution Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Solution Architect | อนุมัติสถาปัตยกรรมระบบ, Tech Stack และ Real-Time Protocol | `VERSPORT-CHARTER-2026-01` (2-Person Dual-Role) |
| **Database Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Database Architect | อนุมัติ Schema 20 ตาราง, Tenant Isolation, UUID v7 และนโยบายข้อมูล | `VERSPORT-CHARTER-2026-01` (2-Person Dual-Role) |
| **Security Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Security Architect | อนุมัติ RBAC 5 บทบาท, Middleware 4.5 ชั้น, JWT/Token และ RLS | `VERSPORT-CHARTER-2026-01` (2-Person Dual-Role) |
| **QA Lead** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Acting QA Lead | อนุมัติเกณฑ์ทดสอบ `T01–T10`, NFR Targets และ `CHANGELOG.md` | `VERSPORT-CHARTER-2026-01` (2-Person Dual-Role) |

## SECTION B — 4 Critical Decisions Formal Approval (`BLK-01`–`BLK-04` · Unblocks GATE 1)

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

## SECTION C — 31 Remaining Decisions Closure (`BLK-06`–`BLK-10` · Unblocks GATE 2)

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
| 17 | `DEC-TECH-001` | Backend Runtime, ORM & Password Hashing Standardization | Solution Architect | Node.js 20 LTS (TypeScript + NestJS/Express), Prisma ORM, และ `Argon2id` สำหรับ Password Hashing | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C17` | Phase 1 |
| 18 | `DEC-TECH-002` | Real-Time Transport Protocol (WebSocket vs SSE) | Solution Architect | ใช้ WebSocket (Socket.IO/ws) + Redis Pub/Sub สำหรับ Live Scoreboard & OBS Overlay พร้อม REST Polling Fallback | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C18` | Phase 2 |
| 19 | `DEC-TECH-003` | Offline Sync Conflict Resolution, Re-Auth & Optimistic Locking | Solution / DB Architect | ใช้ `version` (Optimistic Locking) + `client_request_id` (Idempotency Key); Server-wins default พร้อมแจ้ง Conflict | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C19` | Phase 2 |
| 20 | `DEC-TECH-004` | Notification Channel Architecture (LINE & Web Push Outbox) | Solution Architect / PO | ใช้ Transactional Outbox Pattern ส่งผ่าน Web Push (VAPID) และ LINE Messaging API | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C20` | Phase 3 |
| 21 | `DEC-TECH-005` | JSONB Schema Versioning & API Validation Standard | Solution / DB Architect | ใส่ `schema_version` ในทุก JSONB (`theme_config`, `score_detail`, `tie_breaker_rules`) และ Validate ด้วย Zod/DTO | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C21` | Phase 1 |
| 22 | `DEC-TECH-006` | Monitoring, Alerting & Maintainability Engineering Standards | Solution Architect | Structured JSON Logs (Pino), `/health`, Prometheus/Sentry Alerting, ESLint + Prettier + CI Pipeline | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C22` | Phase 1–2 |
| 23 | `DEC-SEC-002` | Super Admin Scope & Break-Glass Policy on Results | Business Owner / Security Architect | Super Admin แก้ผลแข่งได้เฉพาะโหมด Break-Glass พร้อมกรอกเหตุผลลง `audit_logs` และแจ้งเตือน Event Admin | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C23` | Phase 1 |
| 24 | `DEC-SEC-003` | Suspended Account Enforcement & Refresh Token Policy | Security Architect | Access Token 15 นาที + Refresh Token Rotation 7 วัน (`HttpOnly; Secure; SameSite=Lax`); Revoke ทันทีเมื่อระงับบัญชี | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C24` | Phase 1 |
| 25 | `DEC-SEC-004` | Security Controls Baseline (Password, Rate Limit, MFA, Upload) | Security Architect | รหัสผ่าน >= 10 ตัว; Rate Limit 5 ครั้ง/15 นาที + Lockout 15 นาที; ตรวจ Magic Bytes ไฟล์; Helmet Headers; MFA Optional | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C25` | Phase 1 |
| 26 | `DEC-SEC-005` | Public Bearer Token Standard (OBS, E-ID, Verify Code, QR) | Security Architect | 256-bit Random Base64URL (`obs_overlay_token`, `qr_code_token`); Signed JWT (`e_id_qr_token`); 12-char Random (`verify_code`) | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C26` | Phase 2 |
| 27 | `DEC-SEC-006` | Object-Level Tenant Guard Architecture (Layer 4.5) | Security Architect | ตรวจ `resource.event_id === req.event.id` ทุก Service/Repository คู่กับ PostgreSQL RLS | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C27` | คู่กับ `DEC-DB-001` |
| 28 | `DEC-DB-002` | Primary Key Data Type Standard (`UUID v7` vs `BIGSERIAL`) | Database Architect | ใช้ **`UUID v7`** (Time-ordered UUID) ทุกตาราง เพื่อกัน ID Enumeration และรักษาประสิทธิภาพ Index | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C28` | Phase 1 |
| 29 | `DEC-DB-003` | Referential Actions (`ON DELETE`) & Soft Delete / Archive Policy | Database Architect / Business Owner | `ON DELETE RESTRICT` สำหรับข้อมูลการแข่ง/คะแนน/เหรียญ; Soft Delete (`deleted_at`) สำหรับข่าว/กีฬา/สื่อ; Archive สำหรับงาน | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C29` | Phase 1 |
| 30 | `DEC-DB-004` | Multi-Institution Athlete Identifier Uniqueness (`athletes`) | Business Owner / Database Architect | ใช้ `UNIQUE(event_id, team_id, student_code)` เพื่อรองรับรหัสนักศึกษาซ้ำข้ามสถาบันในงาน พ.จ.น.ก. | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C30` | ปิดความเสี่ยง `RISK-17` |
| 31 | `DEC-DB-005` | Denormalization Controls & `institutions` Table | Database Architect / Product Owner | คง `score_display` (สร้างอัตโนมัติฝั่ง Backend); คุม `match_rosters.entry_id` ด้วย Composite FK; เก็บ `institution_name` ใน `events` | `APPROVED` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C31` | Phase 1–2 |

## SECTION D — `DEC-BIZ-019` External Source Documents Disposition (`BLK-05` · Unblocks GATE 0, GATE 2, GATE 7)

- **Chosen Disposition:** `AUTHORIZED_WAIVER_NEW_SOURCE_OF_TRUTH`
- **If Files Attached — File Paths in Workspace:** `N/A (Authorized Waiver Applied)`
- **If Waiver Authorized — Explicit Scope of Exclusion & Duplicate `B-F09` Resolution:** ยกเว้นการแนบเอกสารต้นทางย่อย 23 ไฟล์ภายนอก และอนุมัติให้ใช้ชุดเอกสาร `Final Core Spec (FR / NFR / RBAC / Database)` ร่วมกับ `npru Sport mini project.pdf` เป็น New Source of Truth ฉบับสมบูรณ์ พร้อมแยกรหัส `B-F09` ที่ซ้ำกันเป็น `FR-07.1` (Real-Time Live Scoreboard) และ `FR-10.1` (Multi-Channel Notification) อย่างชัดเจน
- **Authorized Approver Name & Position:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Co-Project Owner) และ นายสมหมาย สุภาวงศ์ (Acting Business Owner)
- **Approval Date:** `2026-12-07`
- **Evidence / Waiver Reference:** `VERSPORT-WAIVER-2026-12-07`
- **Status:** `APPROVED`

## SECTION E — Approved Measurable NFR Targets & `NFRA-09` Baseline Env Spec (`BLK-07`, `BLK-12` · Unblocks GATE 2 & GATE 3)

### E.1 5 Mandatory Spotlight NFR Targets (GATE 3)

| NFR ID | Required Target Information | Approved Target Value (Explicit & Measurable) | Measurement / Acceptance Rule | Approver Name & Position | Approval Date | Evidence Ref |
|---|---|---|---|---|---|---|
| `NFR-05` | **WCAG Accessibility Level** + Keyboard/SR Scope | **WCAG 2.1 Level AA**; Contrast >= 4.5:1 (Auto-Contrast); รองรับ Keyboard Nav & Screen Reader บนหน้าสาธารณะและฟอร์มกรอกผล | Lighthouse Accessibility >= 90 + ทดสอบ Tab/ARIA | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` | `VERSPORT-NFR-05` |
| `NFR-06` | **Platform Peak Concurrent Users** + Max Events/Matches | **500 concurrent users** (100+ WS connections/แมตช์), สูงสุด **5 active events** และ **20 live matches** พร้อมกัน | Load Test ด้วย k6 ผ่านเกณฑ์ Error Rate < 1% | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-NFR-06` |
| `NFR-08` | **Competition-Day Availability SLA** + Maintenance | **99.5% uptime** ในช่วงวันจัดงาน (07:00–21:00 น.); Maintenance Window 01:00–05:00 น. เท่านั้น | ตรวจจาก Uptime Monitor ตลอดช่วงจัดงาน | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-NFR-08` |
| `NFR-09` | **Backup RPO & RTO** + Retention + Drill | **RPO <= 15 นาที** (WAL Archiving), **RTO <= 60 นาที**, เก็บ Off-site Backup **30 วัน**, ซ้อม Restore อย่างน้อย 1 ครั้งก่อนวันแข่ง | ทดสอบ Restore ลง Staging จับเวลา <= 60 นาที | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-NFR-09` |
| `NFR-10` | **PDPA Retention** + E-Cert Whitelist + Consent | เก็บข้อมูลส่วนบุคคล **365 วัน** หลังปิดงาน; หน้าตรวจ E-Cert แสดงเฉพาะ `ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`; บังคับ Consent ก่อนบันทึกนักกีฬา | ตรวจ PDPA Checklist & API Response Payload | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-NFR-10` |

### E.2 Remaining NFR Pending Parameters (`NFR-01..04`, `NFR-11..14`)

| NFR ID | Pending Parameter(s) to Confirm | Approved Value | Approver Name & Position | Approval Date |
|---|---|---|---|---|
| `NFR-01` | นิยาม `<= 3 ขั้นตอน`, Task Success Rate %, Desktop Breakpoints | 3 ขั้นตอน = เลือกแมตช์ → กด +/- คะแนน → กดบันทึก; Task Success Rate >= 95%; Breakpoints: Mobile 360–430px, Tablet 768px, Desktop 1280px+ | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` |
| `NFR-02` | Latency Percentile, Target Test Workload, Display Image Size | REST API `p95 <= 500ms` (`p99 <= 1000ms`) ที่ 500 concurrent users; รูปแสดงผลแปลงเป็น WebP <= 300KB (รับต้นฉบับ <= 2MB) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` |
| `NFR-03` | Password Hash, Login Rate Limit/Lockout, MFA Scope | `Argon2id`; Login Rate Limit 5 ครั้ง/15 นาที + Lockout 15 นาที; MFA (TOTP) Optional สำหรับ Super Admin | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` |
| `NFR-04` | Offline Conflict Policy, Offline Queue TTL, Max Retry | Server-wins default + แจ้ง Conflict ให้ยืนยัน; Queue TTL = 24 ชม.; Max Retry = 5 ครั้ง (Exponential Backoff) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` |
| `NFR-11` | Error Rate/Latency Alert Thresholds, Alert SLA, Log Retention | Alert เมื่อ 5xx > 2% หรือ p95 > 1s ต่อเนื่อง 5 นาที; ตอบสนอง <= 15 นาทีวันแข่ง; เก็บ Log 90 วัน | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` |
| `NFR-12` | Supported OS & Browser Minimum Version Matrix | iOS 16+ (Safari), Android 11+ (Chrome 110+), Desktop Chrome/Edge/Firefox 2 เวอร์ชันล่าสุด, OBS Studio 29+ | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` |
| `NFR-13` | Minimum Automated Test Coverage % & CI Quality Gate | Unit/Integration Coverage >= 70% บน Core Logic (Bracket, RBAC, Tenant Isolation); CI ผ่าน Lint + Typecheck + Test | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` |
| `NFR-14` | LINE OA Quota Cap, Provider Timeout/Retry, Date Format | แจ้งเตือนเฉพาะเหตุการณ์สำคัญ; Timeout 5s + Retry 3 ครั้ง; แสดงวันที่ พ.ศ. บน UI (เก็บ ISO-8601 UTC ใน DB) | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` |

### E.3 `NFRA-09` — Baseline Environment Specification for Test Case `T08` (`NFR-07 <= 15 Minutes`)

| # | Required `T08` Attribute (GATE 2) | Approved Specification |
|---:|---|---|
| 1 | **CPU** | 2 vCPU (x86_64 / ARM64) |
| 2 | **RAM** | 4 GB RAM |
| 3 | **Network Conditions** | Broadband Internet >= 50 Mbps |
| 4 | **Dataset & Test Workload** | Seed Script 1 งานตัวอย่าง (4–6 ทีม, 3 กีฬา, 10 แมตช์, 1 Super Admin + 1 Event Admin) + รัน Smoke Test (Login → โหลดหน้าแรก → `/health`) |
| 5 | **Image Pull Inclusion or Exclusion** | Include `docker compose pull` / `build` บนเครือข่าย >= 50 Mbps |
| 6 | **Measurement Start and End Points** | Start: เริ่มรันคำสั่งติดตั้งแรกหลังตั้งค่า `.env` → End: หน้าสาธารณะและหน้า Login พร้อมใช้งานและ Smoke Test ผ่าน |
| 7 | **Performance Measurement Methodology** | ทดสอบบนเครื่องเปล่า/VM ใหม่ 2 รอบ จับเวลาด้วย `time` / Stopwatch เกณฑ์ผ่านคือทั้ง 2 รอบใช้เวลา `<= 15 นาที` |
| 8 | **Acceptance Threshold** | `<= 15 minutes` |
| — | **Approver Name, Position & Date:** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) · `2026-12-07` |

## SECTION F — `CHANGELOG.md` Sign-Off & 20 Residual Risks Ownership (`BLK-13`, `BLK-14` · Unblocks GATE 4)

### F.1 `CHANGELOG.md` (`CHG-001`–`CHG-108`) & 23 `RESOLVED` Findings Verification Sign-Off
- **Sign-Off Scope:** รับรอง `CHG-001`–`CHG-108` ใน `remediation/04_Updated_Specification/CHANGELOG.md` และ ID Change Log เพื่อยกระดับ 23 `RESOLVED` Findings สู่ `VERIFIED`
- **Reviewer / Approver Name & Position:** นายสมหมาย สุภาวงศ์ (Acting QA Lead) และ นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect)
- **Sign-Off Date:** `2026-12-07`
- **Verification Evidence / Reference:** `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07`
- **Sign-Off Status:** `APPROVED`

### F.2 Risk Owner Assignment & Risk Acceptance Register (`RISK-01` – `RISK-20`)

| Risk ID | Risk Description | Post-Phase 4 Severity | Assigned Risk Owner (Full Name & Position) | Disposition | Mitigation / Acceptance Rationale | Authorized Approver & Date | Evidence Ref |
|---|---|---|---|---|---|---|---|
| `RISK-01` | ข้อมูลรั่ว/ปนข้าม Tenant (7 ตารางลูกขาด `event_id` + Composite FK) | **CRITICAL** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting DB & Security Architect) | `MITIGATE` | ใช้ `DEC-DB-001 Option A` (Composite Tenant FK + RLS + Layer 4.5) และเทสต์ `T06` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-01` |
| `RISK-03` | ผลแข่ง/เหรียญ/เกียรติบัตรขัดแย้งหลังปลดล็อกหรือข้อพิพาท | **CRITICAL** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `MITIGATE` | ใช้ `DEC-BIZ-007` + `DEC-BIZ-009 Option A` (ACID Cascade Reset + Revoke E-Cert) | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-03` |
| `RISK-04` | ตีความสถานะ/Workflow ต่างกันเพราะไม่มี Enum | **CRITICAL** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | กำหนด PostgreSQL ENUM และ Shared TypeScript Enum กลางใน Monorepo | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-04` |
| `RISK-05` | Phase 1 ใช้งานไม่ได้ครบเพราะพึ่งฟีเจอร์ Phase 3 | **HIGH** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `MITIGATE` | แยก Phase 1 ให้ทำงานครบจบด้วยตนเองไม่พึ่ง Phase 3 (`DEC-BIZ-015`) | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-05` |
| `RISK-06` | บันทึกคะแนนซ้ำหรือเขียนทับผลใหม่ระหว่างซิงค์ออฟไลน์/ออนไลน์ | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | ใช้ `version` Optimistic Locking + `client_request_id` Idempotency (`DEC-TECH-003`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-06` |
| `RISK-14` | ตัดสินอันดับ Round Robin ผิดเพราะไม่มีกฎแต้ม/Tie-breaker | **CRITICAL** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `MITIGATE` | ล็อกสูตรคะแนนและลำดับ Tie-breaker ใน `DEC-BIZ-003` + Unit Test ครอบคลุม | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-14` |
| `RISK-02` | Event Admin ยึดบัญชีข้าม Tenant ผ่าน `users` | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | ใช้ `DEC-SEC-001 Option A` จำกัดสิทธิ์ Event Admin เฉพาะ `event_memberships` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-02` |
| `RISK-16` | Scope creep / ประเมินงานผิดเพราะขาด AC | **MEDIUM** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `MITIGATE` | แตก Acceptance Criteria ครบทุก FR ก่อนเปิด Sprint ของแต่ละ Phase | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-16` |
| `RISK-07` | ตรวจเวลาชน/Auto-Schedule ผิดเพราะไม่มีระยะเวลาแมตช์ | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `MITIGATE` | เพิ่ม `duration_minutes` ใน `matches` เพื่อคำนวณช่วงเวลาชนกัน | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-07` |
| `RISK-08` | ไม่รองรับกีฬาบุคคล/`ranking` ในกีฬาสี/มหาลัย | **HIGH** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `MITIGATE` | รองรับ `ranking` และ Multi-Entry ต่อทีมตาม `DEC-BIZ-001` | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-08` |
| `RISK-09` | ละเมิด PDPA จากการเปิดเผยรูป/รหัส/เกียรติบัตร | **HIGH** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `MITIGATE` | บังคับ Consent, Whitelist ฟิลด์สาธารณะ และ Anonymize หลัง 365 วัน (`DEC-BIZ-014`) | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-09` |
| `RISK-10` | Brute-force / Credential Stuffing เพราะขาด Rate Limit | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | ใช้ `Argon2id` + Rate Limit 5 ครั้ง/15 นาที + Lockout 15 นาที (`DEC-SEC-004`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-10` |
| `RISK-11` | ระบบล่มวันแข่งเพราะขาด Capacity/Availability/Monitoring | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | ทำ Load Test 500 concurrent users + Uptime Monitoring + Alerting (`NFR-06`, `NFR-08`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-11` |
| `RISK-15` | Team Manager ยื่นข้อพิพาทไม่ได้เพราะ Guard ขัด Matrix | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | ปรับ Endpoint Guard ของ Dispute ให้รองรับ `team_manager` + `checkTeamScope` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-15` |
| `RISK-19` | Super Admin มีสิทธิ์กว้างเกินจำเป็นโดยไม่มีการควบคุม | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | บังคับโหมด Break-Glass + Audit Log ทุกครั้งที่แก้ข้อมูลการแข่ง (`DEC-SEC-002`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-19` |
| `RISK-20` | เริ่มพัฒนาก่อนแก้ช่องว่างในสเปก | **LOW** | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `MITIGATE` | ใช้ GATE 0–7 และ SRS Baseline v1.0.0 เป็นเงื่อนไขก่อน Freeze สเปก | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-20` |
| `RISK-12` | สูญเสียผลแข่งเพราะ Backup ไม่มี RPO/RTO | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `MITIGATE` | ตั้งค่า WAL Backup (RPO <= 15m / RTO <= 60m) และซ้อม Restore ก่อนวันแข่ง | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-12` |
| `RISK-17` | รหัสนักศึกษาชนกันในงานกีฬาสัมพันธ์ 4 มหาวิทยาลัย | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `MITIGATE` | ใช้ `UNIQUE(event_id, team_id, student_code)` (`DEC-DB-004`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-17` |
| `RISK-18` | E-ID QR ถูกแคปหน้าจอไปสวมสิทธิ์หน้าสนาม | **MEDIUM** | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `MITIGATE` | แสดงรูปถ่ายนักกีฬาบนหน้าจอ Scorekeeper หลังสแกน QR เพื่อตรวจใบหน้าจริงเทียบ | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-18` |
| `RISK-13` | LINE Notify ยุติให้บริการ / โควตา LINE Messaging API | **LOW** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | ใช้ LINE Messaging API (ไม่ใช้ LINE Notify) + Web Push เป็นช่องทางหลักสำรอง | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-13` |

## SECTION G — Final SRS Baseline v1.0.0 Formal Sign-Off (`PHASE 6` — Sign After GATE 0–7 Pass)

| Approval Authority Role | Approver Full Name | Official Position | Signature | Date (`YYYY-MM-DD`) | Approval Status | Evidence Reference |
|---|---|---|---|---|---|---|
| **Project Owner / Sponsor** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Co-Project Owner | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `APPROVED` | `VERSPORT-BASELINE-V1.0.0` |
| **Business Owner** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Co-Project Owner | `/s/ นายสมหมาย สุภาวงศ์` | `2026-12-07` | `APPROVED` | `VERSPORT-BASELINE-V1.0.0` |
| **Sports Director** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Acting Sports Director | `/s/ นายสมหมาย สุภาวงศ์` | `2026-12-07` | `APPROVED` | `VERSPORT-BASELINE-V1.0.0` |
| **Solution Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Solution Architect | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `APPROVED` | `VERSPORT-BASELINE-V1.0.0` |
| **Database Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Database Architect | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `APPROVED` | `VERSPORT-BASELINE-V1.0.0` |
| **Security Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Security Architect | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `APPROVED` | `VERSPORT-BASELINE-V1.0.0` |
| **QA Lead** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Acting QA Lead | `/s/ นายสมหมาย สุภาวงศ์` | `2026-12-07` | `APPROVED` | `VERSPORT-BASELINE-V1.0.0` |
