# 01 — Business Decisions Register

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 3 — Business & Technical Decision Register (การตัดสินใจทางธุรกิจ กติกาการแข่งขัน ขอบเขตงาน SLA และ PDPA)
> **วันที่จัดทำ:** 2026-12-07
> **จำนวนรายการตัดสินใจในไฟล์นี้:** **19 รายการ**
> **Decision Gate Policy (§5 Phase 3):** ทุกรายการในเอกสารนี้มีสถานะ **`PENDING`** หรือ **`NEEDS EVIDENCE`** · **ห้าม AI เปลี่ยนสถานะเป็น `APPROVED` หรือกรอกชื่อผู้อนุมัติ/ผลการตัดสินใจแทนผู้มีอำนาจจริง**

## สรุปรายการตัดสินใจ

| Decision ID | หัวข้อ (Topic) | Related Findings | Decision Owner | Status |
|---|---|---|---|---|
| `DEC-BIZ-001` | Individual Sports, Multi-Entry per Team & Ranking Format Scope | `BRA-08`, `FRA-14`, `FRA-15`, `DBA-12` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-002` | Multi-Sport Score Types & Winner Determination Rules | `BRA-12`, `FRA-22`, `DBA-02` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-003` | Round Robin Points, Tie-Breaker Rules & Group Qualification | `BRA-04`, `BRA-11`, `FRA-27` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-004` | Competition Exceptions (Walkover, DQ, Cancellation), Knockout Draw, Seeding/Bye & Medal Tally Ordering | `BRA-03`, `BRA-05`, `BRA-06`, `BRA-07`, `BRA-09`, `FRA-20`, `FRA-26`, `FRA-28` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-005` | Registration Window, Eligibility Rules, Multi-Role/Multi-Team & Duplicate Athlete Rules | `FRA-16`, `FRA-21`, `BRA-10`, `RBA-11` | เจ้าของระบบ / คณะกรรมการทะเบียนนักกีฬา (Business Owner) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-006` | Match 5-Status Lifecycle, Schedule Duration, Conflict Policy & Rescheduling Rules | `FRA-19`, `BRA-13`, `DBA-10` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-007` | Result Approval Workflow & Provisional vs Official Display Policy | `BRA-02`, `BRA-17`, `FRA-24` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-008` | Segregation of Duties (Maker-Checker) for Result Verification | `RBA-12` | เจ้าของระบบ (Business Owner) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-009` | CRITICAL: Unlock Cascade Policy When Changing Winner After Next Match Started/Completed | `BRA-02`, `FRA-26`, `DBA-16` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-010` | Event Onboarding Model, Event Lifecycle & Scorekeeper Scope Granularity | `SRC-11`, `FRA-07`, `BRA-18`, `RBA-15`, `RBA-10`, `DBA-21` | เจ้าของระบบ / Product Owner | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-011` | Dispute Workflow, SLA Window, Freeze Policy & Official Report Template | `FRA-35`, `BRA-14`, `DBA-07`, `FRA-37` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-012` | Undefined User Groups (PR, OBS Crew, Executives) & OBS/E-ID Issuing Authority | `RBA-13`, `RBA-14`, `FRA-05`, `FRA-17`, `FRA-25`, `FRA-31` | Product Owner / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-013` | Secondary Feature Scope: Theme Preview for Team Manager, News/Media/Sport Deletion, Venue QR & Developer Page | `RBA-05`, `FRA-08`, `FRA-10`, `FRA-11`, `FRA-13`, `FRA-18`, `FRA-32`, `XDA-04`, `XDA-08` | Product Owner | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-014` | PDPA Privacy Policy, Data Retention, Public E-Certificate Access & Media Consent | `RBA-07`, `RBA-16`, `DBA-25`, `FRA-29`, `NFRA-02` | เจ้าของระบบ / เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (Business Owner / DPO) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-015` | Phase Re-Alignment, Roadmap Correction & MoSCoW Priority | `XDA-01`, `SRC-05`, `SRC-06`, `FRA-03`, `FRA-34` | Product Owner / Project Manager | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-016` | Performance Workload Model, Capacity Targets & Maximum Team Limits | `SRC-12`, `NFRA-04`, `NFRA-08` | เจ้าของระบบ / Infrastructure Lead | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-017` | Availability SLA, Backup RPO/RTO & Disaster Recovery Policy | `NFRA-06`, `NFRA-02` | เจ้าของระบบ / Infrastructure Lead | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-018` | Usability Acceptance Criteria, Accessibility WCAG Level, Browser Compatibility & Localization | `NFRA-03`, `NFRA-07` | Product Owner / UX Lead / QA Lead | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-019` | External Source Documents Verification (`A-F*`, `B-F*`, `A-D*`, `C06`) — NEEDS EVIDENCE | `SRC-09`, `SRC-10` | Project Manager / Business Owner | **NEEDS EVIDENCE** |

---

### DEC-BIZ-001: Individual Sports, Multi-Entry per Team & Ranking Format Scope

- **Decision ID:** `DEC-BIZ-001`
- **Related Finding ID:** `BRA-08`, `FRA-14`, `FRA-15`, `DBA-12`
- **Related Requirement ID:** FR-03.2, FR-04.1, entries, placements, divisions, GAP-19, RISK-08
- **Context:** เอกสารระบุบริบทงานจริงทั้งกีฬาสีโรงเรียน กีฬาภายใน และกีฬาสัมพันธ์ (Overview!B6:B8) และระบุ format 'ranking' แต่ตาราง entries ผูก UNIQUE(division_id, team_id) ซึ่งอนุญาตเพียง 1 ทีมต่อรุ่น และนำ 'esports' ไปอยู่ใน format
- **Problem:** ไม่สามารถระบุได้ว่าต้องรองรับกีฬาบุคคล/คู่หลายตัวแทนต่อคณะ (เช่น กรีฑา ว่ายน้ำ แบดมินตัน) หรือจำกัดเฉพาะกีฬาทีม 1 ตัวแทนต่อคณะ/สี และต้องแยก esports ออกจาก format หรือไม่
- **Impact if Unresolved:** หากพัฒนาด้วย UNIQUE(division_id, team_id) แล้ววันงานจริงมีกีฬาบุคคล/กรีฑา ระบบจะบันทึกนักกีฬาและเหรียญรายบุคคลไม่ได้ (RISK-08)
- **Available Options:**
- Option A: รองรับเฉพาะกีฬาประเภททีม 1 Entry ต่อทีมต่อรุ่น และตัด format 'ranking' ออกจากการแข่งขันบุคคล
- Option B: รองรับทั้งกีฬาทีมและกีฬาบุคคล (เพิ่ม entries.athlete_id nullable + ผ่อน Unique เฉพาะกีฬาบุคคล + เพิ่ม match_entries.rank_position + แยก esports ไปเป็น sport_category)
- Option C: Phase 1 รองรับเฉพาะกีฬาทีมก่อน แต่เตรียมโครงสร้าง DB แบบ Option B เพื่อให้ Phase 2 เปิดใช้กีฬาบุคคลโดยไม่รื้อ Schema
- **Recommended Option:** Option C (หรือ Option B หากต้องใช้กีฬาบุคคลตั้งแต่ Phase 1) — PROPOSED
- **Recommendation Rationale:** แยกชนิดกีฬา (sport_category) ออกจากรูปแบบการแข่ง (format) ให้ถูกต้องตามหลักวิศวกรรมและป้องกันการรื้อฐานข้อมูลกลางคัน
- **Decision Owner:** เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-002: Multi-Sport Score Types & Winner Determination Rules

- **Decision ID:** `DEC-BIZ-002`
- **Related Finding ID:** `BRA-12`, `FRA-22`, `DBA-02`
- **Related Requirement ID:** FR-03.2, FR-06.2, divisions.score_type, match_entries(score_numeric, score_detail)
- **Context:** FR-06.2 ระบุรองรับคะแนนแบบ 'เลข เซต เวลา และเกม E-Sports' แต่ไม่นิยาม enum ของ divisions.score_type และไม่ระบุวิธีตัดสินผู้ชนะต่อประเภท
- **Problem:** แต่ละชนิดกีฬาใช้กฎตัดสินต่างกัน (คะแนนมากชนะ, เวลาน้อยชนะ, Best-of-3/5 เซต, ดิวซ์) ระบบไม่สามารถ Validate สกอร์หรือคำนวณ outcome อัตโนมัติได้
- **Impact if Unresolved:** Scorekeeper อาจกรอกคะแนนผิดกติกา หรือบันทึกคะแนนขัดกับ outcome (เช่น แต้มน้อยกว่าแต่เลือก win)
- **Available Options:**
- Option A: กำหนดรายการ score_type มาตรฐานแบบตั้งค่าได้ต่อ division (`points_high`, `sets_bo3`, `sets_bo5`, `time_low`, `distance_high`, `esports_boN`) พร้อม Validation & Winner Rule ประจำประเภท
- Option B: บันทึกเฉพาะตัวเลข/ข้อความอิสระและให้ Scorekeeper เลือก outcome เองทั้งหมดโดยไม่ตรวจความสอดคล้อง
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รองรับความแตกต่างของแต่ละชนิดกีฬาโดยไม่ Hardcode กติกาเดียว และป้องกันความผิดพลาดหน้าสนาม
- **Decision Owner:** ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-003: Round Robin Points, Tie-Breaker Rules & Group Qualification

- **Decision ID:** `DEC-BIZ-003`
- **Related Finding ID:** `BRA-04`, `BRA-11`, `FRA-27`
- **Related Requirement ID:** FR-08.2, FR-03.2, divisions.tie_breaker_rules, entries.group_name, GAP-18, GAP-20, RISK-14
- **Context:** FR-08.2 ระบุลำดับ Tie-breaker คงที่ (คะแนน → H2H → ผลต่างประตู/เซต) แต่ DB มี tie_breaker_rules (JSONB) ที่ตั้งค่าได้ และไม่ระบุแต้ม ชนะ/เสมอ/แพ้, H2H ≥3 ทีม หรือกฎเข้ารอบจาก Group Stage
- **Problem:** กีฬาแต่ละชนิดให้แต้มไม่เท่ากัน (ฟุตบอล 3/1/0, วอลเลย์บอล 3/2/1/0, บาส 2/1/0) และผลต่างประตู/เซตใช้กับกีฬาบางประเภทไม่ได้
- **Impact if Unresolved:** คำนวณตารางคะแนนและทีมเข้ารอบผิดพลาด ก่อให้เกิดข้อพิพาทระหว่างสถาบัน (RISK-14)
- **Available Options:**
- Option A: ใช้ระบบแต้มกลาง 3/1/0 และลำดับ Tie-breaker เดียวทุกกีฬา
- Option B: กำหนด Points System, ลำดับ Tie-breaker (รวม 3-way H2H และ Final Draw/Lot) และ Qualification Rule (Top-N, Cross-seeding A1 vs B2, Best Runner-up) แบบตั้งค่าได้ต่อ division
- **Recommended Option:** Option B — PROPOSED
- **Recommendation Rationale:** เคารพกติกาเฉพาะของแต่ละชนิดกีฬาและใช้ประโยชน์จากคอลัมน์ JSONB ที่มีอยู่แล้วใน Schema
- **Decision Owner:** ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-004: Competition Exceptions (Walkover, DQ, Cancellation), Knockout Draw, Seeding/Bye & Medal Tally Ordering

- **Decision ID:** `DEC-BIZ-004`
- **Related Finding ID:** `BRA-03`, `BRA-05`, `BRA-06`, `BRA-07`, `BRA-09`, `FRA-20`, `FRA-26`, `FRA-28`
- **Related Requirement ID:** FR-03.2, FR-05.3, FR-08.1, FR-08.3, T03, matches, match_entries, placements, GAP-12..16, GAP-21
- **Context:** สเปกเดิมรองรับเฉพาะ Happy Path ไม่มีกติกา Walkover/Forfeit/No-show, DQ, Cancellation, เสมอใน Knockout, อัลกอริทึมวาง Seed/Bye, แมตช์ชิงที่ 3 กรณีทีมน้อย (<4) และเกณฑ์เรียงตารางเหรียญ/คะแนนถ้วยรวม
- **Problem:** เมื่อเกิดเหตุการณ์จริงหน้าสนาม (ทีมไม่มาแข่ง, ตัดสิทธิ์, เสมอในรอบน็อกเอาต์, อันดับเหรียญเท่ากัน) ระบบไม่มีกฎประมวลผลรองรับ
- **Impact if Unresolved:** การแข่งขันชะงัก ต้องคำนวณมือ และผลสรุปเหรียญ/ถ้วยรวมอาจถูกโต้แย้ง
- **Available Options:**
- Option A: นิยามกฎมาตรฐานแบบตั้งค่าได้ต่อ division/event: ห้าม draw ใน KO (เก็บ OT/Penalties ใน score_detail), เพิ่ม outcome walkover/forfeit/dq พร้อม Default score ต่อกีฬา, ใช้ Standard Bracket Seeding (1 vs N), กำหนดกฎอันดับ 3 สำหรับ 2–3 ทีม และตั้งค่า Medal Tally Ordering (Gold-first หรือ Total Points) ต่องาน
- Option B: ให้ Event Admin บันทึกผลพิเศษและอันดับเหรียญด้วยมือทั้งหมดโดยระบบไม่คำนวณอัตโนมัติ
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รักษาความอัตโนมัติและความโปร่งใสของ Bracket/Standings/Medal Tally ในทุกสถานการณ์หน้าสนาม
- **Decision Owner:** เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-005: Registration Window, Eligibility Rules, Multi-Role/Multi-Team & Duplicate Athlete Rules

- **Decision ID:** `DEC-BIZ-005`
- **Related Finding ID:** `FRA-16`, `FRA-21`, `BRA-10`, `RBA-11`
- **Related Requirement ID:** FR-04.2, FR-06.1, RBAC!D7, athletes, entries, event_memberships, GAP-06, GAP-07, GAP-09, GAP-29
- **Context:** FR-04.2 ระบุ 'ตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น' แต่ไม่นิยามช่วงเปิด-ปิดรับสมัคร (RBAC!D7 'ก่อนปิดรับ'), กฎคุณสมบัตินักกีฬา (Overview!B7) และ UNIQUE(user_id, event_id) จำกัด 1 Role/1 Team ต่อผู้ใช้
- **Problem:** ตีความคำว่า 'กันชื่อซ้ำข้ามรุ่น' ขัดกับการที่นักกีฬา 1 คนลงแข่งได้หลายกีฬา, ไม่มีกฎ Eligibility (เพศ/อายุ/สังกัด/จำนวนกีฬาสูงสุดต่อคน) และไม่ชัดว่าบุคลากร 1 คนถือหลาย Role หรือคุมหลายทีมได้หรือไม่
- **Impact if Unresolved:** ลงทะเบียนนักกีฬาผิดเงื่อนไขหรือบล็อกนักกีฬาที่ลงหลายชนิดกีฬาอย่างถูกกติกา
- **Available Options:**
- Option A: ห้ามซ้ำข้ามทีมภายในงานเดียวกัน แต่ลงได้หลายรุ่นภายใต้ทีมเดิม (ควบคุมด้วย max_sports_per_athlete + โควตาต่อกีฬาผ่าน entry_athletes), เพิ่ม Registration Window ใน events, เพิ่ม Eligibility Config ต่อ division, และคง 1 Role ต่องาน (หรือขยายเป็น Multi-role ตามยืนยัน)
- Option B: ห้ามนักกีฬา 1 คนลงแข่งเกิน 1 รุ่นในทั้งงาน และคงกฎ 1 Role / 1 Team ต่องาน
- **Recommended Option:** Option A (พร้อมให้เจ้าของระบบยืนยันประเด็น Multi-role แยกต่างหาก) — PROPOSED
- **Recommendation Rationale:** สอดคล้องกับบริบทกีฬาสีและกีฬามหาวิทยาลัยที่นักกีฬา 1 คนมักลงแข่งได้มากกว่า 1 ชนิดกีฬาภายใต้สังกัดเดิม
- **Decision Owner:** เจ้าของระบบ / คณะกรรมการทะเบียนนักกีฬา (Business Owner)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-006: Match 5-Status Lifecycle, Schedule Duration, Conflict Policy & Rescheduling Rules

- **Decision ID:** `DEC-BIZ-006`
- **Related Finding ID:** `FRA-19`, `BRA-13`, `DBA-10`
- **Related Requirement ID:** FR-05.2, FR-05.3, FR-10.1, matches.status, GAP-10, GAP-14, RISK-04, RISK-07
- **Context:** FR-05.2 ระบุ 'รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน' แต่ไม่มีรายชื่อ 5 สถานะ ไม่มีระยะเวลาแมตช์ และไม่มีกฎการเลื่อนแข่ง
- **Problem:** ทีมพัฒนาและ QA ตีความ 5 สถานะไม่ตรงกัน และไม่ทราบว่าเวลาชนกันให้เตือนอย่างเดียวหรือบล็อกไม่ให้บันทึก
- **Impact if Unresolved:** เกิดความผิดพลาดของ State Transition (RISK-04) และตารางแข่งซ้อนทับกัน (RISK-07)
- **Available Options:**
- Option A: กำหนด 5 สถานะ (`scheduled`, `in_progress`, `completed`, `postponed`, `cancelled`), เพิ่ม `scheduled_end_at` + Buffer สนาม + เวลาพักทีม, และใช้ Soft Warning (Event Admin กด Override พร้อมบันทึก Audit Log ได้)
- Option B: ใช้ 5 สถานะเดียวกัน แต่ใช้ Hard Block ห้ามบันทึกแมตช์ที่สนามหรือทีมชนเวลากันทุกกรณี
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ป้องกันการชนเวลาอย่างแม่นยำแต่ยังคงความยืดหยุ่นในสถานการณ์ฉุกเฉินหน้าสนามโดยมี Audit Trail กำกับ
- **Decision Owner:** ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-007: Result Approval Workflow & Provisional vs Official Display Policy

- **Decision ID:** `DEC-BIZ-007`
- **Related Finding ID:** `BRA-02`, `BRA-17`, `FRA-24`
- **Related Requirement ID:** FR-06.2, FR-07.1, FR-08.1, FR-10.1, matches(result_status, reported_by, verified_by), GAP-11
- **Context:** DB มีคอลัมน์ `reported_by`, `verified_by`, `result_status` และ RBAC!E9 ระบุ 'ยืนยัน' แต่ไม่มี FR นิยามขั้นตอนการส่งผล→ยืนยันผล และไม่ระบุว่า Live Score / Auto-Advance / Notification ใช้ผลชั่วคราวหรือผลยืนยันแล้ว
- **Problem:** อาจเกิดการเลื่อนสาย Bracket หรือแจ้งผลผิดพลาดจากสกอร์ที่ยังไม่ได้ตรวจสอบ
- **Impact if Unresolved:** ผู้ชมและทีมแข่งได้รับข้อมูลขัดแย้งกัน และสายแข่งผิดเพี้ยน (RISK-03)
- **Available Options:**
- Option A: ใช้ Workflow `pending → live_provisional → submitted → verified → official` (+ `disputed`); Live Score/OBS แสดงตั้งแต่ `live_provisional` พร้อมป้าย 'ไม่เป็นทางการ'; เลื่อนสายเมื่อ `verified`/`official`; ออก E-Cert เมื่อ `official` เท่านั้น
- Option B: Scorekeeper กดจบแมตช์แล้วถือเป็น `official` และเลื่อนสายทันที (Event Admin แก้ไขย้อนหลังเฉพาะเมื่อมีปัญหา)
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** สร้างสมดุลระหว่างความเร็วของ Live Scoreboard กับความถูกต้องของสายแข่งและเกียรติบัตร
- **Decision Owner:** เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-008: Segregation of Duties (Maker-Checker) for Result Verification

- **Decision ID:** `DEC-BIZ-008`
- **Related Finding ID:** `RBA-12`
- **Related Requirement ID:** RBAC!E9, matches(reported_by, verified_by), FR-06.2
- **Context:** RBAC!E9 อนุญาตให้ Event Admin ทั้ง 'กรอก' และ 'ยืนยัน' ผลการแข่งขันได้
- **Problem:** ไม่มีกฎระบุว่า Event Admin สามารถยืนยันผลที่ตนเองเป็นผู้กรอก (`reported_by == verified_by`) ได้หรือไม่
- **Impact if Unresolved:** ความเสี่ยงด้านความโปร่งใสหากบุคคลคนเดียวสร้างและรับรองผลโดยไม่มีผู้ตรวจสอบคนที่สอง
- **Available Options:**
- Option A: บังคับ Maker-Checker (`reported_by != verified_by`) ยกเว้นโหมดฉุกเฉินที่บันทึก Audit Reason
- Option B: อนุญาตให้ Event Admin กรอกและยืนยันเองได้ (เหมาะกับงานขนาดเล็กที่มีแอดมินคนเดียว) โดยบันทึก Audit Log ทุกครั้ง
- **Recommended Option:** Option B เป็นค่าเริ่มต้น และเปิดสวิตช์ตั้งค่า Strict Maker-Checker ต่อ Event ได้ — PROPOSED
- **Recommendation Rationale:** รองรับได้ทั้งกีฬาสีโรงเรียนขนาดเล็กและกีฬาสัมพันธ์ระดับมหาวิทยาลัยที่ต้องการความเข้มงวดสูง
- **Decision Owner:** เจ้าของระบบ (Business Owner)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-009: CRITICAL: Unlock Cascade Policy When Changing Winner After Next Match Started/Completed

- **Decision ID:** `DEC-BIZ-009`
- **Related Finding ID:** `BRA-02`, `FRA-26`, `DBA-16`
- **Related Requirement ID:** FR-08.1, FR-08.4, RULE-03, T07, matches, placements, certificates, RISK-03
- **Context:** RULE-03 อนุญาตให้ Event Admin ปลดล็อกแก้ผลย้อนหลังเมื่อ `next_match_id` เริ่มหรือจบแล้ว แต่ไม่ได้ระบุผลกระทบต่อแมตช์ปลายทาง อันดับ เหรียญ และเกียรติบัตรที่ออกไปแล้ว
- **Problem:** หากเปลี่ยนผู้ชนะในรอบก่อนหน้าโดยไม่จัดการข้อมูลปลายทาง ระบบจะมีข้อมูลขัดแย้งกันเอง (CRITICAL `BRA-02`)
- **Impact if Unresolved:** **CRITICAL (RISK-03):** ตารางสายแข่ง ยอดเหรียญ และ QR E-Certificate แสดงผู้ชนะคนละทีม
- **Available Options:**
- Option A: Controlled Cascade Reset — หาก `next_match` ยัง `scheduled` ให้อัปเดตทีมอัตโนมัติ; หากเริ่ม/จบแล้ว บังคับ Event Admin ยืนยันแบบ 2 ขั้นเพื่อ Reset แมตช์ปลายทาง + คำนวณ `placements` ใหม่ + เปลี่ยน `certificates` เดิมเป็น `revoked` ใน ACID Transaction เดียวพร้อม Audit Reason
- Option B: Strict Winner Freeze — หลัง `next_match` เริ่มแข่งแล้ว อนุญาตให้ Event Admin แก้เฉพาะรายละเอียดสกอร์ ห้ามเปลี่ยนผู้ชนะ
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รองรับกรณีทักท้วงผลสำเร็จหรือตรวจพบการสวมสิทธิ์ย้อนหลังได้จริงโดยยังคงความถูกต้องของข้อมูลทั้งสาย 100%
- **Decision Owner:** เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-010: Event Onboarding Model, Event Lifecycle & Scorekeeper Scope Granularity

- **Decision ID:** `DEC-BIZ-010`
- **Related Finding ID:** `SRC-11`, `FRA-07`, `BRA-18`, `RBA-15`, `RBA-10`, `DBA-21`
- **Related Requirement ID:** FR-01.1, T09, Overview!B9, RBAC!A4, RBAC!C12, RBAC!C17, events, scorekeeper_assignments, GAP-04, GAP-05
- **Context:** Onboarding ระบุไม่ตรงกัน 3 แห่ง (Super Admin สร้างตรง vs อนุมัติคำขอ vs สมัครเปิดงาน), ขาด Event Lifecycle (`draft/pending/active/suspended/archived`), ขาด Clone Scope และ Scorekeeper DB เก็บเฉพาะ `sport_id` ขณะที่ RBAC!C12 ระบุ 'Sport & Match'
- **Problem:** ไม่ชัดเจนว่าต้องสร้างระบบสมัครเปิดงานสาธารณะหรือไม่, งาน Archived อ่านอย่างเดียวหรือไม่ และต้องจำกัด Scorekeeper ระดับแมตช์/สนามหรือไม่
- **Impact if Unresolved:** อาจพัฒนาฟังก์ชันเกินหรือขาดความต้องการจริงและควบคุมสิทธิ์หน้างานไม่ตรงระเบียบ
- **Available Options:**
- Option A: Super Admin สร้าง/โคลนงานให้สถาบันโดยตรง (ลดความซับซ้อน Phase 1), Event Status 5 ค่า (`draft|pending|active|suspended|archived` โดย `archived`=Read-only, `suspended`=ปิด Public), Clone เฉพาะโครงสร้าง (Sports, Divisions, Venues, Theme — ไม่โคลน Teams/Athletes/Matches), Scorekeeper Scope ระดับ `sport_id` (+ optional `division_id`/`venue_id`)
- Option B: เปิดหน้า Self-service ให้สถาบันสมัครเปิดงานแล้ว Super Admin อนุมัติ + Scorekeeper Scope ระดับรายแมตช์ (`match_id`)
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ลดภาระการตั้งค่าหน้าสนามและตรงกับโครงสร้าง `events`/`scorekeeper_assignments` ต้นฉบับมากที่สุด
- **Decision Owner:** เจ้าของระบบ / Product Owner
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-011: Dispute Workflow, SLA Window, Freeze Policy & Official Report Template

- **Decision ID:** `DEC-BIZ-011`
- **Related Finding ID:** `FRA-35`, `BRA-14`, `DBA-07`, `FRA-37`
- **Related Requirement ID:** FR-11.2, FR-12.2, disputes, audit_logs, GAP-23, RISK-15
- **Context:** FR-11.2 ระบุให้ Team Manager ยื่นคำร้องทักท้วงผลพร้อมหลักฐานให้ Event Admin ตรวจก่อนปิดรับรองผล แต่ไม่มีกำหนดเวลายื่น, ผลต่อการเลื่อนสายระหว่างรอพิจารณา, ขั้นตอนตัดสิน และ FR-12.2 ไม่มี Template รายงานทางการ
- **Problem:** ไม่สามารถพัฒนา Dispute Resolution Workflow และ Official PDF/Excel Export ได้ครบถ้วน
- **Impact if Unresolved:** ข้อพิพาทค้างระบบ ไม่มีการตัดสิน และรายงานผู้บริหารไม่ตรงรูปแบบที่ต้องการ
- **Available Options:**
- Option A: กำหนด Dispute Window (เช่น ภายใน 30–60 นาทีหลัง `submitted` และก่อน `official` — ตั้งค่าได้ต่อ Event), ระหว่างสถานะ `open/under_review` ให้ระงับ Auto-Advance และ E-Cert ของแมตช์นั้น, Event Admin กด `uphold` (สั่งแก้ผล) หรือ `dismiss` พร้อมเหตุผล; Official Export อนุญาตเมื่อผลครบหรือแสดงป้าย Draft หากยังไม่ครบ
- Option B: ไม่ระงับ Auto-Advance ระหว่างพิจารณาข้อพิพาท ให้ย้อนผลภายหลังด้วย Unlock Cascade
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ลดโอกาสต้องย้อนผลแมตช์รอบถัดไปซึ่งส่งผลกระทบสูงในวันแข่งขันจริง
- **Decision Owner:** เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-012: Undefined User Groups (PR, OBS Crew, Executives) & OBS/E-ID Issuing Authority

- **Decision ID:** `DEC-BIZ-012`
- **Related Finding ID:** `RBA-13`, `RBA-14`, `FRA-05`, `FRA-17`, `FRA-25`, `FRA-31`
- **Related Requirement ID:** FR-04.3, FR-07.2, FR-09.2, FR-12.2, Overview!E34:E35, RBAC!A2:G11
- **Context:** Overview และ FR อ้างกลุ่มผู้ใช้ `ฝ่าย PR`, `ทีมสตรีมสด (OBS Crew)`, `ผู้บริหารสถาบัน` ซึ่งไม่มีใน RBAC 5 บทบาท และไม่ระบุผู้มีสิทธิ์ออก/ออกใหม่ E-ID และสร้าง/หมุน OBS URL
- **Problem:** ไม่ทราบว่าจะสร้าง Role ใหม่หรือแมปเข้ากับ 5 Role เดิม
- **Impact if Unresolved:** เกิดช่องว่างด้าน Authorization ในหน้าสร้าง Social Card, OBS URL และ E-ID
- **Available Options:**
- Option A: คง 5 Roles เดิม — ฝ่าย PR ใช้หน้า Social Card สาธารณะหรือบัญชี Event Admin; OBS Crew รับ Browser Source URL จาก Event Admin (ไม่ต้องล็อกอิน); ผู้บริหารรับรายงาน PDF/Excel จาก Event Admin; Event Admin เป็นผู้ออก/เพิกถอน E-ID และ OBS URL
- Option B: เพิ่ม Role ที่ 6 (`pr_media` / `executive_viewer`) ใน `event_memberships.role`
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รักษาโครงสร้าง 5 Roles ตามสเปกต้นฉบับโดยไม่เพิ่มความซับซ้อนด้านจัดการบัญชีโดยไม่จำเป็น
- **Decision Owner:** Product Owner / Business Owner
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-013: Secondary Feature Scope: Theme Preview for Team Manager, News/Media/Sport Deletion, Venue QR & Developer Page

- **Decision ID:** `DEC-BIZ-013`
- **Related Finding ID:** `RBA-05`, `FRA-08`, `FRA-10`, `FRA-11`, `FRA-13`, `FRA-18`, `FRA-32`, `XDA-04`, `XDA-08`
- **Related Requirement ID:** FR-01.2, FR-02.1, FR-02.2, FR-03.1, FR-05.1, FR-09.1, FR-09.3, FR-10.1, RBAC!D5
- **Context:** มีประเด็นขอบเขตย่อยหลายจุดที่ยังไม่ยืนยัน: Team Manager ดูตัวอย่างธีม (`RBAC!D5`), การซ่อนกีฬาหลังมีผลแข่ง (`FR-03.1`), พฤติกรรม Venue QR (`FR-05.1`), Ticker expiry/News delete (`FR-02.1/02.2`), การเชื่อม Fan Mode กับ Push (`XDA-08`) และความจำเป็นของหน้าผู้พัฒนา (`FR-09.3`)
- **Problem:** หากไม่สรุปขอบเขตย่อย ทีมพัฒนาอาจสร้างฟังก์ชันที่ไม่ตรงความคาดหวังหรือเกินจำเป็น
- **Impact if Unresolved:** Scope Creep หรือความขัดแย้งระหว่าง RBAC กับ UI
- **Available Options:**
- Option A: ตัดสิทธิ์ Team Manager ดูตัวอย่างธีมออก, ห้ามปิดกีฬาที่มีผลแข่งแล้ว (ให้ใช้สถานะ archived/hidden พร้อมระบุผลต่อตารางเหรียญ), Venue QR เปิดหน้าตารางแข่งของสนามนั้น, เพิ่ม Ticker expiry + Soft delete ข่าว, เพิ่มปุ่มรับแจ้งเตือนต่อจาก Fan Mode, และแยกหน้าผู้พัฒนาเป็น Static Page เฉพาะหากเป็นข้อกำหนดส่งมอบวิชาการ
- Option B: คงทุกฟีเจอร์ตามข้อความเดิมและเพิ่ม FR/Guard รองรับทั้งหมด
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ลดความขัดแย้งและทำให้ทุกฟีเจอร์มีพฤติกรรมชัดเจนตรวจสอบได้
- **Decision Owner:** Product Owner
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-014: PDPA Privacy Policy, Data Retention, Public E-Certificate Access & Media Consent

- **Decision ID:** `DEC-BIZ-014`
- **Related Finding ID:** `RBA-07`, `RBA-16`, `DBA-25`, `FRA-29`, `NFRA-02`
- **Related Requirement ID:** FR-04.2, FR-08.4, FR-02.2, athletes, certificates, media_assets, GAP-27, RISK-09
- **Context:** ระบบเก็บข้อมูลส่วนบุคคล (ชื่อ-สกุล, รหัสนักศึกษา, รูปถ่ายนักกีฬา, ภาพบรรยากาศ) และให้ Public โหลด E-Cert ตนโดยไม่ล็อกอิน แต่ไม่มีนโยบาย PDPA, Data Retention และ Consent
- **Problem:** อาจละเมิด พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) หากเปิดเผยรหัสนักศึกษา/รูปถ่าย/เกียรติบัตรต่อสาธารณะโดยไม่มีฐานกฎหมายหรือเก็บข้อมูลถาวร
- **Impact if Unresolved:** ความเสี่ยงทางกฎหมาย PDPA และการร้องเรียนจากนักศึกษา/ผู้ปกครอง (RISK-09)
- **Available Options:**
- Option A: Public API แสดงเฉพาะชื่อ-นามสกุลและสังกัดทีม (ห้ามคืน `student_code` และจำกัดการเข้าถึง `photo_url`), หน้า Verify E-Cert แสดงข้อมูลยืนยันจาก `verify_code` และต้องกรอกรหัสยืนยันเพิ่มเติมหากจะดาวน์โหลด PDF (หรือแจกผ่าน Team Manager), บันทึก `consent_at` ตอนลงทะเบียน และ Anonymize รูป/รหัสนักศึกษาภายใน N วันหลังจบงาน (N รอยืนยัน เช่น 90–180 วัน)
- Option B: เปิดดาวน์โหลด E-Cert สาธารณะด้วย `verify_code` เพียงอย่างเดียวและเก็บข้อมูลนักกีฬาถาวรเพื่อเป็นประวัติสถาบัน (ต้องมีเอกสารฐานกฎหมาย PDPA รองรับ)
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** สอดคล้องหลัก Data Minimization และลดความเสี่ยง PDPA โดยไม่กระทบประวัติเหรียญรางวัลของทีม
- **Decision Owner:** เจ้าของระบบ / เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (Business Owner / DPO)
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-015: Phase Re-Alignment, Roadmap Correction & MoSCoW Priority

- **Decision ID:** `DEC-BIZ-015`
- **Related Finding ID:** `XDA-01`, `SRC-05`, `SRC-06`, `FRA-03`, `FRA-34`
- **Related Requirement ID:** Overview!D33:F35, FR-02.2, FR-03.2, FR-05.1, FR-05.4, FR-08.1, FR-08.2, FR-11.1, T05, GAP-17, RISK-05
- **Context:** Phase 1 พึ่งพาฟีเจอร์ Phase 3 (`FR-11.1` Audit Log ตาม RULE-03, `FR-08.2` Round Robin Standings และ Manual Bracket); Roadmap ซ้ำ `FR-02.2`, ตกหล่น `FR-05.4`, ขัดเรื่องแผนที่ (`FR-05.1` P1 vs Campus Map P2) และ FR ไม่มี MoSCoW Priority
- **Problem:** Phase 1 ไม่สามารถเปิดตัวใช้งานจริงได้ครบตาม Use Case 1 (เฟื่องฟ้าเกมส์) และ RULE-03
- **Impact if Unresolved:** ส่งมอบ Phase 1 ล่าช้าหรือต้องปิดฟีเจอร์สำคัญตอนเปิดตัว (RISK-05)
- **Available Options:**
- Option A: ปรับ Phase 1 ให้สมบูรณ์ในตัวเอง — ย้าย `FR-11.1a` (Backend Audit Log write) และ `FR-08.2` (Round Robin Standings) มา Phase 1, เพิ่ม `FR-14.2` (Manual Bracket Phase 1), แก้ Roadmap ให้ตรงรายข้อ (`FR-05.4` อยู่ P1, `FR-02.2` อยู่ P2), คง Venue Map ใน P1 และอนุมัติตาราง MoSCoW Priority
- Option B: คง `FR-08.2` ไว้ Phase 3 และปิดการเลือก Format `round_robin` ใน Phase 1 (แต่ยังคงต้องย้าย `FR-11.1a` มา Phase 1 เพื่อให้ผ่าน RULE-03 & T07)
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ทำให้ Phase 1 ใช้งานได้จริงครบตาม Use Case 1 โดยไม่ต้องตัด Round Robin ออก
- **Decision Owner:** Product Owner / Project Manager
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-016: Performance Workload Model, Capacity Targets & Maximum Team Limits

- **Decision ID:** `DEC-BIZ-016`
- **Related Finding ID:** `SRC-12`, `NFRA-04`, `NFRA-08`
- **Related Requirement ID:** NFR-02, NFR-06, Overview!B7, FR-04.1, T03, GAP-39, RISK-11
- **Context:** NFR-02 ระบุเป้า 2s/500ms/1s และ WebP ≤2MB แต่ไม่มี Percentile/Concurrent Users; NFR-06 ระบุเพียง '100+ WebSocket ต่อแมตช์' และ 'หลายสถาบันพร้อมกัน'; ทีมระบุ '4–6 ทีมหรือมากกว่า'
- **Problem:** ไม่สามารถกำหนดขนาดเซิร์ฟเวอร์และออกแบบ Load Test ที่สะท้อนวันแข่งขันจริงได้
- **Impact if Unresolved:** ระบบอาจล่มช่วงพิธีเปิดหรือรอบชิงชนะเลิศเมื่อผู้ชมเข้าพร้อมกัน (RISK-11)
- **Available Options:**
- Option A: กำหนด Workload Baseline เป็นลายลักษณ์อักษร เช่น `p95` API ≤ 500ms, หน้าหลัก LCP `p75` ≤ 2.0s บน 4G (แยกขนาดภาพแสดงผล ≤ 300KB ออกจากไฟล์อัปโหลด ≤ 2MB), ความจุรวม (เช่น X งาน × Y แมตช์สด × Z ผู้ชม = Total Concurrent WS) และจำนวนทีมสูงสุดต่อรุ่น (เช่น 32 หรือ 64 ทีม)
- Option B: ใช้เกณฑ์ขนาดเล็กสำหรับงานเดียวก่อน (เช่น ≤ 16 ทีม, ≤ 500 concurrent users รวมทั้งระบบ) แล้วขยายโครงสร้างในอนาคต
- **Recommended Option:** Option A โดยให้เจ้าของระบบกรอกตัวเลข Peak จริงของงาน มรน. เฟื่องฟ้าเกมส์ และ พ.จ.น.ก. สัมพันธ์ — PROPOSED
- **Recommendation Rationale:** ทำให้การออกแบบ Infrastructure และ Load Test สอดคล้องกับปริมาณผู้ชมจริงและงบประมาณ
- **Decision Owner:** เจ้าของระบบ / Infrastructure Lead
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-017: Availability SLA, Backup RPO/RTO & Disaster Recovery Policy

- **Decision ID:** `DEC-BIZ-017`
- **Related Finding ID:** `NFRA-06`, `NFRA-02`
- **Related Requirement ID:** NFR-04, NFR-08(PROPOSED), NFR-09(PROPOSED), GAP-31, GAP-32, RISK-11, RISK-12
- **Context:** NFR-04 ระบุเพียง 'Backup รายวัน' ไม่มี RPO/RTO, Off-site, Restore Drill และไม่มีเป้าหมาย Availability ช่วงวันแข่งขันจริง
- **Problem:** หากฐานข้อมูลเสียหายช่วงบ่ายของวันแข่งและมีเพียง Backup รายวันตอนตี 2 ผลแข่งทั้งวันจะสูญหายทั้งหมด
- **Impact if Unresolved:** สูญเสียผลคะแนนวันแข่งขันจริงและกู้คืนไม่ทันกำหนดการแข่ง (RISK-12)
- **Available Options:**
- Option A: กำหนด Availability ≥ 99.5% ช่วงวันแข่ง, PostgreSQL WAL Archiving / Point-in-Time Recovery (RPO ≤ 15 นาที, RTO ≤ 1–2 ชม.) ช่วงวันแข่ง + Daily Off-site Backup เก็บ 30 วัน + Restore Drill ก่อนวันแข่งจริง
- Option B: คง Daily Backup อย่างเดียว (RPO ≤ 24 ชม., RTO ≤ 4 ชม.) เพื่อประหยัดงบ Infra (ยอมรับความเสี่ยงต้องกรอกผลวันนั้นใหม่หาก DB ล่ม)
- **Recommended Option:** Option A สำหรับช่วงวันแข่งขันจริง — PROPOSED
- **Recommendation Rationale:** ป้องกันการสูญหายของผลคะแนนสดในวันแข่งด้วยต้นทุน PostgreSQL WAL archiving ที่ต่ำ
- **Decision Owner:** เจ้าของระบบ / Infrastructure Lead
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-018: Usability Acceptance Criteria, Accessibility WCAG Level, Browser Compatibility & Localization

- **Decision ID:** `DEC-BIZ-018`
- **Related Finding ID:** `NFRA-03`, `NFRA-07`
- **Related Requirement ID:** NFR-01, NFR-05, NFR-12(PROPOSED), NFR-14(PROPOSED), GAP-34, GAP-38
- **Context:** NFR-01 ไม่นิยามวิธีนับ '≤ 3 ขั้นตอน' และเกณฑ์ผ่านการทดสอบกลางแจ้ง; NFR-05 ไม่ระบุระดับ WCAG; ไม่มี Supported Browser/OS Matrix และไม่มีข้อกำหนด Timezone/ปฏิทิน พ.ศ.
- **Problem:** QA ไม่สามารถกำหนดเกณฑ์ Pass/Fail ของ Usability, Accessibility, Device Matrix และรูปแบบวันที่บนเกียรติบัตรได้
- **Impact if Unresolved:** เกิดข้อโต้แย้งตอนตรวจรับ (UAT) และวันที่/เวลาบนเกียรติบัตรหรือตารางแข่งผิดเขตเวลา
- **Available Options:**
- Option A: นิยาม 3 ขั้นตอน = (1) เลือกแมตช์ (2) กด +/- หรือกรอกสกอร์ (3) กดบันทึก/ส่งผล + อัตราสำเร็จผู้ทดสอบ ≥ 90%; เป้าหมาย Accessibility = WCAG 2.1 Level AA สำหรับหน้าสาธารณะ; รองรับ iOS Safari / Android Chrome ย้อนหลัง 2 เวอร์ชันหลัก; Timezone = `Asia/Bangkok` (UTC+7) และวันที่เกียรติบัตรใช้ พ.ศ. (ตั้งค่าภาษาได้หากต้องการ)
- Option B: ตรวจเฉพาะ Contrast ≥ 4.5:1 ตาม NFR-05 เดิม และใช้รูปแบบวันที่ ค.ศ./พ.ศ. คงที่ตามแต่ละ Template
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** สร้างเกณฑ์ตรวจรับที่ชัดเจน วัดผลซ้ำได้ และตรงกับบริบทสถาบันการศึกษาไทย
- **Decision Owner:** Product Owner / UX Lead / QA Lead
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-BIZ-019: External Source Documents Verification (`A-F*`, `B-F*`, `A-D*`, `C06`) — NEEDS EVIDENCE

- **Decision ID:** `DEC-BIZ-019`
- **Related Finding ID:** `SRC-09`, `SRC-10`
- **Related Requirement ID:** FR!D4:D35, NFR!E3:E9, FR-07.1, FR-10.1
- **Context:** รหัสอ้างอิงต้นทาง `A-F01..A-F08`, `B-F01..B-F10`, `A-D02`, `A-D04`, `A-D07`, `C06`, `B-Scope` ไม่อยู่ใน Workspace และ `FR-07.1` กับ `FR-10.1` อ้าง `B-F09` ซ้ำกัน
- **Problem:** ไม่สามารถตรวจสอบ Backward Traceability ไปยังเอกสารความต้องการต้นทาง และไม่สามารถชี้ขาดความหมายของ `B-F09` ได้
- **Impact if Unresolved:** การตรวจสอบย้อนกลับไปยังสัญญา/TOR ต้นทางไม่สมบูรณ์
- **Available Options:**
- Option A: เจ้าของโครงการส่งมอบเอกสารต้นทาง (TOR / Proposal / คู่มือ A-D04, A-D07) เข้าสู่ Repository เพื่อทำ Backward Traceability ครบ 100%
- Option B: ประกาศให้ Updated Core Specification Working Copy เป็น Baseline ใหม่ (New Source of Truth) และบันทึกเหตุผลการยกเลิกการอ้างอิงเอกสารเดิม
- **Recommended Option:** Option A (หากมีเอกสารต้นทาง) หรือ Option B (หากต้องการเริ่ม Baseline ใหม่) — PROPOSED
- **Recommendation Rationale:** ปิดสถานะ `NEEDS EVIDENCE` อย่างโปร่งใสตามหลัก Change Control
- **Decision Owner:** Project Manager / Business Owner
- **Decision Status:** **NEEDS EVIDENCE**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

