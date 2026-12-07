# 05 — Sports Business Rules Remediation Design

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 2 — Root Cause Analysis & Remediation Design (Category E: Sports Competition Business Logic)
> **วันที่จัดทำ:** 2026-12-07
> **ขอบเขต Findings:** **18 รายการ** (CRITICAL 1 · HIGH 8 · MEDIUM 8 · LOW 0 · INFO 1)
> **สถานะรวม:** `CONFIRMED` 1 · `PROPOSED` 1 · `PENDING BUSINESS DECISION` 15 · `PENDING TECHNICAL DECISION` 1 · `NEEDS EVIDENCE` 0
> **ข้อกำหนดการควบคุม:** ทุกการออกแบบในเอกสารนี้เป็น **PROPOSED / PENDING DECISION** ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว และไม่ได้แก้ไขไฟล์ Excel ต้นฉบับหรือรายงาน Audit เดิม

---

## 1. Root Cause Analysis (18 `BRA-*` Findings)

> [!CAUTION]
> **กติกาการแข่งขันกีฬาต่างกันตามชนิดกีฬาและระเบียบของแต่ละงาน (§4.2 & §5 Phase 2E):**
> ทุก State Machine, สูตรคิดแต้ม, กฎ Tie-breaker และนโยบาย Cascade ในเอกสารนี้เป็น **โครงร่างข้อเสนอ (`PROPOSED`) เพื่อนำไปให้เจ้าของระบบ/ฝ่ายจัดการแข่งขันตัดสินใจ (`PENDING BUSINESS DECISION`)** ห้ามถือเป็นกติกาที่อนุมัติแล้ว

| Root Cause Cluster | Findings | สาเหตุเชิงระบบ | ความรุนแรงสูงสุด |
|---|---|---|---|
| **RC-BR-1: ไม่มี State Machine และ Cascade Integrity** | `BRA-02` (**CRITICAL**), `BRA-17`, `BRA-18` | มีคอลัมน์สถานะแต่ไม่นิยามวงจรชีวิต Event/Match/Result, ขั้นตอนอนุมัติ และนโยบายเมื่อปลดล็อกแก้ผลย้อนหลัง | **CRITICAL** |
| **RC-BR-2: ขาดข้อยกเว้นสนามจริง (Competition Exceptions)** | `BRA-03`, `BRA-05`, `BRA-13`, `BRA-14` | ออกแบบเฉพาะ Happy Path (แข่งจบมีผู้ชนะ) ไม่มี Walkover, Forfeit, DQ, Cancellation, Rescheduling, Draw ใน Knockout และ Dispute SLA | **HIGH** |
| **RC-BR-3: โมเดลไม่รองรับความหลากหลายของชนิดกีฬา** | `BRA-04`, `BRA-06`, `BRA-07`, `BRA-08`, `BRA-09`, `BRA-11`, `BRA-12` | ผูก Entry กับทีมเดียวต่อรุ่น (ไม่รองรับกีฬาบุคคล/Ranking), ตายตัว Tie-breaker แบบฟุตบอล/วอลเลย์บอล, ขาดกฎ Seeding/Bye, ขาดแมตช์ชิงที่ 3 และ Medal ordering | **HIGH** |
| **RC-BR-4: ขาดทะเบียนกฎที่เป็นทางการและ Eligibility/Concurrency** | `BRA-01`, `BRA-10`, `BRA-16` | มีเพียง RULE-01..04 (กฎการแข่งขันจริง 2 ข้อ), ไม่มี Eligibility Rules และไม่ครอบคลุม Online Concurrent Score Edit | **HIGH** |

## 2. การออกแบบแก้ไข CRITICAL Finding `BRA-02` (State Machines, Approval & Unlock Cascade — `PROPOSED` / `PENDING BUSINESS DECISION`)

### 2.1 Proposed Match Status State Machine (ปิด '5 สถานะ' ใน `FR-05.2` — `DEC-BIZ-006`)
- **ทางเลือกสถานะที่เสนอ (5 สถานะ):** `scheduled` → `in_progress` → `completed` | `postponed` (เลื่อนกลับไป `scheduled`) | `cancelled` (สถานะสิ้นสุด)
- **เงื่อนไขสำคัญ:** ไม่สามารถบันทึกคะแนนในสถานะ `cancelled` และ `postponed`; การเปลี่ยนเป็น `completed` ต้องผ่าน Validation ของ `score_type` หรือบันทึกเหตุผล Exception (`walkover`/`forfeit`/`dq`)

### 2.2 Proposed Result Status & Approval Workflow (`DEC-BIZ-007`, `DEC-BIZ-008`)
- **วงจรชีวิตที่เสนอ:** `pending` (ยังไม่แข่ง) → `live_provisional` (กำลังอัปเดตสด) → `submitted` (Scorekeeper ส่งผลจบแมตช์) → `verified` (Event Admin ตรวจสอบแล้ว) → `disputed` (อยู่ระหว่างคำร้องทักท้วง — ระงับการออกเกียรติบัตร/เลื่อนสายตาม `DEC-BIZ-011`) → `official` (รับรองผลทางการแล้ว)
- **Consumer Policy (`BRA-17` — รอตัดสินใจ):**
  - Live Scoreboard / OBS Overlay: อ่านตั้งแต่ `live_provisional` พร้อมแสดงป้าย "ไม่เป็นทางการ" จนกว่าจะเป็น `official`
  - Auto-Advance Bracket (`FR-08.1`): เสนอให้ทำงานเมื่อ `verified` หรือ `official` เท่านั้น (ไม่เลื่อนสายจากผลชั่วคราว)
  - Official Medal Tally & E-Certificate (`FR-08.3`, `FR-08.4`): ออกเกียรติบัตรเมื่อ `official` เท่านั้น

### 2.3 Proposed Unlock Cascade Policy (`BRA-02` — `DEC-BIZ-009`)
เมื่อ Event Admin ปลดล็อกแมตช์ `M` ตาม `RULE-03` (ต้องบันทึก `reason` ลง `audit_logs`):
- **กรณีที่ 1 (`next_match` ยัง `scheduled` และไม่มีผลการแข่ง):** อัปเดตผู้ชนะใน `next_match` อัตโนมัติภายใน ACID Transaction เดียว
- **กรณีที่ 2 (`next_match` เป็น `in_progress` หรือ `completed` แล้ว):** เสนอ 2 ทางเลือกให้เจ้าของระบบตัดสินใจ:
  - *Option A (Recommended — Controlled Cascade Reset):* ระบบแสดงรายการ Downstream Impact (แมตช์ปลายทาง, `placements`, `certificates`) ให้ Event Admin ยืนยันแบบ 2 ขั้น แล้วทำ Cascade Reset แมตช์ปลายทาง + คำนวณ `placements` ใหม่ + เปลี่ยนสถานะ `certificates` เดิมเป็น `revoked` ใน ACID Transaction เดียว
  - *Option B (Strict Freeze):* อนุญาตแก้เฉพาะรายละเอียดสกอร์แต่ **ห้ามเปลี่ยนผู้ชนะ** เมื่อ `next_match` เริ่มแข่งแล้ว (ต้องยกเลิกรุ่นหรือจัดการผ่านขั้นตอนพิเศษ)

## 3. Multi-Sport Configurability Design (ห้ามสมมติว่าทุกกีฬาใช้กติกาเดียวกัน)

| มิติความแตกต่างตามกีฬา | ตัวอย่างความต่างจริง | การออกแบบระดับสเปก (`PROPOSED` — Config ต่อ `division`) |
|---|---|---|
| **รูปแบบการแข่งขัน (`format`)** | Knockout, Round Robin, Group+Knockout, Ranking/Time Trial | แยก `esports` ออกจาก `format` ไปเป็น `sport_category`; เพิ่ม `qualification_config` สำหรับ `group_knockout` |
| **ประเภทผู้เข้าแข่งขัน** | กีฬาทีม (1 ทีม/คณะ) vs กีฬาบุคคล/คู่ (หลายตัวแทน/คณะ) | ส่งเข้า `DEC-BIZ-001` (`BRA-08`): หากรองรับกีฬาบุคคลให้เพิ่ม `entries.athlete_id` และผ่อน `UNIQUE(division_id, team_id)` เฉพาะกีฬาบุคคล |
| **การคิดคะแนน (`score_type`)** | ฟุตบอล (ประตู), วอลเลย์บอล/แบดมินตัน (เซต Bo3/Bo5), กรีฑา/ว่ายน้ำ (เวลาน้อยชนะ), ทุ่มน้ำหนัก (ระยะมากชนะ), E-Sports (Bo1/Bo3/Bo5) | กำหนด Enum `score_type` + Versioned JSON Schema สำหรับ `score_detail` และระบุ `higher_is_better` ต่อ `division` (`DEC-BIZ-002`) |
| **แต้มและ Tie-breaker** | ฟุตบอล (ชนะ 3 เสมอ 1 แพ้ 0) ต่างจากวอลเลย์บอล (3-0/3-1 = 3, 3-2 = 2/1) หรือบาสเกตบอล (ชนะ 2 แพ้ 1 ยอมแพ้ 0) | เก็บ `points_config` และลำดับ `tie_breaker_rules` ใน `divisions.scoring_config (JSONB)` ไม่ Hardcode แบบเดียวทั้งระบบ (`DEC-BIZ-003`) |
| **กรณีเสมอใน Knockout & Walkover** | ฟุตบอล (ต่อเวลา/จุดโทษ), บาส (OT), แบด (ดิวซ์); Walkover ฟุตบอล (2-0/3-0) vs วอลเลย์ (3-0: 25-0×3) | เก็บ `ko_tiebreak_method` และ `walkover_default_score` ต่อ `division` (`DEC-BIZ-004`) |

## 4. การครอบคลุมครบทั้ง 20 กระบวนการแข่งขันกีฬา (§5 Phase 2E)

| # | กระบวนการ (20 ด้าน) | Findings | แนวทางออกแบบแก้ไข | Decision ID (Phase 3) |
|---:|---|---|---|---|
| 1 | Sport Categories | `FRA-13`, `DBA-21` | แยก `sport_category` (team/individual/esports), กฎซ่อนกีฬา, โควตา min/max | `DEC-BIZ-001` |
| 2 | Competition Types | `FRA-14`, `BRA-08` | ล้าง `esports` ออกจาก `format`, นิยามพารามิเตอร์ `group_knockout` & `ranking` | `DEC-BIZ-001`, `DEC-BIZ-002` |
| 3 | Competition Registration | `FRA-16`, `GAP-07` | เพิ่ม `registration_open_at`/`close_at` และ Enforcement ใน `PERM-ATH-01` | `DEC-BIZ-005` |
| 4 | Team Registration | `FRA-15`, `BRA-08` | ยืนยันจำนวน Entry สูงสุดต่อทีมต่อรุ่น + `UNIQUE(event_id, name)` | `DEC-BIZ-001` |
| 5 | Athlete Eligibility | `BRA-10`, `FRA-16`, `DBA-14` | นิยาม Eligibility Rules ต่อรุ่น + `entry_athletes` + Identifier หลายสถาบัน | `DEC-BIZ-005`, `DEC-DB-004` |
| 6 | Schedule Management | `BRA-13`, `FRA-19`, `FRA-20`, `DBA-10` | เพิ่ม `scheduled_end_at`, เวลาพักขั้นต่ำ, Buffer สนาม, Warn vs Block | `DEC-BIZ-006` |
| 7 | Tournament Bracket | `BRA-06`, `BRA-07`, `DBA-11`, `XDA-01` | เพิ่ม `loser_next_match_id`, นิยาม Seeding/Bye algorithm, เพิ่ม Manual Bracket Phase 1 | `DEC-BIZ-004`, `DEC-BIZ-015` |
| 8 | Match Management | `FRA-19`, `FRA-21`, `BRA-02` | นิยาม 5 สถานะแมตช์ + กฎ Check-in (ต้อง `is_verified` + อยู่ใน `entry_athletes`) | `DEC-BIZ-006` |
| 9 | Result Submission | `FRA-22`, `FRA-23`, `BRA-16` | Validation ตาม `score_type`, Idempotency (`RULE-04`), Optimistic Lock (`version`) | `DEC-TECH-003` |
| 10 | Result Verification | `BRA-02`, `RBA-12`, `FRA-22` | แยก `submitted` → `verified` → `official` + ยืนยัน Maker-Checker | `DEC-BIZ-007`, `DEC-BIZ-008` |
| 11 | Score Calculation | `BRA-12`, `DBA-20` | Config `score_type` + JSONB Schema + Auto-derive `outcome` | `DEC-BIZ-002` |
| 12 | Ranking | `BRA-04`, `BRA-08`, `BRA-09` | Configurable Points/Tie-breaker (RR), Ranking Sort (Individual), Medal Order | `DEC-BIZ-003`, `DEC-BIZ-004` |
| 13 | Qualification | `BRA-11`, `GAP-20` | นิยาม Top-N per group, Cross-seeding (A1 vs B2), Best runner-up | `DEC-BIZ-003` |
| 14 | Disqualification | `BRA-03`, `DBA-12` | เพิ่ม `entries.status='disqualified'` & `outcome='disqualified'` + ผลต่อแมตช์ก่อน/หลัง | `DEC-BIZ-004` |
| 15 | Walkover | `BRA-03`, `DBA-12` | เพิ่ม `outcome='walkover'\|'forfeit'` + Default score ต่อกีฬา | `DEC-BIZ-004` |
| 16 | Draw / Tie | `BRA-04`, `BRA-05` | ห้าม `draw` ใน Knockout + เก็บ Extra-time/Penalties; 3-way H2H + Final tie-breaker | `DEC-BIZ-003`, `DEC-BIZ-004` |
| 17 | Cancellation | `BRA-03`, `GAP-14` | สถานะ `cancelled` + กฎผลต่อตารางคะแนน/เหรียญ | `DEC-BIZ-004`, `DEC-BIZ-006` |
| 18 | Rescheduling | `BRA-13`, `GAP-14` | สถานะ `postponed`, เก็บประวัติเวลาเดิม, ตรวจชนใหม่, Trigger แจ้งเตือน | `DEC-BIZ-006` |
| 19 | Approval Workflow | `BRA-02`, `BRA-14`, `BRA-17` | Workflow ยืนยันผล, Dispute SLA/Freeze, Unlock Cascade | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` |
| 20 | Competition Status | `BRA-18`, `RBA-15`, `GAP-05` | Event Lifecycle (`draft\|pending\|active\|suspended\|archived`) + Read/Write rules | `DEC-BIZ-010` |

## 5. แผนการแก้ไขราย Finding (ครบทั้ง 18 `BRA-*` Findings)

| Finding ID | Audit Cls | Sev | Priority | Source | Root Cause | Remediation Design (Proposed) | Decision / Deps | Status |
|---|---|---|---|---|---|---|---|---|
| `BRA-02` | `MISSING` | **CRITICAL** | Must Fix | `FR!R24(E); Database!R29(C); NFR!R20(B); Database!R14(C)` | ไม่มีการนิยาม Result State Machine, Approval Workflow และนโยบาย Cascade เมื่อปลดล็อกแก้ผู้ชนะหลังรอบถัดไปเริ่ม/จบแล้ว | กำหนด Result State Machine, Cascade policy (บล็อก/ย้อนผล/ต้องอนุมัติ) และการคำนวณใหม่ พร้อม Test Case | Business Owner / Sports Director / DBA-02 | **PENDING BUSINESS DECISION** |
| `BRA-01` | `MISSING` | **HIGH** | Must Fix | `Database!R26(A); Database!R27(A); Database!R30(A)` | มีกฎที่ระบุอย่างเป็นทางการเพียง 4 ข้อ (RULE-01..04) โดยกฎการแข่งขันอื่นแฝงในคำอธิบาย FR ไม่มี BR ID, Trigger, Condition และ Exception | จัดทำ Business Rules Catalogue (BR-xxx) และอ้างจาก FR | Business Analyst / Sports Director / None | **PROPOSED** |
| `BRA-03` | `MISSING` | **HIGH** | Must Fix | `Database!R15(C); Database!R13(C); FR!R19(E)` | ไม่มีกติกา Walkover/Forfeit/No-show, Disqualification, Withdrawal และ Abandoned/Cancelled Match | นิยามกฎและผลต่อ Bracket/Standings/เหรียญ | Business Owner / Sports Director / DBA-12 | **PENDING BUSINESS DECISION** |
| `BRA-04` | `MISSING` | **HIGH** | Must Fix | `FR!R25(E); Database!R10(C)` | ไม่มีระบบแต้ม (ชนะ/เสมอ/แพ้), กฎ H2H เมื่อเสมอ ≥3 ทีม, Final Tie-breaker และความต่างตามชนิดกีฬา; ลำดับใน FR ขัดกับการตั้งค่า JSONB | กำหนด Points/Tie-breaker ต่อรุ่น (Configurable) พร้อมค่าเริ่มต้น | Business Owner / Sports Director / DBA-20 | **PENDING BUSINESS DECISION** |
| `BRA-05` | `AMBIGUOUS` | **HIGH** | Must Fix | `FR!R24(E); Database!R15(C)` | อนุญาต `outcome = draw` โดยไม่จำกัด Format และไม่มีกฎตัดสินผู้ชนะใน Knockout (ต่อเวลา/จุดโทษ/ไทเบรก) | ห้าม draw ใน Knockout และเก็บข้อมูลการตัดสินใน score_detail ตาม Schema | Business Owner / Sports Director / BRA-12, DBA-20 | **PENDING BUSINESS DECISION** |
| `BRA-06` | `MISSING` | **HIGH** | Must Fix | `FR!R11(E); Database!R10(C); Database!R14(C)` | รองรับ `third_place_rule` (`single`/`shared`) แต่ไม่มีกฎแมตช์ชิงที่ 3 และ Edge Case เมื่อมีจำนวนทีมน้อย (<4 ทีม) หรือมี Bye | นิยามกฎอันดับ 3 รวมถึง Edge case จำนวน Entry น้อย | Business Owner / Sports Director / DBA-11 | **PENDING BUSINESS DECISION** |
| `BRA-07` | `MISSING` | **HIGH** | Should Fix | `FR!R17(E); Database!R13(C)` | ไม่ระบุอัลกอริทึมวาง Seed และ Bye (Standard Bracket Seeding vs Random) และการใช้ `entries.seed_number` | กำหนดอัลกอริทึมและผลที่คาดหวังสำหรับ 3–16 Entry | Business Owner / Sports Director / None | **PENDING BUSINESS DECISION** |
| `BRA-08` | `MISSING` | **HIGH** | Must Fix | `Database!R13(C); Database!R17(C); FR!R11(E)` | Schema ผูก `entries`/`placements` กับทีมเดียวต่อรุ่น และไม่มีกฎ `ranking` (เวลา/ระยะ, Heat/Final, ทิศทางคะแนน) | ยืนยัน Scope กีฬาบุคคล และหากอยู่ใน Scope ให้เพิ่ม Entry ระดับนักกีฬา/คู่ | Business Owner / Sports Director / None | **PENDING BUSINESS DECISION** |
| `BRA-10` | `MISSING` | **HIGH** | Must Fix | `FR!R13(E); Overview & Architecture!R7(B)` | ไม่มีกฎคุณสมบัตินักกีฬา (Eligibility: เพศ, อายุ, ชั้นปี, สังกัดคณะ/สี, จำนวนกีฬาสูงสุดต่อคน) แม้ Overview อ้าง 'ตรวจสอบสิทธิ์นักกีฬา' | กำหนด Eligibility Rules ต่อรุ่น | Business Owner / Sports Director / FRA-16 | **PENDING BUSINESS DECISION** |
| `BRA-09` | `MISSING` | **MEDIUM** | Should Fix | `FR!R26(E); Database!R17(C)` | ไม่ระบุวิธีเรียงลำดับตารางเหรียญ (Gold-first vs Total Points), ที่มาของ `placements.points` และวิธีตัดสินเมื่อตารางเหรียญเสมอ | กำหนด Medal ranking rule แบบตั้งค่าได้ต่องาน | Business Owner / Sports Director / None | **PENDING BUSINESS DECISION** |
| `BRA-11` | `MISSING` | **MEDIUM** | Should Fix | `FR!R11(E); Database!R13(C)` | รูปแบบ `group_knockout` ไม่ระบุจำนวนทีมเข้ารอบต่อกลุ่ม, กฎไขว้สาย (A1 vs B2) และ Best Runner-up | นิยาม Qualification rules | Business Owner / Sports Director / DBA-11, BRA-04 | **PENDING BUSINESS DECISION** |
| `BRA-12` | `AMBIGUOUS` | **MEDIUM** | Should Fix | `FR!R20(E); Database!R10(C); Database!R15(C)` | รองรับคะแนน 4 ประเภทโดยไม่นิยาม `score_type` enum, กฎตัดสินผู้ชนะ (Best-of-N, น้อยดี/มากดี) และ Validation | นิยาม score_type และ Winner determination ต่อประเภท | Business Owner / Sports Director / DBA-02, DBA-20 | **PENDING BUSINESS DECISION** |
| `BRA-13` | `MISSING` | **MEDIUM** | Should Fix | `FR!R16(E); FR!R31(E)` | ไม่มีกฎเวลาพักขั้นต่ำของทีม, Buffer ระหว่างแมตช์ของสนาม, นโยบาย Override เวลาชน และกฎการเลื่อนแข่ง/ย้ายสนาม | กำหนด Scheduling rules | Business Owner / Sports Director / DBA-10 | **PENDING BUSINESS DECISION** |
| `BRA-14` | `MISSING` | **MEDIUM** | Should Fix | `FR!R33(E)` | ไม่มีกฎ Dispute (กำหนดเวลายื่น, ผลระงับการเลื่อนสาย/เกียรติบัตรระหว่างพิจารณา, ผู้มีอำนาจชี้ขาด) | กำหนด Dispute rules | Business Owner / Sports Director / DBA-07, BRA-02 | **PENDING BUSINESS DECISION** |
| `BRA-16` | `RISK` | **MEDIUM** | Should Fix | `Database!R30(C); Database!R21(C)` | RULE-04 ออกแบบเฉพาะ Offline Queue ไม่ครอบคลุมกรณี Scorekeeper 2 คนแก้ไขแมตช์เดียวกันพร้อมกันแบบออนไลน์ | ใช้ Optimistic locking (version) กับทุกการเขียนผล | Backend Architect / Database Architect / DBA-09 | **PENDING TECHNICAL DECISION** |
| `BRA-17` | `AMBIGUOUS` | **MEDIUM** | Should Fix | `FR!R22(E); FR!R24(E)` | ไม่นิยามว่า Live Score, Auto-Advance และ Notification ใช้ผลชั่วคราว (Provisional) หรือผลยืนยันแล้ว (Official) | กำหนดว่าแต่ละ Consumer ใช้ผลสถานะใด | Business Owner / Product Owner / BRA-02 | **PENDING BUSINESS DECISION** |
| `BRA-18` | `MISSING` | **MEDIUM** | Should Fix | `Database!R4(C); RBAC!R17(C); RBAC!R4(A)` | ไม่มี Event Status Lifecycle (Draft/Pending/Active/Suspended/Archived) และผลต่อการอ่าน/เขียนข้อมูล | กำหนด Event state machine | Business Owner / DBA-02 | **PENDING BUSINESS DECISION** |
| `BRA-15` | `CONFIRMED` | **INFO** | Future | `Database!R29(C); FR!R24(E); NFR!R20(C); Database!R28(C)` | กฎหลักที่มีอยู่ (RULE-02, RULE-03, อันดับ 3 ร่วม) สอดคล้องข้ามชีต FR/NFR/Database | คงไว้ | None / None | **CONFIRMED** |
