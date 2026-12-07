# 05 — Updated Sports Business Rules (Working Copy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 4 — Updated Specification Working Copy (4 Original Architectural Rules Preserved + 8 Structured Business Rules (`BR-001..008`))
> **วันที่จัดทำ:** 2026-12-07
> **Document Classification:** **WORKING COPY (DRAFT — NOT APPROVED BASELINE)**
> **Governance Notice (§4.4 & §5 Phase 4):** เอกสารนี้แยกส่วนที่ยืนยันจากต้นฉบับ (`CONFIRMED`) ออกจากข้อเสนอปรับปรุง (`PROPOSED`) และรายการที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างชัดเจน · **ไม่มีข้อเสนอใดที่ถูกถือว่าอนุมัติแล้ว** · ไฟล์ Excel ต้นฉบับไม่ถูกแก้ไข

---

## 1. หลักการสำคัญของ Business Rules Working Copy

- **Preserved Existing Rules:** `RULE-01`, `RULE-02` (`CONFIRMED`), `RULE-03`, `RULE-04` จาก `Database!A27:F30` และกฎแฝงที่ยืนยันแล้ว (`Auto-Contrast >= 4.5:1`, อันดับ 3 ร่วม)
- **Strict Non-Invention Policy (§4.2):** กติกาการแข่งขันที่ไม่มีใน Excel (`BR-001`..`BR-008`) แสดงสถานะ **`PENDING BUSINESS DECISION`** เชื่อมตรงกับ Phase 3 Decision Register (`DEC-BIZ-001`..`DEC-BIZ-011`) และออกแบบเป็นแบบตั้งค่าได้ต่อชนิดกีฬา/รุ่น

## 2. สรุปกฎทั้งหมด (4 Original Rules + 8 Proposed Business Rules)

| Rule ID | Name | Type | Status | Related Decisions | Change Ref |
|---|---|---|---|---|---|
| `RULE-01` | Tenant Isolation | Original | `PENDING TECHNICAL DECISION` | `DEC-DB-001`, `DEC-SEC-006` | `CHG-095` |
| `RULE-02` | Medal Tally & Standings Real-time Computation | Original | **`CONFIRMED`** | — | `CHG-096` |
| `RULE-03` | Bracket Lock & Anti-Tampering Rule | Original | `PENDING BUSINESS DECISION` | `DEC-BIZ-009` | `CHG-097` |
| `RULE-04` | Offline Queue Idempotency & Online Concurrency | Original | `PENDING TECHNICAL DECISION` | `DEC-TECH-003` | `CHG-098` |
| `BR-001` | Event Lifecycle & Access Boundary | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-010 | `CHG-099` |
| `BR-002` | Multi-Sport Format & Score Type Configurability | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-001, DEC-BIZ-002 | `CHG-100` |
| `BR-003` | Configurable Round Robin Points, Tie-Breakers & Group Qualification | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-003 | `CHG-101` |
| `BR-004` | Competition Exceptions (Walkover, Forfeit, DQ, Cancellation), KO Draw, Seeding/Bye & Medal Tally | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-004 | `CHG-102` |
| `BR-005` | Athlete Registration Window, Quota, Duplicate & Eligibility Rules | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-005, DEC-DB-004 | `CHG-103` |
| `BR-006` | Match 5-Status Lifecycle, Schedule Overlap & Rescheduling | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-006 | `CHG-104` |
| `BR-007` | CRITICAL: Result Approval Workflow, Consumer Visibility & Unlock Cascade Policy | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-007, DEC-BIZ-008, DEC-BIZ-009 | `CHG-105` |
| `BR-008` | Dispute SLA, Auto-Advance Freeze & Resolution Authority | **NEW (Proposed)** | **PENDING BUSINESS DECISION** | DEC-BIZ-011 | `CHG-106` |

---

## 3. รายละเอียด Business Rules ครบทั้ง 11 ฟิลด์ (`BR-001`..`BR-008`)

### BR-001 — Event Lifecycle & Access Boundary *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-001` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Event Lifecycle & Access Boundary |
| **Description** | วงจรชีวิตงานประกอบด้วย `draft → pending → active → suspended \| archived`; งาน `archived` เป็น Read-only สำหรับทุก Role ระดับงาน และงาน `suspended`/`is_public=false` ปิดการเข้าถึงหน้าสาธารณะ [PENDING DEC-BIZ-010] |
| **Rationale** | กำหนดสถานะงานและการเข้าถึงข้อมูลอย่างเป็นมาตรฐานเพื่อป้องกันการแก้ไขงานที่ปิดหรือถูกระงับ |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | RBAC!A4, RBAC!C17, events.status (`BRA-18`, `RBA-15`) |
| **Related Requirements** | FR-01.1, FR-13.4, PERM-EVT-01, events, T11 |
| **Acceptance Criteria** | Given งานมีสถานะ `archived` When Event Admin หรือ Scorekeeper พยายามแก้ไขข้อมูลแมตช์ Then ระบบปฏิเสธด้วย 403/409 และหน้าสาธารณะยังอ่านผลย้อนหลังได้ตามเงื่อนไข `is_public` |
| **Verification Method** | Event State Transition & Access Matrix Test (T11) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-099` |

### BR-002 — Multi-Sport Format & Score Type Configurability *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-002` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Multi-Sport Format & Score Type Configurability |
| **Description** | แยก `sport_category` (`team\|individual\|esports`) ออกจาก `format` (`knockout\|round_robin\|group_knockout\|ranking`) และกำหนด `score_type` + `score_detail` JSON Schema + ทิศทางผู้ชนะ (`higher_is_better`) แบบตั้งค่าต่อ `division` [PENDING DEC-BIZ-001, DEC-BIZ-002] |
| **Rationale** | ป้องกันการบังคับใช้กติกาเดียวกับกีฬาทุกประเภทที่ต่างกันโดยธรรมชาติ |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | FR-03.2, FR-06.2, divisions (`BRA-08`, `BRA-12`, `FRA-14`) |
| **Related Requirements** | FR-03.2, FR-06.2, divisions, match_entries, T16, T20 |
| **Acceptance Criteria** | Given รุ่นวอลเลย์บอล (`sets_bo5`) และรุ่นวิ่ง 100 ม. (`time_low`) อยู่ในงานเดียวกัน When บันทึกผลแข่ง Then ระบบตรวจสอบความถูกต้องของสกอร์และตัดสินผู้ชนะตามกติกาประจำรุ่นนั้นๆ ไม่ปะปนกัน |
| **Verification Method** | Multi-Sport Score Validation & Winner Calculation Unit/Integration Test (T16, T20) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-100` |

### BR-003 — Configurable Round Robin Points, Tie-Breakers & Group Qualification *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-003` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Configurable Round Robin Points, Tie-Breakers & Group Qualification |
| **Description** | คำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) โดยใช้ตารางแต้ม (`points_config`), ลำดับ Tie-breaker (รวม H2H ≥3 ทีมและ Final Tie-breaker) และกฎเลื่อนชั้น (`qualification_config`: Top-N, Cross-seeding A1 vs B2) ที่ตั้งค่าต่อ `division` [PENDING DEC-BIZ-003] |
| **Rationale** | ให้ตารางคะแนนรอบพบกันหมดและการคัดเลือกจากรอบแบ่งกลุ่มถูกต้องตามกติกาของแต่ละกีฬา |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | FR-08.2, divisions.tie_breaker_rules (`BRA-04`, `BRA-11`) |
| **Related Requirements** | FR-08.2, FR-03.2, RULE-02, divisions, match_entries, T21 |
| **Acceptance Criteria** | Given กลุ่ม A มี 3 ทีมคะแนนเท่ากัน When ระบบคำนวณตารางคะแนน Then เรียงอันดับตามลำดับ Tie-breaker ของรุ่นนั้นและส่งทีมเข้ารอบไขว้สายถูกต้อง |
| **Verification Method** | Multi-Way Tie-Breaker & Group Qualification Test Suite (T21) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-101` |

### BR-004 — Competition Exceptions (Walkover, Forfeit, DQ, Cancellation), KO Draw, Seeding/Bye & Medal Tally *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-004` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Competition Exceptions (Walkover, Forfeit, DQ, Cancellation), KO Draw, Seeding/Bye & Medal Tally |
| **Description** | (1) ห้าม `outcome='draw'` ใน Knockout (เก็บ OT/Penalties ใน `score_detail`); (2) รองรับ `walkover\|forfeit\|disqualified\|no_contest` พร้อม Default Score ต่อกีฬา; (3) รองรับแมตช์ชิงที่ 3 (`loser_next_match_id`) และกฎกรณี <4 ทีม; (4) นิยาม Standard Seeding/Bye; (5) ตั้งค่า Medal Tally Ordering (Gold-first vs Points) ต่องาน [PENDING DEC-BIZ-004] |
| **Rationale** | รองรับสถานการณ์ผิดปกติหน้าสนามและกฎการจัดสาย/เหรียญรางวัลครบถ้วน |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | FR-05.3, FR-08.1, FR-08.3 (`BRA-03`, `BRA-05`, `BRA-06`, `BRA-07`, `BRA-09`) |
| **Related Requirements** | FR-05.3, FR-08.1, FR-08.3, FR-14.2, FR-15.2, matches, match_entries, placements, T03b, T05a, T28 |
| **Acceptance Criteria** | Given แมตช์ Knockout คะแนนปกติเสมอ หรือทีมชนะบาย (Walkover) When บันทึกผล Then ระบบบังคับกรอกผลชี้ขาด/ใช้สกอร์มาตรฐานตามรุ่นและอัปเดต Bracket/Medal Tally ถูกต้อง |
| **Verification Method** | Exception Handling, KO Draw & Medal Ordering Test Suite (T05a, T28) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-102` |

### BR-005 — Athlete Registration Window, Quota, Duplicate & Eligibility Rules *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-005` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Athlete Registration Window, Quota, Duplicate & Eligibility Rules |
| **Description** | ลงทะเบียนได้เฉพาะภายใน `registration_open_at..close_at`, ห้ามนักกีฬาซ้ำข้ามทีมในงานเดียวกัน, ตรวจโควตาต่อกีฬาผ่าน `entry_athletes`, ตรวจ Eligibility Config ต่อรุ่น และรองรับรหัสนักศึกษาต่างสถาบัน [PENDING DEC-BIZ-005, DEC-DB-004] |
| **Rationale** | ควบคุมคุณสมบัติ โควตา และป้องกันนักกีฬาลงแข่งซ้ำข้ามทีมหรือหลังปิดรับสมัคร |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | FR-04.2, RBAC!D7, Overview!B7 (`BRA-10`, `FRA-16`, `DBA-14`) |
| **Related Requirements** | FR-04.2, FR-14.1, athletes, entry_athletes, events, T02 |
| **Acceptance Criteria** | Given ทีมส่งรายชื่อเกินโควตาหรือนักกีฬาซ้ำข้ามทีมหรือเลยเวลาปิดรับ When ส่งคำขอ Then ระบบปฏิเสธพร้อมรหัสเหตุผลชัดเจน |
| **Verification Method** | Registration Boundary, Quota & Cross-Institution Duplicate Test (T02) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-103` |

### BR-006 — Match 5-Status Lifecycle, Schedule Overlap & Rescheduling *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-006` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Match 5-Status Lifecycle, Schedule Overlap & Rescheduling |
| **Description** | แมตช์มี 5 สถานะ (`scheduled\|in_progress\|completed\|postponed\|cancelled`) ใช้ `start_at..scheduled_end_at` + เวลาพักทีม + Buffer สนามในการตรวจชนเวลา และเมื่อเลื่อนแข่งต้องตรวจชนใหม่พร้อมบันทึกประวัติและแจ้งเตือน [PENDING DEC-BIZ-006] |
| **Rationale** | นิยามสถานะแมตช์และป้องกันการซ้อนทับของสนาม/ทีมอย่างแม่นยำ |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | FR-05.2, FR-10.1 (`FRA-19`, `BRA-13`, `DBA-10`) |
| **Related Requirements** | FR-05.2, FR-05.3, FR-15.2, matches, venues, T03a, T28 |
| **Acceptance Criteria** | Given แมตช์ 2 คู่ใช้สนามหรือทีมเดียวกันในช่วงเวลาทับซ้อน When สร้างหรือเลื่อนเวลาแมตช์ Then ระบบตรวจจับและแจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ |
| **Verification Method** | Schedule Overlap & State Transition Test (T03a, T28) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-104` |

### BR-007 — CRITICAL: Result Approval Workflow, Consumer Visibility & Unlock Cascade Policy *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-007` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | CRITICAL: Result Approval Workflow, Consumer Visibility & Unlock Cascade Policy |
| **Description** | วงจรผล `pending → live_provisional → submitted → verified → official` (+ `disputed`); Live Score/OBS แสดงผลชั่วคราวพร้อมป้ายกำกับ; Auto-Advance ทำงานเมื่อ `verified`/`official`; เมื่อ Event Admin ปลดล็อกและเปลี่ยนผู้ชนะหลังรอบถัดไปเริ่ม/จบ ต้องดำเนินการตาม Cascade Policy ที่อนุมัติพร้อมเพิกถอน `certificates` เดิมใน ACID Transaction และบันทึก `audit_logs.reason` [PENDING DEC-BIZ-007, DEC-BIZ-008, DEC-BIZ-009] |
| **Rationale** | ปิด CRITICAL Finding `BRA-02` รักษาความสอดคล้อง 100% ระหว่างสายแข่ง อันดับ เหรียญ และเกียรติบัตร |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | FR-06.2, FR-08.1, RULE-03, T07 (`BRA-02`, `BRA-17`, `RBA-12`, `DBA-16`) |
| **Related Requirements** | FR-06.2, FR-07.1, FR-08.1, FR-08.4, FR-15.1, RULE-03, matches, placements, certificates, audit_logs, T04, T07 |
| **Acceptance Criteria** | Given Event Admin ปลดล็อกแก้ผู้ชนะรอบรองชนะเลิศหลังรอบชิงจบและออกเกียรติบัตรแล้ว When ยืนยัน Cascade Then แมตช์ปลายทาง/เหรียญอัปเดตสอดคล้อง, เกียรติบัตรเดิมเปลี่ยนเป็น `revoked` และ `audit_logs` บันทึก `reason` ครบใน Transaction เดียว |
| **Verification Method** | Bracket Unlock Cascade & Certificate Revocation ACID Test (T07) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-105` |

### BR-008 — Dispute SLA, Auto-Advance Freeze & Resolution Authority *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `BR-008` *(Proposed Business Rule ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Dispute SLA, Auto-Advance Freeze & Resolution Authority |
| **Description** | Team Manager ยื่นทักท้วงได้ภายในช่วงเวลาที่กำหนดหลัง `submitted` และก่อน `official`; ระหว่างสถานะ `open`/`under_review` ระบบระงับ Auto-Advance และ E-Cert ของแมตช์นั้นจนกว่า Event Admin จะตัดสิน `upheld` หรือ `dismissed` [PENDING DEC-BIZ-011] |
| **Rationale** | สร้างกระบวนการทักท้วงผลที่เป็นธรรมและไม่ทำให้รอบถัดไปแข่งผิดคู่ |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | FR-11.2 (`BRA-14`, `FRA-35`, `DBA-07`) |
| **Related Requirements** | FR-11.2, FR-15.3, PERM-DSP-01, PERM-DSP-02, disputes, T26 |
| **Acceptance Criteria** | Given มีคำร้อง `open` อยู่ When ระบบพยายามออกเกียรติบัตรหรือเลื่อนสาย Then ถูกระงับจนกว่า Event Admin บันทึกคำตัดสิน |
| **Verification Method** | Dispute Freeze & Resolution Test (T26) |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-106` |

