# 03 — Unresolved Findings Register

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5 — Remediation Verification & Re-Audit (96 Open Findings Requiring Decisions, Evidence, or Sign-Off)
> **วันที่ตรวจสอบซ้ำ:** 2026-12-07
> **Re-Audit Governance:** ประเมินจากหลักฐานจริงเท่านั้น · **ไม่นับข้อเสนอที่ยังไม่ได้รับอนุมัติว่าแก้ไขสำเร็จ** · Excel ต้นฉบับและรายงาน Audit ทั้ง 13 ไฟล์ไม่ถูกแก้ไข

---

## 1. สรุป Findings ที่ยังไม่ปิด (96 / 134 รายการ)

- **CRITICAL ค้างอยู่:** **3** (`DBA-03`, `RBA-08`, `BRA-02`) — ทั้ง 3 ข้อมี Remediation Design, Working Copy Draft และ Decision Owner ครบแล้ว แต่ยังไม่ได้รับการอนุมัติจริง
- **HIGH ค้างอยู่:** **38** รายการ
- **แบ่งตามสถานะ:** `PENDING BUSINESS DECISION` **78** · `PENDING TECHNICAL DECISION` **15** · `NEEDS EVIDENCE` **2** · `PROPOSED` **1**

## 2. รายการ Unresolved Findings ทั้งหมด (96 รายการ)

| # | Finding ID | Severity | Priority | Status | Decision IDs | Decision Owner | สิ่งที่ต้องดำเนินการเพื่อปิด Finding |
|---:|---|---|---|---|---|---|---|
| 1 | `BRA-02` | **CRITICAL** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-007`, `DEC-BIZ-009` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-007`, `DEC-BIZ-009` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 2 | `DBA-03` | **CRITICAL** | Must Fix | **PENDING TECHNICAL DECISION** | `DEC-DB-001` | Database Architect / Security Architect | ผู้มีอำนาจอนุมัติ `DEC-DB-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 3 | `RBA-08` | **CRITICAL** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-SEC-001` | Security Architect / Business Owner | ผู้มีอำนาจอนุมัติ `DEC-SEC-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 4 | `BRA-03` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 5 | `BRA-04` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-003` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 6 | `BRA-05` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 7 | `BRA-06` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 8 | `BRA-07` | **HIGH** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 9 | `BRA-08` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-001` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 10 | `BRA-10` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-005` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-005` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 11 | `DBA-02` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-002` | Business Owner & Database Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-002` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 12 | `DBA-05` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-DB-003` | Database Architect & Business Owner | ผู้มีอำนาจอนุมัติ `DEC-DB-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 13 | `DBA-07` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` | Database Architect & Business Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-011` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 14 | `DBA-09` | **HIGH** | Must Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-003` | Database Architect / Backend Architect | ผู้มีอำนาจอนุมัติ `DEC-TECH-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 15 | `DBA-10` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-006` | Database Architect & Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-006` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 16 | `DBA-12` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-001` | Business Owner & Database Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 17 | `DBA-14` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-DB-004` | Business Owner | ผู้มีอำนาจอนุมัติ `DEC-DB-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 18 | `FRA-07` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` | Business Owner / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-010` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 19 | `FRA-14` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-001` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 20 | `FRA-16` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-005` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-005` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 21 | `FRA-19` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-006` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-006` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 22 | `FRA-22` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-002` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-002` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 23 | `FRA-23` | **HIGH** | Must Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-003` | Technical Lead / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-TECH-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 24 | `FRA-26` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004`, `DEC-BIZ-009` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004`, `DEC-BIZ-009` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 25 | `FRA-27` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-003` | Business Owner / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 26 | `FRA-28` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 27 | `FRA-29` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-014` | Business Owner / Legal (PDPA) | ผู้มีอำนาจอนุมัติ `DEC-BIZ-014` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 28 | `FRA-34` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-015` | Product Owner / Security Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-015` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 29 | `FRA-35` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-011` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 30 | `FRA-36` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-SEC-001` | Security Architect / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-SEC-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 31 | `NFRA-02` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-014`, `DEC-BIZ-017`, `DEC-TECH-006` | Business Owner & Solution Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-014`, `DEC-BIZ-017`, `DEC-TECH-006` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 32 | `NFRA-04` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-016` | Business Owner & Performance Engineer | ผู้มีอำนาจอนุมัติ `DEC-BIZ-016` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 33 | `NFRA-05` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-SEC-004` | Security Architect / Business Owner | ผู้มีอำนาจอนุมัติ `DEC-SEC-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 34 | `NFRA-06` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-017` | Business Owner / Infrastructure Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-017` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 35 | `NFRA-08` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-016` | Business Owner / Infrastructure Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-016` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 36 | `RBA-06` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-SEC-002` | Business Owner / Security Architect | ผู้มีอำนาจอนุมัติ `DEC-SEC-002` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 37 | `RBA-07` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-014` | Business Owner / Legal (PDPA) | ผู้มีอำนาจอนุมัติ `DEC-BIZ-014` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 38 | `RBA-16` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-014` | Business Owner / DPO (PDPA) | ผู้มีอำนาจอนุมัติ `DEC-BIZ-014` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 39 | `RBA-17` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-SEC-003`, `DEC-SEC-004` | Security Architect / Business Owner | ผู้มีอำนาจอนุมัติ `DEC-SEC-003`, `DEC-SEC-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 40 | `XDA-01` | **HIGH** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-015` | Product Owner / Project Manager | ผู้มีอำนาจอนุมัติ `DEC-BIZ-015` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 41 | `XDA-06` | **HIGH** | Must Fix | **PENDING TECHNICAL DECISION** | `DEC-SEC-006` | Security Architect / Backend Architect | ผู้มีอำนาจอนุมัติ `DEC-SEC-006` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 42 | `BRA-09` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 43 | `BRA-11` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-003` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 44 | `BRA-12` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-002` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-002` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 45 | `BRA-13` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-006` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-006` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 46 | `BRA-14` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-011` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 47 | `BRA-16` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-003` | Backend Architect / Database Architect | ผู้มีอำนาจอนุมัติ `DEC-TECH-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 48 | `BRA-17` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-007` | Business Owner / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-007` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 49 | `BRA-18` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` | Business Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-010` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 50 | `DBA-04` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-DB-002` | Database Architect / Backend Architect | ผู้มีอำนาจอนุมัติ `DEC-DB-002` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 51 | `DBA-15` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-004` | Backend Architect / Database Architect | ผู้มีอำนาจอนุมัติ `DEC-TECH-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 52 | `DBA-16` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-009` | Business Owner & Database Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-009` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 53 | `DBA-20` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-005` | Backend Architect / Database Architect | ผู้มีอำนาจอนุมัติ `DEC-TECH-005` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 54 | `DBA-21` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` | Business Owner & Database Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-010` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 55 | `DBA-24` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-SEC-003` | Security Architect / Database Architect | ผู้มีอำนาจอนุมัติ `DEC-SEC-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 56 | `DBA-25` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-014` | Business Owner / DPO (PDPA) | ผู้มีอำนาจอนุมัติ `DEC-BIZ-014` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 57 | `FRA-03` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-015` | Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-015` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 58 | `FRA-05` | **MEDIUM** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` | Business Analyst / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-012` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 59 | `FRA-10` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Product Owner / Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 60 | `FRA-13` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Business Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 61 | `FRA-15` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-001` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 62 | `FRA-17` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` | Business Owner / Security Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-012` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 63 | `FRA-20` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-004` | Business Owner / Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 64 | `FRA-21` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-005` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-005` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 65 | `FRA-24` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-007`, `DEC-TECH-002` | Product Owner & Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-007`, `DEC-TECH-002` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 66 | `FRA-31` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` | Product Owner & Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-012` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 67 | `FRA-33` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-004` | Product Owner & Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-TECH-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 68 | `NFRA-03` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-018` | UX Lead / QA Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-018` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 69 | `RBA-09` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-SEC-003` | Security Architect / Backend Architect | ผู้มีอำนาจอนุมัติ `DEC-SEC-003` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 70 | `RBA-10` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` | Business Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-010` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 71 | `RBA-11` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-005` | Business Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-005` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 72 | `RBA-12` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-008` | Business Owner / Sports Director | ผู้มีอำนาจอนุมัติ `DEC-BIZ-008` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 73 | `RBA-13` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` | Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-012` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 74 | `RBA-14` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` | Business Owner & Security Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-012` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 75 | `RBA-15` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` | Business Owner / Security Architect | ผู้มีอำนาจอนุมัติ `DEC-BIZ-010` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 76 | `RBA-18` | **MEDIUM** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-SEC-005` | Security Architect | ผู้มีอำนาจอนุมัติ `DEC-SEC-005` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 77 | `SRC-05` | **MEDIUM** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-015` | Product Owner / Project Manager | ผู้มีอำนาจอนุมัติ `DEC-BIZ-015` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 78 | `SRC-07` | **MEDIUM** | Must Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-004` | Product Owner / Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-TECH-004` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 79 | `SRC-09` | **MEDIUM** | Should Fix | **NEEDS EVIDENCE** | `DEC-BIZ-019` | Project Manager / Business Owner | ส่งมอบเอกสารต้นทางหรือประกาศ Baseline ใหม่ |
| 80 | `SRC-11` | **MEDIUM** | Must Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-010` | Business Owner / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-010` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 81 | `XDA-04` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Business Analyst & Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 82 | `XDA-08` | **MEDIUM** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Product Owner / System Analyst | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 83 | `DBA-19` | **LOW** | Could Improve | **PENDING TECHNICAL DECISION** | `DEC-DB-005` | Database Architect / Product Owner | ผู้มีอำนาจอนุมัติ `DEC-DB-005` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 84 | `FRA-08` | **LOW** | Could Improve | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Product Owner / UX Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 85 | `FRA-09` | **LOW** | Could Improve | **PROPOSED** | — (Product Owner Optional) | Product Owner / UX Lead | Product Owner ยืนยันขยาย Auto-Contrast สู่สีทีม |
| 86 | `FRA-11` | **LOW** | Could Improve | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Product Owner / Legal (PDPA) | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 87 | `FRA-18` | **LOW** | Could Improve | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 88 | `FRA-25` | **LOW** | Could Improve | **PENDING BUSINESS DECISION** | `DEC-BIZ-012` | Product Owner / Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-012` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 89 | `FRA-32` | **LOW** | Could Improve | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 90 | `FRA-37` | **LOW** | Could Improve | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` | Business Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-011` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 91 | `NFRA-07` | **LOW** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-018` | Product Owner / UX Lead | ผู้มีอำนาจอนุมัติ `DEC-BIZ-018` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 92 | `RBA-05` | **LOW** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-013` | Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-013` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 93 | `SRC-06` | **LOW** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-015` | Product Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-015` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 94 | `SRC-08` | **LOW** | Should Fix | **PENDING TECHNICAL DECISION** | `DEC-TECH-001` | Solution Architect / Technical Lead | ผู้มีอำนาจอนุมัติ `DEC-TECH-001` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
| 95 | `SRC-10` | **LOW** | Should Fix | **NEEDS EVIDENCE** | `DEC-BIZ-019` | Business Analyst / Document Owner | ส่งมอบเอกสารต้นทางหรือประกาศ Baseline ใหม่ |
| 96 | `SRC-12` | **LOW** | Should Fix | **PENDING BUSINESS DECISION** | `DEC-BIZ-016` | Business Owner | ผู้มีอำนาจอนุมัติ `DEC-BIZ-016` → อัปเดต Working Copy จาก PENDING เป็น Approved → Re-Verify |
