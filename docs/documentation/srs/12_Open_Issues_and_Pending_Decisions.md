# 12 — Open Issues & Pending Decisions

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 12: Open Findings, 36 Decisions, Conflicts, Missing Evidence & Risks · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 12.1 Open Findings Summary (Authoritative from `09_Finding_Status_Integrity_Audit.md`)

> **ห้ามตีความ `CONFIRMED` ว่าหมายถึง `RESOLVED` หรือ `CLOSED` โดยอัตโนมัติ (§3 ข้อ 9):**

| Phase 5.1 Audited Status Bucket | จำนวน | หมายเหตุสำคัญ |
|---|---:|---|
| **`VERIFIED`** (แก้ไขและตรวจยืนยันอิสระแล้วใน Working Copy) | **10** | `SRC-01..04`, `FRA-01`, `FRA-12`, `NFRA-01`, `NFRA-10`, `XDA-02`, `XDA-07` |
| **`RESOLVED`** (แก้ร่างใน Working Copy รอ Sign-Off/Verification) | **23** | รวม 8 รายการที่ปรับลดจาก `VERIFIED` ใน Phase 5.1 (`RBA-02..04`, `RBA-19`, `FRA-04`, `DBA-18`, `DBA-28`, `XDA-03`) + 15 รายการเดิม |
| **`CONFIRMED`** (จุดแข็ง Baseline — ไม่มี Defect — **ไม่นับเป็น Closed Remediation**) | **4** | `FRA-30`, `RBA-20`, `DBA-27`, `BRA-15` |
| **`OPEN`** (Unresolved / Pending Decision / Missing Evidence / Residual Gap) | **97** | `PENDING BUSINESS` **78** · `PENDING TECHNICAL` **15** · `NEEDS EVIDENCE` **2** (`SRC-09`, `SRC-10`) · `PROPOSED` **1** (`FRA-09`) · `CONFIRMED Core + Residual LOW Gap` **1** (`NFRA-09` Baseline Env `TBD`) |
| **รวมทั้งหมด** | **134** | **CRITICAL Open = 3 · HIGH Open = 38 · MEDIUM Open = 41 · LOW Open = 15 · INFO Confirmed = 4** |

## 12.2 Pending Decisions (**36 Decisions · 0 Approved**)

### 12.2.1 4 Critical Decisions (Hard Blockers — Handover Package Ready in `remediation/06_Critical_Decision_Review/`)
1. **`DEC-DB-001` (`DBA-03` — CRITICAL):** Multi-Tenant DB Isolation Strategy (`PENDING TECHNICAL DECISION` — Owner: DB Architect & Security Architect)
2. **`DEC-SEC-001` (`RBA-08` — CRITICAL):** Event Admin Permissions on Shared `users` (`PENDING BUSINESS DECISION` — Owner: Security Architect & Business Owner)
3. **`DEC-BIZ-007` (`BRA-02` — CRITICAL):** Result Approval Workflow & Provisional Display (`PENDING BUSINESS DECISION` — Owner: Business Owner / Sports Director)
4. **`DEC-BIZ-009` (`BRA-02` — CRITICAL):** Unlock Cascade Policy After Downstream Match Starts/Finishes (`PENDING BUSINESS DECISION` — Owner: Business Owner / Sports Director; Review after `DEC-BIZ-007`)

### 12.2.2 Complete Register of All 36 Pending Decisions

| Decision ID | Register | Related Findings | Decision Owner | Status |
|---|---|---|---|---|
| `DEC-BIZ-001` | `01_Business_Decisions.md` | `BRA-08`, `FRA-14`, `FRA-15`, `DBA-12` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-002` | `01_Business_Decisions.md` | `BRA-12`, `FRA-22`, `DBA-02` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-003` | `01_Business_Decisions.md` | `BRA-04`, `BRA-11`, `FRA-27` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-004` | `01_Business_Decisions.md` | `BRA-03`, `BRA-05`, `BRA-06`, `BRA-07`, `BRA-09`, `FRA-20`, `FRA-26`, `FRA-28` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-005` | `01_Business_Decisions.md` | `FRA-16`, `FRA-21`, `BRA-10`, `RBA-11` | เจ้าของระบบ / คณะกรรมการทะเบียนนักกีฬา (Business Owner) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-006` | `01_Business_Decisions.md` | `FRA-19`, `BRA-13`, `DBA-10` | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-007` | `01_Business_Decisions.md` | `BRA-02`, `BRA-17`, `FRA-24` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-008` | `01_Business_Decisions.md` | `RBA-12` | เจ้าของระบบ (Business Owner) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-009` | `01_Business_Decisions.md` | `BRA-02`, `FRA-26`, `DBA-16` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-010` | `01_Business_Decisions.md` | `SRC-11`, `FRA-07`, `BRA-18`, `RBA-15`, `RBA-10`, `DBA-21` | เจ้าของระบบ / Product Owner | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-011` | `01_Business_Decisions.md` | `FRA-35`, `BRA-14`, `DBA-07`, `FRA-37` | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-012` | `01_Business_Decisions.md` | `RBA-13`, `RBA-14`, `FRA-05`, `FRA-17`, `FRA-25`, `FRA-31` | Product Owner / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-013` | `01_Business_Decisions.md` | `RBA-05`, `FRA-08`, `FRA-10`, `FRA-11`, `FRA-13`, `FRA-18`, `FRA-32`, `XDA-04`, `XDA-08` | Product Owner | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-014` | `01_Business_Decisions.md` | `RBA-07`, `RBA-16`, `DBA-25`, `FRA-29`, `NFRA-02` | เจ้าของระบบ / เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (Business Owner / DPO) | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-015` | `01_Business_Decisions.md` | `XDA-01`, `SRC-05`, `SRC-06`, `FRA-03`, `FRA-34` | Product Owner / Project Manager | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-016` | `01_Business_Decisions.md` | `SRC-12`, `NFRA-04`, `NFRA-08` | เจ้าของระบบ / Infrastructure Lead | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-017` | `01_Business_Decisions.md` | `NFRA-06`, `NFRA-02` | เจ้าของระบบ / Infrastructure Lead | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-018` | `01_Business_Decisions.md` | `NFRA-03`, `NFRA-07` | Product Owner / UX Lead / QA Lead | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-019` | `01_Business_Decisions.md` | `SRC-09`, `SRC-10` | Project Manager / Business Owner | **NEEDS EVIDENCE** |
| `DEC-TECH-001` | `02_Technical_Decisions.md` | `SRC-08` | Solution Architect / Technical Lead | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-002` | `02_Technical_Decisions.md` | `FRA-24` | Backend Architect / Solution Architect | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-003` | `02_Technical_Decisions.md` | `FRA-23`, `DBA-09`, `BRA-16` | Backend Architect / Frontend Lead / Database Architect | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-004` | `02_Technical_Decisions.md` | `SRC-07`, `FRA-33`, `DBA-15` | Backend Architect / Product Owner | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-005` | `02_Technical_Decisions.md` | `DBA-20` | Backend Architect / Database Architect | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-006` | `02_Technical_Decisions.md` | `NFRA-02` | DevOps Lead / Technical Lead | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-001` | `03_Security_Decisions.md` | `RBA-08`, `FRA-36` | Security Architect / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-SEC-002` | `03_Security_Decisions.md` | `RBA-06` | Business Owner / Security Architect | **PENDING BUSINESS DECISION** |
| `DEC-SEC-003` | `03_Security_Decisions.md` | `RBA-09`, `RBA-17`, `DBA-24` | Security Architect / Backend Architect | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-004` | `03_Security_Decisions.md` | `RBA-17`, `NFRA-05` | Security Architect / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-SEC-005` | `03_Security_Decisions.md` | `RBA-18` | Security Architect | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-006` | `03_Security_Decisions.md` | `XDA-06` | Security Architect / Backend Architect | **PENDING TECHNICAL DECISION** |
| `DEC-DB-001` | `04_Database_Decisions.md` | `DBA-03` | Database Architect / Security Architect | **PENDING TECHNICAL DECISION** |
| `DEC-DB-002` | `04_Database_Decisions.md` | `DBA-04` | Database Architect / Backend Architect | **PENDING TECHNICAL DECISION** |
| `DEC-DB-003` | `04_Database_Decisions.md` | `DBA-05` | Database Architect / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-DB-004` | `04_Database_Decisions.md` | `DBA-14` | เจ้าของระบบ / Database Architect | **PENDING BUSINESS DECISION** |
| `DEC-DB-005` | `04_Database_Decisions.md` | `DBA-19` | Database Architect / Product Owner | **PENDING TECHNICAL DECISION** |

## 12.3 Unresolved Conflicts & Source-Corpus Discrepancies

### 12.3.1 Specification Conflicts Pending Decision (จาก 19 Audit Conflicts)
- **Database vs Rules:** `RULE-01` vs 7 ตารางลูกขาด `event_id` (`DBA-03` → `DEC-DB-001`); `RULE-04` vs ขาด `client_request_id`/`match_entries.updated_at` (`DBA-09` → `DEC-TECH-003`)
- **RBAC Conflicts:** Super Admin `RBAC!F9` vs Layer 3 Bypass (`RBA-06` → `DEC-SEC-002`); Team Manager Theme Preview `RBAC!D5` vs Guard `G5` (`RBA-05` → `DEC-BIZ-013`); Scorekeeper `RBAC!C12` 'Sport & Match' vs DB `sport_id` only (`RBA-10` → `DEC-BIZ-010`) *(หมายเหตุ: `RBA-02`, `RBA-03`, `RBA-04` แก้ร่างใน Working Copy แล้ว สถานะ `RESOLVED` รอ Sign-Off)*
- **Business & Phase Conflicts:** Phase 1 พึ่ง Phase 3 (`XDA-01`, `FRA-27`, `FRA-34` → `DEC-BIZ-015`); Roadmap `FR-02.2`/`FR-05.4`/`Campus Map` (`SRC-05`, `SRC-06`); `esports` ใน `divisions.format` (`FRA-14` → `DEC-BIZ-001`); `FR-04.2` กันซ้ำข้ามรุ่น vs M:N (`FRA-16` → `DEC-BIZ-005`); Onboarding 3 แบบ (`SRC-11` → `DEC-BIZ-010`); LINE Notify vs LINE Messaging API (`SRC-07` → `DEC-TECH-004`)

### 12.3.2 Source-Corpus Discrepancies Documented Without Mutating Sources
1. **Baseline Risk Severity Summary:** `audit/core-specification/09_Risk_Register.md` (`CRITICAL 6 / HIGH 10 / MEDIUM 4`) vs `11_Final_Audit_Report.md` (`CRITICAL 4 / HIGH 7 / MEDIUM 9`) → ยึดค่าจริงจาก `09_Risk_Register.md`
2. **Phase 5 vs Phase 5.1 Finding Status:** `05_Re_Audit/01..03` (`18 VERIFIED / 15 RESOLVED / 5 CONFIRMED / 96 OPEN`) vs `05_Re_Audit/09_Finding_Status_Integrity_Audit.md` (**`10 VERIFIED / 23 RESOLVED / 4 CONFIRMED / 97 OPEN`**) → ยึดค่าตรวจรับรองใน `09_Finding_Status_Integrity_Audit.md`
3. **Option C Expansion Delta:** `03_Decision_Register/` แสดง 2 ทางเลือก (A, B) สำหรับ 4 Critical Decisions ขณะที่ `06_Critical_Decision_Review/` เพิ่มทางเลือก Option C ที่รองรับด้วยหลักฐาน (บันทึกทั้งสองแหล่งร่วมกันใน Handover Package)

## 12.4 Missing Evidence (`NEEDS EVIDENCE`)

- **`SRC-09` & `SRC-10` (`DEC-BIZ-019`):** เอกสารต้นทางภายนอกที่อ้างใน Excel (`A-F01..A-F08`, `B-F01..B-F10`, `A-D02`, `A-D04`, `A-D07`, `C06`, `B-Scope`) ไม่อยู่ใน Workspace ทำให้ตรวจ Backward Traceability และชี้ขาดรหัส `B-F09` ที่ซ้ำระหว่าง `FR-07.1` กับ `FR-10.1` ไม่ได้

## 12.5 Unconfirmed Assumptions (`TBC`)

1. อุปกรณ์ Scorekeeper หน้าสนามรองรับกล้อง QR, Service Worker และ IndexedDB (`DEC-BIZ-018`)
2. Timezone เริ่มต้นคือ `Asia/Bangkok` และรูปแบบวันที่เกียรติบัตรใช้ พ.ศ. (`DEC-BIZ-018`)
3. สถาบันมีอีเมลใช้งานจริงสำหรับรับ Activation/Reset Link หากเลือก `DEC-SEC-001` Option A (`DEC-SEC-001`)
4. งบประมาณและโควตาข้อความ LINE Messaging API OA เพียงพอต่อจำนวนผู้ติดตาม (`DEC-TECH-004`)

## 12.6 Residual Risks (20 Risks from `04_Updated_Risk_Register.md`)

- **CRITICAL (4):** `RISK-01` (Score 20), `RISK-03` (Score 20), `RISK-04` (Score 20), `RISK-14` (Score 16)
- **HIGH (8):** `RISK-02` (15), `RISK-05` (12), `RISK-06` (12), `RISK-08` (12), `RISK-09` (12), `RISK-10` (12), `RISK-11` (12), `RISK-19` (12)
- **MEDIUM (6):** `RISK-12` (10), `RISK-17` (9), `RISK-18` (9), `RISK-07` (9), `RISK-15` (6), `RISK-16` (6)
- **LOW (2):** `RISK-13` (4), `RISK-20` (3) · Owner ทั้งหมดยังคง `TBD`

## 12.7 Required Approvals & 12.8 Impact on SRS Readiness

- **Required Approvals Before SRS Draft Sign-Off (`READY FOR SRS DRAFT WITH OPEN ITEMS`):** อนุมัติ 4 Critical Decisions (`DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-007`, `DEC-BIZ-009`) ผ่าน [06_Decision_Approval_Template.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md)
- **Required Approvals Before SRS Baseline (`READY FOR SRS BASELINE`):** อนุมัติครบทั้ง 36 Decisions + ปิด `DEC-BIZ-019` (`NEEDS EVIDENCE`) + ยืนยัน `NFRA-09` Baseline Env + Sign-off 23 `RESOLVED` Findings
- **Current SRS Gate Status (Unchanged):** **`NOT READY FOR SRS`** — เอกสารใน `documentation/srs/` ฉบับนี้เป็น **Controlled Working Draft (`v0.1-DRAFT`) เท่านั้น**
