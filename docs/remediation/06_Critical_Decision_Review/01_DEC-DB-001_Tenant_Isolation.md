# 01 — Critical Decision Review: DEC-DB-001 (Multi-Tenant Database Isolation)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5.1 — Critical Decision Review & Status Integrity Audit
> **Decision ID:** `DEC-DB-001` · **Related CRITICAL Finding:** `DBA-03`
> **วันที่จัดทำเอกสารทบทวน:** 2026-12-07
> **Decision Status:** **PENDING (NOT APPROVED)** — เอกสารนี้จัดทำเพื่อประกอบการตัดสินใจของผู้มีอำนาจจริง ห้ามถือว่าได้รับอนุมัติแล้ว

---

## 1. Original Problem (หลักฐานจากไฟล์ต้นฉบับและ Audit)

- **Source Evidence:** `Database!C27`, `Database!E27` (`RULE-01`), `Database!E4`, `Database!C10`, `Database!C13:C17`, `Database!C21`
- **ข้อขัดแย้งที่พบ:** `RULE-01` กำหนดว่า *"ทุก Query ในระดับงานต้องมี `WHERE event_id = :resolved_event_id` เสมอ"* สำหรับ *"ทุกตารางระดับ Tenant ยกเว้น users"* และ `Database!E4` ระบุว่า `events` มีความสัมพันธ์ `1:N` กับทุกตารางระดับงาน **แต่ใน Schema จริงมี 7 ตารางลูกระดับ Tenant ที่ไม่มีคอลัมน์ `event_id`** ได้แก่:
  1. `divisions`
  2. `entries`
  3. `matches`
  4. `match_entries`
  5. `match_rosters`
  6. `placements`
  7. `scorekeeper_assignments`
- นอกจากนี้ Foreign Key ทั้งหมดใน Schema เป็น Single-column FK ซึ่ง **ไม่ป้องกันการผูกข้าม Tenant ในระดับ Database Engine** (เช่น `entries` สามารถผูก `team_id` ของงาน A เข้ากับ `division_id` ของงาน B หรือ `match_rosters` ผูก `athlete_id` ข้ามงานได้หาก Application Layer มี Bug)

## 2. Related Findings

| Finding ID | Severity | Status | ความเกี่ยวข้อง |
|---|---|---|---|
| `DBA-03` | **CRITICAL** | `OPEN (PENDING TECHNICAL DECISION)` | Finding หลัก — ขัด `RULE-01` และขาด Composite Tenant FK |
| `XDA-06` | **HIGH** | `OPEN (PENDING TECHNICAL DECISION)` | Object-Level IDOR เมื่อ API รับ Object ID ของงานอื่นภายใต้ `/e/:slug` |
| `DBA-04` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | Prerequisite — ชนิด Primary Key (`UUID` vs `BIGSERIAL`) กระทบขนาด Composite Index |
| `DBA-18` | **MEDIUM** | `RESOLVED (Pending Sign-off)` | FK Indexes ที่ต้องออกแบบคู่กับ `(event_id, fk_id)` |
| `DBA-29` | **MEDIUM** | `RESOLVED (Pending Sign-off)` | ป้องกัน `next_match_id` และ `scorekeeper_assignments` อ้างข้ามงาน/รุ่น |
| `XDA-07` | **LOW** | `VERIFIED` | ข้อยกเว้นตาราง Platform (`users`, `refresh_tokens`, Platform rows ใน `audit_logs`) |
| `RISK-01` | **CRITICAL (Score 20)** | `OPEN` | ความเสี่ยงข้อมูลรั่วไหลหรือปนข้ามสถาบัน |

## 3. Technical and Business Impact

- **Technical Impact:** ไม่สามารถเขียน ORM/Repository Middleware ที่ Inject `WHERE event_id = :resolved_event_id` แบบสม่ำเสมอได้ (ต้อง Join 2–4 ตารางขึ้นไปถึง `events` เช่น `match_entries → matches → divisions → sports → events`), เสี่ยงการหลุด Query ที่ลืม Join ใน Handler ใด Handler หนึ่ง และไม่สามารถใช้ DB-level Constraint ป้องกัน Cross-Tenant FK ได้
- **Business Impact:** แพลตฟอร์มมีจุดขายหลักคือ Multi-Tenant สำหรับหลายสถาบัน (มรน., พ.จ.น.ก., โรงเรียน) หากเกิดเหตุข้อมูลหรือผลคะแนนรั่วไหล/แก้ไขข้ามสถาบันแม้เพียงครั้งเดียว จะทำลายความน่าเชื่อถือของแพลตฟอร์มและละเมิด PDPA ทันที

## 4. Proposed Option A (Recommended — `PROPOSED`)

**Option A: Add `event_id NOT NULL` to All 7 Child Tables + Composite Tenant FKs `(ref_id, event_id)` + PostgreSQL RLS**
- เพิ่ม `event_id NOT NULL` ใน 7 ตารางลูก (`divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `scorekeeper_assignments`)
- เพิ่ม `UNIQUE(id, event_id)` บนตารางแม่ระดับ Tenant ทุกตาราง
- เปลี่ยน Intra-Tenant Foreign Keys ทั้งหมดเป็น Composite FK เช่น `FOREIGN KEY (division_id, event_id) REFERENCES divisions(id, event_id)`
- เปิดใช้งาน PostgreSQL Row-Level Security (RLS) โดยให้ Transaction ตั้งค่า `SET LOCAL app.current_event_id = :resolved_event_id` (และแยก DB Role สำหรับ Platform/Super Admin queries)
- ระบุข้อยกเว้นชัดเจนใน `RULE-01` สำหรับ Platform Tables (`users`, `refresh_tokens`, และ Platform rows ใน `audit_logs`/`idempotency_keys`)

## 5. Alternative Options Supported by Evidence

- **Option B: Keep Normalized Schema (No `event_id` in 7 Child Tables) + Amend `RULE-01` + Join-Based RLS & Triggers**
  - คงโครงสร้าง 20 ตารางเดิมโดยไม่เพิ่ม `event_id` ใน 7 ตารางลูก
  - แก้ไขข้อความ `RULE-01` ในเอกสารสเปกจาก *"ทุกตารางต้องมี `WHERE event_id`"* เป็น *"บังคับ Tenant Scope ผ่าน Join-Path/RLS View"*
  - เขียน PostgreSQL RLS Policies แบบ Subquery/Join + `BEFORE INSERT/UPDATE` Triggers ตรวจ Cross-Tenant FK ทุกตารางลูก
- **Option C: Hybrid (Add `event_id` + Composite FK Without PostgreSQL RLS — App Repository Middleware Only)**
  - เพิ่ม `event_id` + Composite FK ในระดับ DB เพื่อป้องกัน Data Corruption ข้าม Tenant และทำให้ `RULE-01` เป็นจริง แต่คุม Read Isolation ที่ Application ORM Middleware (Prisma Client Extension) โดยไม่เปิด PostgreSQL RLS (ลดความซับซ้อนเรื่อง Connection Pooling เช่น PgBouncer transaction pooling)

## 6. Advantages and Disadvantages

| Option | Advantages (ข้อดี) | Disadvantages (ข้อเสีย) |
|---|---|---|
| **Option A** *(Proposed)* | ตรงกับ `RULE-01` 100%; ป้องกันทั้ง Read Leak (RLS) และ Write Cross-Tenant Corruption (Composite FK) ในระดับ DB Engine; Query ระดับ Event เร็วไม่ต้อง Join 4 ชั้น | เพิ่ม 1 คอลัมน์ใน 7 ตาราง + Composite Indexes มีขนาดใหญ่ขึ้นเล็กน้อย; การใช้ RLS ต้องออกแบบ Connection Pool / Platform Admin Bypass ให้รอบคอบ |
| **Option B** | ไม่ต้องเพิ่ม `event_id` ซ้ำซ้อน (3NF เข้มงวด); Schema เดิมเปลี่ยนน้อยกว่า | ขัดกับข้อความเดิมของ `RULE-01`; Join-based RLS และ Trigger ทำให้ Latency สูงขึ้นและดูแลรักษายาก เสี่ยงกระทบ `NFR-02` (API ≤ 500ms) |
| **Option C** | ตรงกับ `RULE-01` 100%; ป้องกัน Cross-Tenant Write Corruption ในระดับ DB (Composite FK) และใช้งานกับ Prisma/PgBouncer ง่ายกว่า RLS | หากมี Raw SQL Query หรือ Endpoint ที่หลุดจาก ORM Middleware จะไม่มี RLS เป็นแนวป้องกันชั้นสุดท้ายสำหรับ Read Leak |

## 7. Dependencies

- **Upstream Prerequisites:** `DEC-DB-002` (`DBA-04`: ชนิด PK `UUID` vs `BIGSERIAL`), `DEC-TECH-001` (`SRC-08`: Runtime/ORM ที่ใช้ตั้งค่า Tenant Context)
- **Downstream Dependents:** `DEC-SEC-006` (`XDA-06`: Layer 4.5 Repository Guard), `DBA-18` (Composite Index Design), `DBA-29` (Integrity Checks), `FR-12.1`, `NFR-03`, `T06`

## 8. Security and Data-Integrity Implications

- **Security:** ป้องกัน OWASP A01 Broken Access Control (Cross-Tenant IDOR) ทั้งในกรณีที่ Handler ลืมตรวจสิทธิ์และการเดา Object ID
- **Data Integrity:** Composite FK รับประกันเชิงคณิตศาสตร์ในระดับ RDBMS ว่าไม่มี `entry`, `match`, `placement` หรือ `scorekeeper_assignment` ใดสามารถชี้ข้าม `event_id` ได้เลย

## 9. Recommended Decision

- **Recommended Option:** **Option A** (หรือ **Option C** เป็นทางเลือกรองหากทีมใช้ ORM + Connection Pooler ที่ไม่พร้อมจัดการ RLS Session Variable ใน Phase 1 โดยมีแผนเปิด RLS ใน Phase 2) — **Status: `PROPOSED` (NOT APPROVED)**

## 10. Required Decision Owner

- **Primary Owner:** Database Architect & Security Architect
- **Consulted:** Backend Architect / Solution Architect

## 11. Approval Evidence Required

1. เอกสารลงนามหรือการบันทึกใน `06_Decision_Approval_Template.md` และ `05_Decision_Log.md` ระบุ Option ที่เลือก (A / B / C) พร้อมเหตุผล
2. หากเลือก Option A/C: ยืนยันการอัปเดต `RULE-01` และข้อยกเว้น Platform Tables
3. หากเลือก Option B: ยืนยันการแก้ไขข้อความ `RULE-01` และแผนทดสอบ Performance (`NFR-02`) สำหรับ Join-based RLS
