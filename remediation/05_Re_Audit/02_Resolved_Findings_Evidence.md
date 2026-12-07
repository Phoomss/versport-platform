# 02 — Resolved & Verified Findings Evidence

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5 — Remediation Verification & Re-Audit (VERIFIED (18) + RESOLVED (15) + CONFIRMED (5) = 38 Findings)
> **วันที่ตรวจสอบซ้ำ:** 2026-12-07
> **Re-Audit Governance:** ประเมินจากหลักฐานจริงเท่านั้น · **ไม่นับข้อเสนอที่ยังไม่ได้รับอนุมัติว่าแก้ไขสำเร็จ** · Excel ต้นฉบับและรายงาน Audit ทั้ง 13 ไฟล์ไม่ถูกแก้ไข

---

## 1. เกณฑ์การแยก `VERIFIED` vs `RESOLVED` vs `CONFIRMED`

- **`VERIFIED` (18 Findings):** ข้อบกพร่องเชิงโครงสร้าง เอกสาร สูตรสรุป Traceability, Test Mapping, FK Indexes หรือ Guard Conflict ที่ชัดเจน ซึ่งแก้ไขเสร็จใน Working Copy และตรวจสอบหลักฐานยืนยันแล้วโดยไม่ติด Business/Technical Decision
- **`RESOLVED` (15 Findings):** แก้ไขร่างโครงสร้าง/Entity/Constraint/AC ครบใน Working Copy พร้อม `CHANGELOG.md` แต่ยังต้องรอการลงนามอนุมัติ Working Copy หรือการเติมค่าพารามิเตอร์ที่ผูกกับ Decision (จึงยังไม่เปลี่ยนเป็น `VERIFIED` ตามกฎ §4.4: *"การเปลี่ยนสถานะเป็น RESOLVED ไม่ได้แปลว่า VERIFIED"*)
- **`CONFIRMED` (5 Findings):** จุดแข็งเดิมจาก Baseline ที่ตรวจสอบแล้วว่ายังคงรักษาไว้ครบถ้วนใน Working Copy

## 2. หลักฐานการแก้ไขรายข้อ (38 Findings)

| # | Finding ID | Severity | Phase 5 Status | Change Ref | หลักฐานการแก้ไขและผลตรวจสอบ (Working Copy Evidence) |
|---:|---|---|---|---|---|
| 1 | `BRA-01` | **HIGH** | **RESOLVED** | `CHG-099..106` | 05_Updated_Sports_Business_Rules.md — จัดทำ `BR-001..008` ครบ 11 ฟิลด์ (รอ Business Approval) |
| 2 | `DBA-01` | **HIGH** | **RESOLVED** | `CHG-071..090` | 04_Updated_Database_Specification.md §2, §4 — กำหนดมาตรฐาน Type/Nullability/Default (รอ PK/Enum DEC) |
| 3 | `DBA-08` | **HIGH** | **RESOLVED** | `CHG-091` | 04_Updated_Database_Specification.md — ออกแบบตาราง `entry_athletes` พร้อม Impact Analysis และ Composite FK |
| 4 | `DBA-11` | **HIGH** | **RESOLVED** | `CHG-081` | 04_Updated_Database_Specification.md (`matches`) — เพิ่ม `loser_next_match_id`, `loser_next_slot`, `stage`, `group_name` |
| 5 | `FRA-01` | **HIGH** | **VERIFIED** | `CHG-001..032` | 01_Updated_Functional_Requirements.md — ขยายครบ 11 ฟิลด์มาตรฐานทั้ง 32 Original FRs |
| 6 | `FRA-02` | **HIGH** | **RESOLVED** | `CHG-001..032` | 01_Updated_Functional_Requirements.md — เพิ่ม Given/When/Then AC ครบทุก FR (บางข้อมี [PENDING DEC-*]) |
| 7 | `NFRA-01` | **HIGH** | **VERIFIED** | `CHG-044..057` | 02_Updated_Non_Functional_Requirements.md — ใช้โครงสร้าง 11 ฟิลด์พร้อม Measurement Criteria/TBD ครบ 14 NFR |
| 8 | `RBA-01` | **HIGH** | **RESOLVED** | `CHG-058, CHG-059` | 03_Updated_RBAC_Permission_Matrix.md — จัดทำ Role IDs (`ROLE-01..05`) และ 23 `PERM-*` รออนุมัติ |
| 9 | `RBA-02` | **HIGH** | **VERIFIED** | `CHG-064` | 03_Updated_RBAC_Permission_Matrix.md (`PERM-DSP-01`) — แยก Guard Dispute สำหรับ `team_manager` + `checkTeamScope` |
| 10 | `XDA-03` | **HIGH** | **VERIFIED** | `CHG-107` | 06_Updated_Cross_Domain_Traceability.md — ขยาย 30 Test Scenarios (`T01..T30`) ครอบคลุม 43/43 FR และ 14/14 NFR |
| 11 | `XDA-05` | **HIGH** | **RESOLVED** | `CHG-071..094` | 04_Updated_Database_Specification.md & 06_Updated_Traceability — แมป Entity/Column ครบทุก FR 10 ข้อที่เคยขาด |
| 12 | `DBA-06` | **MEDIUM** | **RESOLVED** | `CHG-071..090` | 04_Updated_Database_Specification.md §2, §4 — เพิ่ม `created_at`/`updated_at` เป็นมาตรฐานทุกตาราง |
| 13 | `DBA-13` | **MEDIUM** | **RESOLVED** | `CHG-081, CHG-089` | 04_Updated_Database_Specification.md — เพิ่ม `matches.is_unlocked/unlocked_*` และ `audit_logs.reason` |
| 14 | `DBA-17` | **MEDIUM** | **RESOLVED** | `CHG-073..088` | 04_Updated_Database_Specification.md §2 — เพิ่ม 6 UNIQUE และ CHECK Constraints ที่ขาด |
| 15 | `DBA-18` | **MEDIUM** | **VERIFIED** | `CHG-073..088` | 04_Updated_Database_Specification.md §2 — เพิ่ม Index ครบทุก FK ที่ขาดทั้ง 9+ จุดรวม `divisions.sport_id` |
| 16 | `DBA-29` | **MEDIUM** | **RESOLVED** | `CHG-081, CHG-088` | 04_Updated_Database_Specification.md — เพิ่ม CHECK `next_match_id <> id` และตรวจ `role='scorekeeper'` |
| 17 | `FRA-04` | **MEDIUM** | **VERIFIED** | `CHG-001..032` | 01_Updated_Functional_Requirements.md + CHANGELOG ID Log — แตก 15 FR ไม่ Atomic โดยคง Parent ID เดิม |
| 18 | `FRA-06` | **MEDIUM** | **RESOLVED** | `CHG-001..032` | 01_Updated_Functional_Requirements.md — แทนที่คำคลุมเครือด้วย Trigger/เกณฑ์วัด (รออนุมัติค่า NFR) |
| 19 | `NFRA-10` | **MEDIUM** | **VERIFIED** | `CHG-107` | 06_Updated_Cross_Domain_Traceability.md §3 — แยก T03a/b, T05a/b ตาม Phase และขยาย T01..T30 |
| 20 | `RBA-03` | **MEDIUM** | **VERIFIED** | `CHG-065` | 03_Updated_RBAC_Permission_Matrix.md (`PERM-CRT-01`) — แยก Guard ดาวน์โหลด E-Cert สำหรับ `team_manager` |
| 21 | `RBA-04` | **MEDIUM** | **VERIFIED** | `CHG-066` | 03_Updated_RBAC_Permission_Matrix.md (`PERM-ACC-01`) — แยก Guard Self-Service Password สำหรับทุก Role |
| 22 | `SRC-01` | **MEDIUM** | **VERIFIED** | `CHG-108` | 07_Updated_Core_Specification.md §1 — แทนที่ข้อความ 'สมบูรณ์ 100%' ด้วยสถานะ Working Copy จริง |
| 23 | `XDA-02` | **MEDIUM** | **VERIFIED** | `CHG-018, CHG-044, CHG-046, CHG-048, CHG-107` | 02_Updated_NFR & 06_Updated_Traceability — ซ่อมครบ 4 Broken Links (`FR-06.3→NFR-04`, ลบ `NFR-01→T03`, ลบ `NFR-03→T09`, สองทาง `NFR-05↔T09`) |
| 24 | `DBA-22` | **LOW** | **RESOLVED** | `CHG-089` | 04_Updated_Database_Specification.md (`audit_logs`) — ระบุ `event_id` nullable, `INET`, `reason`, Append-only |
| 25 | `DBA-23` | **LOW** | **RESOLVED** | `CHG-090` | 04_Updated_Database_Specification.md (`push_subscriptions`) — แยกคอลัมน์ Web Push vs LINE ตาม 1NF |
| 26 | `DBA-26` | **LOW** | **RESOLVED** | `CHG-087` | 04_Updated_Database_Specification.md (`media_assets`) — เพิ่ม `news_id`, `mime_type`, `file_size_bytes` |
| 27 | `DBA-28` | **LOW** | **VERIFIED** | `CHG-091` | 04_Updated_Database_Specification.md + `04_Database_Remediation.md` — ปรับเอกสาร Relationships ครบทุก FK |
| 28 | `FRA-12` | **LOW** | **VERIFIED** | `CHG-006` | 01_Updated_Functional_Requirements.md (FR-02.3) — ระบุเงื่อนไข `is_public=true` และ `status='published'` ชัดเจน |
| 29 | `NFRA-09` | **LOW** | **CONFIRMED** | `CHG-050` | 02_Updated_Non_Functional_Requirements.md (NFR-07) — คงเกณฑ์ <=15 นาทีเดิมไว้และระบุ TBD สเปกเครื่อง |
| 30 | `RBA-19` | **LOW** | **VERIFIED** | `CHG-059` | 03_Updated_RBAC_Permission_Matrix.md (`PERM-PUB-01`) + `FR-06.2` — แยกมุมมองสาธารณะกับหน้าบันทึกคะแนน |
| 31 | `SRC-02` | **LOW** | **VERIFIED** | `CHG-108` | 07_Updated_Core_Specification.md §2 — แยกนับองค์ประกอบตามหมวด ไม่รวมต่างหน่วย |
| 32 | `SRC-03` | **LOW** | **VERIFIED** | `CHG-108` | 07_Updated_Core_Specification.md §2 — ยอด Stack แม่นยำ 15+7+4+6 = 32 |
| 33 | `SRC-04` | **LOW** | **VERIFIED** | `CHG-108` | CHANGELOG.md + 07_Updated_Core_Specification.md — ใช้ตารางควบคุมแทนสูตรอ้างช่วงตายตัว |
| 34 | `XDA-07` | **LOW** | **VERIFIED** | `CHG-031, CHG-095` | 04_Updated_Database_Specification.md (`RULE-01`) — ระบุ Platform-Scoped Tables ที่ยกเว้น `event_id` ชัดเจน |
| 35 | `BRA-15` | **INFO** | **CONFIRMED** | `CHG-096, CHG-097` | 05_Updated_Sports_Business_Rules.md — คง `RULE-02`, `RULE-03` และอันดับ 3 ร่วมไว้ครบ |
| 36 | `DBA-27` | **INFO** | **CONFIRMED** | `CHG-084, CHG-096` | 04_Updated_Database_Specification.md — คง `placements` (ไม่ UNIQUE `rank`) และ `RULE-02` ไว้ครบ |
| 37 | `FRA-30` | **INFO** | **CONFIRMED** | `CHG-025` | 01_Updated_Functional_Requirements.md (FR-09.1) — คงจุดแข็ง Baseline เดิมไว้ครบถ้วน |
| 38 | `RBA-20` | **INFO** | **CONFIRMED** | `CHG-069` | 03_Updated_RBAC_Permission_Matrix.md §4 — คง 4-Layer Middleware เดิมไว้ครบถ้วน |
