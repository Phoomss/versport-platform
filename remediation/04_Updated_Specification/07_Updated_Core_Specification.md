# 07 — Updated Core Specification (Master Working Copy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 4 — Updated Specification Working Copy (Consolidated Overview, Architecture, Roadmap & Governance)
> **วันที่จัดทำ:** 2026-12-07
> **Document Classification:** **WORKING COPY (DRAFT — NOT APPROVED BASELINE)**
> **Governance Notice (§4.4 & §5 Phase 4):** เอกสารนี้แยกส่วนที่ยืนยันจากต้นฉบับ (`CONFIRMED`) ออกจากข้อเสนอปรับปรุง (`PROPOSED`) และรายการที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างชัดเจน · **ไม่มีข้อเสนอใดที่ถูกถือว่าอนุมัติแล้ว** · ไฟล์ Excel ต้นฉบับไม่ถูกแก้ไข

---

## 1. สถานะของเอกสารฉบับรวม (Document Status & Governance)

> [!WARNING]
> **เอกสารนี้คือ Working Copy (Draft v2-Remediated) — ยังไม่ใช่ Approved SRS Baseline**
> แก้ไขข้อความที่ชวนเข้าใจผิดใน `Overview!D22`, `NFR!D10`, `NFR!C24` (`SRC-01`, `CHG-108`) ซึ่งเดิมอ้างว่า 'สเปกสมบูรณ์ 100% / ผ่านเกณฑ์ทั้งหมด' ให้สะท้อนสถานะจริง: **มี Decision ค้างอนุมัติ 36 รายการ (รวม 4 CRITICAL Blockers) และเอกสารอ้างอิงภายนอก 1 รายการ (`DEC-BIZ-019`)**

## 2. สรุปองค์ประกอบสเปกใน Working Copy (แยกหมวด ไม่รวมต่างหน่วย — แก้ `SRC-02`, `SRC-03`)

| หมวดหมู่ข้อกำหนด | Original Baseline (Preserved) | Proposed Additions (New) | รวม Working Copy | เอกสารฉบับเต็ม |
|---|---:|---:|---:|---|
| Functional Requirements (`FR-*`) | 32 (`FR-01.1..12.2`) | +11 (`FR-13.1..16.1`) | **43 FRs** *(+15 Sub-FR splits)* | [`01_Updated_Functional_Requirements.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/01_Updated_Functional_Requirements.md) |
| — Stack Breakdown (32 Original FRs — แก้ `SRC-03` ไม่นับซ้ำ) | Fullstack 15 · Frontend 7 · Backend 4 · Backend/Frontend 6 = **32** | — | — | — |
| Non-Functional Requirements (`NFR-*`) | 7 (`NFR-01..07`) | +7 (`NFR-08..14`) | **14 NFRs** *(ครบ 14 หมวด)* | [`02_Updated_Non_Functional_Requirements.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/02_Updated_Non_Functional_Requirements.md) |
| RBAC Roles & Permissions | 5 Roles / 9 Rows / 4 Layers | Role IDs (`ROLE-01..05`), 23 `PERM-*`, Layer 4.5 | **5 Roles / 23 Perms / 4.5 Layers** | [`03_Updated_RBAC_Permission_Matrix.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/03_Updated_RBAC_Permission_Matrix.md) |
| Database Schema | 20 Tables (162 Cols) / 4 Rules | +5 Tables (`entry_athletes`, `disputes`, `dispute_attachments`, `idempotency_keys`, `notification_logs`) | **25 Tables / 4 Updated Rules** | [`04_Updated_Database_Specification.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/04_Updated_Database_Specification.md) |
| Sports Business Rules | 4 Architectural Rules (`RULE-01..04`) | +8 Structured Rules (`BR-001..008`) | **12 Rules** | [`05_Updated_Sports_Business_Rules.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/05_Updated_Sports_Business_Rules.md) |
| Test Scenarios | 10 (`T01..T10`) | +20 (`T03a/b`, `T05a/b`, `T11..T30`) | **30 Test Scenarios** | [`06_Updated_Cross_Domain_Traceability.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/06_Updated_Cross_Domain_Traceability.md) |
| Change Control | 0 | 108 Change Entries + ID Change Log | **108 Changes** | [`CHANGELOG.md`](file:///Users/mac/Desktop/versport-platform/remediation/04_Updated_Specification/CHANGELOG.md) |

## 3. สถาปัตยกรรมและเทคโนโลยี (Updated Tech Stack — แก้ `SRC-07`, `SRC-08`)

| Layer | Baseline (Excel) | Working Copy Clarification | Status |
|---|---|---|---|
| Frontend / Mobile-First PWA | Next.js 14+ / React 18+ / TypeScript / Tailwind / Service Worker / html2canvas | คงเดิม + ระบุข้อกำหนด CORS กับ Object Storage สำหรับ `html2canvas` (`FRA-31`) | `CONFIRMED` *(CORS `PROPOSED`)* |
| Backend API & Real-Time | Node.js (NestJS/Express) หรือ Go · Socket.io/WS/SSE · JWT (Argon2) · Prisma/TypeORM | แยก **Password Hashing (Argon2id/bcrypt)** ออกจาก **JWT** (`SRC-08`); รอ ADR เลือก Stack เดียว (`DEC-TECH-001`) และ WS vs SSE (`DEC-TECH-002`) | `PENDING TECHNICAL DECISION` |
| Database & Cache | PostgreSQL 16 + Redis 7+ | คงเดิม + รอ `DEC-DB-001` (Composite Tenant FK + RLS) และ `DEC-DB-002` (`UUID v7`) | `PENDING TECHNICAL DECISION` |
| Storage, Notification & Infra | Cloudflare R2 / AWS S3 + Docker Compose + LINE Messaging API *(ตัด LINE Notify ตาม `SRC-07`)* | รอ `DEC-TECH-004` (LINE OA quota & Web Push RFC 8291) และ `DEC-BIZ-017` (Backup RPO/RTO) | `PENDING TECHNICAL DECISION` |

## 4. Proposed Phase Implementation Roadmap (แก้ `SRC-05`, `SRC-06`, `XDA-01` — `PENDING DEC-BIZ-015`)

| Phase | Proposed Scope (Self-Contained — ไม่พึ่ง Phase ปลายทาง) | Original FRs | Proposed New FRs |
|---|---|---|---|
| **Phase 1: Core & Multi-Tenant Foundation** | Multi-Tenant `/e/:slug`, Theme Studio + Auto-Contrast, Auth + 4.5-Layer RBAC + Account/Password/Scorekeeper Assignment, CMS ข่าว/กีฬา/ทีม/สนาม + Public Schedule (`FR-05.4`), Manual Bracket + Bye (`FR-14.2`), Mobile Scorekeeper + Approval Workflow (`FR-15.1`) + Exceptions (`FR-15.2`), Round Robin Standings (`FR-08.2` ย้ายมา P1), Medal Tally (`FR-08.3`), Backend Append-Only Audit Log (`FR-11.1a` ย้ายมา P1) | `FR-01.1..01.3`, `FR-02.1`, `FR-02.3`, `FR-03.1..03.2`, `FR-04.1`, `FR-05.1..05.2`, `FR-05.4`, `FR-06.2`, `FR-08.1..08.3`, `FR-09.3`, `FR-11.1a`, `FR-12.1` | `FR-13.1..13.4`, `FR-14.2`, `FR-15.1..15.2` |
| **Phase 2: Real-Time & Field Excellence** | Live Ticker & Gallery (`FR-02.2`), Registration Window & Athlete Verification (`FR-14.1`), Athlete Registration + E-ID (`FR-04.2..04.3`), Field QR Check-in (`FR-06.1`), Offline-First PWA Queue (`FR-06.3`), Live Scoreboard & OBS Overlay (`FR-07.1..07.2`), Zero-Login Fan Mode (`FR-09.1`) | `FR-02.2`, `FR-04.2..04.3`, `FR-06.1`, `FR-06.3`, `FR-07.1..07.2`, `FR-09.1` | `FR-14.1` |
| **Phase 3: Automation, PR, Dispute & Cert** | Auto-Scheduler (`FR-05.3`), Verified E-Certificate + Public Verify/Revoke (`FR-08.4`, `FR-15.4`), Social Card Generator (`FR-09.2`), Web Push + LINE Messaging API (`FR-10.1`), Audit Viewer UI (`FR-11.1b`), Dispute Submission & Resolution (`FR-11.2`, `FR-15.3`), Official Export (`FR-12.2`), Platform Report (`FR-16.1`) | `FR-05.3`, `FR-08.4`, `FR-09.2`, `FR-10.1`, `FR-11.1b`, `FR-11.2`, `FR-12.2` | `FR-15.3`, `FR-15.4`, `FR-16.1` |

## 5. รายการแยกชัดเจน: Confirmed vs Pending Decisions vs Needs Evidence

- **CONFIRMED (พร้อมใช้เป็น Baseline แล้ว):** Path-based Multi-Tenancy `/e/:slug`, 4-Layer Middleware Core (`RBA-20`), `RULE-02` Real-Time Medal/Standings (`DBA-27`), Shared 3rd Place (`BRA-15`), `FR-09.1` Zero-Login Fan Mode (`FRA-30`), `NFR-07` ≤15 min Deployability (`NFRA-09`), Auto-Contrast ≥4.5:1 (`FR-01.3`/`NFR-05`)
- **PROPOSED (พร้อมรออนุมัติโดยไม่มีทางเลือกซับซ้อน):** 34 Findings เช่น โครงสร้าง SRS Template, แก้ Guard แถว 9/10/11 (`RBA-02..04`), เพิ่ม `entry_athletes` (`DBA-08`), FK Indexes (`DBA-18`), Traceability 4 จุด (`XDA-02`), สูตรสรุป/สถานะเอกสาร (`SRC-01..04`)
- **PENDING DECISIONS (ต้องอนุมัติก่อน SRS Baseline):** 35 Decision Items ใน `remediation/03_Decision_Register/` (23 Business + 12 Technical/Security/DB, รวม 4 CRITICAL Blockers)
- **NEEDS EVIDENCE (1 Decision / 2 Findings):** `DEC-BIZ-019` (`SRC-09`, `SRC-10`) เอกสารอ้างอิงภายนอก `A-F*`/`B-F*`/`A-D*`/`C06`
