# 01 — Updated Findings Status Register (All 134 Findings)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5 — Remediation Verification & Re-Audit (Complete Post-Remediation Status Matrix)
> **วันที่ตรวจสอบซ้ำ:** 2026-12-07
> **Re-Audit Governance:** ประเมินจากหลักฐานจริงเท่านั้น · **ไม่นับข้อเสนอที่ยังไม่ได้รับอนุมัติว่าแก้ไขสำเร็จ** · Excel ต้นฉบับและรายงาน Audit ทั้ง 13 ไฟล์ไม่ถูกแก้ไข

---

## 1. สรุปสถานะแยกตามระดับความรุนแรง (Severity × Re-Audit Status)

| Severity | Total | VERIFIED | RESOLVED | CONFIRMED | PROPOSED | PENDING BUSINESS | PENDING TECHNICAL | NEEDS EVIDENCE |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **CRITICAL** | **3** | 0 | 0 | 0 | 0 | 2 | 1 | 0 |
| **HIGH** | **49** | 4 | 7 | 0 | 0 | 35 | 3 | 0 |
| **MEDIUM** | **53** | 7 | 5 | 0 | 0 | 31 | 9 | 1 |
| **LOW** | **25** | 7 | 3 | 1 | 1 | 10 | 2 | 1 |
| **INFO** | **4** | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| **รวมทั้งหมด** | **134** | **18** | **15** | **5** | **1** | **78** | **15** | **2** |

## 2. ทะเบียนสถานะครบทั้ง 134 Findings

| # | Finding ID | Domain | Severity | Initial Audit Cls | Phase 1 Status | Phase 5 Re-Audit Status | Change Ref | Linked Decisions | Verification Evidence / Open Blocker |
|---:|---|---|---|---|---|---|---|---|---|
| 1 | `BRA-02` | BRA | **CRITICAL** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-007`, `DEC-BIZ-009` | Open — Linked to DEC-BIZ-007, DEC-BIZ-009 |
| 2 | `DBA-03` | DBA | **CRITICAL** | `CONFLICT` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-DB-001` | Open — Linked to DEC-DB-001 |
| 3 | `RBA-08` | RBA | **CRITICAL** | `RISK` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-SEC-001` | Open — Linked to DEC-SEC-001 |
| 4 | `BRA-01` | BRA | **HIGH** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-099..106` | — | 05_Updated_Sports_Business_Rules.md — จัดทำ `BR-001..008` ครบ 11 ฟิลด์ (รอ Business Approval) |
| 5 | `BRA-03` | BRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004` | Open — Linked to DEC-BIZ-004 |
| 6 | `BRA-04` | BRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-003` | Open — Linked to DEC-BIZ-003 |
| 7 | `BRA-05` | BRA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004` | Open — Linked to DEC-BIZ-004 |
| 8 | `BRA-06` | BRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004` | Open — Linked to DEC-BIZ-004 |
| 9 | `BRA-07` | BRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004` | Open — Linked to DEC-BIZ-004 |
| 10 | `BRA-08` | BRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-001` | Open — Linked to DEC-BIZ-001 |
| 11 | `BRA-10` | BRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-005` | Open — Linked to DEC-BIZ-005 |
| 12 | `DBA-01` | DBA | **HIGH** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-071..090` | — | 04_Updated_Database_Specification.md §2, §4 — กำหนดมาตรฐาน Type/Nullability/Default (รอ PK/Enum DEC) |
| 13 | `DBA-02` | DBA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-002` | Open — Linked to DEC-BIZ-002 |
| 14 | `DBA-05` | DBA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-DB-003` | Open — Linked to DEC-DB-003 |
| 15 | `DBA-07` | DBA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-011` | Open — Linked to DEC-BIZ-011 |
| 16 | `DBA-08` | DBA | **HIGH** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-091` | — | 04_Updated_Database_Specification.md — ออกแบบตาราง `entry_athletes` พร้อม Impact Analysis และ Composite FK |
| 17 | `DBA-09` | DBA | **HIGH** | `CONFLICT` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-003` | Open — Linked to DEC-TECH-003 |
| 18 | `DBA-10` | DBA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-006` | Open — Linked to DEC-BIZ-006 |
| 19 | `DBA-11` | DBA | **HIGH** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-081` | — | 04_Updated_Database_Specification.md (`matches`) — เพิ่ม `loser_next_match_id`, `loser_next_slot`, `stage`, `group_name` |
| 20 | `DBA-12` | DBA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-001` | Open — Linked to DEC-BIZ-001 |
| 21 | `DBA-14` | DBA | **HIGH** | `RISK` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-DB-004` | Open — Linked to DEC-DB-004 |
| 22 | `FRA-01` | FRA | **HIGH** | `MISSING` | `PROPOSED` | **VERIFIED** | `CHG-001..032` | — | 01_Updated_Functional_Requirements.md — ขยายครบ 11 ฟิลด์มาตรฐานทั้ง 32 Original FRs |
| 23 | `FRA-02` | FRA | **HIGH** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-001..032` | — | 01_Updated_Functional_Requirements.md — เพิ่ม Given/When/Then AC ครบทุก FR (บางข้อมี [PENDING DEC-*]) |
| 24 | `FRA-07` | FRA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-010` | Open — Linked to DEC-BIZ-010 |
| 25 | `FRA-14` | FRA | **HIGH** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-001` | Open — Linked to DEC-BIZ-001 |
| 26 | `FRA-16` | FRA | **HIGH** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-005` | Open — Linked to DEC-BIZ-005 |
| 27 | `FRA-19` | FRA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-006` | Open — Linked to DEC-BIZ-006 |
| 28 | `FRA-22` | FRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-002` | Open — Linked to DEC-BIZ-002 |
| 29 | `FRA-23` | FRA | **HIGH** | `MISSING` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-003` | Open — Linked to DEC-TECH-003 |
| 30 | `FRA-26` | FRA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004`, `DEC-BIZ-009` | Open — Linked to DEC-BIZ-004, DEC-BIZ-009 |
| 31 | `FRA-27` | FRA | **HIGH** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-003` | Open — Linked to DEC-BIZ-003 |
| 32 | `FRA-28` | FRA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004` | Open — Linked to DEC-BIZ-004 |
| 33 | `FRA-29` | FRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-014` | Open — Linked to DEC-BIZ-014 |
| 34 | `FRA-34` | FRA | **HIGH** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-015` | Open — Linked to DEC-BIZ-015 |
| 35 | `FRA-35` | FRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-011` | Open — Linked to DEC-BIZ-011 |
| 36 | `FRA-36` | FRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-SEC-001` | Open — Linked to DEC-SEC-001 |
| 37 | `NFRA-01` | NFRA | **HIGH** | `MISSING` | `PROPOSED` | **VERIFIED** | `CHG-044..057` | — | 02_Updated_Non_Functional_Requirements.md — ใช้โครงสร้าง 11 ฟิลด์พร้อม Measurement Criteria/TBD ครบ 14 NFR |
| 38 | `NFRA-02` | NFRA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-014`, `DEC-BIZ-017`, `DEC-TECH-006` | Open — Linked to DEC-BIZ-014, DEC-BIZ-017, DEC-TECH-006 |
| 39 | `NFRA-04` | NFRA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-016` | Open — Linked to DEC-BIZ-016 |
| 40 | `NFRA-05` | NFRA | **HIGH** | `ISSUE` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-SEC-004` | Open — Linked to DEC-SEC-004 |
| 41 | `NFRA-06` | NFRA | **HIGH** | `ISSUE` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-017` | Open — Linked to DEC-BIZ-017 |
| 42 | `NFRA-08` | NFRA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-016` | Open — Linked to DEC-BIZ-016 |
| 43 | `RBA-01` | RBA | **HIGH** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-058, CHG-059` | — | 03_Updated_RBAC_Permission_Matrix.md — จัดทำ Role IDs (`ROLE-01..05`) และ 23 `PERM-*` รออนุมัติ |
| 44 | `RBA-02` | RBA | **HIGH** | `CONFLICT` | `PROPOSED` | **VERIFIED** | `CHG-064` | — | 03_Updated_RBAC_Permission_Matrix.md (`PERM-DSP-01`) — แยก Guard Dispute สำหรับ `team_manager` + `checkTeamScope` |
| 45 | `RBA-06` | RBA | **HIGH** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-SEC-002` | Open — Linked to DEC-SEC-002 |
| 46 | `RBA-07` | RBA | **HIGH** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-014` | Open — Linked to DEC-BIZ-014 |
| 47 | `RBA-16` | RBA | **HIGH** | `RISK` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-014` | Open — Linked to DEC-BIZ-014 |
| 48 | `RBA-17` | RBA | **HIGH** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-SEC-003`, `DEC-SEC-004` | Open — Linked to DEC-SEC-003, DEC-SEC-004 |
| 49 | `XDA-01` | XDA | **HIGH** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-015` | Open — Linked to DEC-BIZ-015 |
| 50 | `XDA-03` | XDA | **HIGH** | `MISSING` | `PROPOSED` | **VERIFIED** | `CHG-107` | — | 06_Updated_Cross_Domain_Traceability.md — ขยาย 30 Test Scenarios (`T01..T30`) ครอบคลุม 43/43 FR และ 14/14 NFR |
| 51 | `XDA-05` | XDA | **HIGH** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-071..094` | — | 04_Updated_Database_Specification.md & 06_Updated_Traceability — แมป Entity/Column ครบทุก FR 10 ข้อที่เคยขาด |
| 52 | `XDA-06` | XDA | **HIGH** | `RISK` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-SEC-006` | Open — Linked to DEC-SEC-006 |
| 53 | `BRA-09` | BRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004` | Open — Linked to DEC-BIZ-004 |
| 54 | `BRA-11` | BRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-003` | Open — Linked to DEC-BIZ-003 |
| 55 | `BRA-12` | BRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-002` | Open — Linked to DEC-BIZ-002 |
| 56 | `BRA-13` | BRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-006` | Open — Linked to DEC-BIZ-006 |
| 57 | `BRA-14` | BRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-011` | Open — Linked to DEC-BIZ-011 |
| 58 | `BRA-16` | BRA | **MEDIUM** | `RISK` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-003` | Open — Linked to DEC-TECH-003 |
| 59 | `BRA-17` | BRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-007` | Open — Linked to DEC-BIZ-007 |
| 60 | `BRA-18` | BRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-010` | Open — Linked to DEC-BIZ-010 |
| 61 | `DBA-04` | DBA | **MEDIUM** | `NEEDS CONFIRMATION` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-DB-002` | Open — Linked to DEC-DB-002 |
| 62 | `DBA-06` | DBA | **MEDIUM** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-071..090` | — | 04_Updated_Database_Specification.md §2, §4 — เพิ่ม `created_at`/`updated_at` เป็นมาตรฐานทุกตาราง |
| 63 | `DBA-13` | DBA | **MEDIUM** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-081, CHG-089` | — | 04_Updated_Database_Specification.md — เพิ่ม `matches.is_unlocked/unlocked_*` และ `audit_logs.reason` |
| 64 | `DBA-15` | DBA | **MEDIUM** | `MISSING` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-004` | Open — Linked to DEC-TECH-004 |
| 65 | `DBA-16` | DBA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-009` | Open — Linked to DEC-BIZ-009 |
| 66 | `DBA-17` | DBA | **MEDIUM** | `MISSING` | `PROPOSED` | **RESOLVED** | `CHG-073..088` | — | 04_Updated_Database_Specification.md §2 — เพิ่ม 6 UNIQUE และ CHECK Constraints ที่ขาด |
| 67 | `DBA-18` | DBA | **MEDIUM** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-073..088` | — | 04_Updated_Database_Specification.md §2 — เพิ่ม Index ครบทุก FK ที่ขาดทั้ง 9+ จุดรวม `divisions.sport_id` |
| 68 | `DBA-20` | DBA | **MEDIUM** | `MISSING` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-005` | Open — Linked to DEC-TECH-005 |
| 69 | `DBA-21` | DBA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-010` | Open — Linked to DEC-BIZ-010 |
| 70 | `DBA-24` | DBA | **MEDIUM** | `MISSING` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-SEC-003` | Open — Linked to DEC-SEC-003 |
| 71 | `DBA-25` | DBA | **MEDIUM** | `RISK` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-014` | Open — Linked to DEC-BIZ-014 |
| 72 | `DBA-29` | DBA | **MEDIUM** | `RISK` | `PROPOSED` | **RESOLVED** | `CHG-081, CHG-088` | — | 04_Updated_Database_Specification.md — เพิ่ม CHECK `next_match_id <> id` และตรวจ `role='scorekeeper'` |
| 73 | `FRA-03` | FRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-015` | Open — Linked to DEC-BIZ-015 |
| 74 | `FRA-04` | FRA | **MEDIUM** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-001..032` | — | 01_Updated_Functional_Requirements.md + CHANGELOG ID Log — แตก 15 FR ไม่ Atomic โดยคง Parent ID เดิม |
| 75 | `FRA-05` | FRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-012` | Open — Linked to DEC-BIZ-012 |
| 76 | `FRA-06` | FRA | **MEDIUM** | `AMBIGUOUS` | `PROPOSED` | **RESOLVED** | `CHG-001..032` | — | 01_Updated_Functional_Requirements.md — แทนที่คำคลุมเครือด้วย Trigger/เกณฑ์วัด (รออนุมัติค่า NFR) |
| 77 | `FRA-10` | FRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 78 | `FRA-13` | FRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 79 | `FRA-15` | FRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-001` | Open — Linked to DEC-BIZ-001 |
| 80 | `FRA-17` | FRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-012` | Open — Linked to DEC-BIZ-012 |
| 81 | `FRA-20` | FRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-004` | Open — Linked to DEC-BIZ-004 |
| 82 | `FRA-21` | FRA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-005` | Open — Linked to DEC-BIZ-005 |
| 83 | `FRA-24` | FRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-007`, `DEC-TECH-002` | Open — Linked to DEC-BIZ-007, DEC-TECH-002 |
| 84 | `FRA-31` | FRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-012` | Open — Linked to DEC-BIZ-012 |
| 85 | `FRA-33` | FRA | **MEDIUM** | `CONFLICT` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-004` | Open — Linked to DEC-TECH-004 |
| 86 | `NFRA-03` | NFRA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-018` | Open — Linked to DEC-BIZ-018 |
| 87 | `NFRA-10` | NFRA | **MEDIUM** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-107` | — | 06_Updated_Cross_Domain_Traceability.md §3 — แยก T03a/b, T05a/b ตาม Phase และขยาย T01..T30 |
| 88 | `RBA-03` | RBA | **MEDIUM** | `CONFLICT` | `PROPOSED` | **VERIFIED** | `CHG-065` | — | 03_Updated_RBAC_Permission_Matrix.md (`PERM-CRT-01`) — แยก Guard ดาวน์โหลด E-Cert สำหรับ `team_manager` |
| 89 | `RBA-04` | RBA | **MEDIUM** | `CONFLICT` | `PROPOSED` | **VERIFIED** | `CHG-066` | — | 03_Updated_RBAC_Permission_Matrix.md (`PERM-ACC-01`) — แยก Guard Self-Service Password สำหรับทุก Role |
| 90 | `RBA-09` | RBA | **MEDIUM** | `RISK` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-SEC-003` | Open — Linked to DEC-SEC-003 |
| 91 | `RBA-10` | RBA | **MEDIUM** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-010` | Open — Linked to DEC-BIZ-010 |
| 92 | `RBA-11` | RBA | **MEDIUM** | `NEEDS CONFIRMATION` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-005` | Open — Linked to DEC-BIZ-005 |
| 93 | `RBA-12` | RBA | **MEDIUM** | `RISK` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-008` | Open — Linked to DEC-BIZ-008 |
| 94 | `RBA-13` | RBA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-012` | Open — Linked to DEC-BIZ-012 |
| 95 | `RBA-14` | RBA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-012` | Open — Linked to DEC-BIZ-012 |
| 96 | `RBA-15` | RBA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-010` | Open — Linked to DEC-BIZ-010 |
| 97 | `RBA-18` | RBA | **MEDIUM** | `RISK` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-SEC-005` | Open — Linked to DEC-SEC-005 |
| 98 | `SRC-01` | SRC | **MEDIUM** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-108` | — | 07_Updated_Core_Specification.md §1 — แทนที่ข้อความ 'สมบูรณ์ 100%' ด้วยสถานะ Working Copy จริง |
| 99 | `SRC-05` | SRC | **MEDIUM** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-015` | Open — Linked to DEC-BIZ-015 |
| 100 | `SRC-07` | SRC | **MEDIUM** | `CONFLICT` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-004` | Open — Linked to DEC-TECH-004 |
| 101 | `SRC-09` | SRC | **MEDIUM** | `MISSING` | `NEEDS EVIDENCE` | **NEEDS EVIDENCE** | `See CHANGELOG.md` | `DEC-BIZ-019` | Open — Linked to DEC-BIZ-019 |
| 102 | `SRC-11` | SRC | **MEDIUM** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-010` | Open — Linked to DEC-BIZ-010 |
| 103 | `XDA-02` | XDA | **MEDIUM** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-018, CHG-044, CHG-046, CHG-048, CHG-107` | — | 02_Updated_NFR & 06_Updated_Traceability — ซ่อมครบ 4 Broken Links (`FR-06.3→NFR-04`, ลบ `NFR-01→T03`, ลบ `NFR-03→T09`, สองทาง `NFR-05↔T09`) |
| 104 | `XDA-04` | XDA | **MEDIUM** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 105 | `XDA-08` | XDA | **MEDIUM** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 106 | `DBA-19` | DBA | **LOW** | `ISSUE` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-DB-005` | Open — Linked to DEC-DB-005 |
| 107 | `DBA-22` | DBA | **LOW** | `ISSUE` | `PROPOSED` | **RESOLVED** | `CHG-089` | — | 04_Updated_Database_Specification.md (`audit_logs`) — ระบุ `event_id` nullable, `INET`, `reason`, Append-only |
| 108 | `DBA-23` | DBA | **LOW** | `ISSUE` | `PROPOSED` | **RESOLVED** | `CHG-090` | — | 04_Updated_Database_Specification.md (`push_subscriptions`) — แยกคอลัมน์ Web Push vs LINE ตาม 1NF |
| 109 | `DBA-26` | DBA | **LOW** | `ISSUE` | `PROPOSED` | **RESOLVED** | `CHG-087` | — | 04_Updated_Database_Specification.md (`media_assets`) — เพิ่ม `news_id`, `mime_type`, `file_size_bytes` |
| 110 | `DBA-28` | DBA | **LOW** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-091` | — | 04_Updated_Database_Specification.md + `04_Database_Remediation.md` — ปรับเอกสาร Relationships ครบทุก FK |
| 111 | `FRA-08` | FRA | **LOW** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 112 | `FRA-09` | FRA | **LOW** | `RECOMMENDATION` | `PROPOSED` | **PROPOSED** | `See CHANGELOG.md` | — | Open — Linked to N/A |
| 113 | `FRA-11` | FRA | **LOW** | `ISSUE` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 114 | `FRA-12` | FRA | **LOW** | `AMBIGUOUS` | `PROPOSED` | **VERIFIED** | `CHG-006` | — | 01_Updated_Functional_Requirements.md (FR-02.3) — ระบุเงื่อนไข `is_public=true` และ `status='published'` ชัดเจน |
| 115 | `FRA-18` | FRA | **LOW** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 116 | `FRA-25` | FRA | **LOW** | `MISSING` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-012` | Open — Linked to DEC-BIZ-012 |
| 117 | `FRA-32` | FRA | **LOW** | `ISSUE` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 118 | `FRA-37` | FRA | **LOW** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-011` | Open — Linked to DEC-BIZ-011 |
| 119 | `NFRA-07` | NFRA | **LOW** | `ISSUE` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-018` | Open — Linked to DEC-BIZ-018 |
| 120 | `NFRA-09` | NFRA | **LOW** | `CONFIRMED` | `CONFIRMED` | **CONFIRMED** | `CHG-050` | — | 02_Updated_Non_Functional_Requirements.md (NFR-07) — คงเกณฑ์ <=15 นาทีเดิมไว้และระบุ TBD สเปกเครื่อง |
| 121 | `RBA-05` | RBA | **LOW** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-013` | Open — Linked to DEC-BIZ-013 |
| 122 | `RBA-19` | RBA | **LOW** | `AMBIGUOUS` | `PROPOSED` | **VERIFIED** | `CHG-059` | — | 03_Updated_RBAC_Permission_Matrix.md (`PERM-PUB-01`) + `FR-06.2` — แยกมุมมองสาธารณะกับหน้าบันทึกคะแนน |
| 123 | `SRC-02` | SRC | **LOW** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-108` | — | 07_Updated_Core_Specification.md §2 — แยกนับองค์ประกอบตามหมวด ไม่รวมต่างหน่วย |
| 124 | `SRC-03` | SRC | **LOW** | `ISSUE` | `PROPOSED` | **VERIFIED** | `CHG-108` | — | 07_Updated_Core_Specification.md §2 — ยอด Stack แม่นยำ 15+7+4+6 = 32 |
| 125 | `SRC-04` | SRC | **LOW** | `RISK` | `PROPOSED` | **VERIFIED** | `CHG-108` | — | CHANGELOG.md + 07_Updated_Core_Specification.md — ใช้ตารางควบคุมแทนสูตรอ้างช่วงตายตัว |
| 126 | `SRC-06` | SRC | **LOW** | `CONFLICT` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-015` | Open — Linked to DEC-BIZ-015 |
| 127 | `SRC-08` | SRC | **LOW** | `NEEDS CONFIRMATION` | `PENDING TECHNICAL DECISION` | **PENDING TECHNICAL DECISION** | `See CHANGELOG.md` | `DEC-TECH-001` | Open — Linked to DEC-TECH-001 |
| 128 | `SRC-10` | SRC | **LOW** | `ISSUE` | `NEEDS EVIDENCE` | **NEEDS EVIDENCE** | `See CHANGELOG.md` | `DEC-BIZ-019` | Open — Linked to DEC-BIZ-019 |
| 129 | `SRC-12` | SRC | **LOW** | `AMBIGUOUS` | `PENDING BUSINESS DECISION` | **PENDING BUSINESS DECISION** | `See CHANGELOG.md` | `DEC-BIZ-016` | Open — Linked to DEC-BIZ-016 |
| 130 | `XDA-07` | XDA | **LOW** | `CONFLICT` | `PROPOSED` | **VERIFIED** | `CHG-031, CHG-095` | — | 04_Updated_Database_Specification.md (`RULE-01`) — ระบุ Platform-Scoped Tables ที่ยกเว้น `event_id` ชัดเจน |
| 131 | `BRA-15` | BRA | **INFO** | `CONFIRMED` | `CONFIRMED` | **CONFIRMED** | `CHG-096, CHG-097` | — | 05_Updated_Sports_Business_Rules.md — คง `RULE-02`, `RULE-03` และอันดับ 3 ร่วมไว้ครบ |
| 132 | `DBA-27` | DBA | **INFO** | `CONFIRMED` | `CONFIRMED` | **CONFIRMED** | `CHG-084, CHG-096` | — | 04_Updated_Database_Specification.md — คง `placements` (ไม่ UNIQUE `rank`) และ `RULE-02` ไว้ครบ |
| 133 | `FRA-30` | FRA | **INFO** | `CONFIRMED` | `CONFIRMED` | **CONFIRMED** | `CHG-025` | — | 01_Updated_Functional_Requirements.md (FR-09.1) — คงจุดแข็ง Baseline เดิมไว้ครบถ้วน |
| 134 | `RBA-20` | RBA | **INFO** | `CONFIRMED` | `CONFIRMED` | **CONFIRMED** | `CHG-069` | — | 03_Updated_RBAC_Permission_Matrix.md §4 — คง 4-Layer Middleware เดิมไว้ครบถ้วน |
