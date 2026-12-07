# 04 — Database Decisions Register

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 3 — Business & Technical Decision Register (การตัดสินใจด้านโครงสร้างฐานข้อมูล Tenant Isolation ชนิด PK และ Lifecycle)
> **วันที่จัดทำ:** 2026-12-07
> **จำนวนรายการตัดสินใจในไฟล์นี้:** **5 รายการ**
> **Decision Gate Policy (§5 Phase 3):** ทุกรายการในเอกสารนี้มีสถานะ **`PENDING`** หรือ **`NEEDS EVIDENCE`** · **ห้าม AI เปลี่ยนสถานะเป็น `APPROVED` หรือกรอกชื่อผู้อนุมัติ/ผลการตัดสินใจแทนผู้มีอำนาจจริง**

## สรุปรายการตัดสินใจ

| Decision ID | หัวข้อ (Topic) | Related Findings | Decision Owner | Status |
|---|---|---|---|---|
| `DEC-DB-001` | CRITICAL: Multi-Tenant Database Isolation Strategy (`event_id` + Composite FK vs Join RLS) | `DBA-03` | Database Architect / Security Architect | **PENDING TECHNICAL DECISION** |
| `DEC-DB-002` | Primary Key Data Type Standard (`UUID v7` vs `BIGSERIAL`) | `DBA-04` | Database Architect / Backend Architect | **PENDING TECHNICAL DECISION** |
| `DEC-DB-003` | Referential Actions (`ON DELETE`) & Soft Delete / Archive Policy | `DBA-05` | Database Architect / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-DB-004` | Multi-Institution Athlete Identifier Uniqueness (`athletes` Table) | `DBA-14` | เจ้าของระบบ / Database Architect | **PENDING BUSINESS DECISION** |
| `DEC-DB-005` | Denormalization Controls (`match_rosters.entry_id`, `score_display`) & `institutions` Table | `DBA-19` | Database Architect / Product Owner | **PENDING TECHNICAL DECISION** |

---

### DEC-DB-001: CRITICAL: Multi-Tenant Database Isolation Strategy (`event_id` + Composite FK vs Join RLS)

- **Decision ID:** `DEC-DB-001`
- **Related Finding ID:** `DBA-03`
- **Related Requirement ID:** RULE-01, divisions, entries, matches, match_entries, match_rosters, placements, scorekeeper_assignments, RISK-01
- **Context:** RULE-01 บังคับ `WHERE event_id = :resolved_event_id` ในทุกตารางระดับ Tenant แต่ 7 ตารางลูกไม่มี `event_id` และทุก FK เป็น Single-column FK ซึ่งไม่ป้องกัน Cross-Tenant FK ในระดับ DB
- **Problem:** เกิดข้อขัดแย้งโดยตรงระหว่าง RULE-01 กับ Schema และเสี่ยง Cross-Tenant Data Corruption/Leakage (**CRITICAL `DBA-03`**)
- **Impact if Unresolved:** **CRITICAL (RISK-01):** ข้อมูลข้ามสถาบันอาจเชื่อมโยงปะปนกันหรือถูก Query รั่วไหลข้าม Tenant
- **Available Options:**
- Option A: เพิ่ม `event_id NOT NULL` ในทั้ง 7 ตารางลูก + `UNIQUE(id, event_id)` ในตารางแม่ + เปลี่ยน Intra-tenant FKs เป็น Composite FK `(ref_id, event_id)` + เปิด PostgreSQL RLS (`SET LOCAL app.current_event_id`)
- Option B: คง Schema เดิม (ไม่เพิ่ม `event_id`) + แก้ข้อความ RULE-01 ให้ใช้ Join-path + เขียน RLS Join Policies และ Trigger ตรวจข้าม Tenant
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ทำให้ RULE-01 เป็นจริง 100%, บังคับ Referential Integrity ข้ามตารางระดับ DB Engine และ Query เร็วกว่า Join RLS
- **Decision Owner:** Database Architect / Security Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-DB-002: Primary Key Data Type Standard (`UUID v7` vs `BIGSERIAL`)

- **Decision ID:** `DEC-DB-002`
- **Related Finding ID:** `DBA-04`
- **Related Requirement ID:** Database!C4:C23 (All 20 Tables)
- **Context:** Schema ทั้ง 20 ตารางระบุเพียง `id (PK)` โดยไม่ระบุชนิดข้อมูลของ Primary Key
- **Problem:** ชนิด PK กระทบต่อขนาด Index, Composite FK, ความปลอดภัยจาก ID Enumeration และการสร้าง ID ฝั่ง Client ใน Offline PWA
- **Impact if Unresolved:** ไม่สามารถสร้าง Migration / DDL ฉบับอ้างอิงได้
- **Available Options:**
- Option A: `UUID` (UUID v7 — Time-ordered, ไม่เดาลำดับได้, ทำงานดีกับ B-Tree Index และรองรับ Offline ID)
- Option B: `BIGINT GENERATED ALWAYS AS IDENTITY` (`BIGSERIAL` — ขนาดเล็ก 8 bytes แต่เสี่ยง ID Enumeration บน Public URL หากไม่มี Public Slug/Code)
- **Recommended Option:** Option A (`UUID v7`) — PROPOSED
- **Recommendation Rationale:** ป้องกันการไล่เดา ID ข้าม Tenant/Match และรองรับสถาปัตยกรรม Offline-First PWA ได้ดีที่สุด
- **Decision Owner:** Database Architect / Backend Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-DB-003: Referential Actions (`ON DELETE`) & Soft Delete / Archive Policy

- **Decision ID:** `DEC-DB-003`
- **Related Finding ID:** `DBA-05`
- **Related Requirement ID:** Database!E4:E23 (All FKs), FR-02.1, FR-03.1
- **Context:** Schema ไม่ระบุ `ON DELETE` / `ON UPDATE` สำหรับ FK ใดๆ และไม่มีคอลัมน์ `deleted_at` / `archived_at`
- **Problem:** หากมีการลบทีม กีฬา สนาม หรือผู้ใช้ ไม่มีข้อกำหนดว่าต้องป้องกันการลบ (`RESTRICT`) หรือลบต่อเนื่อง (`CASCADE`) หรือ Soft Delete
- **Impact if Unresolved:** เสี่ยงลบประวัติผลการแข่งขัน เหรียญรางวัล หรือ Audit Log หายโดยไม่ตั้งใจ
- **Available Options:**
- Option A: ใช้ `ON DELETE RESTRICT` เป็นค่าเริ่มต้นสำหรับข้อมูลการแข่งขัน/ผล/เหรียญ/Audit, `ON DELETE CASCADE` เฉพาะตารางลูกเชิงเทคนิค (`refresh_tokens`, `scorekeeper_assignments`, `dispute_attachments`), `ON DELETE SET NULL` เฉพาะ Optional FK (`sports.default_venue_id`, `media_assets.match_id`), และใช้ Soft Delete/Archive (`is_active`/`archived_at`) สำหรับ Master Data
- Option B: ใช้ Hard Delete + `ON DELETE CASCADE` สำหรับข้อมูลก่อนเริ่มแข่ง และ `RESTRICT` เมื่อมีแมตช์แล้ว
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** คุ้มครองความสมบูรณ์ของประวัติการแข่งขันและ Audit Trail สูงสุด
- **Decision Owner:** Database Architect / Business Owner
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-DB-004: Multi-Institution Athlete Identifier Uniqueness (`athletes` Table)

- **Decision ID:** `DEC-DB-004`
- **Related Finding ID:** `DBA-14`
- **Related Requirement ID:** FR-04.2, athletes, Overview!B7:B8, RISK-17
- **Context:** Schema ตั้ง `UNIQUE(event_id, student_code)` แต่บริบทงานจริงรวมถึงกีฬาสัมพันธ์ 4 มหาวิทยาลัย (ที่รหัสนักศึกษาต่างสถาบันอาจซ้ำกัน) และกีฬาสีโรงเรียน/หน่วยงาน (ที่อาจไม่มีรหัสนักศึกษา)
- **Problem:** จะเกิด Unique Constraint Violation เมื่อนักศึกษาต่างมหาวิทยาลัยมีรหัสตรงกัน หรือไม่สามารถบันทึกผู้เข้าแข่งขันที่ไม่มีรหัสนักศึกษาได้
- **Impact if Unresolved:** ลงทะเบียนนักกีฬาไม่ได้ในงานกีฬาสัมพันธ์และกีฬาสีหน่วยงาน (RISK-17)
- **Available Options:**
- Option A: แยกกรณีตามประเภทงาน หรือใช้ `identifier_type` (`student_code|national_id_hash|org_code`) + `institution_code` (หรือ `team_id` สำหรับงานหลายสถาบัน) และตั้ง Partial Unique Index `(event_id, identifier_scope, student_code) WHERE student_code IS NOT NULL`
- Option B: บังคับใช้รูปแบบรหัสมี Prefix สถาบัน (เช่น `NPRU-6501001`) และคง `UNIQUE(event_id, student_code)`
- **Recommended Option:** Option A (หรือ Option B หากเจ้าของระบบยืนยันมาตรฐาน Prefix รหัสในทุกงาน) — PROPOSED
- **Recommendation Rationale:** รองรับได้ครบทั้ง 3 บริบทงานจริง (กีฬาภายใน, กีฬาสี, กีฬาสัมพันธ์ 4 มหาลัย) โดยไม่เกิดการชนกัน
- **Decision Owner:** เจ้าของระบบ / Database Architect
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-DB-005: Denormalization Controls (`match_rosters.entry_id`, `score_display`) & `institutions` Table

- **Decision ID:** `DEC-DB-005`
- **Related Finding ID:** `DBA-19`
- **Related Requirement ID:** events.institution_name, match_rosters.entry_id, match_entries.score_display
- **Context:** พบ Denormalization 3 จุดที่ยังไม่ระบุเหตุผลหรือกลไกควบคุมความสอดคล้อง และไม่มีตาราง `institutions` แยกออกจาก `events`
- **Problem:** ข้อมูล Denormalized อาจขัดกันเอง และไม่สามารถรายงานสถิติรวมรายสถาบันข้ามหลายปีได้อย่างแม่นยำ
- **Impact if Unresolved:** ข้อมูลขัดแย้งในตารางเดียวกันและสะกดชื่อสถาบันไม่ตรงกันในหลายงาน
- **Available Options:**
- Option A: คง `match_rosters.entry_id` และ `score_display` เพื่อประสิทธิภาพแต่บังคับ Integrity (Composite FK/Trigger + Server-derived `score_display`); คง `events.institution_name` ใน Phase 1 และเพิ่มตาราง `institutions` เป็น Optional FK ใน Phase 3/Future
- Option B: ตัด `match_rosters.entry_id` และ `score_display` ออกเพื่อทำ 3NF เต็มรูปแบบ และแยกตาราง `institutions` ตั้งแต่ Phase 1
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รักษา Schema ต้นฉบับให้กระทบกระทือนน้อยที่สุดพร้อมปิดความเสี่ยง Data Inconsistency
- **Decision Owner:** Database Architect / Product Owner
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

