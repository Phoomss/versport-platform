# 05 — Master Decision Log (Phase 3)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 3 — Business & Technical Decision Register (Consolidated Decision Log)
> **วันที่จัดทำ:** 2026-12-07
> **จำนวน Decision Items ทั้งหมด:** **36 รายการ** (ครอบคลุม 100% ของ 93 Pending-Decision Findings + 2 `NEEDS EVIDENCE` Findings จาก Phase 1)
> **Decision Gate:** **APPROVED = 0** (ยังไม่มีรายการใดได้รับหลักฐานการอนุมัติจริงจากเจ้าของระบบหรือผู้มีอำนาจ)

## 1. สรุปภาพรวม Decision Register

| หมวด Decision | ไฟล์อ้างอิง | จำนวน | PENDING BUSINESS | PENDING TECHNICAL | NEEDS EVIDENCE | APPROVED |
|---|---|---:|---:|---:|---:|---:|
| Business Decisions Register | [`01_Business_Decisions.md`](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/01_Business_Decisions.md) | **19** | 18 | 0 | 1 | 0 |
| Technical Decisions Register | [`02_Technical_Decisions.md`](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/02_Technical_Decisions.md) | **6** | 0 | 6 | 0 | 0 |
| Security Decisions Register | [`03_Security_Decisions.md`](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/03_Security_Decisions.md) | **6** | 3 | 3 | 0 | 0 |
| Database Decisions Register | [`04_Database_Decisions.md`](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/04_Database_Decisions.md) | **5** | 2 | 3 | 0 | 0 |
| **รวมทั้งหมด** | **4 ไฟล์หมวด** | **36** | **23** | **12** | **1** | **0** |

## 2. รายการ CRITICAL Readiness Blockers (ต้องอนุมัติก่อน SRS Baseline)

| Decision ID | เกี่ยวข้องกับ CRITICAL Finding | เหตุผลที่เป็น Blocker | Decision Owner | Status |
|---|---|---|---|---|
| `DEC-DB-001` | `DBA-03` (**CRITICAL**) | กำหนดกลไก Tenant Isolation ระดับ DB สำหรับ 7 ตารางลูกที่ขัด `RULE-01` | Database Architect / Security Architect | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-001` | `RBA-08` (**CRITICAL**) | ปิดช่องโหว่ Cross-Tenant Account Takeover บนตารางบัญชีกลาง `users` | Security Architect / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-009` | `BRA-02` (**CRITICAL**) | กำหนด Unlock Cascade Policy เมื่อเปลี่ยนผู้ชนะหลังแมตช์ถัดไปเริ่ม/จบ | Business Owner / Sports Director | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-007` | `BRA-02` (**CRITICAL**) | กำหนด Result Approval Workflow และ Provisional vs Official Consumer Policy | Business Owner / Sports Director | **PENDING BUSINESS DECISION** |

## 3. Master Decision Log Table (ครบทั้ง 36 รายการ)

| # | Decision ID | Register File | Related Findings | Decision Owner | Status | Approved Decision | Approval Evidence |
|---:|---|---|---|---|---|---|---|
| 1 | `DEC-BIZ-001` | `01_Business_Decisions.md` | `BRA-08`, `FRA-14`, `FRA-15`, `DBA-12` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 2 | `DEC-BIZ-002` | `01_Business_Decisions.md` | `BRA-12`, `FRA-22`, `DBA-02` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 3 | `DEC-BIZ-003` | `01_Business_Decisions.md` | `BRA-04`, `BRA-11`, `FRA-27` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 4 | `DEC-BIZ-004` | `01_Business_Decisions.md` | `BRA-03`, `BRA-05`, `BRA-06`, `BRA-07`, `BRA-09`, `FRA-20`, `FRA-26`, `FRA-28` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 5 | `DEC-BIZ-005` | `01_Business_Decisions.md` | `FRA-16`, `FRA-21`, `BRA-10`, `RBA-11` | เจ้าของระบบ / คณะกรรมการทะเบียนนักกีฬา (Business Owner) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 6 | `DEC-BIZ-006` | `01_Business_Decisions.md` | `FRA-19`, `BRA-13`, `DBA-10` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 7 | `DEC-BIZ-007` | `01_Business_Decisions.md` | `BRA-02`, `BRA-17`, `FRA-24` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 8 | `DEC-BIZ-008` | `01_Business_Decisions.md` | `RBA-12` | เจ้าของระบบ (Business Owner) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 9 | `DEC-BIZ-009` | `01_Business_Decisions.md` | `BRA-02`, `FRA-26`, `DBA-16` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 10 | `DEC-BIZ-010` | `01_Business_Decisions.md` | `SRC-11`, `FRA-07`, `BRA-18`, `RBA-15`, `RBA-10`, `DBA-21` | เจ้าของระบบ / Product Owner | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 11 | `DEC-BIZ-011` | `01_Business_Decisions.md` | `FRA-35`, `BRA-14`, `DBA-07`, `FRA-37` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 12 | `DEC-BIZ-012` | `01_Business_Decisions.md` | `RBA-13`, `RBA-14`, `FRA-05`, `FRA-17`, `FRA-25`, `FRA-31` | Product Owner / Business Owner | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 13 | `DEC-BIZ-013` | `01_Business_Decisions.md` | `RBA-05`, `FRA-08`, `FRA-10`, `FRA-11`, `FRA-13`, `FRA-18`, `FRA-32`, `XDA-04`, `XDA-08` | Product Owner | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 14 | `DEC-BIZ-014` | `01_Business_Decisions.md` | `RBA-07`, `RBA-16`, `DBA-25`, `FRA-29`, `NFRA-02` | เจ้าของระบบ / เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (Business Owner / DPO) | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 15 | `DEC-BIZ-015` | `01_Business_Decisions.md` | `XDA-01`, `SRC-05`, `SRC-06`, `FRA-03`, `FRA-34` | Product Owner / Project Manager | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 16 | `DEC-BIZ-016` | `01_Business_Decisions.md` | `SRC-12`, `NFRA-04`, `NFRA-08` | เจ้าของระบบ / Infrastructure Lead | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 17 | `DEC-BIZ-017` | `01_Business_Decisions.md` | `NFRA-06`, `NFRA-02` | เจ้าของระบบ / Infrastructure Lead | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 18 | `DEC-BIZ-018` | `01_Business_Decisions.md` | `NFRA-03`, `NFRA-07` | Product Owner / UX Lead / QA Lead | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 19 | `DEC-BIZ-019` | `01_Business_Decisions.md` | `SRC-09`, `SRC-10` | Project Manager / Business Owner | **NEEDS EVIDENCE** | — (Pending) | — (None) |
| 20 | `DEC-TECH-001` | `02_Technical_Decisions.md` | `SRC-08` | Solution Architect / Technical Lead | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 21 | `DEC-TECH-002` | `02_Technical_Decisions.md` | `FRA-24` | Backend Architect / Solution Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 22 | `DEC-TECH-003` | `02_Technical_Decisions.md` | `FRA-23`, `DBA-09`, `BRA-16` | Backend Architect / Frontend Lead / Database Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 23 | `DEC-TECH-004` | `02_Technical_Decisions.md` | `SRC-07`, `FRA-33`, `DBA-15` | Backend Architect / Product Owner | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 24 | `DEC-TECH-005` | `02_Technical_Decisions.md` | `DBA-20` | Backend Architect / Database Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 25 | `DEC-TECH-006` | `02_Technical_Decisions.md` | `NFRA-02` | DevOps Lead / Technical Lead | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 26 | `DEC-SEC-001` | `03_Security_Decisions.md` | `RBA-08`, `FRA-36` | Security Architect / Business Owner | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 27 | `DEC-SEC-002` | `03_Security_Decisions.md` | `RBA-06` | Business Owner / Security Architect | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 28 | `DEC-SEC-003` | `03_Security_Decisions.md` | `RBA-09`, `RBA-17`, `DBA-24` | Security Architect / Backend Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 29 | `DEC-SEC-004` | `03_Security_Decisions.md` | `RBA-17`, `NFRA-05` | Security Architect / Business Owner | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 30 | `DEC-SEC-005` | `03_Security_Decisions.md` | `RBA-18` | Security Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 31 | `DEC-SEC-006` | `03_Security_Decisions.md` | `XDA-06` | Security Architect / Backend Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 32 | `DEC-DB-001` | `04_Database_Decisions.md` | `DBA-03` | Database Architect / Security Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 33 | `DEC-DB-002` | `04_Database_Decisions.md` | `DBA-04` | Database Architect / Backend Architect | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |
| 34 | `DEC-DB-003` | `04_Database_Decisions.md` | `DBA-05` | Database Architect / Business Owner | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 35 | `DEC-DB-004` | `04_Database_Decisions.md` | `DBA-14` | เจ้าของระบบ / Database Architect | **PENDING BUSINESS DECISION** | — (Pending) | — (None) |
| 36 | `DEC-DB-005` | `04_Database_Decisions.md` | `DBA-19` | Database Architect / Product Owner | **PENDING TECHNICAL DECISION** | — (Pending) | — (None) |

## 4. Finding-to-Decision Coverage Verification

- **Findings สถานะ `PENDING BUSINESS DECISION` (78):** ครอบคลุมครบ **78 / 78 (100%)**
- **Findings สถานะ `PENDING TECHNICAL DECISION` (15):** ครอบคลุมครบ **15 / 15 (100%)**
- **Findings สถานะ `NEEDS EVIDENCE` (2):** ครอบคลุมครบ **2 / 2 (100%)** (`DEC-BIZ-019`)
- **Findings สถานะ `PROPOSED` (34) และ `CONFIRMED` (5):** ไม่ต้องใช้ Business/Technical Decision ใหม่ จะนำไปดำเนินการจัดทำ Working Copy ใน Phase 4 โดยคงสถานะ `PROPOSED` / `CONFIRMED` อย่างชัดเจน
- **กฎการอัปเดต Decision Log:** เมื่อเจ้าของระบบส่งหลักฐานการอนุมัติจริง (เช่น Minutes of Meeting, Signed Decision Sheet หรือคำยืนยันใน Chat) ให้บันทึก `Approved Decision`, `Approval Evidence` และวันที่อนุมัติจริงลงในตารางนี้ก่อนเปลี่ยนสถานะ Requirement ที่เกี่ยวข้องใน Phase 4
