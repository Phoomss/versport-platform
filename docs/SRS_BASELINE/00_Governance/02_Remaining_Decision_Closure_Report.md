# GATE 2 — Remaining Decision Closure Report (RE-VERIFIED — PASS)

> **โครงการ:** Versport — Central Sports Competition Management System
> **วันที่ตรวจสอบซ้ำ:** `2026-12-07`
> **Source Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (Section C, D & E.3 · SHA-256: `3358324c1b6019935b0e8902395a483d8aac046b827fcb4fb53b263127cee53f`)
> **GATE 2 OVERALL STATUS:** **`PASS` (`32 / 32 APPROVED` · `DEC-BIZ-019 WAIVER APPROVED` · `NFRA-09 8/8 APPROVED`)**

---

## 1. Disposition Summary (32 / 32 Remaining Decisions)

| Disposition | Count | Percentage | Notes |
|---|---:|---:|---|
| **`APPROVED`** | **32** | **`100.0%`** | 31 Decisions (`VERSPORT-DEC-C01`–`C31`) + `DEC-BIZ-019` Authorized Waiver (`VERSPORT-WAIVER-2026-12-07`) |
| `REJECTED` / `DEFERRED` / `PENDING` / `NOT APPLICABLE` | **0** | `0.0%` | ไม่มี Release Blocker ค้าง |

---

## 2. `DEC-BIZ-019` Closure Verification (`PASS` via Authorized Waiver)

- **Chosen Disposition:** **`AUTHORIZED_WAIVER_NEW_SOURCE_OF_TRUTH`** (`APPROVED` · `2026-12-07`)
- **Evidence Reference:** `VERSPORT-WAIVER-2026-12-07`
- **Authorized Approvers:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Co-Project Owner) และ นายสมหมาย สุภาวงศ์ (Acting Business Owner)
- **Scope of Exclusion & `B-F09` Resolution:** ยกเว้นการแนบเอกสารต้นทางย่อย 23 ไฟล์ภายนอก (`A-F01..08`, `B-F01..10`, `A-D02/04/07`, `C06`, `B-Scope`) และประกาศใช้ชุด `Final Core Spec (FR / NFR / RBAC / Database)` ร่วมกับ `SRS_BASELINE/01_SRS/` v1.0.0 เป็น New Source of Truth อย่างเป็นทางการ *(หมายเหตุโปร่งใส: `npru Sport mini project.pdf` ที่กล่าวถึงในข้อความ Waiver ไม่ได้อยู่ใน Repository นี้ จึงรับรองเฉพาะไฟล์ที่อยู่และตรวจ Hash ได้ใน Repository)* พร้อมชี้ขาดรหัส `B-F09` ที่ซ้ำกันโดยแยกชัดเจนเป็น `FR-07.1` (Real-Time Live Scoreboard) และ `FR-10.1` (Multi-Channel Notification)

---

## 3. `NFRA-09` Baseline Environment Specification Verification for `T08` (`8 / 8 PASS`)

- **Approver:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) · **Date:** `2026-12-07`

| # | Required `T08` Attribute | Approved Baseline Specification | Status |
|---:|---|---|:---:|
| 1 | **CPU** | `2 vCPU (x86_64 / ARM64)` | **`PASS`** |
| 2 | **RAM** | `4 GB RAM` | **`PASS`** |
| 3 | **Network Conditions** | `Broadband Internet >= 50 Mbps` | **`PASS`** |
| 4 | **Dataset & Test Workload** | Seed Script 1 งานตัวอย่าง (`4–6` ทีม, `3` กีฬา, `10` แมตช์, `1` Super Admin + `1` Event Admin) + Smoke Test (`Login → โหลดหน้าแรก → /health`) | **`PASS`** |
| 5 | **Image Pull Inclusion/Exclusion** | **Include** `docker compose pull` / `build` บนเครือข่าย `>= 50 Mbps` | **`PASS`** |
| 6 | **Measurement Start & End Points** | **Start:** รันคำสั่งติดตั้งแรกหลังตั้งค่า `.env` → **End:** หน้าสาธารณะและหน้า Login พร้อมใช้งานและ Smoke Test ผ่าน | **`PASS`** |
| 7 | **Performance Measurement Methodology** | ทดสอบบนเครื่องเปล่า/VM ใหม่ `2` รอบ จับเวลาด้วย `time`/Stopwatch ทั้ง 2 รอบต้องใช้เวลา `<= 15 นาที` | **`PASS`** |
| 8 | **Acceptance Threshold** | **`<= 15 minutes`** | **`PASS`** |

---

## 4. Complete Approved Register of 31 Remaining Decisions (`VERSPORT-DEC-C01` – `C31`)

| # | Decision ID | Subject | Approved Resolution | Disposition | Approver | Date | Evidence Ref | Milestone / Condition |
|---:|---|---|---|---|---|---|---|---|
| 1 | `DEC-BIZ-001` | Individual Sports, Multi-Entry per Team & Ranking Format Scope | รองรับทั้งกีฬาทีม (1 entry/team) และกีฬาบุคคล/ranking (multi-entry/team ผ่าน `entries`) | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C01` | Phase 1 (Team), Phase 2 (Individual) |
| 2 | `DEC-BIZ-002` | Multi-Sport Score Types & Winner Determination Rules | รองรับ `points` (มากชนะ), `sets` (ชนะเซตมากสุด), `time` (เวลาน้อยชนะ), `esports` (BO3/BO5) | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C02` | กำหนดต่อรุ่นใน `divisions` |
| 3 | `DEC-BIZ-003` | Round Robin Points, Tie-Breaker Rules & Group Qualification | ชนะ 3 / เสมอ 1 / แพ้ 0 (ปรับได้ใน JSONB); Tie-breaker: คะแนน → H2H → ผลต่าง → ได้มากสุด → จับฉลาก | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C03` | Phase 3 Auto-Standings |
| 4 | `DEC-BIZ-004` | Competition Exceptions, Knockout Draw, Seeding/Bye & Medal Ordering | รองรับ `walkover`, `dq`, `cancelled`; Bye วางให้ Seed ต้น; เรียงเหรียญแบบ Olympic (ทอง→เงิน→ทองแดง) | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C04` | Phase 1 |
| 5 | `DEC-BIZ-005` | Registration Window, Eligibility, Multi-Role & Duplicate Athlete Rules | กำหนดวันปิดรับสมัครใน `events`; ห้ามลงซ้ำข้ามทีมในงานเดียวกัน; เช็กโควตานักกีฬาต่อชนิดกีฬา | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C05` | Phase 2 |
| 6 | `DEC-BIZ-006` | Match 5-Status Lifecycle, Schedule Duration & Conflict Policy | 5 สถานะ (`scheduled`, `live`, `finished`, `postponed`, `cancelled`); เพิ่ม `duration_minutes` เพื่อเตือนตารางชน | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `2026-12-07` | `VERSPORT-DEC-C06` | Phase 1 |
| 7 | `DEC-BIZ-008` | Segregation of Duties (Maker-Checker) for Result Verification | แยกผู้กรอก (`Scorekeeper`) กับผู้ยืนยัน (`Event Admin`); Event Admin กรอกและยืนยันเองได้พร้อมบันทึก `audit_logs` | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C07` | Phase 1 |
| 8 | `DEC-BIZ-010` | Event Onboarding Model, Event Lifecycle & Scorekeeper Scope | Super Admin อนุมัติสร้างงาน `/e/:slug`; สถานะ `draft→active→archived`; มอบหมาย Scorekeeper ระดับ `sport_id` | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C08` | Phase 1 |
| 9 | `DEC-BIZ-011` | Dispute Workflow, SLA Window, Freeze Policy & Official Report | Team Manager ยื่น Dispute ใน 30 นาทีหลัง `verified`; ระงับออก E-Cert จนกว่าจะตัดสิน; Export PDF/XLSX | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner / Sports Director) | `2026-12-07` | `VERSPORT-DEC-C09` | Phase 3 |
| 10 | `DEC-BIZ-012` | Undefined User Groups (PR, OBS Crew, Executives) & Token Authority | PR/ผู้บริหารใช้หน้าสาธารณะและโหลด Social Card; OBS Crew ใช้ Read-Only `obs_overlay_token` ที่ Event Admin รีเซ็ตได้ | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C10` | Phase 2 |
| 11 | `DEC-BIZ-013` | Secondary Feature Scope: Theme Preview, Deletion, Venue QR & Dev Page | Team Manager ดูตัวอย่างธีมแบบ Read-Only; ลบข่าว/สื่อ/กีฬาแบบ Soft Delete; เปิดใช้ Venue QR และหน้าผู้พัฒนา | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C11` | Phase 1–2 |
| 12 | `DEC-BIZ-014` | PDPA Privacy Policy, Data Retention, Public E-Cert & Media Consent | เก็บข้อมูลส่วนบุคคล 365 วันหลังปิดงานแล้ว Anonymize; หน้าตรวจ E-Cert ไม่แสดงรหัสนักศึกษาเต็ม; บังคับ Consent | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C12` | Phase 2–3 |
| 13 | `DEC-BIZ-015` | Phase Re-Alignment, Roadmap Correction & MoSCoW Priority | ยึด 3 Phases (Phase 1 Core = Must, Phase 2 Live/PWA/E-ID = Should, Phase 3 Auto-Schedule/PR/E-Cert = Could) | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-DEC-C13` | ตรงตาม Roadmap |
| 14 | `DEC-BIZ-016` | Performance Workload Model, Capacity Targets & Max Team Limits | รองรับ 500 concurrent users/แพลตฟอร์ม, สูงสุด 5 active events, สูงสุด 32 ทีมต่อรุ่น (ค่าเริ่มต้น 4–6 ทีม) | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C14` | สอดคล้อง `NFR-06` |
| 15 | `DEC-BIZ-017` | Availability SLA, Backup RPO/RTO & Disaster Recovery Policy | Uptime วันแข่ง >= 99.5%; WAL Backup RPO <= 15 นาที / RTO <= 60 นาที | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C15` | สอดคล้อง `NFR-08`, `NFR-09` |
| 16 | `DEC-BIZ-018` | Usability Acceptance Criteria, WCAG, Browser & Localization | WCAG 2.1 AA; iOS Safari 16+, Android Chrome 110+, Desktop/OBS ล่าสุด; ภาษาไทย (พ.ศ.) เป็นหลัก | **`APPROVED`** | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` | `VERSPORT-DEC-C16` | สอดคล้อง `NFR-05`, `NFR-12` |
| 17 | `DEC-TECH-001` | Backend Runtime, ORM & Password Hashing Standardization | Node.js 20 LTS (TypeScript + NestJS/Express), Prisma ORM, และ `Argon2id` สำหรับ Password Hashing | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C17` | Phase 1 |
| 18 | `DEC-TECH-002` | Real-Time Transport Protocol (WebSocket vs SSE) | ใช้ WebSocket (Socket.IO/ws) + Redis Pub/Sub สำหรับ Live Scoreboard & OBS Overlay พร้อม REST Polling Fallback | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C18` | Phase 2 |
| 19 | `DEC-TECH-003` | Offline Sync Conflict Resolution, Re-Auth & Optimistic Locking | ใช้ `version` (Optimistic Locking) + `client_request_id` (Idempotency Key); Server-wins default พร้อมแจ้ง Conflict | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C19` | Phase 2 |
| 20 | `DEC-TECH-004` | Notification Channel Architecture (LINE & Web Push Outbox) | ใช้ Transactional Outbox Pattern ส่งผ่าน Web Push (VAPID) และ LINE Messaging API | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C20` | Phase 3 |
| 21 | `DEC-TECH-005` | JSONB Schema Versioning & API Validation Standard | ใส่ `schema_version` ในทุก JSONB (`theme_config`, `score_detail`, `tie_breaker_rules`) และ Validate ด้วย Zod/DTO | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution & DB Architect) | `2026-12-07` | `VERSPORT-DEC-C21` | Phase 1 |
| 22 | `DEC-TECH-006` | Monitoring, Alerting & Maintainability Engineering Standards | Structured JSON Logs (Pino), `/health`, Prometheus/Sentry Alerting, ESLint + Prettier + CI Pipeline | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-DEC-C22` | Phase 1–2 |
| 23 | `DEC-SEC-002` | Super Admin Scope & Break-Glass Policy on Results | Super Admin แก้ผลแข่งได้เฉพาะโหมด Break-Glass พร้อมกรอกเหตุผลลง `audit_logs` และแจ้งเตือน Event Admin | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C23` | Phase 1 |
| 24 | `DEC-SEC-003` | Suspended Account Enforcement & Refresh Token Policy | Access Token 15 นาที + Refresh Token Rotation 7 วัน (`HttpOnly; Secure; SameSite=Lax`); Revoke ทันทีเมื่อระงับบัญชี | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C24` | Phase 1 |
| 25 | `DEC-SEC-004` | Security Controls Baseline (Password, Rate Limit, MFA, Upload) | รหัสผ่าน >= 10 ตัว; Rate Limit 5 ครั้ง/15 นาที + Lockout 15 นาที; ตรวจ Magic Bytes ไฟล์; Helmet Headers; MFA Optional | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C25` | Phase 1 |
| 26 | `DEC-SEC-005` | Public Bearer Token Standard (OBS, E-ID, Verify Code, QR) | 256-bit Random Base64URL (`obs_overlay_token`, `qr_code_token`); Signed JWT (`e_id_qr_token`); 12-char Random (`verify_code`) | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C26` | Phase 2 |
| 27 | `DEC-SEC-006` | Object-Level Tenant Guard Architecture (Layer 4.5) | ตรวจ `resource.event_id === req.event.id` ทุก Service/Repository คู่กับ PostgreSQL RLS | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `2026-12-07` | `VERSPORT-DEC-C27` | คู่กับ `DEC-DB-001` |
| 28 | `DEC-DB-002` | Primary Key Data Type Standard (`UUID v7` vs `BIGSERIAL`) | ใช้ **`UUID v7`** (Time-ordered UUID) ทุกตาราง เพื่อกัน ID Enumeration และรักษาประสิทธิภาพ Index | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C28` | Phase 1 |
| 29 | `DEC-DB-003` | Referential Actions (`ON DELETE`) & Soft Delete / Archive Policy | `ON DELETE RESTRICT` สำหรับข้อมูลการแข่ง/คะแนน/เหรียญ; Soft Delete (`deleted_at`) สำหรับข่าว/กีฬา/สื่อ; Archive สำหรับงาน | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C29` | Phase 1 |
| 30 | `DEC-DB-004` | Multi-Institution Athlete Identifier Uniqueness (`athletes`) | ใช้ `UNIQUE(event_id, team_id, student_code)` เพื่อรองรับรหัสนักศึกษาซ้ำข้ามสถาบันในงาน พ.จ.น.ก. | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C30` | ปิดความเสี่ยง `RISK-17` |
| 31 | `DEC-DB-005` | Denormalization Controls & `institutions` Table | คง `score_display` (สร้างอัตโนมัติฝั่ง Backend); คุม `match_rosters.entry_id` ด้วย Composite FK; เก็บ `institution_name` ใน `events` | **`APPROVED`** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-DEC-C31` | Phase 1–2 |
