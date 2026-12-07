# 01 — Introduction

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 1: Introduction · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 1.1 Purpose (วัตถุประสงค์)

เอกสาร Software Requirements Specification (SRS) ฉบับ **Working Draft (`v0.1-DRAFT`)** นี้จัดทำขึ้นเพื่อรวบรวมและจัดโครงสร้างข้อกำหนดเชิงหน้าที่ (Functional), ข้อกำหนดเชิงคุณภาพ (Non-Functional), ระบบสิทธิ์และความปลอดภัย (RBAC & Security), ข้อกำหนดด้านข้อมูล (Data Requirements), กฎทางธุรกิจการแข่งขันกีฬา (Sports Business Rules) และข้อกำหนดการจัดการข้อยกเว้นของ **ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)**

เอกสารฉบับนี้มีวัตถุประสงค์เพื่อใช้เป็น **เอกสารกลางสำหรับการทบทวน (Review Artifact)** ระหว่างเจ้าของระบบ ฝ่ายจัดการแข่งขัน สถาปนิกระบบ ทีมพัฒนา และทีม QA เพื่อให้เห็นข้อกำหนดที่ยืนยันแล้ว (`CONFIRMED`) แยกชัดเจนจากข้อเสนอ (`PROPOSED`) และประเด็นที่ต้องตัดสินใจอนุมัติ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) ก่อนยกระดับเป็น SRS Baseline

## 1.2 Scope (ขอบเขตของระบบ)

อ้างอิงจาก `Overview & Architecture!A1:B9` และ `07_Updated_Core_Specification.md` ระบบเป็น **Multi-Tenant Customizable Sports Platform** แบบ Mobile-First PWA ที่แยกแต่ละงานแข่งขัน/สถาบันด้วย Path-based Multi-Tenancy (`/e/:slug`) และ `event_id` รองรับทั้งการติดตั้งแบบ Centralized Portal กลาง และ Self-Host ของแต่ละสถาบัน โดยมีบริบทการใช้งานหลัก 4 กลุ่ม:

1. **กีฬาภายในสถาบัน:** เช่น มรน. เฟื่องฟ้าเกมส์ (5 คณะ) — รองรับนักศึกษา นักกีฬา คณะ/สี, Knockout, Round Robin และตารางสรุปเหรียญรางวัล (`Overview!A6:B6`)
2. **กีฬาสีโรงเรียน/หน่วยงาน:** กีฬาสี 4–6 สี *(ขีดจำกัดบนรอ `DEC-BIZ-016`)* พร้อม Digital E-ID ตรวจสอบสิทธิ์นักกีฬา และ Live Scoreboard (`Overview!A7:B7`)
3. **กีฬาสัมพันธ์สถาบัน:** เช่น พ.จ.น.ก. สัมพันธ์ (4 มหาวิทยาลัยราชภัฏ) — หลายชนิดกีฬา อันดับ 3 ร่วม, Verified E-Certificate และ OBS Live Overlay (`Overview!A8:B8`)
4. **Multi-Tenant Expansion:** รองรับการเปิดงานกีฬาใหม่พร้อม Dynamic Theme Studio และ Auto-Contrast (`Overview!A9:B9`, โมเดล Onboarding รอ `DEC-BIZ-010`)

**ขอบเขตที่ยังไม่สรุป (Pending Scope Decisions):** การรองรับกีฬาประเภทบุคคล/หลายตัวแทนต่อทีม (`DEC-BIZ-001`), ความจำเป็นของหน้าเกี่ยวกับผู้พัฒนา `FR-09.3b` (`DEC-BIZ-013`) และการปรับ Phase Allocation (`DEC-BIZ-015`)

## 1.3 Intended Audience (กลุ่มผู้อ่านเป้าหมาย)

| กลุ่มผู้อ่าน | การใช้ประโยชน์จากเอกสารฉบับนี้ |
|---|---|
| **เจ้าของระบบ / ผู้บริหารสถาบัน (Business Owner)** | ทบทวนขอบเขตงานและพิจารณาอนุมัติ 23 Business Decisions โดยเฉพาะ 4 Critical Blockers |
| **ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director)** | ตรวจสอบกติกาการแข่งขัน การคิดคะแนน Tie-breaker การรับรองผล และ Unlock Cascade (`08_Sports_Business_Rules.md`) |
| **Solution / Backend / Database / Security Architects** | ทบทวนสถาปัตยกรรม Tenant Isolation, RBAC 4.5-Layer, Data Model, API และพิจารณา 12 Technical/Security/DB Decisions |
| **ทีมพัฒนา (Frontend / Backend / DevOps)** | ทำความเข้าใจโครงสร้าง Working Draft ล่วงหน้า *(ห้ามลงมือพัฒนาส่วนที่ยังเป็น `PENDING DECISION` ก่อนอนุมัติ)* |
| **ทีม QA / Software Testing** | เตรียมวางแผน Test Strategy และ Test Scenarios (`T01`–`T30`) จาก `10_Acceptance_Criteria.md` และ `11_Requirements_Traceability_Matrix.md` |

## 1.4 Definitions, Acronyms and Abbreviations (คำจำกัดความและคำย่อ)

| คำศัพท์ / คำย่อ | คำจำกัดความ |
|---|---|
| **Tenant / Event** | หน่วยแยกข้อมูลอิสระ 1 งานแข่งขันกีฬาของสถาบัน ระบุด้วย URL `/e/:slug` และคีย์ `event_id` |
| **Division** | รุ่นหรือประเภทการแข่งขันภายใต้ชนิดกีฬา (`sports`) เช่น ฟุตบอลชาย, วอลเลย์บอลหญิง |
| **Entry** | การลงทะเบียนทีม (หรือตัวแทนนักกีฬาหาก `DEC-BIZ-001` อนุมัติกีฬาบุคคล) เข้าแข่งขันใน 1 `division` |
| **Bye** | สิทธิ์ผ่านเข้ารอบอัตโนมัติในสาย Knockout เมื่อจำนวนทีมไม่เป็นกำลังของ 2 |
| **Shared 3rd Place** | อันดับ 3 ร่วม — ผู้แพ้รอบรองชนะเลิศทั้ง 2 ทีมได้รับเหรียญทองแดงร่วมกันโดยไม่มีแมตช์ชิงที่ 3 (`divisions.third_place_rule = 'shared'`) |
| **PWA** | Progressive Web Application — เว็บแอปที่ติดตั้งบนหน้าจอมือถือและทำงานแบบ Offline-First Queue (IndexedDB) ได้ |
| **Digital E-ID** | บัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์พร้อม QR Code (`e_id_qr_token`) สำหรับสแกนเช็กอินหน้าสนาม |
| **OBS Overlay** | หน้าเว็บพื้นหลังโปร่งใสสำหรับโหลดเข้า OBS Browser Source เพื่อแสดงสกอร์สดขณะถ่ายทอดสด |
| **RBAC** | Role-Based Access Control — การควบคุมสิทธิ์ตามบทบาท (`ROLE-01..05`) และขอบเขตข้อมูล (`event_id`, `sport_id`, `team_id`) |
| **IDOR** | Insecure Direct Object Reference — ช่องโหว่ที่ผู้ใช้ส่ง ID ของข้อมูลงานอื่น/ทีมอื่นเพื่อเข้าถึงหรือแก้ไขโดยมิชอบ |
| **RLS** | PostgreSQL Row-Level Security — กลไกจำกัดแถวข้อมูลตาม Tenant Context ในระดับฐานข้อมูล (`DEC-DB-001`) |
| **ACID** | Atomicity, Consistency, Isolation, Durability — คุณสมบัติ Transaction ของฐานข้อมูล |
| **PDPA** | พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 |
| **RPO / RTO** | Recovery Point Objective (ข้อมูลที่ยอมให้สูญหายสูงสุด) / Recovery Time Objective (เวลาที่ต้องกู้ระบบคืน) |
| **TBD / TBC** | To Be Determined (รอการกำหนด/ตัดสินใจ) / To Be Confirmed (รอการยืนยันหลักฐาน) |

## 1.5 References (เอกสารอ้างอิง)

| Ref ID | เอกสารอ้างอิง | สถานะ |
|---|---|---|
| `REF-01` | `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` (SHA-256: `b024f240079204623bc247c97acc39dd776fda1d728a09797f7e59e6ced178d3`) | **IMMUTABLE SOURCE** |
| `REF-02` | `audit/core-specification/00..12` (13 รายงาน Core Specification Audit, Initial Score `42.75/100`) | **IMMUTABLE SOURCE** |
| `REF-03` | `remediation/00_Baseline/` (5 ไฟล์ Baseline Verification & Checksum) | **IMMUTABLE BASELINE** |
| `REF-04` | `remediation/01_Master_Remediation_Tracker.md` (134 Findings Master Tracker) | **WORKING REFERENCE** |
| `REF-05` | `remediation/02_Remediation_Design/01..06` (6 ไฟล์ Root Cause Analysis & Remediation Design) | **WORKING REFERENCE** |
| `REF-06` | `remediation/03_Decision_Register/01..05` (36 Decision Items — 0 Approved) | **DECISION SOURCE** |
| `REF-07` | `remediation/04_Updated_Specification/01..07` + `CHANGELOG.md` (108 `CHG-*` Entries) | **WORKING SPEC SOURCE** |
| `REF-08` | `remediation/05_Re_Audit/00..09` (Re-Audit Score `58.25/100`, Status Integrity Audit `09_...`) | **RE-AUDIT SOURCE** |
| `REF-09` | `remediation/06_Critical_Decision_Review/01..08` (4 Critical Decision Reviews & Handover Package) | **CRITICAL REVIEW SOURCE** |
| `REF-EXT` | เอกสารต้นทางภายนอกที่อ้างใน Excel (`A-F01..A-F08`, `B-F01..B-F10`, `A-D02`, `A-D04`, `A-D07`, `C06`, `B-Scope`) | **`NEEDS EVIDENCE`** *(ไม่อยู่ใน Workspace — ดู `SRC-09`, `SRC-10`, `DEC-BIZ-019`)* |

## 1.6 Document Conventions & ID Naming Scheme (มาตรฐานรหัสข้อกำหนด)

เพื่อปฏิบัติตามกฎ §3 และ §5 อย่างเคร่งครัด (**ห้ามลบหรือเปลี่ยน Original IDs และห้ามสร้าง Requirement ID ซ้ำกับ Source IDs**):
- **Reused Original IDs (คงเดิม 100%):** `FR-01.1..FR-12.2` (32), `NFR-01..NFR-07` (7), `RULE-01..RULE-04` (4), `T01..T10` (10), และชื่อ 20 ตารางฐานข้อมูลเดิม
- **Reused Proposed IDs จาก Remediated Working Spec (`04_Updated_Specification/`):** `FR-13.1..FR-16.1` (11), `NFR-08..NFR-14` (7), `ROLE-01..ROLE-05` (5), `PERM-*` (23), `BR-001..BR-008` (8), `T11..T30` และ 5 Proposed Tables
- **New SRS-Specific IDs (ไม่ชนกับ Source IDs ใดๆ — บันทึกใน `SRS_CHANGELOG.md`):**
  - `SRS-IF-UI-01..05`, `SRS-IF-SW-01..04`, `SRS-IF-API-01..05`, `SRS-IF-COM-01..03`, `SRS-IF-INT-01..04` (21 External Interface Requirements)
  - `SRS-AUTH-01..04`, `SRS-AUTHZ-01..05` (9 Authentication & Authorization Requirements)
  - `SRS-DATA-01..06` (6 Data Validation, Retention & Migration Requirements)
  - `SRS-ERR-01..12` (12 Error Handling & Exception Requirements)
