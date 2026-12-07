# 08 — Sports Business Rules

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 8: 4 Architectural Rules (`RULE-01..04`) + 8 Business Rules (`BR-001..008`) · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 8.0 Multi-Sport Governance Disclaimer

> **ห้ามสมมติว่ากีฬาทุกประเภทใช้กติกาเดียวกัน (§4.08 & §3):** ยกเว้นกฎที่ได้รับการยืนยันในต้นฉบับ (`RULE-02`, อันดับ 3 ร่วม, Auto-Contrast) กติกาการแข่งขันในหมวดนี้ทั้งหมดมีสถานะ **`PENDING BUSINESS DECISION`** หรือ **`PENDING TECHNICAL DECISION`** และออกแบบให้ตั้งค่าได้ต่อชนิดกีฬา/รุ่น (`divisions`)

### การจัดหมวด 10 หัวข้อย่อยตาม §4.08 เทียบกับ Rules

| # | หัวข้อย่อย (§4.08) | Rules ที่เกี่ยวข้อง | สถานะหลัก | Decisions |
|---:|---|---|---|---|
| 8.1 | Competition Structure | `RULE-01`, `BR-001`, `BR-002` | **PENDING DECISION** | `DEC-DB-001`, `DEC-BIZ-001`, `DEC-BIZ-010` |
| 8.2 | Sport Categories | `BR-002` | **PENDING BUSINESS DECISION** | `DEC-BIZ-001`, `DEC-BIZ-013` |
| 8.3 | Registration Rules | `BR-005` | **PENDING BUSINESS DECISION** | `DEC-BIZ-005`, `DEC-DB-004` |
| 8.4 | Team and Athlete Rules | `BR-005`, `BR-002` | **PENDING BUSINESS DECISION** | `DEC-BIZ-001`, `DEC-BIZ-005`, `DEC-BIZ-014` |
| 8.5 | Match Scheduling | `BR-006` | **PENDING BUSINESS DECISION** | `DEC-BIZ-006` |
| 8.6 | Score and Result Management | `RULE-04`, `BR-002`, `BR-004` | **PENDING DECISION** | `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-TECH-003` |
| 8.7 | Result Verification and Approval | `BR-007`, `BR-008` | **PENDING BUSINESS DECISION** | **`DEC-BIZ-007` (CRITICAL)**, `DEC-BIZ-008`, `DEC-BIZ-011` |
| 8.8 | Tournament Progression | `RULE-02` (`CONFIRMED`), `BR-003`, `BR-004` | `CONFIRMED` (`RULE-02`) / **PENDING BUSINESS** | `DEC-BIZ-003`, `DEC-BIZ-004` |
| 8.9 | Bracket and Cascade Rules | `RULE-03`, `BR-007` | **PENDING BUSINESS DECISION** | **`DEC-BIZ-009` (CRITICAL)** |
| 8.10 | Certificate Issuance | `BR-007` (`FR-08.4`, `FR-15.4`) | **PENDING BUSINESS DECISION** | **`DEC-BIZ-009`**, `DEC-BIZ-014` |

---

## 8.1–8.10 Detailed Business Rules Specification

### Architectural & Integrity Rules (`RULE-01` – `RULE-04` Preserved)

### RULE-01: Tenant Isolation

| Field | Specification |
|---|---|
| **Requirement ID** | `RULE-01` |
| **Requirement Title** | Tenant Isolation |
| **Description** | ทุก Query ระดับงานต้องกรองด้วย `WHERE event_id = :resolved_event_id` จาก Middleware (ห้ามรับ `event_id` จาก Request Body) ควบคู่กลไกระดับ DB (`DEC-DB-001`) โดยยกเว้น Platform Tables (`users`, `refresh_tokens`, Platform rows ใน `audit_logs`/`idempotency_keys`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Database!A27:F27 (`CHG-095`) |
| **Related Decision ID** | DEC-DB-001 (CRITICAL), DEC-SEC-006 |
| **Related Finding ID** | DBA-03 (CRITICAL), XDA-06, XDA-07 |
| **Acceptance Criteria** | การเข้าถึงหรือผูกข้อมูลข้าม `event_id` ถูกปฏิเสธ 100% ทั้งระดับ API และ DB (`T06`) |
| **Verification Method** | Cross-Tenant IDOR & DB FK Test (`T06`) |

### RULE-02: Medal Tally & Standings Real-Time Computation

| Field | Specification |
|---|---|
| **Requirement ID** | `RULE-02` |
| **Requirement Title** | Medal Tally & Standings Real-Time Computation |
| **Description** | คำนวณตารางเหรียญจาก `placements` และตารางคะแนนจาก `match_entries` แบบ Real-time/Cached Query โดยไม่เก็บยอดรวมซ้ำใน `teams` พร้อม Invalidate Cache เมื่อผลเปลี่ยน |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **CONFIRMED** |
| **Source Reference** | Database!A28:F28 (`CHG-096`) |
| **Related Decision ID** | None |
| **Related Finding ID** | DBA-27, BRA-15 |
| **Acceptance Criteria** | หลังแก้ผลแข่งหรืออันดับ ตารางเหรียญและตารางคะแนนตรงกับ `placements`/`match_entries` 100% (`T05a`, `T21`) |
| **Verification Method** | Aggregate Reconciliation & Cache Invalidation Test (`T05a`, `T21`) |

### RULE-03: Bracket Lock & Anti-Tampering Rule

| Field | Specification |
|---|---|
| **Requirement ID** | `RULE-03` |
| **Requirement Title** | Bracket Lock & Anti-Tampering Rule |
| **Description** | ห้าม Scorekeeper แก้ผลแมตช์ที่ `next_match_id` เริ่มแข่งหรือจบแล้ว; Event Admin ปลดล็อกได้โดยต้องระบุ `audit_logs.reason` และปฏิบัติตาม Unlock Cascade Policy (`DEC-BIZ-009`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Database!A29:F29, FR-08.1 (`CHG-097`) |
| **Related Decision ID** | DEC-BIZ-009 (CRITICAL) |
| **Related Finding ID** | BRA-02 (CRITICAL), DBA-13, BRA-15 |
| **Acceptance Criteria** | Scorekeeper ถูกปฏิเสธ `403` เมื่อแมตช์ถูกล็อก; Event Admin ปลดล็อกต้องมี `reason` และปฏิบัติตาม Cascade Policy (`T07`) |
| **Verification Method** | Lock/Unlock & Cascade ACID Test (`T07`) |

### RULE-04: Offline Queue Idempotency & Online Optimistic Concurrency

| Field | Specification |
|---|---|
| **Requirement ID** | `RULE-04` |
| **Requirement Title** | Offline Queue Idempotency & Online Optimistic Concurrency |
| **Description** | การส่งผลคะแนนทั้ง Offline Queue และ Online ต้องแนบ `client_request_id` (`idempotency_keys`) และ `version`/`updated_at` (`matches` & `match_entries`) เพื่อกัน Duplicate และ Lost Update (`DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Database!A30:F30, FR-06.3 (`CHG-098`) |
| **Related Decision ID** | DEC-TECH-003 |
| **Related Finding ID** | DBA-09, BRA-16, FRA-23 |
| **Acceptance Criteria** | ส่ง Request ซ้ำไม่บันทึกเบิ้ล; แก้ไขชนกันคืน `409 Conflict` ไม่เขียนทับผลใหม่กว่า (`T10`) |
| **Verification Method** | Offline Replay & Concurrent Edit Test (`T10`) |

### Structured Sports Business Rules (`BR-001` – `BR-008` — Proposed / Pending Business Decision)

### BR-001: Event Lifecycle & Access Boundary

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-001` |
| **Requirement Title** | Event Lifecycle & Access Boundary |
| **Description** | วงจรชีวิตงานประกอบด้วย `draft → pending → active → suspended \| archived`; งาน `archived` เป็น Read-only สำหรับทุก Role ระดับงาน และงาน `suspended`/`is_public=false` ปิดการเข้าถึงหน้าสาธารณะ [PENDING DEC-BIZ-010] *(Related: FR-01.1, FR-13.4, PERM-EVT-01, events, T11)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!A4, RBAC!C17, events.status (`BRA-18`, `RBA-15`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-099`) |
| **Related Decision ID** | DEC-BIZ-010 |
| **Related Finding ID** | BRA-18, RBA-15 |
| **Acceptance Criteria** | Given งานมีสถานะ `archived` When Event Admin หรือ Scorekeeper พยายามแก้ไขข้อมูลแมตช์ Then ระบบปฏิเสธด้วย 403/409 และหน้าสาธารณะยังอ่านผลย้อนหลังได้ตามเงื่อนไข `is_public` |
| **Verification Method** | Event State Transition & Access Matrix Test (T11) |

### BR-002: Multi-Sport Format & Score Type Configurability

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-002` |
| **Requirement Title** | Multi-Sport Format & Score Type Configurability |
| **Description** | แยก `sport_category` (`team\|individual\|esports`) ออกจาก `format` (`knockout\|round_robin\|group_knockout\|ranking`) และกำหนด `score_type` + `score_detail` JSON Schema + ทิศทางผู้ชนะ (`higher_is_better`) แบบตั้งค่าต่อ `division` [PENDING DEC-BIZ-001, DEC-BIZ-002] *(Related: FR-03.2, FR-06.2, divisions, match_entries, T16, T20)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-03.2, FR-06.2, divisions (`BRA-08`, `BRA-12`, `FRA-14`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-100`) |
| **Related Decision ID** | DEC-BIZ-001, DEC-BIZ-002 |
| **Related Finding ID** | BRA-08, BRA-12, FRA-14 |
| **Acceptance Criteria** | Given รุ่นวอลเลย์บอล (`sets_bo5`) และรุ่นวิ่ง 100 ม. (`time_low`) อยู่ในงานเดียวกัน When บันทึกผลแข่ง Then ระบบตรวจสอบความถูกต้องของสกอร์และตัดสินผู้ชนะตามกติกาประจำรุ่นนั้นๆ ไม่ปะปนกัน |
| **Verification Method** | Multi-Sport Score Validation & Winner Calculation Unit/Integration Test (T16, T20) |

### BR-003: Configurable Round Robin Points, Tie-Breakers & Group Qualification

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-003` |
| **Requirement Title** | Configurable Round Robin Points, Tie-Breakers & Group Qualification |
| **Description** | คำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) โดยใช้ตารางแต้ม (`points_config`), ลำดับ Tie-breaker (รวม H2H ≥3 ทีมและ Final Tie-breaker) และกฎเลื่อนชั้น (`qualification_config`: Top-N, Cross-seeding A1 vs B2) ที่ตั้งค่าต่อ `division` [PENDING DEC-BIZ-003] *(Related: FR-08.2, FR-03.2, RULE-02, divisions, match_entries, T21)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-08.2, divisions.tie_breaker_rules (`BRA-04`, `BRA-11`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-101`) |
| **Related Decision ID** | DEC-BIZ-003 |
| **Related Finding ID** | BRA-04, BRA-11 |
| **Acceptance Criteria** | Given กลุ่ม A มี 3 ทีมคะแนนเท่ากัน When ระบบคำนวณตารางคะแนน Then เรียงอันดับตามลำดับ Tie-breaker ของรุ่นนั้นและส่งทีมเข้ารอบไขว้สายถูกต้อง |
| **Verification Method** | Multi-Way Tie-Breaker & Group Qualification Test Suite (T21) |

### BR-004: Competition Exceptions (Walkover, Forfeit, DQ, Cancellation), KO Draw, Seeding/Bye & Medal Tally

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-004` |
| **Requirement Title** | Competition Exceptions (Walkover, Forfeit, DQ, Cancellation), KO Draw, Seeding/Bye & Medal Tally |
| **Description** | (1) ห้าม `outcome='draw'` ใน Knockout (เก็บ OT/Penalties ใน `score_detail`); (2) รองรับ `walkover\|forfeit\|disqualified\|no_contest` พร้อม Default Score ต่อกีฬา; (3) รองรับแมตช์ชิงที่ 3 (`loser_next_match_id`) และกฎกรณี <4 ทีม; (4) นิยาม Standard Seeding/Bye; (5) ตั้งค่า Medal Tally Ordering (Gold-first vs Points) ต่องาน [PENDING DEC-BIZ-004] *(Related: FR-05.3, FR-08.1, FR-08.3, FR-14.2, FR-15.2, matches, match_entries, placements, T03b, T05a, T28)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-05.3, FR-08.1, FR-08.3 (`BRA-03`, `BRA-05`, `BRA-06`, `BRA-07`, `BRA-09`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-102`) |
| **Related Decision ID** | DEC-BIZ-004 |
| **Related Finding ID** | BRA-03, BRA-05, BRA-06, BRA-07, BRA-09 |
| **Acceptance Criteria** | Given แมตช์ Knockout คะแนนปกติเสมอ หรือทีมชนะบาย (Walkover) When บันทึกผล Then ระบบบังคับกรอกผลชี้ขาด/ใช้สกอร์มาตรฐานตามรุ่นและอัปเดต Bracket/Medal Tally ถูกต้อง |
| **Verification Method** | Exception Handling, KO Draw & Medal Ordering Test Suite (T05a, T28) |

### BR-005: Athlete Registration Window, Quota, Duplicate & Eligibility Rules

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-005` |
| **Requirement Title** | Athlete Registration Window, Quota, Duplicate & Eligibility Rules |
| **Description** | ลงทะเบียนได้เฉพาะภายใน `registration_open_at..close_at`, ห้ามนักกีฬาซ้ำข้ามทีมในงานเดียวกัน, ตรวจโควตาต่อกีฬาผ่าน `entry_athletes`, ตรวจ Eligibility Config ต่อรุ่น และรองรับรหัสนักศึกษาต่างสถาบัน [PENDING DEC-BIZ-005, DEC-DB-004] *(Related: FR-04.2, FR-14.1, athletes, entry_athletes, events, T02)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-04.2, RBAC!D7, Overview!B7 (`BRA-10`, `FRA-16`, `DBA-14`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-103`) |
| **Related Decision ID** | DEC-BIZ-005, DEC-DB-004 |
| **Related Finding ID** | BRA-10, DBA-14, FRA-16 |
| **Acceptance Criteria** | Given ทีมส่งรายชื่อเกินโควตาหรือนักกีฬาซ้ำข้ามทีมหรือเลยเวลาปิดรับ When ส่งคำขอ Then ระบบปฏิเสธพร้อมรหัสเหตุผลชัดเจน |
| **Verification Method** | Registration Boundary, Quota & Cross-Institution Duplicate Test (T02) |

### BR-006: Match 5-Status Lifecycle, Schedule Overlap & Rescheduling

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-006` |
| **Requirement Title** | Match 5-Status Lifecycle, Schedule Overlap & Rescheduling |
| **Description** | แมตช์มี 5 สถานะ (`scheduled\|in_progress\|completed\|postponed\|cancelled`) ใช้ `start_at..scheduled_end_at` + เวลาพักทีม + Buffer สนามในการตรวจชนเวลา และเมื่อเลื่อนแข่งต้องตรวจชนใหม่พร้อมบันทึกประวัติและแจ้งเตือน [PENDING DEC-BIZ-006] *(Related: FR-05.2, FR-05.3, FR-15.2, matches, venues, T03a, T28)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-05.2, FR-10.1 (`FRA-19`, `BRA-13`, `DBA-10`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-104`) |
| **Related Decision ID** | DEC-BIZ-006 |
| **Related Finding ID** | BRA-13, DBA-10, FRA-19 |
| **Acceptance Criteria** | Given แมตช์ 2 คู่ใช้สนามหรือทีมเดียวกันในช่วงเวลาทับซ้อน When สร้างหรือเลื่อนเวลาแมตช์ Then ระบบตรวจจับและแจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ |
| **Verification Method** | Schedule Overlap & State Transition Test (T03a, T28) |

### BR-007: CRITICAL: Result Approval Workflow, Consumer Visibility & Unlock Cascade Policy

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-007` |
| **Requirement Title** | CRITICAL: Result Approval Workflow, Consumer Visibility & Unlock Cascade Policy |
| **Description** | วงจรผล `pending → live_provisional → submitted → verified → official` (+ `disputed`); Live Score/OBS แสดงผลชั่วคราวพร้อมป้ายกำกับ; Auto-Advance ทำงานเมื่อ `verified`/`official`; เมื่อ Event Admin ปลดล็อกและเปลี่ยนผู้ชนะหลังรอบถัดไปเริ่ม/จบ ต้องดำเนินการตาม Cascade Policy ที่อนุมัติพร้อมเพิกถอน `certificates` เดิมใน ACID Transaction และบันทึก `audit_logs.reason` [PENDING DEC-BIZ-007, DEC-BIZ-008, DEC-BIZ-009] *(Related: FR-06.2, FR-07.1, FR-08.1, FR-08.4, FR-15.1, RULE-03, matches, placements, certificates, audit_logs, T04, T07)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-06.2, FR-08.1, RULE-03, T07 (`BRA-02`, `BRA-17`, `RBA-12`, `DBA-16`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-105`) |
| **Related Decision ID** | DEC-BIZ-007, DEC-BIZ-008, DEC-BIZ-009 |
| **Related Finding ID** | BRA-02, BRA-17, DBA-16, RBA-12 |
| **Acceptance Criteria** | Given Event Admin ปลดล็อกแก้ผู้ชนะรอบรองชนะเลิศหลังรอบชิงจบและออกเกียรติบัตรแล้ว When ยืนยัน Cascade Then แมตช์ปลายทาง/เหรียญอัปเดตสอดคล้อง, เกียรติบัตรเดิมเปลี่ยนเป็น `revoked` และ `audit_logs` บันทึก `reason` ครบใน Transaction เดียว |
| **Verification Method** | Bracket Unlock Cascade & Certificate Revocation ACID Test (T07) |

### BR-008: Dispute SLA, Auto-Advance Freeze & Resolution Authority

| Field | Specification |
|---|---|
| **Requirement ID** | `BR-008` |
| **Requirement Title** | Dispute SLA, Auto-Advance Freeze & Resolution Authority |
| **Description** | Team Manager ยื่นทักท้วงได้ภายในช่วงเวลาที่กำหนดหลัง `submitted` และก่อน `official`; ระหว่างสถานะ `open`/`under_review` ระบบระงับ Auto-Advance และ E-Cert ของแมตช์นั้นจนกว่า Event Admin จะตัดสิน `upheld` หรือ `dismissed` [PENDING DEC-BIZ-011] *(Related: FR-11.2, FR-15.3, PERM-DSP-01, PERM-DSP-02, disputes, T26)* |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-11.2 (`BRA-14`, `FRA-35`, `DBA-07`) · Working Copy `05_Updated_Sports_Business_Rules.md` (`CHG-106`) |
| **Related Decision ID** | DEC-BIZ-011 |
| **Related Finding ID** | BRA-14, DBA-07, FRA-35 |
| **Acceptance Criteria** | Given มีคำร้อง `open` อยู่ When ระบบพยายามออกเกียรติบัตรหรือเลื่อนสาย Then ถูกระงับจนกว่า Event Admin บันทึกคำตัดสิน |
| **Verification Method** | Dispute Freeze & Resolution Test (T26) |

