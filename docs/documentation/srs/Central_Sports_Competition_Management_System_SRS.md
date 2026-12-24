# Software Requirements Specification (SRS) — Consolidated Single-Document Edition

## Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)

> **Document Status:** **`FINAL REVIEW CANDIDATE — APPROVAL PENDING`**
> **Baseline Gate Status:** **`NOT READY FOR SRS BASELINE`** *(0 / 36 Decisions Approved · 0 / 4 Critical Decisions Approved · 97 / 134 Audit Findings Open)*
> **Governance & Approval Integrity Notice:** เอกสารฉบับนี้สังเคราะห์และรวมข้อมูลทั้งหมดจาก Original Core Specification, 13 รายงาน Audit, 48 ไฟล์ Remediation/Re-Audit/Critical Decision Review และ 15 ไฟล์ SRS Working Draft เข้าไว้ในเอกสาร SRS มาตรฐานฉบับเดียวเพื่อเข้าสู่กระบวนการ **Formal Review และ Formal Approval** · **เอกสารนี้ยังไม่ใช่ `APPROVED SRS BASELINE`** · ข้อกำหนดที่ติดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` หรือ `TBD` ยังไม่ได้รับการอนุมัติอย่างเป็นทางการจาก Decision Owners และห้ามนำไปใช้เป็นข้อตกลงผูกพันในการพัฒนาจนกว่าจะมีการลงนามอนุมัติพร้อมหลักฐานจริง

---

## DOCUMENT CONTROL

| Field | Value |
|---|---|
| **Project Name** | Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง) |
| **Document Title** | Software Requirements Specification (SRS) — Consolidated Single-Document Edition |
| **Document ID** | `SRS-CSCMS-001` |
| **Version** | `v0.9-FRC` *(Final Review Candidate — Pre-Baseline Consolidated Edition)* |
| **Document Status** | **`FINAL REVIEW CANDIDATE — APPROVAL PENDING`** |
| **Prepared By** | |
| **Developer Name** | |
| **Reviewed By** | |
| **Approved By** | |
| **Effective Date** | |
| **Last Updated** | `2026-12-07` |
| **Source Specification Version** | `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` (SHA-256: `b024f240079204623bc247c97acc39dd776fda1d728a09797f7e59e6ced178d3`) |
| **Related Audit Version** | `audit/core-specification/00..12` (13 Reports · Initial Score: `42.75 / 100` · Band: `Not Ready` · 134 Findings) |
| **Related Remediation Version** | `remediation/` Phase 0–5.1 + Critical Decision Handover (48 Files · Re-Audit Score: `58.25 / 100` · Band: `Major Revision` · 108 `CHG-*` · 36 Decisions `0 APPROVED`) |

> *หมายเหตุสำหรับช่องว่าง (Editable Fields): ช่อง `Prepared By`, `Developer Name`, `Reviewed By`, `Approved By`, `Effective Date` และตาราง `APPROVAL RECORD` ด้านล่างเว้นว่างไว้โดยเจตนาเพื่อให้ผู้รับผิดชอบตัวจริงกรอกและลงนามภายหลังตามนโยบาย Approval Integrity (ไม่มีชื่อบุคคล ตำแหน่ง วันที่ หรือลายเซ็นสมมติ)*

---

## REVISION HISTORY

| Version | Date | Description | Author | Reviewer | Approval Status |
|---|---|---|---|---|---|
| `v0.0-ORIG` | *(Undated in Excel)* | Original Core Specification Excel (`32 FR`, `7 NFR`, `10 Test Cases`, `5 Roles / 4 Layers`, `20 Tables / 162 Columns`, `4 Rules`) | | | `SOURCE BASELINE (UNAUDITED)` |
| `v0.1-REM` | `2026-12-07` | Remediated Core Specification Working Copy (`remediation/04_Updated_Specification/`, `CHG-001`–`CHG-108`: `+11 FR`, `+7 NFR`, `+23 PERM-*`, `+5 Tables`, `+8 BR-*`, `+20 Test Scenarios`) | | | `PENDING APPROVAL` |
| `v0.1-DRAFT` | `2026-12-07` | Multi-File Controlled SRS Working Draft (`documentation/srs/00..12`, 117 structured requirements, Gate `NOT READY FOR SRS`) | | | `PENDING APPROVAL` |
| `v0.9-FRC` | `2026-12-07` | Consolidated Single-Document Final Review Candidate (`Central_Sports_Competition_Management_System_SRS.md`) integrating all 79 source artifacts with full 19-field FRs, 7-field NFRs, 11-field Business Rules, 10 Workflows, 97 ACs, and Consolidated RTM | | | **`FINAL REVIEW CANDIDATE — APPROVAL PENDING`** |

---

## APPROVAL RECORD

> **กฎการอนุมัติ:** การเปลี่ยนสถานะเอกสารเป็น `APPROVED SRS BASELINE` (`v1.0.0`) จะกระทำได้ต่อเมื่อผู้มีอำนาจทั้ง 7 บทบาทด้านล่างกรอกข้อมูล ลงนาม ระบุวันที่และหลักฐานอ้างอิงครบถ้วน ควบคู่กับการปิด 4 Critical Decisions (`DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-007`, `DEC-BIZ-009`) และ Baseline Blockers (`BLK-01`–`BLK-14`)

| Required Approver Role | Name | Position | Signature | Date | Approval Status | Evidence Reference |
|---|---|---|---|---|---|---|
| **Project Owner** | | | | | | |
| **Business Owner** | | | | | | |
| **Sports Director** | | | | | | |
| **Solution Architect** | | | | | | |
| **Database Architect** | | | | | | |
| **Security Architect** | | | | | | |
| **QA Lead** | | | | | | |

---

## 1. INTRODUCTION

### 1.1 Purpose

เอกสาร Software Requirements Specification (SRS) ฉบับรวมเล่มเดียว (**Consolidated Single-Document Edition — `v0.9-FRC`**) นี้จัดทำขึ้นเพื่อรวบรวม วิเคราะห์ สังเคราะห์ และจัดระเบียบข้อกำหนดทั้งหมดของ **ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)** ไว้ในไฟล์มาตรฐานเดียวที่สามารถทบทวน ตรวจสอบย้อนกลับ และส่งเข้าสู่กระบวนการอนุมัติอย่างเป็นทางการ (Formal Review & Approval) ได้โดยไม่ต้องเปิดเทียบหลายเอกสาร

เอกสารนี้ครอบคลุมทั้ง Functional Requirements (43 FRs), Non-Functional Requirements (14 NFRs), ระบบผู้ใช้และสิทธิ์การเข้าถึง (5 Roles, 23 Granular Permissions, 4.5-Layer Guards), External Interfaces (21 `SRS-IF-*`), Data Requirements & Database Specification (20 Original Tables / 162 Columns + 5 Proposed Tables), Sports Business Rules (4 `RULE-*` + 8 `BR-*`), System Workflows (10 กระบวนการ), Error Handling (12 `SRS-ERR-*`), Security & Privacy Controls, Acceptance Criteria (97 `AC-*` + 30 Test Scenarios `T01`–`T30`), Requirements Traceability Matrix ฉบับรวม และทะเบียนประเด็นค้างพิจารณา (36 Pending Decisions, 97 Open Findings, 20 Residual Risks)

### 1.2 Project Background

ระบบนี้เริ่มต้นจากเอกสารสเปกต้นทาง `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` ซึ่งออกแบบแพลตฟอร์มการแข่งขันกีฬากลางแบบ Multi-Tenant (`/e/:slug`) เพื่อรองรับงานกีฬาหลายรูปแบบของสถาบันการศึกษาและหน่วยงาน โดยผ่านกระบวนการตรวจสอบคุณภาพเชิงลึก (Core Specification Audit — 13 รายงาน, คะแนนเริ่มต้น `42.75 / 100`, พบ 134 Findings, 40 Gaps, 20 Risks และ 19 Conflicts) ตามด้วยกระบวนการ Remediation 6 ระยะ (48 ไฟล์, ยกระดับคะแนนเป็น `58.25 / 100`, บันทึก 108 Change Entries `CHG-001`–`CHG-108`, จัดทำ Decision Register 36 รายการ และตรวจสอบ Status Integrity ใน Phase 5.1) ก่อนสังเคราะห์เป็น SRS ฉบับรวมนี้

จากการตรวจสอบหลักฐานการอนุมัติล่าสุด (`remediation/06_Critical_Decision_Review/DECISION_APPROVAL_EVIDENCE_VERIFICATION.md` และ `SRS_BASELINE_GATE_REASSESSMENT.md`) พบว่า **ยังไม่มี Decision ใดได้รับอนุมัติอย่างเป็นทางการ (`0 / 36 Approved`, `0 / 4 Critical Approved`)** ดังนั้นเอกสารนี้จึงรักษาวินัยความถูกต้องของข้อมูลโดยประกาศสถานะเป็น **`FINAL REVIEW CANDIDATE — APPROVAL PENDING`** และแยกข้อกำหนดที่ยืนยันแล้ว (`CONFIRMED`) ออกจากข้อเสนอ (`PROPOSED`) และข้อกำหนดที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างโปร่งใสตลอดทั้งฉบับ

### 1.3 Project Objectives

1. **Multi-Tenant Reusability:** สร้างแพลตฟอร์มจัดการแข่งขันกีฬากลางที่แยกข้อมูลแต่ละงานแข่งขัน/สถาบันอย่างเด็ดขาดผ่าน Path-based Multi-Tenancy (`/e/:slug`) และ `event_id` รองรับทั้งการให้บริการแบบ Centralized Portal และ Self-Host (`Overview!A5:B9`, `NFR-07`)
2. **Customizable Branding & Accessible Mobile-First Experience:** ให้แต่ละสถาบันปรับแต่งอัตลักษณ์ สีธีม โลโก้ และคำเรียกทีมได้ด้วยตนเอง พร้อมระบบ Auto-Contrast (`>= 4.5:1`) และการออกแบบ Mobile-First PWA (`360px–430px`, `NFR-01`, `NFR-05`)
3. **Field Operations & Real-Time Competition Integrity:** รองรับการตรวจสอบสิทธิ์นักกีฬาด้วย Digital E-ID QR, การบันทึกคะแนนหน้าสนามแบบ Offline-First PWA (`NFR-04`, `RULE-04`), การถ่ายทอดคะแนนสดและ OBS Overlay (`<= 1 วินาที`, `NFR-02`) และความถูกต้องของสายการแข่งขัน/ตารางเหรียญ/เกียรติบัตรภายใต้ ACID Transaction (`RULE-02`, `RULE-03`)
4. **Verifiable Governance & Security:** บังคับใช้การควบคุมสิทธิ์หลายชั้น (RBAC + Middleware Guards), ความโปร่งใสผ่าน Append-Only Audit Log และ Dispute Workflow, รวมถึงการคุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)

### 1.4 Scope

ระบบเป็นเว็บแอปพลิเคชันแบบ **Multi-Tenant Customizable Sports Platform (Mobile-First PWA)** แบ่งขอบเขตการใช้งานหลักตามบริบทงานจริง 4 กลุ่มจากต้นฉบับ (`Overview & Architecture!A6:B9`):

1. **กีฬาภายในสถาบัน:** เช่น มรน. เฟื่องฟ้าเกมส์ (5 คณะ) — รองรับนักศึกษา นักกีฬา คณะ/สี, การแข่งขันแบบ Knockout และ Round Robin พร้อมตารางสรุปเหรียญรางวัล
2. **กีฬาสีโรงเรียน/หน่วยงาน:** กีฬาสี 4–6 สี *(ขีดจำกัดสูงสุดรอ `DEC-BIZ-016`)* พร้อมระบบ Digital E-ID ตรวจสอบสิทธิ์นักกีฬา และ Live Scoreboard
3. **กีฬาสัมพันธ์สถาบัน:** เช่น พ.จ.น.ก. สัมพันธ์ (4 มหาวิทยาลัยราชภัฏ) — รองรับหลายชนิดกีฬา, อันดับ 3 ร่วม (`shared`), เกียรติบัตรออนไลน์ตรวจสอบได้ (Verified E-Certificate) และ OBS Live Overlay
4. **Multi-Tenant Expansion:** สถาบันอื่นเปิดงานกีฬาใหม่ได้ผ่านระบบจัดการงานกีฬา พร้อม Theme Studio และ Auto-Contrast *(โมเดล Onboarding รอ `DEC-BIZ-010`)*

### 1.5 In-Scope

| # | กลุ่มขอบเขตในระบบ (In-Scope Domain) | Requirement IDs | สถานะขอบเขต |
|---:|---|---|---|
| 1 | Multi-Tenant Event Creation, Cloning, Branding & Auto-Contrast | `FR-01.1`–`FR-01.3`, `FR-13.4` | Confirmed Core / Pending Details (`DEC-BIZ-010/013`) |
| 2 | CMS ข่าวสาร, Live Ticker, แกลเลอรี และหน้าอ่านสาธารณะ | `FR-02.1`–`FR-02.3` | Confirmed Core / Pending Details (`DEC-BIZ-013/014`) |
| 3 | CMS ชนิดกีฬา, ระเบียบการ PDF และรุ่นการแข่งขัน (`divisions`) | `FR-03.1`–`FR-03.2` | Confirmed Core / Pending Rules (`DEC-BIZ-001..003`) |
| 4 | ทีม/คณะ/สี, นักกีฬา, โควตา, การอนุมัติ และ Digital E-ID QR | `FR-04.1`–`FR-04.3`, `FR-14.1`–`FR-14.2` | Confirmed Core / Pending Rules (`DEC-BIZ-005`, `DEC-DB-004`) |
| 5 | สนาม, แผนที่/Venue QR, ตารางแข่ง 5 สถานะ, ตรวจชนเวลา และ Auto-Scheduler | `FR-05.1`–`FR-05.4` | Confirmed Core / Pending Rules (`DEC-BIZ-004/006/015`) |
| 6 | Field Operations: QR Check-in, Scorekeeper PWA, Offline Queue, Result Approval & Exceptions | `FR-06.1`–`FR-06.3`, `FR-15.1`–`FR-15.2` | Pending Critical (`DEC-BIZ-007`) & Tech (`DEC-TECH-003`) |
| 7 | Real-Time Live Scoreboard & OBS Transparent Overlay | `FR-07.1`–`FR-07.2` | Pending Tech (`DEC-TECH-002`) & Sec (`DEC-SEC-005`) |
| 8 | Bracket Auto-Advance, Lock/Unlock Cascade, Standings, Medal Tally & E-Certificate + Revocation | `FR-08.1`–`FR-08.4`, `FR-15.4` | Pending Critical (`DEC-BIZ-009`) & PDPA (`DEC-BIZ-014`) |
| 9 | Fan Mode (`localStorage`), PR Social Card PNG และ Share Link/QR | `FR-09.1`–`FR-09.3` | `FR-09.1` Confirmed / Others Pending (`DEC-BIZ-012/013`) |
| 10 | Multi-Channel Notifications (Web Push & LINE Messaging API) | `FR-10.1` | Pending Tech (`DEC-TECH-004`; LINE Notify Excluded) |
| 11 | Append-Only Audit Log และระบบทักท้วงผล (Dispute Workflow) | `FR-11.1`–`FR-11.2`, `FR-15.3` | Pending Business (`DEC-BIZ-011/015`) |
| 12 | Auth, RBAC 4.5-Layer, Account/Membership Admin, Official Export & Platform Reports | `FR-12.1`–`FR-12.2`, `FR-13.1`–`FR-13.3`, `FR-16.1` | Pending Critical (`DEC-SEC-001`) & Sec (`DEC-SEC-002..006`) |

### 1.6 Out-of-Scope

รายการต่อไปนี้ **อยู่นอกขอบเขต (Out-of-Scope)** ของระบบตามหลักฐานใน Source Documents (ห้ามเพิ่มโดยไม่มี Change Request และอนุมัติ):

1. **LINE Notify Integration:** ยุติให้บริการอย่างเป็นทางการแล้ว — ถูกตัดออกจาก Working Specification (`SRC-07`, `CHG-029`, รอยืนยันใน `DEC-TECH-004`)
2. **ระบบชำระเงิน / ค่าสมัครแข่งขัน / ออกใบเสร็จ (Payment Gateway & Billing):** ไม่ปรากฏใน Original Core Spec หรือ Audit/Remediation Scope
3. **ระบบขายตั๋วเข้าชม / จองที่นั่งสนาม (Ticketing & Seat Reservation):** ไม่ปรากฏใน Source Documents
4. **ระบบถ่ายทอดสดวิดีโอสตรีมมิ่งในตัว (Built-in Video Streaming Server):** ระบบสร้างเฉพาะหน้าเว็บ OBS Overlay (`/obs/overlay/:token`) เพื่อซ้อนทับสกอร์บนซอฟต์แวร์ OBS ภายนอกเท่านั้น (`FR-07.2`)
5. **Native Mobile Application (iOS Swift / Android Kotlin แยกโค้ดเบส):** ระบบกำหนดสถาปัตยกรรมเป็น Mobile-First PWA (`Overview!A2`, `NFR-01`)
6. **Hardware Timing / Electronic Scoreboard Direct IoT Interface:** ไม่ปรากฏใน Source Documents (การกรอกเวลา/คะแนนดำเนินการผ่าน Scorekeeper PWA)
7. **รายการที่ยังรอการตัดสินใจขอบเขต (Pending Scope Decisions — ยังไม่ยืนยัน In/Out):** กีฬาประเภทบุคคลหลายตัวแทนต่อทีมและรูปแบบ `ranking` (`DEC-BIZ-001`), หน้าเกี่ยวกับผู้พัฒนา `FR-09.3b` (`DEC-BIZ-013`), และตัวเลือก Multi-Role/Multi-Team ของ Team Manager (`DEC-BIZ-005`)

### 1.7 Intended Audience

| กลุ่มผู้อ่านเป้าหมาย | บทบาทและความรับผิดชอบต่อเอกสาร SRS ฉบับนี้ | หมวดที่ต้องตรวจสอบเป็นพิเศษ |
|---|---|---|
| **Project Owner / Business Owner** | ทบทวนขอบเขตงาน อนุมัติ Business Decisions (19 ข้อ) และ 4 Critical Decisions รวมถึง PDPA/SLA | Document Control, §1, §2, §4, §5, §8, §14, §15 |
| **Sports Director (ผู้อำนวยการฝ่ายจัดการแข่งขัน)** | ทบทวนและรับรองกติกาการแข่งขัน การคิดคะแนน Tie-breaker การรับรองผล และ Unlock Cascade | §4, §8, §9, §12, §15 (`DEC-BIZ-001`–`011`) |
| **Solution Architect** | ทบทวนสถาปัตยกรรม Multi-Tenant, API, Real-Time Engine, Offline Sync และ ADRs | §2, §5, §6, §9, §10, §14, §15 (`DEC-TECH-001`–`006`) |
| **Database Architect** | ทบทวน Schema 20+5 ตาราง, 162 คอลัมน์, Composite Tenant FK/RLS (`DEC-DB-001`), PK, Referential Actions | §7, §10, §13, §15 (`DEC-DB-001`–`005`) |
| **Security Architect** | ทบทวน RBAC 23 Permissions, 4.5-Layer Guards, Shared Users Boundary (`DEC-SEC-001`), OWASP & PDPA | §3, §5.5–5.6, §11, §15 (`DEC-SEC-001`–`006`) |
| **QA Lead & Software Testers** | ทบทวนความสามารถในการทดสอบของ 97 Acceptance Criteria (`AC-*`), 30 Test Scenarios (`T01`–`T30`) และ RTM | §4, §5, §12, §13, `SRS_FINAL_VALIDATION_REPORT.md` |
| **Development Team (FE/BE/DevOps)** | ใช้ทำความเข้าใจภาพรวมระบบ *(ห้ามเริ่มพัฒนาส่วนที่ติด `PENDING DECISION` ก่อนอนุมัติ Baseline)* | §3, §4, §6, §7, §9, §10 |

### 1.8 Definitions

| คำศัพท์ | คำจำกัดความตามบริบทของโครงการ |
|---|---|
| **Tenant / Event (`events`)** | หน่วยแยกข้อมูลอิสระ 1 งานแข่งขันกีฬาของสถาบัน ระบุด้วย URL `/e/:slug` และคีย์ `event_id` |
| **Division (`divisions`)** | รุ่นหรือประเภทการแข่งขันภายใต้ชนิดกีฬา (`sports`) เช่น ฟุตบอลชาย, วอลเลย์บอลหญิง ที่กำหนด Format, Score Type และ Tie-Breaker เฉพาะรุ่น |
| **Entry (`entries`)** | ระเบียนการลงทะเบียนทีม (หรือตัวแทนนักกีฬาหาก `DEC-BIZ-001` อนุมัติกีฬาบุคคล) เข้าแข่งขันใน 1 รุ่น (`division`) |
| **Bye** | สิทธิ์ผ่านเข้ารอบอัตโนมัติในสาย Knockout เมื่อจำนวนทีมไม่เป็นกำลังของ 2 (`matches.is_bye = true`) |
| **Shared 3rd Place** | กติกาอันดับ 3 ร่วม (`divisions.third_place_rule = 'shared'`) — ผู้แพ้รอบรองชนะเลิศทั้ง 2 ทีมได้รับเหรียญทองแดงร่วมกันโดยไม่มีแมตช์ชิงที่ 3 |
| **Digital E-ID** | บัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์พร้อม QR Code (`athletes.e_id_qr_token`) สำหรับสแกนยืนยันตัวตนและเช็กอินหน้าสนาม |
| **OBS Overlay** | หน้าเว็บพื้นหลังโปร่งใส (`/obs/overlay/:token`) สำหรับโหลดเข้า OBS Studio Browser Source เพื่อแสดงสกอร์สดบนไลฟ์สตรีม |
| **Bracket Lock (`RULE-03`)** | กฎป้องกันการแก้ไขผลแมตช์ย้อนหลังโดย Scorekeeper เมื่อแมตช์รอบถัดไป (`next_match_id`) เริ่มแข่งหรือจบแล้ว |
| **Unlock Cascade (`DEC-BIZ-009`)** | กระบวนการจัดการแมตช์ปลายทาง ตารางเหรียญ และเกียรติบัตร เมื่อ Event Admin ปลดล็อกและเปลี่ยนผู้ชนะของแมตช์ก่อนหน้า |
| **Provisional vs Official Result** | ผลคะแนนชั่วคราวที่แสดงสดระหว่างแข่งหรือรอตรวจ (`live_provisional`/`submitted`) เทียบกับผลทางการที่ผ่านการรับรองแล้ว (`verified`/`official`) |
| **Break-Glass Access** | การเข้าถึงสิทธิ์ฉุกเฉินของ Super Admin บนข้อมูลงานแข่งขัน โดยบังคับระบุเหตุผล (`reason`) และบันทึก `audit_logs` + แจ้งเตือน Event Admin (`DEC-SEC-002`) |
| **Working Copy / Final Review Candidate** | เอกสารสเปกที่ผ่านการปรับปรุงและรวมเล่มเพื่อรอการอนุมัติอย่างเป็นทางการ ยังไม่ถือเป็น `APPROVED SRS BASELINE` |

### 1.9 Acronyms and Abbreviations

| คำย่อ | ชื่อเต็ม | คำอธิบาย |
|---|---|---|
| **AC** | Acceptance Criteria | เกณฑ์ตรวจรับข้อกำหนดที่ทดสอบได้จริง (`AC-*`) |
| **ACID** | Atomicity, Consistency, Isolation, Durability | คุณสมบัติความสมบูรณ์ของ Database Transaction |
| **ADR** | Architecture Decision Record | บันทึกการตัดสินใจทางสถาปัตยกรรม |
| **API** | Application Programming Interface | ส่วนเชื่อมต่อระบบผ่าน REST/HTTP หรือ Real-Time |
| **BR** | Business Rule | กฎทางธุรกิจการแข่งขันกีฬา (`BR-001`–`BR-008`) |
| **CHG** | Change ID | รหัสติดตามการเปลี่ยนแปลงใน `CHANGELOG.md` (`CHG-001`–`CHG-108`) |
| **CMS** | Content Management System | ระบบจัดการข่าวสาร สื่อ ชนิดกีฬา และกติกา |
| **CSPRNG** | Cryptographically Secure Pseudo-Random Number Generator | ตัวสร้างค่าสุ่มปลอดภัยสำหรับ Token สาธารณะ |
| **DEC** | Decision ID | รหัสการตัดสินใจใน Decision Register (`DEC-BIZ/TECH/SEC/DB-*`) |
| **DPO** | Data Protection Officer | เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล |
| **DQ** | Disqualification | การตัดสิทธิ์การแข่งขัน |
| **FR / NFR** | Functional / Non-Functional Requirement | ข้อกำหนดเชิงหน้าที่ / ข้อกำหนดเชิงคุณภาพ |
| **H2H** | Head-to-Head | ผลการพบกันเองระหว่างทีมที่คะแนนเท่ากัน |
| **IDOR** | Insecure Direct Object Reference | ช่องโหว่การเข้าถึงข้อมูลข้ามสิทธิ์/ข้าม Tenant ด้วยการเปลี่ยน ID |
| **JWT** | JSON Web Token | โทเค็นยืนยันตัวตนสำหรับ Access Token |
| **MFA / TOTP** | Multi-Factor Authentication / Time-Based One-Time Password | การยืนยันตัวตนหลายปัจจัย |
| **OBS** | Open Broadcaster Software | ซอฟต์แวร์ถ่ายทอดสดที่ใช้โหลด Overlay |
| **PDPA** | Personal Data Protection Act (Thailand, B.E. 2562) | พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 |
| **PWA** | Progressive Web Application | เว็บแอปพลิเคชันติดตั้งบนมือถือและทำงานแบบ Offline Queue ได้ |
| **RBAC** | Role-Based Access Control | การควบคุมสิทธิ์ตามบทบาทและขอบเขตทรัพยากร |
| **RLS** | Row-Level Security | การควบคุมสิทธิ์ระดับแถวใน PostgreSQL |
| **RPO / RTO** | Recovery Point Objective / Recovery Time Objective | เป้าหมายจุดกู้คืนข้อมูล / ระยะเวลากู้คืนระบบ |
| **RTM** | Requirements Traceability Matrix | ตารางตรวจสอบย้อนกลับข้อกำหนด |
| **SLA** | Service Level Agreement | ข้อตกลงระดับการให้บริการ |
| **SSE / WS** | Server-Sent Events / WebSocket | โปรโตคอลส่งข้อมูลแบบ Real-Time (`DEC-TECH-002`) |
| **TBD / TBC** | To Be Determined / To Be Confirmed | รอการกำหนดค่า/ตัดสินใจ / รอการยืนยันหลักฐาน |
| **WCAG** | Web Content Accessibility Guidelines | มาตรฐานการเข้าถึงเนื้อหาเว็บ (Contrast `>= 4.5:1`) |

### 1.10 References

| Ref ID | เอกสาร / ชุดเอกสารอ้างอิง | จำนวนไฟล์ | สถานะใน Workspace |
|---|---|---:|---|
| `REF-01` | `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` (SHA-256: `b024f240079204623bc247c97acc39dd776fda1d728a09797f7e59e6ced178d3`) | 1 | **VERIFIED — IMMUTABLE SOURCE** |
| `REF-02` | `audit/core-specification/00_Executive_Summary.md` – `12_Audit_Traceability_Matrix.md` | 13 | **VERIFIED — IMMUTABLE AUDIT BASELINE** (14/14 Checksums OK) |
| `REF-03` | `remediation/00_Baseline/` (`00_Baseline_Verification.md` – `04_Baseline_Checksum.txt`) | 5 | **VERIFIED — IMMUTABLE BASELINE** |
| `REF-04` | `remediation/01_Master_Remediation_Tracker.md` & `remediation/PROGRESS.md` | 2 | **VERIFIED — WORKING RECORD** (134 Findings) |
| `REF-05` | `remediation/02_Remediation_Design/01..06` | 6 | **VERIFIED — REMEDIATION DESIGN** |
| `REF-06` | `remediation/03_Decision_Register/01..05` | 5 | **VERIFIED — 36 DECISIONS (0 APPROVED)** |
| `REF-07` | `remediation/04_Updated_Specification/01..07` + `CHANGELOG.md` | 8 | **VERIFIED — WORKING COPY (`CHG-001`–`CHG-108`)** |
| `REF-08` | `remediation/05_Re_Audit/00..09` *(Authoritative Status: `09_Finding_Status_Integrity_Audit.md`)* | 10 | **VERIFIED — RE-AUDIT (`58.25/100`, 10/23/4/97)** |
| `REF-09` | `remediation/06_Critical_Decision_Review/01..08` + 4 Evidence Verification Reports | 12 | **VERIFIED — 0/4 CRITICAL APPROVED** |
| `REF-10` | `documentation/srs/00..12`, `SRS_CHANGELOG.md`, `SRS_DRAFT_COMPLETION_REPORT.md` & `baseline/` | 17 | **VERIFIED — WORKING DRAFT (`v0.1-DRAFT`) & BLOCKER REPORT** |
| `REF-EXT` | เอกสารต้นทางภายนอกที่อ้างใน Excel: `A-F01`..`A-F08`, `B-F01`..`B-F10`, `A-D02`, `A-D04`, `A-D07`, `C06`, `B-Scope` | 0 | **`NOT FOUND` (`NEEDS EVIDENCE` — `SRC-09`, `SRC-10`, `DEC-BIZ-019`)** |

> *รวมไฟล์ต้นทางที่ตรวจสอบจริงทั้งหมดใน Workspace = **79 ไฟล์** (1 Excel + 13 Audit + 48 Remediation + 17 Existing SRS/Baseline) ทุกไฟล์คงความถูกต้อง 100% ไม่มีการแก้ไขไฟล์ต้นฉบับ*

### 1.11 Document Conventions

#### 1.11.1 Source-of-Truth Priority Hierarchy (ลำดับความน่าเชื่อถือของข้อมูล)

1. **Actual Approved Decision Evidence** *(ปัจจุบัน = 0 รายการ)*
2. **Verified Updated Specification** (`remediation/04_Updated_Specification/` + `06_Critical_Decision_Review/`)
3. **Verified Re-Audit Evidence** (`remediation/05_Re_Audit/09_Finding_Status_Integrity_Audit.md` เป็นแหล่งชี้ขาดสถานะ Findings; `04_Updated_Risk_Register.md` เป็นแหล่งชี้ขาด Residual Risks)
4. **Existing SRS Working Draft** (`documentation/srs/00..12` และ `baseline/`)
5. **Original Core Specification** (ไฟล์ Excel ต้นฉบับ — คง Original IDs 100%)
6. **Audit Findings & Recommendations** (`audit/core-specification/00..12`)
7. **Proposed Options & Design Recommendations** (`remediation/02_Remediation_Design/`, `03_Decision_Register/`)

#### 1.11.2 Requirement Status Definitions

| Status Label | ความหมายตามกฎ Governance |
|---|---|
| **`CONFIRMED`** | ข้อกำหนดมีหลักฐานยืนยันชัดเจนใน Original Core Specification และไม่มีข้อขัดแย้งหรือ Decision เปิดค้างที่ขัดขวางสาระสำคัญ *(หมายเหตุ: `CONFIRMED` สำหรับ Audit Finding หมายถึงจุดแข็ง Baseline — ไม่ถือเป็น Closed Remediation)* |
| **`PROPOSED`** | ข้อเสนอปรับปรุงหรือข้อกำหนดใหม่ที่สังเคราะห์จาก Audit/Remediation เพื่อปิดช่องว่างทางเทคนิค/เอกสาร ยังรอการลงนามรับรองใน Formal Approval |
| **`PENDING BUSINESS DECISION`** | ข้อกำหนดที่พึ่งพาการตัดสินใจจาก Business Owner, Sports Director, Product Owner หรือ DPO (`DEC-BIZ-*`, `DEC-SEC-001/002/004`, `DEC-DB-003/004`) ห้ามถือเป็นข้อสรุป |
| **`PENDING TECHNICAL DECISION`** | ข้อกำหนดที่พึ่งพาการตัดสินใจจาก Solution, Backend, Database หรือ Security Architect (`DEC-TECH-*`, `DEC-DB-001/002/005`, `DEC-SEC-003/005/006`) |
| **`TBD / NEEDS EVIDENCE`** | ข้อมูลหรือเอกสารต้นทางภายนอกยังไม่พบใน Workspace (`SRC-09`, `SRC-10`, `DEC-BIZ-019`) หรือค่าพารามิเตอร์/SLA ยังไม่ถูกกำหนดโดยเจ้าของระบบ |

#### 1.11.3 Requirement ID Preservation & Naming Scheme

- **Original IDs (ห้ามเปลี่ยนหรือลบ 100%):** `FR-01.1`–`FR-12.2` (32), `NFR-01`–`NFR-07` (7), `RULE-01`–`RULE-04` (4), `T01`–`T10` (10), ชื่อ 20 ตารางฐานข้อมูลเดิม, 134 Audit Finding IDs (`SRC-*`, `FRA-*`, `NFRA-*`, `RBA-*`, `DBA-*`, `BRA-*`, `XDA-*`), 20 Risk IDs (`RISK-01`–`RISK-20`), 40 Gap IDs (`GAP-01`–`GAP-40`)
- **Remediation Proposed IDs (คงเดิมจาก `04_Updated_Specification/`):** `FR-13.1`–`FR-16.1` (11), `NFR-08`–`NFR-14` (7), `ROLE-01`–`ROLE-05` (5), `PERM-*` (23), `BR-001`–`BR-008` (8), `T11`–`T30` (20), 5 Proposed Tables, `DEC-*` (36), `CHG-001`–`CHG-108` (108)
- **SRS-Specific IDs (ไม่ชนกับ Source IDs):** `SRS-IF-UI-01..05` (5), `SRS-IF-SW-01..04` (4), `SRS-IF-API-01..05` (5), `SRS-IF-COM-01..03` (3), `SRS-IF-INT-01..04` (4), `SRS-AUTH-01..04` (4), `SRS-AUTHZ-01..05` (5), `SRS-DATA-01..06` (6), `SRS-ERR-01..12` (12), และ `AC-FR-*` / `AC-NFR-*` / `AC-BR-*` / `AC-SEC-*` / `AC-DAT-*` / `AC-IF-*` / `AC-ERR-*` (97 Acceptance Criteria IDs)

---

## 2. OVERALL DESCRIPTION

### 2.1 Product Perspective

ระบบ Central Sports Competition Management System เป็นเว็บแอปพลิเคชันแบบ **Multi-Tenant Customizable Sports Platform** ที่ใช้สถาปัตยกรรม **Path-Based Multi-Tenancy (`/e/:slug`)** บนฐานข้อมูลส่วนกลางชุดเดียว (`PostgreSQL 16` + `Redis 7+`) โดยแยกข้อมูลทุกงานแข่งขันด้วย `event_id` และบังคับใช้ชั้นควบคุมความปลอดภัยฝั่งเซิร์ฟเวอร์ (4-Layer Middleware เดิม + เสนอเสริม Layer 4.5 Object Tenant Guard ใน `DEC-SEC-006`) ระบบรองรับการติดตั้งได้ทั้งแบบ Centralized Portal กลางสำหรับหลายสถาบัน และแบบ Self-Host แยกเครื่องด้วย Docker Compose (`NFR-07`)

### 2.2 System Context

```mermaid
flowchart TD
    PUB["Public / Fan (Mobile PWA - Zero Login)"]
    SK["Scorekeeper (Offline-First Field PWA)"]
    TM["Team Manager (Web Back-Office)"]
    EA["Event Admin (Tenant Back-Office)"]
    SA["Super Admin (Platform Admin + MFA Pending)"]
    OBS["OBS Studio (Broadcast Browser Source)"]

    FE["Frontend Web & PWA (Next.js / React / Dynamic CSS Theme)"]
    BE["Backend REST API & Real-Time Engine (DEC-TECH-001/002)"]
    MW["4.5-Layer Security & Tenant Middleware (DEC-SEC-006)"]
    DB["PostgreSQL 16 (20 Orig + 5 Proposed Tables | DEC-DB-001)"]
    RD["Redis 7+ (Cache, Pub/Sub, Token Version, Rate Limit)"]
    S3["Object Storage (Cloudflare R2 / AWS S3)"]
    EXT_LINE["LINE Messaging API (DEC-TECH-004 | LINE Notify Excluded)"]
    EXT_PUSH["Web Push Services (RFC 8291 VAPID)"]
    EXT_MAIL["Email / SMTP Service (Activation & Reset | DEC-SEC-001)"]

    PUB -->|"HTTPS /e/:slug"| FE
    SK -->|"HTTPS + IndexedDB Sync"| FE
    TM -->|"HTTPS"| FE
    EA -->|"HTTPS"| FE
    SA -->|"HTTPS"| FE
    OBS -->|"HTTPS /obs/overlay/:token"| FE

    FE -->|"REST / WS or SSE"| BE
    BE --> MW
    MW --> DB
    MW --> RD
    BE --> S3
    BE --> EXT_LINE
    BE --> EXT_PUSH
    BE --> EXT_MAIL
```

### 2.3 Product Functions

ระบบประกอบด้วย **12 โมดูลต้นฉบับ (`FR-01.1`–`FR-12.2`, 32 FRs)** และ **4 โมดูลเสนอเพิ่มจากการปิด Audit Gaps & Orphan Permissions (`FR-13.1`–`FR-16.1`, 11 FRs)** รวมทั้งสิ้น **43 Functional Requirements**:

| Module # | ชื่อโมดูล (Module Name) | Origin | Requirement IDs | สรุปหน้าที่หลัก |
|---:|---|---|---|---|
| 1 | Multi-Tenant & Dynamic Theme Studio | Original | `FR-01.1`–`FR-01.3` | สร้าง/โคลนงานกีฬา (`/e/:slug`), ปรับแต่งธีม/แบรนด์/คำเรียกทีม, Auto-Contrast `>= 4.5:1` |
| 2 | CMS ข่าวสารและสื่อ | Original | `FR-02.1`–`FR-02.3` | ข่าว Rich-Text/Scheduled, Live Ticker, แกลเลอรี, หน้าอ่านสาธารณะ |
| 3 | CMS กีฬาและกติกา | Original | `FR-03.1`–`FR-03.2` | ชนิดกีฬา/ระเบียบ PDF, รุ่นกีฬา (`divisions`), Format, อันดับ 3 ร่วม, Tie-breaker |
| 4 | ทีม นักกีฬา และ Digital E-ID | Original | `FR-04.1`–`FR-04.3` | ทีม/คณะ/สี/Entry, ลงทะเบียนนักกีฬาพร้อมโควตา/กันซ้ำ, ออกบัตร E-ID QR |
| 5 | สนาม แผนที่ และตารางแข่งขัน | Original | `FR-05.1`–`FR-05.4` | สนาม/พิกัด/Venue QR, ตารางแข่ง 5 สถานะ + ตรวจชนเวลา, Auto-Scheduler, ค้นหาสาธารณะ |
| 6 | เช็กอินสนามและ Scorekeeper PWA | Original | `FR-06.1`–`FR-06.3` | สแกน QR Check-in, บันทึกคะแนน `>= 44px` (`<= 3 ขั้นตอน`), Offline Queue + Idempotency |
| 7 | Real-Time Live Scoreboard & OBS Overlay | Original | `FR-07.1`–`FR-07.2` | อัปเดตผลสด `<= 1 วินาที` และ OBS Transparent Broadcast Overlay |
| 8 | Bracket อันดับ เหรียญรางวัล และ E-Certificate | Original | `FR-08.1`–`FR-08.4` | Auto-Advance + Bracket Lock/Unlock, Round Robin Standings, Medal Tally, Verified E-Cert |
| 9 | Fan Mode, PR Social Card และ Share | Original | `FR-09.1`–`FR-09.3` | ติดตามทีมโปรด Zero-Login (`localStorage`), สร้าง Social Card PNG, ลิงก์/QR แชร์ |
| 10 | Multi-Channel Notifications | Original | `FR-10.1` | แจ้งเตือนก่อนแข่ง/เปลี่ยนสนาม/ผลออกผ่าน Web Push และ LINE Messaging API |
| 11 | Audit Log & Dispute Workflow | Original | `FR-11.1`–`FR-11.2` | บันทึกประวัติ Append-Only และการยื่นคำร้องทักท้วงผลแข่งของ Team Manager |
| 12 | Authentication, RBAC & Official Reports | Original | `FR-12.1`–`FR-12.2` | JWT + Refresh Token + 4.5-Layer Guard, Export รายงาน PDF/Excel ทางการ |
| 13 | Account, Membership & Event Lifecycle Admin | **Proposed (`GAP-01..05`)** | `FR-13.1`–`FR-13.4` | จัดการบัญชี/Membership แยกขอบเขต Tenant (`DEC-SEC-001`), เปลี่ยน/รีเซ็ตรหัส, มอบหมาย Scorekeeper, วงจรชีวิตงาน |
| 14 | Registration Governance & Manual Bracket | **Proposed (`GAP-06..08, 17`)** | `FR-14.1`–`FR-14.2` | เปิด-ปิดรับสมัครและอนุมัตินักกีฬา (`is_verified`), สร้างสายแข่งและกำหนด Seed/Bye แบบ Manual ใน Phase 1 |
| 15 | Result Approval, Exceptions, Disputes & Cert Revocation | **Proposed (`GAP-11..14, 23, 24`)** | `FR-15.1`–`FR-15.4` | รับรองผล (`submitted → verified → official`), Walkover/Forfeit/DQ/เลื่อนแข่ง, พิจารณาข้อพิพาท, เพิกถอน E-Cert |
| 16 | Platform-Level Reporting | **Proposed (`GAP-26`)** | `FR-16.1` | รายงานภาพรวมระดับแพลตฟอร์มข้ามสถาบันเฉพาะ Super Admin |

### 2.4 User Classes and Characteristics

| Proposed Role ID | Original Role Name (`RBAC!B2:F2`) | ระดับความเชี่ยวชาญและอุปกรณ์ | ลักษณะการใช้งานหลัก |
|---|---|---|---|
| `ROLE-01` | Public / Fan (ผู้ชมทั่วไป) | ผู้ใช้งานทั่วไป ไม่ต้องล็อกอิน · มือถือ `360px–430px` ผ่าน 4G/5G กลางแจ้ง | ดูตารางแข่ง, Live Score, อันดับเหรียญ, แผนที่สนาม, Fan Mode (`localStorage`), ตรวจ E-Cert |
| `ROLE-02` | Scorekeeper (ผู้บันทึกคะแนน) | เจ้าหน้าที่สนาม · มือถือ/แท็บเล็ตกลางแจ้งที่สัญญาณอินเทอร์เน็ตอาจไม่เสถียร | สแกน QR Check-in นักกีฬา (`FR-06.1`), บันทึกคะแนน `<= 3 ขั้นตอน`, ใช้ Offline Queue (`FR-06.3`) |
| `ROLE-03` | Team Manager (ผู้จัดการทีม) | อาจารย์/ตัวแทนคณะหรือสี · Desktop และ Mobile | ลงทะเบียนนักกีฬาทีมตนภายในกำหนดเวลา, ยื่นคำร้องทักท้วงผล (`FR-11.2`), โหลดเกียรติบัตรทีม |
| `ROLE-04` | Event Admin (แอดมินสถาบัน) | ผู้ดูแลระบบงานกีฬาประจำสถาบัน · Desktop เป็นหลัก | ตั้งค่างาน/ธีม/กีฬา/ทีม/สนาม/ตาราง, อนุมัตินักกีฬา, ยืนยัน/ปลดล็อกผล, พิจารณา Dispute, ออก E-Cert |
| `ROLE-05` | Super Admin (แอดมินกลาง) | ผู้ดูแลแพลตฟอร์มส่วนกลาง · Desktop + MFA (`DEC-SEC-004`) | สร้าง/อนุมัติ/ระงับ/โคลนงานกีฬา, จัดการบัญชีระดับแพลตฟอร์ม, ดูรายงานรวมข้ามสถาบัน |
| *Undefined* | `OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน` | ปรากฏใน `Overview!E34:E35` และ `FR-09.2` แต่ยังไม่ถูกจัดเข้า Role Matrix | **`PENDING BUSINESS DECISION` (`DEC-BIZ-012` / `RBA-13`)** |

### 2.5 Operating Environment

ตารางเทคโนโลยีแนะนำจากเอกสารต้นฉบับ (`Overview & Architecture!B26:F29`):

| Layer / Component | Recommended Tech (Original Excel) | Key Libraries (Original Excel) | Architectural Purpose | Relevant Spec |
|---|---|---|---|---|
| Frontend / Mobile-first PWA | Next.js 14+ / React 18+ / TypeScript | Tailwind CSS, Lucide Icons, html2canvas, Service Worker | Responsive PWA, Dynamic Theme Engine, Offline Queue, Social Card Generator | FR-01, FR-06.3, FR-09.2, NFR-01 |
| Backend API & Real-Time Engine | Node.js (NestJS / Express) หรือ Go | Socket.io / WebSocket, SSE, JWT (Argon2), Prisma / TypeORM | REST API, Multi-Tenant Routing (/e/:slug), Live Scoreboard, OBS Overlay, E-ID QR Check-in | FR-06.1, FR-07.1–07.2, FR-12.1, NFR-02 |
| Database, Cache & Messaging | PostgreSQL 16 + Redis 7+ | PostgreSQL JSONB, ACID Transactions, Redis Pub/Sub | Relational Core, Event Settings, Tournament Bracket Trees, Real-time Score Cache & Pub/Sub | 20 DB Tables, NFR-03, NFR-04, NFR-06 |
| Storage & Cloud Infrastructure | Cloudflare R2 / AWS S3 + Docker | AWS SDK, Sharp (บีบอัด WebP <= 2MB), PDFKit / Puppeteer | Object Storage โลโก้ รูปภาพข่าว E-Certificate PDF และ Docker Compose สำหรับติดตั้งใน <= 15 นาที | FR-02.1, FR-04.3, FR-08.4, NFR-07 |

**ข้อสังเกตสำคัญด้านสภาพแวดล้อม (`DEC-TECH-001`, `NFRA-09`, `DEC-BIZ-018`):**
- **Backend Stack ยังไม่เลือกข้อสรุปสุดท้าย (`DEC-TECH-001`):** ต้นฉบับระบุตัวเลือก `Node.js (NestJS/Express) หรือ Go` และ Password Hash `Argon2 หรือ bcrypt` — Solution Architect ต้องเลือก 1 Stack และ 1 Algorithm ก่อนพัฒนา
- **Client Compatibility Matrix (`NFR-12` / `DEC-BIZ-018`):** ยืนยัน Viewport มือถือ `360px–430px` (`NFR-01`) และกล่าวถึง iOS/Android แต่ Version Matrix ขั้นต่ำของ iOS Safari / Android Chrome / Desktop Browser / OBS Studio ยังเป็น `TBD`
- **Clean-Machine Deployment Baseline (`NFR-07` / `NFRA-09`):** ยืนยันเป้าหมายติดตั้งเครื่องเปล่า `<= 15 นาที` แต่สเปก Hardware/Network พื้นฐาน (CPU, RAM, ความเร็วเน็ต, รวมหรือแยกเวลา Pull Docker Image) ยังเป็น `TBD`

### 2.6 Design and Implementation Constraints

1. **Path-Based Multi-Tenancy & Strict Tenant Isolation (`RULE-01`, `NFR-03`):** ทุก Endpoint ระดับงานต้องรับ `:slug` ผ่าน Middleware เพื่อแปลงเป็น `resolved_event_id` ห้ามรับ `event_id` ตรงจาก Request Body; การบังคับระดับ DB สำหรับ 7 ตารางลูกรอ `DEC-DB-001` (CRITICAL)
2. **Real-Time Computed Aggregates (`RULE-02` — `CONFIRMED`):** ตารางเหรียญและตารางคะแนนต้องคำนวณจาก `placements` และ `match_entries` ห้ามเก็บยอดรวมซ้ำซ้อนในตาราง `teams`
3. **Offline-First & Optimistic Concurrency (`RULE-04`, `NFR-04`):** Scorekeeper PWA ต้องรองรับ IndexedDB Queue + `client_request_id` + `version` (นโยบาย Conflict รอ `DEC-TECH-003`)
4. **PDPA Legal Compliance (`NFR-10`, `DEC-BIZ-014`):** ข้อมูลส่วนบุคคล (`athletes`: ชื่อ, รหัสนักศึกษา, รูปถ่าย; `users`: อีเมล; `audit_logs`: IP) ต้องมี Consent, Public Field Whitelist และกลไก Retention/Anonymization
5. **External Service Constraints (`SRC-07`, `DEC-TECH-004`):** ห้ามใช้ LINE Notify (ยุติบริการแล้ว); LINE Messaging API มีข้อจำกัดโควตา OA และ Web Push บน iOS Safari จำเป็นต้องติดตั้งเป็น PWA บน Home Screen ก่อน
6. **Phase Dependency Constraint (`XDA-01`, `DEC-BIZ-015`):** ใน Excel ต้นฉบับพบความย้อนแย้งที่งาน Phase 1 (`FR-03.2`, `FR-08.1`, `FR-12.1`) พึ่งพาฟีเจอร์ Phase 3 (`FR-05.3`, `FR-08.2`, `FR-11.1`) ต้องได้รับอนุมัติแผนปรับ Phase Re-Alignment ก่อนวางแผนพัฒนา
7. **Governance Constraint:** ห้ามเปลี่ยน/ลบ Original IDs และห้ามลงมือพัฒนาข้อกำหนดที่ติด `PENDING DECISION` ก่อนได้รับ Approval Evidence

### 2.7 Assumptions

*(รายละเอียดจำแนกตามสถานะ Confirmed / Proposed / Pending Confirmation อยู่ใน Section 14)*
1. อุปกรณ์ Scorekeeper หน้าสนามรองรับกล้อง QR Code, Service Worker และ IndexedDB (`TBC` — รอ `DEC-BIZ-018`)
2. เขตเวลาเริ่มต้นของระบบคือ `Asia/Bangkok (UTC+7)` และวันที่บนเกียรติบัตรแสดง พ.ศ. (`TBC` — รอ `DEC-BIZ-018`)
3. สถาบันและเจ้าหน้าที่งานกีฬามีอีเมลใช้งานจริงสำหรับรับ Activation/Password Reset Link หากเลือก `DEC-SEC-001` Option A (`TBC`)
4. สถาบันมีงบประมาณและโควตา LINE Official Account เพียงพอสำหรับจำนวนผู้ติดตาม (`TBC` — รอ `DEC-TECH-004`)

### 2.8 Dependencies

| Dependency Type | รายการความพึ่งพา (Dependency) | ผลกระทบหากยังไม่พร้อม | Decision / Ref |
|---|---|---|---|
| **Critical Governance (Tier 1)** | อนุมัติ 4 Critical Decisions: `DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-007` → `DEC-BIZ-009` | บล็อก SRS Baseline และไม่สามารถล็อก DB Schema, Auth Boundary และ Result/Cascade Engine | `BLK-01`–`BLK-04` |
| **Business & Domain Policies (Tier 2)** | อนุมัติ 32 Remaining Decisions (กติกากีฬา, PDPA, SLA/Capacity, Phase Re-Alignment, ADRs) | ไม่สามารถสรุปค่า `TBD` และ Acceptance Criteria เชิงตัวเลขได้ | `BLK-06`–`BLK-10` |
| **External Source Evidence** | ส่งมอบเอกสารต้นทาง `A-F*`, `B-F*`, `A-D*`, `C06`, `B-Scope` หรือลงนาม Waiver | Backward Traceability = `0%` และชี้ขาดรหัส `B-F09` ซ้ำไม่ได้ | `BLK-05` (`DEC-BIZ-019`) |
| **External Infrastructure & Services** | PostgreSQL 16, Redis 7+, Cloudflare R2/AWS S3, LINE Messaging API OA, SMTP/Email Provider, HTTPS/TLS Certs | กระทบการอัปโหลดสื่อ, แจ้งเตือน, รีเซ็ตรหัสผ่าน และความพร้อมใช้งาน | `SRS-IF-SW-*`, `SRS-IF-INT-*` |

### 2.9 System Limitations

1. **Zero-Login Fan Mode (`FR-09.1`):** การติดตามทีมโปรดด้วย `localStorage` ผูกกับเบราว์เซอร์และอุปกรณ์เดิมเท่านั้น หากล้างแคชหรือเปลี่ยนเครื่องข้อมูลจะไม่ตามไป (เว้นแต่ผูกกับการสมัคร Push/LINE ตาม `DEC-BIZ-013`)
2. **Offline Scope Limitation (`FR-06.3`):** โหมดออฟไลน์รองรับการเข้าคิวบันทึกผลคะแนนของ Scorekeeper เฉพาะข้อมูลที่โหลดล่วงหน้าไว้แล้ว ไม่รองรับการอัปเดตตารางเหรียญสดหรือยืนยันสิทธิ์นักกีฬาที่เพิ่งเพิ่มใหม่ขณะเครื่องออฟไลน์
3. **iOS Web Push Limitation (`NFR-12`, `NFR-14`):** อุปกรณ์ iOS รองรับ Web Push เฉพาะเมื่อผู้ใช้เพิ่มเว็บไซต์เป็น PWA บนหน้าจอโฮม (Add to Home Screen) บน iOS 16.4+
4. **Incomplete Source Baseline (`SRC-09`, `SRC-10`, `NFRA-09`):** เอกสารนี้ไม่สามารถยืนยันความสอดคล้องกับเอกสารต้นทางภายนอกที่ `NOT FOUND` และไม่สามารถรับรองตัวเลข SLA/Capacity/RPO/RTO ที่ยังไม่ผ่านการอนุมัติจากเจ้าของระบบได้

---

## 3. SYSTEM USERS AND ROLES

### 3.1 User Role Catalog

> **Baseline vs Proposed Governance:** ชื่อ 5 บทบาทหลัก (`RBAC!B2:F2`) และสถาปัตยกรรม 4-Layer Server Middleware (`RBAC!A16:D20`, `RBA-20` = `CONFIRMED` Baseline Non-Defect) ได้รับการยืนยันจากต้นฉบับ ส่วนรหัส `ROLE-01`–`ROLE-05`, การแตกสิทธิ์ 23 `PERM-*`, การเสริม Layer 4.5 และขอบเขตของ 3 กลุ่มผู้ใช้ที่ยังไม่ได้นิยาม (`OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน`) มีสถานะ **`PROPOSED` / `PENDING DECISION`**

| Proposed Role ID | Original Role Name (`RBAC!B2:F2`) | DB Representation | Permission Level Scope | Open Decisions | Status | Change Ref |
|---|---|---|---|---|---|---|
| `ROLE-01` | Public / Fan (ผู้ชมทั่วไป) | Unauthenticated | Event-level (Public Read-only) | `DEC-BIZ-014` (Public E-Cert & PII) | **PENDING BUSINESS DECISION** | `CHG-058` |
| `ROLE-02` | Scorekeeper (ผู้บันทึกคะแนน) | `event_memberships.role='scorekeeper'` + `scorekeeper_assignments` | Event + Resource-level (Assigned `sport_id`; Match-level รอ `DEC-BIZ-010`) | `DEC-BIZ-010` | **PENDING BUSINESS DECISION** | `CHG-058` |
| `ROLE-03` | Team Manager (ผู้จัดการทีม) | `event_memberships.role='team_manager'` + `team_id` | Event + Resource-level (Own `team_id`) | `DEC-BIZ-005` (Multi-team), `DEC-BIZ-013` (Theme preview) | **PENDING BUSINESS DECISION** | `CHG-058` |
| `ROLE-04` | Event Admin (แอดมินสถาบัน) | `event_memberships.role='event_admin'` | Event-level (Single Tenant `event_id`) | **`DEC-SEC-001` (CRITICAL `RBA-08`)**, `DEC-BIZ-008` (Maker-Checker) | **PENDING BUSINESS DECISION** | `CHG-058` |
| `ROLE-05` | Super Admin (แอดมินกลาง) | `users.is_super_admin=true` | System-level (Platform-wide) | `DEC-SEC-002` (`RBA-06` Break-Glass), `DEC-SEC-004` (MFA) | **PENDING BUSINESS DECISION** | `CHG-058` |
| *Undefined* | `OBS Crew`, `ฝ่าย PR`, `ผู้บริหารสถาบัน` | `TBD` | `TBD` | `DEC-BIZ-012` (`RBA-13`) | **PENDING BUSINESS DECISION** | `CHG-058` |

### 3.2 Role Definitions

1. **`ROLE-01` — Public / Fan (ผู้ชมทั่วไป):** บุคคลภายนอก นักเรียน นักศึกษา หรือผู้ชมที่เข้าถึงหน้าเว็บไซต์สาธารณะ `/e/:slug` โดยไม่ต้องเข้าสู่ระบบ สามารถดูข่าวสาร ตารางแข่ง ผลสด ตารางเหรียญ แผนที่สนาม ใช้ Fan Mode (`localStorage`) และตรวจสอบความถูกต้องของเกียรติบัตรผ่าน `verify_code` (ภายใต้กฎ PDPA ใน `DEC-BIZ-014`)
2. **`ROLE-02` — Scorekeeper (ผู้บันทึกคะแนน):** เจ้าหน้าที่ปฏิบัติงานหน้าสนามที่ได้รับมอบหมายเฉพาะชนิดกีฬา (`scorekeeper_assignments`) ภายในงานที่กำหนด สามารถสแกน E-ID Check-in และบันทึกคะแนนแมตช์ที่ยังไม่ถูกล็อก (`!is_locked`) ทั้ง Online และ Offline PWA
3. **`ROLE-03` — Team Manager (ผู้จัดการทีม):** ตัวแทนคณะ/สี/สถาบันที่ผูกกับ `event_memberships.team_id` สามารถจัดการรายชื่อนักกีฬาทีมตนภายในกรอบเวลารับสมัคร ยื่นคำร้องทักท้วงผลแข่งที่ทีมตนแข่งขัน (`PERM-DSP-01`) และดาวน์โหลดเกียรติบัตรของทีมตน (`PERM-CRT-01`)
4. **`ROLE-04` — Event Admin (แอดมินสถาบัน):** ผู้บริหารจัดการงานกีฬาประจำ 1 Tenant (`event_id`) มีสิทธิ์ควบคุมการตั้งค่างาน ธีม ข่าวสาร กีฬา ทีม อนุมัตินักกีฬา สนาม ตารางแข่ง ยืนยัน/ปลดล็อกผล พิจารณา Dispute ออก/เพิกถอน E-Cert และบริหารสิทธิ์เจ้าหน้าที่เฉพาะภายในงานตน (ภายใต้ขอบเขตบัญชี `DEC-SEC-001`)
5. **`ROLE-05` — Super Admin (แอดมินกลาง):** ผู้ดูแลแพลตฟอร์มระดับระบบ มีสิทธิ์สร้าง/อนุมัติ/โคลน/ระงับ/จัดเก็บงานกีฬา จัดการบัญชี Event Admin ระดับแพลตฟอร์ม ดู Audit Log และรายงานรวมทุกสถาบัน (สิทธิ์เขียนข้อมูลการแข่งขันในงานรอ `DEC-SEC-002`)

### 3.3 Role Responsibilities

| Role | ความรับผิดชอบหลัก (Core Responsibilities) | ข้อห้ามและขอบเขตจำกัด (Explicit Restrictions) |
|---|---|---|
| `ROLE-01` | รับชมข้อมูลสาธารณะ, ติดตามทีมโปรด, ตรวจสอบ E-Cert | ห้ามเข้าถึงข้อมูล Draft/Private/PII (`student_code`), ห้ามเขียนข้อมูลใดๆ เว้นแต่สมัครรับแจ้งเตือน (`FR-10.1`) |
| `ROLE-02` | เช็กอินนักกีฬาหน้าสนาม, บันทึกและส่งผลคะแนนตามกติกา | ห้ามแก้ผลข้ามชนิดกีฬาที่ไม่ได้รับมอบหมาย, ห้ามแก้ผลที่ `next_match_id` เริ่ม/จบแล้ว (`RULE-03`), ห้ามยืนยันผล `official` เอง *(ตาม `DEC-BIZ-007` Option A)* |
| `ROLE-03` | ลงทะเบียนนักกีฬาทีมตน, ยื่นคำร้องทักท้วงพร้อมหลักฐาน, โหลด E-Cert ทีม | ห้ามแก้ไขนักกีฬาหลังปิดรับสมัคร, ห้ามอนุมัติ `is_verified` เอง, ห้ามเข้าถึงข้อมูลทีมอื่น |
| `ROLE-04` | บริหารจัดการงานแข่งขันตลอดวงจรใน `event_id` ตนเอง, รับรอง/ปลดล็อกผลพร้อมเหตุผล, ตัดสิน Dispute | ห้ามเข้าถึงข้อมูลงานอื่น (Cross-Tenant), ห้ามแก้รหัส/ระงับบัญชีกลางที่มีสิทธิ์ในงานอื่น (`DEC-SEC-001`) |
| `ROLE-05` | บริหาร Tenant Lifecycle ระดับแพลตฟอร์ม, จัดการบัญชี Event Admin, กำกับดูแลรายงานรวม | ห้ามแก้ไขผลแข่งโดยไม่มี Break-Glass & Audit Reason (`DEC-SEC-002`), บังคับใช้ MFA (`DEC-SEC-004`) |

### 3.4 Permission Scope & Full RBAC Permission Matrix

#### 3.4.1 แยกสิทธิ์ 3 ระดับ (System-Level, Event-Level, Resource-Level)

1. **System-Level Permissions (ระดับแพลตฟอร์ม / ตนเอง):** `PERM-EVT-01` (Event Lifecycle), `PERM-PLT-01` (Platform Reports), `PERM-ACC-03` (Global User Provisioning), `PERM-ACC-01` (Self Account Management), `PERM-AUD-01` (Platform Audit Read — R5)
2. **Event-Level Permissions (ระดับงานแข่งขัน — Scoped by `resolved_event_id`):** `PERM-PUB-01`, `PERM-EVT-02`, `PERM-CMS-01`, `PERM-TEAM-01`, `PERM-ATH-02`, `PERM-EID-01`, `PERM-SCH-01`, `PERM-OBS-01`, `PERM-MAT-03`, `PERM-DSP-02`, `PERM-PLC-01`, `PERM-ACC-02`, `PERM-AUD-01` (Event Audit Read — R4)
3. **Resource-Level Permissions (ระดับทีม/ชนิดกีฬา/แมตช์/โทเค็นเฉพาะรายการ):** `PERM-ATH-01` (Own `team_id` + Registration Window), `PERM-MAT-01` (Assigned `sport_id`), `PERM-MAT-02` (Assigned `sport_id` + `!is_locked`), `PERM-DSP-01` (Own `team_id` in target match), `PERM-CRT-01` (Own `team_id`), `PERM-CRT-02` (Valid `verify_code` + PDPA Whitelist)

#### 3.4.2 Consolidated Granular RBAC Permission Matrix (23 Permissions — `PROPOSED` / `PENDING DECISION`)

> *แก้ความขัดแย้งเดิม 3 จุดจาก Audit (`RBA-02` Dispute Guard, `RBA-03` Team Manager E-Cert Guard, `RBA-04` Self Password Guard — สถานะ `RESOLVED` รอ Sign-Off) และแยกขอบเขตแก้ `RBA-08` (CRITICAL — รอ `DEC-SEC-001`)*

| Perm ID | Permission Level | Original RBAC Row | Resource | Action | Scope / Condition | R1 | R2 | R3 | R4 | R5 | Endpoint Guard (`PROPOSED`) | Related FR | Status | Change Ref |
|---|---|---|---|---|---|---:|---:|---:|---:|---:|---|---|---|---|
| `PERM-PUB-01` | Event / Resource | Row 3, 6, 8 | `public_event_data` | `read` | `is_public=true` & `active\|archived` | ✓ | ✓ | ✓ | ✓ | ✓ | `L2 + requirePublicReadable` | `FR-02.3, 05.4, 07.1, 09.1, 09.3` | PROPOSED | `CHG-059` |
| `PERM-EVT-01` | **System-level** | Row 4 | `events` | `create\|approve\|clone\|suspend\|archive` | Platform-wide | ✗ | ✗ | ✗ | ✗ | ✓ | `L1 + requireSuperAdmin` | `FR-01.1, FR-13.4` | PENDING BUSINESS DECISION (`DEC-BIZ-010`) | `CHG-059` |
| `PERM-PLT-01` | **System-level** | Row 10 | `platform_reports` | `read\|export` | Platform-wide | ✗ | ✗ | ✗ | ✗ | ✓ | `L1 + requireSuperAdmin` | `FR-16.1` | PROPOSED (`DEC-BIZ-013`) | `CHG-065` |
| `PERM-ACC-01` | **System-level (Self)** | Row 11 *(แก้ RBA-04)* | `self_account` | `change_password\|logout_all` | `target_user_id == req.user.id` | ✗ | ✓ | ✓ | ✓ | ✓ | `L1 + requireSelf` | `FR-12.1, FR-13.2` | PROPOSED (`DEC-SEC-004`) | `CHG-066` |
| `PERM-ACC-03` | **System-level** | Row 11 | `event_admin_accounts / global_users` | `create\|suspend_global` | Platform-wide | ✗ | ✗ | ✗ | ✗ | ✓ | `L1 + requireSuperAdmin` | `FR-13.1` | PROPOSED (`DEC-SEC-001`) | `CHG-067` |
| `PERM-EVT-02` | **Event-level** | Row 5 | `event_theme_settings` | `read\|update` | Own `event_id` | ✗ | ✗ | *(DEC-BIZ-013)* | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin'])` | `FR-01.2, FR-01.3` | PENDING BUSINESS DECISION (`DEC-BIZ-013`) | `CHG-060` |
| `PERM-CMS-01` | **Event-level** | Row 6 | `news / media / sports / divisions` | `create\|update\|publish\|delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-02.1, 02.2, 03.1, 03.2` | PROPOSED (`DEC-SEC-002`) | `CHG-059` |
| `PERM-TEAM-01` | **Event-level** | Row 7 | `teams / entries / seeds` | `create\|update\|delete` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-04.1, FR-14.2` | PROPOSED (`DEC-SEC-002`) | `CHG-059` |
| `PERM-ATH-02` | **Event-level** | Row 7 | `athletes` | `approve\|reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-14.1` | PROPOSED (`DEC-BIZ-005`) | `CHG-061` |
| `PERM-EID-01` | **Event-level** | Row 7 | `athlete_eid` | `issue\|revoke\|reissue` | Own `event_id` (`is_verified=true`) | ✗ | ✗ | *(DEC-BIZ-012)* | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-04.3` | PENDING BUSINESS DECISION (`DEC-BIZ-012`) | `CHG-061` |
| `PERM-SCH-01` | **Event-level** | Row 8 | `venues / matches / schedule` | `create\|update\|reschedule\|cancel` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-05.1, 05.2, 05.3, 15.2` | PROPOSED (`DEC-BIZ-006`) | `CHG-059` |
| `PERM-OBS-01` | **Event-level** | Row 3, 9 | `obs_overlay_token` | `create\|rotate\|revoke` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-07.2` | PENDING BUSINESS DECISION (`DEC-BIZ-012`, `DEC-SEC-005`) | `CHG-062` |
| `PERM-MAT-03` | **Event-level** | Row 9 | `match_results` | `verify\|certify\|unlock` | Own `event_id` (+ audit reason) | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + checkSoD + L4.5` | `FR-08.1, FR-15.1, FR-15.2` | PENDING BUSINESS DECISION (**`DEC-BIZ-007/009`**, `008`) | `CHG-063` |
| `PERM-DSP-02` | **Event-level** | Row 9, 11 | `disputes` | `review\|resolve\|reject` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-15.3` | PENDING BUSINESS DECISION (`DEC-BIZ-011`) | `CHG-064` |
| `PERM-PLC-01` | **Event-level** | Row 10 | `placements / certificates / export` | `create\|issue\|revoke\|export` | Own `event_id` | ✗ | ✗ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin']) + L4.5` | `FR-08.3, 08.4, 12.2, 15.4` | PROPOSED (`DEC-BIZ-004/009`) | `CHG-065` |
| `PERM-ACC-02` | **Event-level** | Row 11 *(แก้ RBA-08)* | `event_memberships / scorekeeper_assignments` | `create\|update\|deactivate` | Own `event_id` (ห้ามแก้ Global Credential ข้ามงาน) | ✗ | ✗ | ✗ | ✓ | ✓ | `L1 + L2 + L3(['event_admin']) + enforceTenantMembershipBoundary` | `FR-13.1, FR-13.3` | PENDING BUSINESS DECISION (**`DEC-SEC-001` CRITICAL**) | `CHG-067` |
| `PERM-AUD-01` | **System / Event-level** | Row 11 | `audit_logs` | `read_event\|read_platform` | Own `event_id` (R4) / All (R5) | ✗ | ✗ | ✗ | ✓ (งานตน) | ✓ (ทั้งหมด) | `L1 + L2 + L3(['event_admin'])` หรือ `requireSuperAdmin` | `FR-11.1` | PROPOSED (`DEC-BIZ-015`) | `CHG-068` |
| `PERM-ATH-01` | **Resource-level (Team)** | Row 7 | `athletes / entry_athletes` | `create\|update` | Own `team_id` & before reg close | ✗ | ✗ | ✓ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin','team_manager']) + checkTeamScope + checkRegWindow` | `FR-04.2` | PENDING BUSINESS DECISION (`DEC-BIZ-005`) | `CHG-061` |
| `PERM-MAT-01` | **Resource-level (Sport)** | Row 9 | `match_rosters` | `checkin` | Assigned `sport_id` & `event_id` | ✗ | ✓ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin','scorekeeper']) + checkSportScope + L4.5` | `FR-06.1` | PROPOSED (`DEC-BIZ-010`) | `CHG-063` |
| `PERM-MAT-02` | **Resource-level (Sport/Match)** | Row 9 | `match_results` | `submit\|update_unlocked` | Assigned `sport_id` & `!is_locked` | ✗ | ✓ | ✗ | ✓ | *(DEC-SEC-002)* | `L1 + L2 + L3(['event_admin','scorekeeper']) + checkSportScope + checkBracketLock + L4.5` | `FR-06.2, FR-06.3, FR-15.1` | PROPOSED (**`DEC-BIZ-007`**) | `CHG-063` |
| `PERM-DSP-01` | **Resource-level (Team/Match)** | Row 9 *(แก้ RBA-02)* | `disputes` | `create\|read_own` | Own `team_id` participating in target match | ✗ | ✗ | ✓ | ✓ | ✗ | `L1 + L2 + L3(['team_manager']) + checkTeamScope + verifyMatchParticipant` | `FR-11.2` | PROPOSED (`DEC-BIZ-011`) | `CHG-064` |
| `PERM-CRT-01` | **Resource-level (Team)** | Row 10 *(แก้ RBA-03)* | `certificates` | `download_team` | Own `team_id` | ✗ | ✗ | ✓ | ✓ | ✗ | `L1 + L2 + L3(['event_admin','team_manager']) + checkTeamScope` | `FR-08.4` | PROPOSED (`DEC-BIZ-014`) | `CHG-065` |
| `PERM-CRT-02` | **Resource-level (Token)** | Row 10 *(แก้ RBA-07)* | `certificates` | `verify_public\|download_self` | Valid `verify_code` (+ PDPA rule) | ✓*(DEC)* | ✓ | ✓ | ✓ | ✓ | `L2 + rateLimit + verifyCodeGuard(DEC-BIZ-014)` | `FR-08.4, FR-15.4` | PENDING BUSINESS DECISION (`DEC-BIZ-014`, `DEC-SEC-005`) | `CHG-065` |

#### 3.4.3 Original Excel RBAC Feature Matrix Reference (`RBAC!A3:G11` — Preserved Verbatim for Audit Traceability)

| Excel Row | Feature / Module (Original) | Public / Fan | Scorekeeper | Team Manager | Event Admin | Super Admin | Original Server Guard (Pre-Remediation) |
|---|---|---|---|---|---|---|---|
| Row 3 | ดูข้อมูลสาธารณะ / แผนที่ / Live Score / OBS | ดูได้ (เฉพาะงานที่เปิดสาธารณะ) | ดูได้ทั้งหมดในงาน | ดูได้ทั้งหมดในงาน | ดูได้ทั้งหมดในงาน | ดูได้ทั้งแพลตฟอร์ม | Public Endpoint (resolveEventFromSlug) |
| Row 4 | จัดการงานสถาบัน (เปิด/ระงับงาน, โคลนงาน) | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | จัดการได้ทั้งแพลตฟอร์ม | authenticateJWT + requireSuperAdmin |
| Row 5 | ตั้งค่างานและ Theme Studio (/e/:slug) | ไม่มีสิทธิ์ | ไม่มีสิทธิ์ | ดูตัวอย่างธีม | จัดการได้เฉพาะงานตน | จัดการได้ทุกงาน | authenticateJWT + resolveEvent + authorizeEventRole(['event_admin']) |
| Row 6 | CMS ข่าวสาร แกลเลอรี และข้อมูลกีฬา | อ่านได้อย่างเดียว | อ่านได้อย่างเดียว | อ่านได้อย่างเดียว | สร้าง/แก้ไข/เผยแพร่/ลบ | จัดการได้ทุกงาน | authenticateJWT + resolveEvent + authorizeEventRole(['event_admin']) |
| Row 7 | ลงทะเบียนทีมและนักกีฬา / ออก E-ID | ดูรายชื่อทีมสาธารณะ | ไม่มีสิทธิ์ | ส่ง/แก้ไขรายชื่อนักกีฬาทีมตนก่อนปิดรับ | อนุมัติ/จัดการทุกทีม | ดู/จัดการได้ทุกงาน | authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','team_manager']) + checkTeamScope |
| Row 8 | จัดตารางแข่ง สนาม และ Auto-Schedule | ดูตารางและแผนที่ | ดูเฉพาะกีฬาที่รับผิดชอบ | ดูตารางทีมตนเอง | สร้าง/แก้ไข/Auto-Schedule/ตรวจชน | จัดการได้ทุกงาน | authenticateJWT + resolveEvent + authorizeEventRole(['event_admin']) |
| Row 9 | สแกนเช็กอิน E-ID และรายงานผลสด (PWA) | ดู Live Score | สแกนเช็กอิน + กรอกผลเฉพาะกีฬาที่ได้รับมอบหมาย | ดูผล + กด Dispute ทักท้วงผล | กรอก/ยืนยัน/ปลดล็อกผลย้อนหลัง | ดู Audit Log ทั้งระบบ | authenticateJWT + resolveEvent + authorizeEventRole(['event_admin','scorekeeper']) + checkSportScope |
| Row 10 | ประกาศอันดับ เหรียญ E-Cert และ Export PDF | ดูเหรียญ + โหลด E-Cert ตน | ไม่มีสิทธิ์ | โหลด E-Cert ทีมตน | ประกาศอันดับ + ออก E-Cert + Export | ดูรายงานรวมทั้งแพลตฟอร์ม | authenticateJWT + resolveEvent + authorizeEventRole(['event_admin']) |
| Row 11 | ดู Audit Log และจัดการบัญชีในงาน | ไม่มีสิทธิ์ | แก้รหัสผ่านตนเอง | ดูประวัติทักท้วงทีมตน | สร้างบัญชี Scorekeeper/Manager + ดู Audit Log งานตน | สร้าง Event Admin + ดู Audit Log ทั้งระบบ | authenticateJWT + resolveEvent + authorizeEventRole(['event_admin']) |

### 3.5 Event-level Access Control

#### 3.5.1 4.5-Layer Security Middleware Architecture (Preserved L1–L4 + Proposed L4.5)

| Layer | Middleware Name | Enforcement Specification | Origin / Status | Change Ref |
|---|---|---|---|---|
| **Layer 1** | `authenticateJWT` + `requireActiveUser` | ตรวจ JWT Access Token (15–30 นาที, `CONFIRMED`) + ตรวจ `users.is_active = true` (`RBA-09`) + ตรวจ Refresh Token (`revoked_at` & Rotation `DEC-SEC-003`) | Original L1 (`CONFIRMED`) + Active/Rotation Enhancement (`PENDING TECHNICAL DECISION`) | `CHG-069` |
| **Layer 2** | `resolveEventFromSlug` + `checkEventLifecycle` | แปลง URL `:slug` เป็น `resolved_event_id` จากฐานข้อมูล (ห้ามเชื่อ `event_id` จาก Request Body) + บังคับ Access Matrix ตาม `events.status` × `is_public` (`RBA-15`, `DEC-BIZ-010`) | Original L2 (`CONFIRMED`) + Lifecycle Gate (`PENDING BUSINESS DECISION`) | `CHG-069` |
| **Layer 3** | `authorizeEventRole` | ตรวจ `event_memberships(user_id, event_id, role, is_active=true)`; พฤติกรรม Super Admin bypass รอ `DEC-SEC-002` (`RBA-06`) | Original L3 (`CONFIRMED`) + Membership Active & SoD (`PENDING BUSINESS DECISION`) | `CHG-069` |
| **Layer 4** | `checkSportScope` / `checkTeamScope` | ตรวจ `scorekeeper_assignments` (กีฬาที่มอบหมาย) หรือ `event_memberships.team_id` (ทีมตนเอง) และความเป็นคู่แข่งในแมตช์ | Original L4 (`CONFIRMED`; Sport vs Match Granularity รอ `DEC-BIZ-010`) | `CHG-069` |
| **Layer 4.5** *(NEW)* | `verifyObjectTenant` (Repository Guard) | บังคับ `WHERE event_id = :resolved_event_id` อัตโนมัติใน Repository Layer ควบคู่ Composite Tenant FK / PostgreSQL RLS (`DEC-DB-001`, `DEC-SEC-006`) | **PROPOSED** (`PENDING TECHNICAL DECISION`) | `CHG-070` |

#### 3.5.2 Event Lifecycle × Visibility Access Matrix (`PROPOSED` — Pending `DEC-BIZ-010`)

| `events.status` | `is_public` | Public / Fan (`R1`) | Scorekeeper (`R2`) | Team Manager (`R3`) | Event Admin (`R4`) | Super Admin (`R5`) |
|---|:---:|---|---|---|---|---|
| `draft` | `false` | 404 (Denied) | 403 (Denied) | 403 (Denied) | Read/Write Setup | Full Control |
| `pending` | `false` | 404 (Denied) | 403 (Denied) | 403 (Denied) | Read Setup (Await Approve) | Approve / Reject |
| `active` | `true` | Read Public Data | Check-in & Score (Scoped) | Register (Window) / Dispute / Cert | Full Event Control | Platform + (`DEC-SEC-002`) |
| `active` | `false` | 404/403 (Private) | Check-in & Score (Scoped) | Register (Window) / Dispute / Cert | Full Event Control | Platform + (`DEC-SEC-002`) |
| `suspended` | any | 403/503 Maintenance Notice | 403 (Blocked) | 403 (Blocked) | Read-Only (Appeal/Fix) | Unsuspend / Archive |
| `archived` | `true` | Read-Only Historical | Read-Only | Read-Only / Cert Download | Read-Only / Export | Read-Only / Unarchive (Audited) |
| `archived` | `false` | 404 (Denied) | Read-Only | Read-Only | Read-Only / Export | Read-Only |

### 3.6 User Account Management

- **Global Shared Identity Model vs Tenant Boundary (`DEC-SEC-001` — CRITICAL / `RBA-08`):** ตาราง `users` ในสเปกต้นฉบับออกแบบเป็นบัญชีกลางที่ผู้ใช้ 1 คนสามารถถือสิทธิ์ได้หลายงานผ่าน `event_memberships` (`Database!F5`) แต่ `RBAC!E11` ระบุให้ Event Admin "สร้าง/จัดการบัญชีในงานตน" โดยไม่ได้จำกัดสิทธิ์บนตารางกลาง `users` ทำให้เกิดความเสี่ยง Cross-Tenant Account Takeover (`RISK-02`, Score 15)
- **3 ทางเลือกที่รอ Decision Owners (`Security Architect & Business Owner`) ใน `remediation/06_Critical_Decision_Review/02_DEC-SEC-001_Event_Admin_Permissions.md`:**
  - **Option A *(Proposed Recommended)*:** คง Global `users` + บังคับ Tenant Membership Boundary (Event Admin เชิญ/ผูก/ปิด `event_memberships.is_active` ในงานตนเท่านั้น; ผู้ใช้ตั้ง/รีเซ็ตรหัสเองผ่าน One-Time Activation/Reset Link; ห้าม Event Admin แก้ `password_hash`/`email`/`users.is_active` ของบัญชีข้ามงาน)
  - **Option B:** แปลง `users` เป็น Strictly Tenant-Scoped (`UNIQUE(event_id, username)`) — ขัดกับ `Database!F5`
  - **Option C:** Centralized Provisioning Only (Super Admin สร้างบัญชีทั้งหมด — คอขวดวันแข่งขัน)
- **Self-Service Account Security (`FR-13.2`, `PERM-ACC-01`):** ผู้ใช้ทุกบทบาทที่ล็อกอินได้ต้องเปลี่ยนรหัสผ่านตนเองและเพิกถอน Refresh Tokens เดิมทั้งหมดได้ (`DEC-SEC-004`)

### 3.7 Role Assignment and Revocation

1. **Super Admin (`PERM-ACC-03`):** สร้างบัญชีระดับแพลตฟอร์ม, แต่งตั้ง `event_admin` ประจำงานกีฬา และระงับบัญชีระดับระบบ (`users.is_active = false`) พร้อมบันทึก `audit_logs`
2. **Event Admin (`PERM-ACC-02`):** เพิ่ม/แก้ไข/ปิดใช้งาน `event_memberships` (`team_manager`, `scorekeeper`) ภายใน `event_id` ตนเอง, กำหนด `event_memberships.team_id` (บังคับ `NOT NULL` เมื่อ `role = 'team_manager'`), และมอบหมาย/ถอดถอนชนิดกีฬาให้ Scorekeeper ใน `scorekeeper_assignments` (`FR-13.3`)
3. **Immediate Revocation (`SRS-AUTH-02`, `RBA-09`):** เมื่อมีการปิด `users.is_active = false` หรือ `event_memberships.is_active = false` หรือถอดถอน `scorekeeper_assignments` สิทธิ์ต้องถูกระงับทันทีใน Request ถัดไปโดยไม่รอ Access Token หมดอายุ 15–30 นาที (`DEC-SEC-003`)
4. **Multi-Role Policy (`RBA-11`, `DEC-BIZ-005`):** ต้นฉบับกำหนด `UNIQUE(user_id, event_id)` บน `event_memberships` (1 คน 1 บทบาทต่อ 1 งาน) — การขยายให้ผู้จัดการทีมดูแลหลายทีมหรือถือหลายบทบาทในงานเดียวรอการตัดสินใจใน `DEC-BIZ-005`

### 3.8 Authentication Requirements

#### SRS-AUTH-01: JWT Access & HttpOnly Refresh Token Authentication

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-01` |
| **Requirement Name** | JWT Access & HttpOnly Refresh Token Authentication |
| **Description** | ยืนยันตัวตนด้วย JWT Access Token (อายุ 15–30 นาที — `CONFIRMED` จาก `RBAC!C16`) + Refresh Token ใน HttpOnly Cookie เก็บค่า Hash ใน `refresh_tokens` พร้อม Refresh Rotation, Reuse Detection และ CSRF Protection (`DEC-SEC-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-12.1, RBAC!C16, NFR-03 (`CHG-031`, `CHG-069`) |
| **Related Decisions** | DEC-SEC-003, DEC-TECH-001 |
| **Related Audit Findings** | FRA-36, RBA-17, DBA-17 |
| **Acceptance Criteria Ref** | AC-SEC-01 (`T06`) |

#### SRS-AUTH-02: Active Account & Membership Enforcement

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-02` |
| **Requirement Name** | Active Account & Membership Enforcement |
| **Description** | Layer 1 ต้องตรวจ `users.is_active = true` และ Layer 3 ต้องตรวจ `event_memberships.is_active = true` (ผ่าน Token Version / Redis Invalidation) เพื่อตัดสิทธิ์บัญชีหรือ Membership ที่ถูกระงับทันทีโดยไม่รอ Access Token หมดอายุ (`DEC-SEC-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | RBAC!C16, users.is_active, RBA-09 (`CHG-069`, `CHG-073`) |
| **Related Decisions** | DEC-SEC-003, DEC-SEC-001 |
| **Related Audit Findings** | RBA-09, RBA-08 |
| **Acceptance Criteria Ref** | AC-SEC-02 (`T06`) |

#### SRS-AUTH-03: Password Policy, Brute-Force Protection & Super Admin MFA

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-03` |
| **Requirement Name** | Password Policy, Brute-Force Protection & Super Admin MFA |
| **Description** | บังคับ Password Hashing ด้วย Algorithm เดียว (`DEC-TECH-001`), นโยบายความแข็งแรงรหัสผ่าน, Login Rate Limiting + Account Lockout (`users.failed_login_count`/`locked_until`) และ MFA (TOTP) สำหรับ Super Admin (`DEC-SEC-004`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR-03, FR-13.2, GAP-02, GAP-36 (`CHG-034`, `CHG-072`) |
| **Related Decisions** | DEC-SEC-004, DEC-TECH-001 |
| **Related Audit Findings** | FRA-36, NFRA-05, RBA-17, DBA-24 |
| **Acceptance Criteria Ref** | AC-SEC-03 (`T06`) |

#### SRS-AUTH-04: Public Bearer Token Security Standard

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTH-04` |
| **Requirement Name** | Public Bearer Token Security Standard |
| **Description** | Token สาธารณะ (`obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token`) ต้องสร้างด้วย CSPRNG Entropy สูง (`>= 128-bit` Proposed), มี `UNIQUE` Constraint, อยู่ภายใต้ Rate Limiting และรองรับการ Rotate/Revoke (`DEC-SEC-005`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | venues, athletes, matches, certificates, RBA-18 (`CHG-062`, `CHG-075`) |
| **Related Decisions** | DEC-SEC-005 |
| **Related Audit Findings** | RBA-18, FRA-17, FRA-18, FRA-25 |
| **Acceptance Criteria Ref** | AC-SEC-04 (`T04`, `T05b`) |

### 3.9 Authorization Requirements

#### SRS-AUTHZ-01: CRITICAL: Cross-Tenant Account Boundary for Event Admin (`DEC-SEC-001`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-01` |
| **Requirement Name** | CRITICAL: Cross-Tenant Account Boundary for Event Admin (`DEC-SEC-001`) |
| **Description** | Event Admin จัดการได้เฉพาะ `event_memberships` ของ `event_id` ตนเอง **ห้ามแก้ไข `password_hash`, `email`, `is_super_admin` หรือ `users.is_active` ของบัญชีที่มี Membership ในงานอื่นหรือ Super Admin** (หรือแยกตารางบัญชีตาม Option ที่อนุมัติใน `DEC-SEC-001`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!E11, users, event_memberships (`CHG-033`, `CHG-067`) |
| **Related Decisions** | **DEC-SEC-001 (CRITICAL)** |
| **Related Audit Findings** | **RBA-08 (CRITICAL)**, FRA-36 |
| **Acceptance Criteria Ref** | AC-SEC-05 (`T06`) |

#### SRS-AUTHZ-02: Super Admin Least Privilege & Break-Glass Policy (`DEC-SEC-002`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-02` |
| **Requirement Name** | Super Admin Least Privilege & Break-Glass Policy (`DEC-SEC-002`) |
| **Description** | กำหนดขอบเขตสิทธิ์ของ Super Admin ต่อข้อมูลการแข่งขันระดับงานให้ชัดเจนระหว่าง Read-Only หรือ Audited Break-Glass (บังคับระบุ `reason` + บันทึก `audit_logs` + แจ้งเตือน Event Admin) แก้ความขัดแย้ง `RBAC!F9` vs Layer 3 (`DEC-SEC-002`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!F9, RBAC!C18, RBA-06 (`CHG-069`) |
| **Related Decisions** | DEC-SEC-002 |
| **Related Audit Findings** | RBA-06 |
| **Acceptance Criteria Ref** | AC-SEC-06 (`T06`) |

#### SRS-AUTHZ-03: Object-Level Tenant Verification Guard (Layer 4.5)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-03` |
| **Requirement Name** | Object-Level Tenant Verification Guard (Layer 4.5) |
| **Description** | Repository Layer ทุกตัวต้องครอบคำสั่ง Query ด้วย `WHERE event_id = :resolved_event_id` อัตโนมัติ (Layer 4.5 `verifyObjectTenant`) ควบคู่กลไกระดับ DB (`DEC-DB-001`) เพื่อป้องกัน Object-Level IDOR ข้ามสถาบัน (`DEC-SEC-006`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | RULE-01, RBAC!A16:D20, XDA-06 (`CHG-070`) |
| **Related Decisions** | **DEC-DB-001 (CRITICAL)**, DEC-SEC-006 |
| **Related Audit Findings** | **DBA-03 (CRITICAL)**, XDA-06 |
| **Acceptance Criteria Ref** | AC-SEC-07 (`T06`) |

#### SRS-AUTHZ-04: Conflict-Free Endpoint Guard Mapping (Resolution of RBA-02, RBA-03, RBA-04)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-04` |
| **Requirement Name** | Conflict-Free Endpoint Guard Mapping (Resolution of RBA-02, RBA-03, RBA-04) |
| **Description** | ทุก API Endpoint ต้องผูกกับ Granular Permission (`PERM-*`) 1-ต่อ-1 โดยอนุญาต Team Manager ยื่น Dispute (`PERM-DSP-01`) และโหลด E-Cert ทีมตน (`PERM-CRT-01`), และอนุญาตผู้ใช้เปลี่ยนรหัสตนเอง (`PERM-ACC-01`) โดยไม่เปิดช่องเกินสิทธิ์ |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PROPOSED** |
| **Source Reference** | RBAC!G9:G11 (`CHG-064`, `CHG-065`, `CHG-066`) |
| **Related Decisions** | DEC-BIZ-011, DEC-BIZ-014, DEC-SEC-004 |
| **Related Audit Findings** | RBA-01, RBA-02, RBA-03, RBA-04 |
| **Acceptance Criteria Ref** | AC-SEC-08 (`T06`, `T26`) |

#### SRS-AUTHZ-05: Event Lifecycle & Multi-Role Authorization Consistency

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-AUTHZ-05` |
| **Requirement Name** | Event Lifecycle & Multi-Role Authorization Consistency |
| **Description** | บังคับ Access Matrix ตาม `events.status` × `is_public` (งาน `archived` เป็น Read-Only ทุก Role ระดับงาน; งาน `suspended` บล็อกหน้าสาธารณะ) และรองรับกฎการถือหลายบทบาทในงานเดียวตาม `DEC-BIZ-005` & `DEC-BIZ-010` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBAC!C17, events.status, event_memberships (`CHG-036`, `CHG-069`) |
| **Related Decisions** | DEC-BIZ-010, DEC-BIZ-005 |
| **Related Audit Findings** | RBA-11, RBA-15, BRA-18 |
| **Acceptance Criteria Ref** | AC-SEC-09 (`T11`) |

---

## 4. FUNCTIONAL REQUIREMENTS

> **ความครบถ้วนและหลักฐานอ้างอิง:** หมวดนี้รวบรวม Functional Requirements ทั้งหมด **43 รายการ** แบ่งเป็น **32 Original FRs (`FR-01.1`–`FR-12.2`)** จัดกลุ่มตาม 12 โมดูลจริงใน Excel ต้นฉบับ (`FR!A4:G35`) โดยรักษาข้อความต้นฉบับ รหัสเดิม และรายละเอียดครบถ้วน และ **11 Proposed Remediation FRs (`FR-13.1`–`FR-16.1`)** จัดกลุ่มเป็นโมดูล `4.13`–`4.16` เพื่อปิด Audit Gaps (`GAP-01..26`) และ Orphan RBAC Permissions เท่านั้น *(ไม่มีการสร้างโมดูลหรือฟีเจอร์ใหม่โดยไม่มีหลักฐาน)*
> **โครงสร้างมาตรฐาน:** ทุก Requirement ประกอบด้วยข้อมูลครบทั้ง **19 ฟิลด์บังคับ** และเชื่อมโยงตรงไปยังรหัส Acceptance Criteria (`AC-FR-01`–`AC-FR-43`) ใน Section 12


### 4.1 Multi-Tenant & Theme Studio *(Original Module — Excel `FR` Sheet)*

#### FR-01.1: Event Creation & Structure Cloning

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-01.1` *(Original ID Preserved · `CHG-001`)* |
| **Requirement Name** | Event Creation & Structure Cloning |
| **Description** | **Original Excel (`FR!E4`):** Super Admin อนุมัติสร้างงานกีฬาใหม่ (/e/:slug) หรือโคลนโครงสร้างกติกาจากงานเดิมได้ · **Business Value & Remediated Detail (`CHG-001`):** รองรับการขยายหลายสถาบัน (Multi-Tenant Expansion) และลดเวลาตั้งค่างานประจำปีผ่านการโคลนโครงสร้าง· Sub-FR Proposed: `FR-01.1a` (สร้าง/อนุมัติงาน), `FR-01.1b` (โคลนโครงสร้าง) |
| **Actor** | Super Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F01`)* |
| **Preconditions** | Super Admin ผ่าน Layer 1 (`authenticateJWT` + `requireActiveUser`) และมี `is_super_admin=true` |
| **Trigger** | Super Admin สั่งสร้างงานใหม่หรือโคลนโครงสร้างจากงานเดิม |
| **Main Flow** | 1) กรอกข้อมูลงาน (`slug`, `institution_name`, `name`, `team_label`) หรือเลือกงานต้นแบบ 2) ระบบตรวจ `slug` ไม่ซ้ำ 3) สร้างระเบียน `events` (และคัดลอกโครงสร้างตาม Clone Scope ที่อนุมัติ) 4) แต่งตั้ง Event Admin เริ่มต้น |
| **Alternative Flow** | โคลนโครงสร้างกติกา/กีฬา/รุ่น/สนามจากงานปีก่อนโดยไม่คัดลอกรายชื่อนักกีฬาและผลแข่ง [PENDING DEC-BIZ-010] |
| **Exception Flow** | `slug` ซ้ำหรือเป็นคำสงวน → คืน `409/422`; ผู้เรียกไม่ใช่ Super Admin → `403` |
| **Postconditions** | สร้างงานใหม่ `/e/:slug` สำเร็จพร้อม Audit Log และ Event Admin เริ่มต้น |
| **Business Rules** | `BR-001` |
| **Related Roles** | `ROLE-05` (Super Admin) · Permissions: `PERM-EVT-01` |
| **Related Data Entities** | `events`, `event_memberships` |
| **Related Decisions** | `DEC-BIZ-010`, `DEC-BIZ-015` |
| **Related Audit Findings** | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-04`, `FRA-07`, `SRC-11`, `XDA-03`, `XDA-05`, `XDA-07` |
| **Acceptance Criteria** | **`AC-FR-01`:** Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น [PENDING DEC-BIZ-010: โมเดล Onboarding, Clone Scope และกฎ `slug`] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | API & UI Functional Test (T11) + ตรวจ Unique `slug` และ Clone Scope |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-01.2: Event Branding, Theme Studio & Live Mobile Preview

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-01.2` *(Original ID Preserved · `CHG-002`)* |
| **Requirement Name** | Event Branding, Theme Studio & Live Mobile Preview |
| **Description** | **Original Excel (`FR!E5`):** Event Admin ปรับชื่องาน โลโก้ Hero Banner Favicon สีธีม ฟอนต์ โหมดสว่าง/มืด และคำเรียกทีม (team_label) พร้อม Live Mobile Preview · **Business Value & Remediated Detail (`CHG-002`):** ให้แต่ละสถาบันปรับอัตลักษณ์งานและคำเรียกทีม (`team_label`) ได้เองโดยไม่แก้โค้ด· Sub-FR Proposed: `FR-01.2a` (ตั้งค่าแบรนด์/ธีม), `FR-01.2b` (Live Mobile Preview) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F01`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ใน `event_id` ของตนเอง |
| **Trigger** | Event Admin แก้ไขข้อมูลงาน, อัปโหลดโลโก้/Banner/Favicon หรือปรับธีมสี/ฟอนต์/`team_label` |
| **Main Flow** | 1) เลือกค่าธีมและอัปโหลดสื่อ 2) ระบบตรวจไฟล์อัปโหลดและแสดง Live Mobile Preview 3) กดบันทึก 4) อัปเดต `events` และ `theme_config` JSONB |
| **Alternative Flow** | ดู Preview โหมดสว่าง/มืดก่อนบันทึก (Draft preview) |
| **Exception Flow** | ไฟล์เกินขนาด/ชนิดต้องห้าม (เช่น SVG ที่ไม่อนุญาต) → `422`; `color_hex` ผิดรูปแบบ → `422` |
| **Postconditions** | หน้า `/e/:slug` แสดงอัตลักษณ์และคำเรียกทีมใหม่ทันทีโดยไม่กระทบ Tenant อื่น |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-EVT-02` |
| **Related Data Entities** | `events` |
| **Related Decisions** | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` |
| **Related Audit Findings** | `FRA-04`, `FRA-08`, `NFRA-04`, `RBA-05` |
| **Acceptance Criteria** | **`AC-FR-02`:** Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) [PENDING DEC-BIZ-013, DEC-SEC-004: ข้อจำกัดไฟล์อัปโหลดและพฤติกรรม Light/Dark mode] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Cross-Tenant Theme Switch Test (T01) + File Upload Security Test |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-01.3: Automatic Theme Contrast Calculation (Auto-Contrast)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-01.3` *(Original ID Preserved · `CHG-003`)* |
| **Requirement Name** | Automatic Theme Contrast Calculation (Auto-Contrast) |
| **Description** | **Original Excel (`FR!E6`):** คำนวณ Auto-Contrast (Luminance) ปรับสีตัวอักษรขาว/ดำอัตโนมัติตามสีธีมที่ลูกค้าเลือก · **Business Value & Remediated Detail (`CHG-003`):** รับประกันความสามารถในการอ่านตัวอักษรบนทุกสีธีมที่ลูกค้ากำหนดเอง· Baseline Core `CONFIRMED`; ข้อเสนอขยายครอบคลุม `teams.color_hex` สถานะ `PROPOSED` |
| **Actor** | System |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Frontend, Ref: `NFR-05`)* |
| **Preconditions** | มีการเลือกสีธีมใน `events.theme_config` (และ `teams.color_hex` ตามข้อเสนอ `FRA-09`) |
| **Trigger** | Event Admin เปลี่ยนค่าสีธีมหรือระบบเรนเดอร์องค์ประกอบ UI |
| **Main Flow** | 1) ระบบแปลงค่าสีเป็น Relative Luminance ตามสูตร WCAG 2) คำนวณ Contrast เทียบขาว/ดำ 3) เลือกสีตัวอักษรที่มี Contrast `>= 4.5:1` อัตโนมัติ |
| **Alternative Flow** | แสดงคำเตือนหากผู้ใช้เลือกสีที่คู่สีรองไม่ผ่าน Contrast |
| **Exception Flow** | ค่าสี Hex ไม่ถูกต้อง → ใช้ค่า Fallback และแจ้งเตือน Validation Error |
| **Postconditions** | ทุกปุ่มและแถบหัวข้อมี Contrast `>= 4.5:1` |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | System Scheduler / Worker |
| **Related Data Entities** | `events`, `teams` |
| **Related Decisions** | `DEC-BIZ-018` |
| **Related Audit Findings** | `FRA-06`, `FRA-09`, `NFRA-07` |
| **Acceptance Criteria** | **`AC-FR-03`:** Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Automated Contrast Calculation Unit Test + Lighthouse/WAVE Audit (T09) |
| **Requirement Status** | **PROPOSED** |


### 4.2 CMS ข่าวสารและสื่อ (News) *(Original Module — Excel `FR` Sheet)*

#### FR-02.1: News & Announcement CMS (Rich-Text & Scheduled Publishing)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-02.1` *(Original ID Preserved · `CHG-004`)* |
| **Requirement Name** | News & Announcement CMS (Rich-Text & Scheduled Publishing) |
| **Description** | **Original Excel (`FR!E7`):** Rich-Text Editor จัดการข่าวสาร รูปปก หมวดหมู่ สถานะ (draft/scheduled/published) และปักหมุดข่าวสำคัญ · **Business Value & Remediated Detail (`CHG-004`):** สื่อสารข่าวสารประชาสัมพันธ์ของงานกีฬาผ่านเว็บกลางได้โดยไม่พึ่งนักพัฒนา· Sub-FR Proposed: `FR-02.1a` (Rich-Text & Pin), `FR-02.1b` (Scheduled Publish) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F02`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข่าวสารหรือตั้งเวลาเผยแพร่ |
| **Main Flow** | 1) กรอกหัวข้อ, หมวดหมู่, Rich-Text, รูปปก, สถานะ (`draft\|scheduled\|published`) และปักหมุด 2) ระบบ Sanitize HTML กัน XSS (`NFR-03`) 3) บันทึก `news` 4) หากเป็น `scheduled` ตัวตั้งเวลาจะเปลี่ยนเป็น `published` เมื่อถึง `published_at` |
| **Alternative Flow** | บันทึกเป็น `draft` หรือยกเลิกปักหมุด/เก็บถาวรข่าวเก่า |
| **Exception Flow** | พบ Script/XSS payload → Sanitize ออก; `slug` ซ้ำในงานเดียวกัน → `409`; รูปปกไม่ผ่านเกณฑ์ → `422` |
| **Postconditions** | ข่าวถูกจัดเก็บอย่างปลอดภัยและแสดงตามสถานะที่กำหนด |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-CMS-01` |
| **Related Data Entities** | `news` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` |
| **Related Audit Findings** | `FRA-04`, `FRA-05`, `FRA-10`, `NFRA-04`, `XDA-03` |
| **Acceptance Criteria** | **`AC-FR-04`:** Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา [PENDING DEC-BIZ-013, DEC-DB-003: Master หมวดหมู่และนโยบาย Soft/Hard Delete] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | CMS CRUD + XSS Sanitization + Scheduled Job Test (T12) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-02.2: Live Urgent Ticker & Event/Match Photo Gallery

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-02.2` *(Original ID Preserved · `CHG-005`)* |
| **Requirement Name** | Live Urgent Ticker & Event/Match Photo Gallery |
| **Description** | **Original Excel (`FR!E8`):** แถบ Live Ticker ประกาศด่วนบนสุดของหน้าเว็บ และคลังภาพบรรยากาศ (Match/Event Gallery) · **Business Value & Remediated Detail (`CHG-005`):** แจ้งประกาศด่วนบนสุดของหน้าเว็บและเผยแพร่ภาพบรรยากาศการแข่งขัน· Sub-FR Proposed: `FR-02.2a` (Live Ticker), `FR-02.2b` (Match/Event Gallery); คง Phase 2 และตัดซ้ำออกจาก Roadmap Phase 1 (`SRC-05`) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Could Have; Original Excel Phase: Phase 2, Stack: Fullstack, Ref: `CMS`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin เปิดประกาศด่วน (Live Ticker) หรืออัปโหลดภาพเข้า Match/Event Gallery |
| **Main Flow** | 1) สำหรับ Ticker: กรอกข้อความประกาศด่วนและเวลาหมดอายุ (PROPOSED) แล้วเปิด `is_ticker=true` 2) สำหรับ Gallery: อัปโหลดภาพ, ระบบบีบอัด WebP (`<= 2MB`) และบันทึก `media_assets` |
| **Alternative Flow** | ผูกภาพเข้ากับ `match_id` เฉพาะแมตช์ หรือเป็นภาพรวมของงาน (`match_id = NULL`) |
| **Exception Flow** | ไฟล์ภาพไม่ถูกต้องหรือ Storage ล้มเหลว → `422/502` และไม่สร้าง Orphan record |
| **Postconditions** | แถบ Ticker และแกลเลอรีพร้อมแสดงผลบนหน้าสาธารณะ |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-CMS-01` |
| **Related Data Entities** | `news`, `media_assets` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` |
| **Related Audit Findings** | `FRA-04`, `FRA-05`, `FRA-11`, `SRC-05` |
| **Acceptance Criteria** | **`AC-FR-05`:** Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` [PENDING DEC-BIZ-013, DEC-BIZ-014: Ticker Expiry และ PDPA/Media Consent] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | UI Ticker Display/Expiry Test + Image Compression Verification (T13) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-02.3: Public News Reading, Category Filtering & Gallery Viewing

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-02.3` *(Original ID Preserved · `CHG-006`)* |
| **Requirement Name** | Public News Reading, Category Filtering & Gallery Viewing |
| **Description** | **Original Excel (`FR!E9`):** ผู้ชมอ่านข่าว กรองตามหมวดหมู่ และดูแกลเลอรีภาพได้โดยไม่ต้องล็อกอิน · **Business Value & Remediated Detail (`CHG-006`):** ให้ผู้ชมติดตามข่าวสารและภาพบรรยากาศได้ทันทีโดยไม่ต้องสร้างบัญชี· เพิ่ม Visibility Preconditions ชัดเจน (`FRA-12`) |
| **Actor** | Public / Fan |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Frontend, Ref: `A-F02`)* |
| **Preconditions** | งานมี `events.is_public = true` และสถานะอ่านสาธารณะได้ (`active\|archived`) |
| **Trigger** | ผู้ชมทั่วไปเปิดหน้าข่าวสารหรือแกลเลอรีของ `/e/:slug` โดยไม่ล็อกอิน |
| **Main Flow** | 1) Middleware `resolveEventFromSlug` ยืนยันงานเปิดสาธารณะ 2) Query เฉพาะ `news.status = 'published'` ของ `event_id` นั้น 3) เรียงข่าวปักหมุดขึ้นก่อนและรองรับกรองหมวดหมู่ 4) แสดงแกลเลอรีภาพ |
| **Alternative Flow** | เข้าถึงจากลิงก์แชร์ข่าวโดยตรงผ่าน `news.slug` |
| **Exception Flow** | งานถูกระงับ (`suspended`) หรือ `is_public=false` → `404/403`; ข่าวเป็น `draft`/`scheduled` → `404` |
| **Postconditions** | ผู้ชมอ่านข่าวและดูภาพได้โดยไม่มีข้อมูล Draft หรือข้อมูลข้ามงานรั่วไหล |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-01` (Public / Fan) · Permissions: `PERM-PUB-01` |
| **Related Data Entities** | `news`, `media_assets` |
| **Related Decisions** | None |
| **Related Audit Findings** | `FRA-12` |
| **Acceptance Criteria** | **`AC-FR-06`:** Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Public Access Positive + Draft Leakage Negative Test (T14) |
| **Requirement Status** | **PROPOSED** |


### 4.3 CMS กีฬาและกติกา (Sports) *(Original Module — Excel `FR` Sheet)*

#### FR-03.1: Dynamic Sport & Rulebook CMS

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-03.1` *(Original ID Preserved · `CHG-007`)* |
| **Requirement Name** | Dynamic Sport & Rulebook CMS |
| **Description** | **Original Excel (`FR!E10`):** เพิ่ม แก้ไข ปิดแสดงผลชนิดกีฬาได้โดยไม่แก้โค้ด พร้อมข้อมูลเพิ่มเติม (รูปปก กติกา PDF ระเบียบการ สนามหลัก ผู้ประสานงาน) · **Business Value & Remediated Detail (`CHG-007`):** เพิ่มและปรับแต่งชนิดกีฬา ระเบียบการ PDF และสนามหลักได้เองในแต่ละงานโดยไม่แก้โค้ด· Sub-FR Proposed: `FR-03.1a` (CRUD กีฬา/กติกา), `FR-03.1b` (Visibility Toggle) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F03`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin เพิ่ม แก้ไข หรือปรับสถานะการแสดงผลชนิดกีฬา |
| **Main Flow** | 1) กรอกชื่อกีฬา, `slug`, รูปปก, รายละเอียด, ระเบียบการ PDF, `default_venue_id`, ผู้ประสานงาน, `max_athletes_per_team` 2) ตรวจ PDF Validation 3) บันทึก `sports` |
| **Alternative Flow** | ปิดการแสดงผล (`is_active=false`) กีฬาที่ยังไม่เปิดแข่ง [ผลเมื่อมีแมตช์แล้วรอ `DEC-BIZ-013`] |
| **Exception Flow** | `slug` ซ้ำในงาน → `409`; `default_venue_id` อยู่ต่างงาน → `403/422`; PDF ผิดประเภท → `422` |
| **Postconditions** | ชนิดกีฬาถูกจัดเก็บและปรับแสดงผลได้โดยไม่ต้องแก้โค้ด |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-CMS-01` |
| **Related Data Entities** | `venues`, `sports` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` |
| **Related Audit Findings** | `FRA-04`, `FRA-05`, `FRA-13`, `XDA-03` |
| **Acceptance Criteria** | **`AC-FR-07`:** Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` [PENDING DEC-BIZ-013, DEC-SEC-004: ผลของการปิดกีฬาหลังมีแมตช์แล้ว, โควตาขั้นต่ำ และ PDF File Validation] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Sport CRUD + PDF Validation + Visibility Impact Test (T15) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-03.2: Division Setup, Tournament Format & Third-Place Rule

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-03.2` *(Original ID Preserved · `CHG-008`)* |
| **Requirement Name** | Division Setup, Tournament Format & Third-Place Rule |
| **Description** | **Original Excel (`FR!E11`):** สร้างรุ่น/ประเภท (divisions) กำหนดรูปแบบแข่ง (knockout/round_robin/group_knockout/ranking/esports) และกติกาอันดับ 3 (single/shared) · **Business Value & Remediated Detail (`CHG-008`):** กำหนดรุ่นกีฬาและกติการูปแบบการแข่งขันให้สอดคล้องกับลักษณะของแต่ละชนิดกีฬา· ต้องแก้ไข Conflict การจัดหมวด `esports` (`FRA-14`) และพารามิเตอร์ `group_knockout`/`ranking` |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Backend/Frontend, Ref: `A-F03, A-F07`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 และมีชนิดกีฬา (`sports`) ในงานแล้ว |
| **Trigger** | Event Admin สร้างหรือแก้ไขรุ่น/ประเภทการแข่งขัน (`divisions`) |
| **Main Flow** | 1) ระบุชื่อรุ่น, รูปแบบแข่ง, `third_place_rule` (`single\|shared`), `score_type`, `tie_breaker_rules` 2) ระบบตรวจสอบพารามิเตอร์ตาม Format [PENDING `DEC-BIZ-001/002/003`] 3) บันทึก `divisions` |
| **Alternative Flow** | ตั้งค่า `qualification_config` เพิ่มเติมสำหรับ `group_knockout` |
| **Exception Flow** | ชื่อรุ่นซ้ำในกีฬาเดียวกัน → `409`; พารามิเตอร์ Format/JSONB ผิด Schema → `422` |
| **การแข่งขันวิชาการ** | Event Admin เลือกหมวดการแข่งขัน `competitionTrack=academic` สำหรับรายการวิชาการ เช่น ตอบปัญหาหรือประกวดผลงาน รุ่นแบบจัดอันดับ (`ranking`) รองรับคะแนนทศนิยม (`points`) หรือเวลา (`time`) และบันทึกผลแยกตามรายการสมัครของผู้เข้าแข่งขัน |
| **Postconditions** | รุ่นกีฬาพร้อมรับการส่งทีมเข้าแข่งขัน (`entries`) |
| **Business Rules** | `BR-002`, `BR-003` |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-CMS-01` |
| **Related Data Entities** | `divisions` |
| **Related Decisions** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Audit Findings** | `BRA-06`, `BRA-08`, `BRA-11`, `BRA-15`, `DBA-11`, `DBA-12`, `FRA-05`, `FRA-14`, `FRA-27`, `XDA-01`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-08`:** Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ [PENDING DEC-BIZ-001, DEC-BIZ-002, DEC-BIZ-003: แยก `esports` ออกจาก `format`, ขอบเขต `ranking` และค่า enum `score_type`] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Division Validation & Format Config Test (T16) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.4 ทีม นักกีฬา และ E-ID *(Original Module — Excel `FR` Sheet)*

#### FR-04.1: Team Management & Multi-Sport Division Enrollment

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-04.1` *(Original ID Preserved · `CHG-009`)* |
| **Requirement Name** | Team Management & Multi-Sport Division Enrollment |
| **Description** | **Original Excel (`FR!E12`):** จัดการข้อมูลทีม (4–6 ทีมหรือมากกว่า) ได้แก่ ชื่อ ชื่อย่อ สีประจำทีม โลโก้ และผูกทีมลงแข่งหลายกีฬาแบบ M:N · **Business Value & Remediated Detail (`CHG-009`):** บริหารข้อมูลคณะ/สี/สถาบันและส่งทีมเข้าร่วมแข่งขันได้หลายชนิดกีฬา· เพิ่ม `UNIQUE(event_id, name)` และ `color_hex` CHECK (`DBA-17`) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Backend/Frontend, Ref: `A-F04`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข้อมูลทีมและส่งทีมลงแข่งในรุ่นกีฬา |
| **Main Flow** | 1) กรอกชื่อทีม, ชื่อย่อ, `color_hex`, โลโก้ 2) ตรวจชื่อทีมไม่ซ้ำในงานและรูปแบบ Hex 3) บันทึก `teams` 4) สร้างความสัมพันธ์ M:N ใน `entries` |
| **Alternative Flow** | ส่งทีมเดิมลงหลายชนิดกีฬา/หลายรุ่นพร้อมกัน |
| **Exception Flow** | ชื่อทีมซ้ำ → `409`; ทีมเดียวส่งซ้ำในรุ่นเดียวกัน → ตรวจตามกฎ `DEC-BIZ-001` |
| **Postconditions** | ข้อมูลทีมและรายการลงแข่งพร้อมสำหรับลงทะเบียนนักกีฬาและจัดตาราง |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-TEAM-01` |
| **Related Data Entities** | `teams`, `entries` |
| **Related Decisions** | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` |
| **Related Audit Findings** | `FRA-05`, `FRA-06`, `FRA-15`, `SRC-12`, `XDA-03` |
| **Acceptance Criteria** | **`AC-FR-09`:** Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง [PENDING DEC-BIZ-001, DEC-BIZ-016: จำนวนทีมสูงสุดต่อรุ่น และอนุญาต >1 Entry ต่อทีมในกีฬาบุคคลหรือไม่] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Team CRUD + Duplicate Name Negative Test + Enrollment Test (T17) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-04.2: Athlete Registration, Quota & Duplicate Validation

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-04.2` *(Original ID Preserved · `CHG-010`)* |
| **Requirement Name** | Athlete Registration, Quota & Duplicate Validation |
| **Description** | **Original Excel (`FR!E13`):** Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย รหัสนักศึกษา พร้อมระบบตรวจโควตาและกันชื่อซ้ำข้ามทีม/รุ่น · **Business Value & Remediated Detail (`CHG-010`):** ให้ผู้จัดการทีมส่งรายชื่อนักกีฬาได้เองอย่างถูกต้องตามโควตาและคุณสมบัติก่อนปิดรับสมัคร· Sub-FR Proposed: `FR-04.2a` (ลงทะเบียนนักกีฬา), `FR-04.2b` (ตรวจโควตา/คุณสมบัติ); พึ่งตาราง `entry_athletes` (`DBA-08`) |
| **Actor** | Team Manager |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 2, Stack: Fullstack, Ref: `B-Scope`)* |
| **Preconditions** | Team Manager ผ่าน Layer 1–4 (`checkTeamScope`) และอยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) |
| **Trigger** | Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย และรหัสนักศึกษาเข้าทีมและรุ่น |
| **Main Flow** | 1) กรอกข้อมูลนักกีฬา + อัปโหลดรูป + บันทึก PDPA Consent (`DEC-BIZ-014`) 2) ผูกนักกีฬาเข้า `entry_athletes` (PROPOSED) 3) ระบบตรวจโควตา `max_athletes_per_team`, Eligibility และกันซ้ำข้ามทีม [PENDING `DEC-BIZ-005`, `DEC-DB-004`] 4) บันทึก `athletes` (`is_verified=false` รออนุมัติ) |
| **Alternative Flow** | แก้ไขรายชื่อนักกีฬาทีมตนเองก่อนเวลาปิดรับสมัคร |
| **Exception Flow** | เกินโควตา/รหัสซ้ำข้ามทีม/เลยเวลาปิดรับ → `409/422/403`; แก้ข้อมูลทีมอื่น → `403` |
| **Postconditions** | รายชื่อนักกีฬาถูกบันทึกพร้อมเข้าสู่ขั้นตอนตรวจสอบอนุมัติ (`FR-14.1`) |
| **Business Rules** | `BR-005` |
| **Related Roles** | `ROLE-03` (Team Manager) · Permissions: `PERM-ATH-01` |
| **Related Data Entities** | `athletes`, `entry_athletes` |
| **Related Decisions** | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` |
| **Related Audit Findings** | `BRA-10`, `DBA-08`, `DBA-14`, `FRA-04`, `FRA-16`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-10`:** Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม [PENDING DEC-BIZ-005, DEC-DB-004, DEC-BIZ-014: กฎซ้ำข้ามรุ่น, Eligibility, รหัสข้ามสถาบัน และ PDPA Consent] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Quota Boundary + Cross-Team Duplicate + Closed Window Test (T02) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-04.3: Digital Athlete E-ID & QR Code Issuance

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-04.3` *(Original ID Preserved · `CHG-011`)* |
| **Requirement Name** | Digital Athlete E-ID & QR Code Issuance |
| **Description** | **Original Excel (`FR!E14`):** ออกบัตรนักกีฬาออนไลน์ (Digital Athlete E-ID) พร้อม QR Code ประจำตัวสำหรับตรวจสอบสิทธิ์หน้าสนาม · **Business Value & Remediated Detail (`CHG-011`):** สร้างบัตรนักกีฬาอิเล็กทรอนิกส์พร้อม QR Code สำหรับยืนยันตัวตนหน้าสนาม· เพิ่ม Lifecycle การเพิกถอน/ออกใหม่ลดความเสี่ยงสวมสิทธิ์ (`FRA-17`, `RBA-18`) |
| **Actor** | Event Admin (PROPOSED — DEC-BIZ-012) |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 2, Stack: Fullstack, Ref: `Differentiator`)* |
| **Preconditions** | นักกีฬาอยู่ในระบบและผ่านเงื่อนไขออกบัตร (`is_verified=true` รอ `DEC-BIZ-012`) |
| **Trigger** | Event Admin (หรือระบบหลังอนุมัติ) สั่งออกหรือออกใหม่บัตร Digital Athlete E-ID |
| **Main Flow** | 1) สร้าง `e_id_qr_token` แบบ CSPRNG ≥128-bit ไม่ซ้ำ 2) แสดงบัตรออนไลน์พร้อมรูป ชื่อ สังกัด และ QR Code 3) รองรับการเพิกถอนและสร้าง Token ใหม่เมื่อบัตรรั่วไหล |
| **Alternative Flow** | ดาวน์โหลด/พิมพ์บัตร E-ID สำหรับใช้งานหน้าสนาม |
| **Exception Flow** | นักกีฬายังไม่ผ่านอนุมัติ → ปฏิเสธการออกบัตร (`409`) |
| **Postconditions** | นักกีฬามีบัตร E-ID QR ประจำตัวพร้อมใช้เช็กอินหน้าสนาม |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin); ฝ่าย PR *(Undefined — `DEC-BIZ-012`)* · Permissions: `PERM-EID-01` |
| **Related Data Entities** | `athletes` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-SEC-005` |
| **Related Audit Findings** | `FRA-05`, `FRA-17` |
| **Acceptance Criteria** | **`AC-FR-11`:** Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` — รอยืนยัน) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ [PENDING DEC-BIZ-012, DEC-SEC-005] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | E-ID Generation, Token Uniqueness & Revoke/Reissue Test (T02) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.5 สนาม แผนที่ และตารางแข่ง *(Original Module — Excel `FR` Sheet)*

#### FR-05.1: Venue Management, Interactive Venue Map & Venue QR

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.1` *(Original ID Preserved · `CHG-012`)* |
| **Requirement Name** | Venue Management, Interactive Venue Map & Venue QR |
| **Description** | **Original Excel (`FR!E15`):** จัดการข้อมูลสนามแข่ง พิกัดแผนที่สถาบัน (Interactive Venue Map) และสร้าง QR Code แยกตามสนาม · **Business Value & Remediated Detail (`CHG-012`):** ระบุตำแหน่งสนามแข่งภายในสถาบันและอำนวยความสะดวกให้ผู้ชมนำทางด้วย QR· Sub-FR Proposed: `FR-05.1a` (จัดการสนาม/พิกัด), `FR-05.1b` (Venue QR) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F05`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 ในงานตนเอง |
| **Trigger** | Event Admin สร้าง/แก้ไขข้อมูลสนามแข่งและสร้าง Venue QR |
| **Main Flow** | 1) กรอกชื่อสนาม, หมายเหตุ, `map_lat`/`map_lng` (หรืออัปโหลดภาพแผนที่) 2) ตรวจช่วงพิกัด Lat(-90..90)/Lng(-180..180) 3) สร้าง `qr_code_token` ไม่ซ้ำ 4) บันทึก `venues` |
| **Alternative Flow** | ใช้งานภาพแผนที่สถาบันแทนพิกัด GPS สำหรับอาคารในร่ม |
| **Exception Flow** | พิกัดนอกช่วงหรือ Token ซ้ำ → `422/409` |
| **Postconditions** | สนามและแผนที่พร้อมใช้งานในตารางแข่งและหน้าสาธารณะ |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-SCH-01` |
| **Related Data Entities** | `venues` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **Related Audit Findings** | `FRA-04`, `FRA-05`, `FRA-06`, `FRA-18`, `SRC-06`, `XDA-03`, `XDA-04` |
| **Acceptance Criteria** | **`AC-FR-12`:** Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ [PENDING DEC-BIZ-013, DEC-BIZ-015: พฤติกรรมเมื่อสแกน Venue QR และ Phase ของ Campus Map] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Venue CRUD + Lat/Lng Validation + Venue QR Scan Test (T18) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-05.2: Match Scheduling, 5-Status Lifecycle & Conflict Detection

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.2` *(Original ID Preserved · `CHG-013`)* |
| **Requirement Name** | Match Scheduling, 5-Status Lifecycle & Conflict Detection |
| **Description** | **Original Excel (`FR!E16`):** สร้าง/แก้ไขตารางแข่ง รองรับ 5 สถานะ และแจ้งเตือนทันทีเมื่อทีมหรือสนามมีเวลาชนกัน (Conflict Detection) · **Business Value & Remediated Detail (`CHG-013`):** จัดตารางแข่งและตรวจจับการชนกันของสนามหรือทีมแข่งขันก่อนประกาศใช้· Sub-FR Proposed: `FR-05.2a` (ตารางและ 5 สถานะ), `FR-05.2b` (Conflict Detection); พึ่ง `matches.scheduled_end_at` (`DBA-10`) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Backend/Frontend, Ref: `A-F05, B-F04`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3 และมี `divisions`, `entries`, `venues` พร้อมแล้ว |
| **Trigger** | Event Admin สร้างหรือแก้ไขตารางการแข่งขัน |
| **Main Flow** | 1) เลือกรุ่น คู่แข่ง สนาม `start_at` และ `scheduled_end_at` (หรือคำนวณจาก duration) และสถานะ (5 สถานะตาม `DEC-BIZ-006`) 2) ระบบตรวจช่วงเวลาทับซ้อนของสนามและทีม 3) แจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ 4) บันทึก `matches` และ `match_entries` |
| **Alternative Flow** | Event Admin กด Override คำเตือนชนเวลาพร้อมบันทึก Audit Log (หากเลือก Soft Warning ใน `DEC-BIZ-006`) |
| **Exception Flow** | สนามหรือทีมเวลาชนกัน → แจ้งรายการคู่ชน; `venue_id` อยู่ต่างงาน → `403` |
| **Postconditions** | ตารางแข่งถูกบันทึกพร้อมสถานะที่ถูกต้องและตรวจสอบการชนเวลาแล้ว |
| **Business Rules** | `BR-006` |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-SCH-01` |
| **Related Data Entities** | `venues`, `matches` |
| **Related Decisions** | `DEC-BIZ-006`, `DEC-BIZ-012` |
| **Related Audit Findings** | `BRA-13`, `DBA-10`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-19`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-13`:** Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `scheduled_end_at` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน [PENDING DEC-BIZ-006: ชื่อ 5 สถานะ, Transition, เวลาพักขั้นต่ำ และนโยบาย Soft Warning vs Hard Block] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Schedule Overlap Positive/Negative + Status Transition Test (T03a) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-05.3: Automated Tournament Scheduler (Knockout & Round Robin)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.3` *(Original ID Preserved · `CHG-014`)* |
| **Requirement Name** | Automated Tournament Scheduler (Knockout & Round Robin) |
| **Description** | **Original Excel (`FR!E17`):** Auto-Scheduler จัดตารางแข่งขันอัตโนมัติทั้ง Knockout (วาง Bye อัตโนมัติ) และ Round Robin/Group Stage โดยไม่ชนเวลา/สนาม · **Business Value & Remediated Detail (`CHG-014`):** ลดภาระการจัดตารางและวาง Bye อัตโนมัติสำหรับรุ่นที่มีหลายทีม· คง Phase 3 และเสริม Manual Bracket `FR-14.2` ใน Phase 1 (`XDA-01`) |
| **Actor** | Event Admin / System |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 3, Stack: Backend, Ref: `C06`)* |
| **Preconditions** | Event Admin ผ่าน Layer 1–3, มี `entries` และสนามพร้อมกำหนด Constraints |
| **Trigger** | Event Admin สั่ง Auto-Schedule สำหรับ 1 `division` |
| **Main Flow** | 1) ระบุช่วงเวลาสนาม, ระยะเวลาแมตช์, เวลาพักทีม และวิธีวาง Seed/Bye (`DEC-BIZ-004/006`) 2) ระบบสร้างสาย Knockout (วาง Bye อัตโนมัติ) หรือ Round Robin/Group Stage 3) ตรวจไม่มีเวลาชน 4) แสดง Preview ให้ยืนยันแล้วบันทึกใน Transaction เดียว |
| **Alternative Flow** | ปรับแต่งเวลาบางคู่ด้วยมือหลัง Auto-Schedule (`FR-05.2`) |
| **Exception Flow** | ช่วงเวลา/สนามไม่เพียงพอต่อจำนวนแมตช์ → คืนรายการคู่ที่จัดไม่ได้ (`422`) และไม่บันทึกบางส่วน |
| **Postconditions** | ได้ตารางแข่งครบทั้งรุ่นโดยไม่มีการชนเวลา/สนาม |
| **Business Rules** | `BR-004` |
| **Related Roles** | `ROLE-04` (Event Admin); System Scheduler / Worker · Permissions: `PERM-SCH-01` |
| **Related Data Entities** | `venues`, `entries`, `matches` |
| **Related Decisions** | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Audit Findings** | `BRA-07`, `BRA-13`, `DBA-10`, `FRA-05`, `FRA-06`, `FRA-20`, `XDA-01`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-14`:** Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา [PENDING DEC-BIZ-004, DEC-BIZ-006: กฎ Seed/Bye และ Scheduling Constraints] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Auto-Scheduler Determinism & Zero-Conflict Verification (T03b) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-05.4: Public Match Schedule Search & Mobile Filtering

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-05.4` *(Original ID Preserved · `CHG-015`)* |
| **Requirement Name** | Public Match Schedule Search & Mobile Filtering |
| **Description** | **Original Excel (`FR!E18`):** ค้นหาและกรองตารางแข่งหน้าสาธารณะตามกีฬา ทีม วันที่ สนาม และสถานะจากมือถือ · **Business Value & Remediated Detail (`CHG-015`):** ให้ผู้ชมและนักกีฬาค้นหาตารางแข่งที่สนใจจากมือถือได้อย่างรวดเร็ว· เพิ่มเข้า Roadmap Phase 1 ที่เคยตกหล่น (`SRC-05`) |
| **Actor** | Public / Fan |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Frontend, Ref: `B-F01`)* |
| **Preconditions** | งานเปิดสาธารณะ (`is_public=true`) |
| **Trigger** | ผู้ชมเปิดหน้าตารางแข่งและเลือกตัวกรองบนมือถือ |
| **Main Flow** | 1) เลือกตัวกรองอย่างน้อย 1 อย่าง (กีฬา, ทีม, วันที่, สนาม, สถานะ) 2) ระบบ Query เฉพาะ `event_id` ของ `/e/:slug` 3) แสดงรายการแมตช์แบบ Mobile-first พร้อมสถานะที่มีข้อความและไอคอนคู่สี (`NFR-05`) |
| **Alternative Flow** | ค้นหาหลายเงื่อนไขร่วมกันหรือเคลียร์ตัวกรองทั้งหมด |
| **Exception Flow** | ไม่พบแมตช์ตามเงื่อนไข → แสดง Empty State ชัดเจน |
| **Postconditions** | ผู้ชมค้นหาตารางแข่งที่ต้องการได้ภายในเกณฑ์เวลาของ `NFR-02` |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-01` (Public / Fan) · Permissions: `PERM-PUB-01` |
| **Related Data Entities** | `venues`, `sports`, `teams`, `matches` |
| **Related Decisions** | `DEC-BIZ-015` |
| **Related Audit Findings** | `SRC-05`, `XDA-03` |
| **Acceptance Criteria** | **`AC-FR-15`:** Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Mobile Filter Combination & Query Performance Test (T19) |
| **Requirement Status** | **PROPOSED** |


### 4.6 เช็กอินสนามและ Scorekeeper PWA *(Original Module — Excel `FR` Sheet)*

#### FR-06.1: Field QR Check-in for Match Roster

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-06.1` *(Original ID Preserved · `CHG-016`)* |
| **Requirement Name** | Field QR Check-in for Match Roster |
| **Description** | **Original Excel (`FR!E19`):** Scorekeeper ใช้กล้องมือถือสแกน QR บัตรนักกีฬาเพื่อ Check-in รายแมตช์ (Match Roster) ป้องกันการสวมสิทธิ์ · **Business Value & Remediated Detail (`CHG-016`):** ตรวจสอบสิทธิ์นักกีฬาที่ลงสนามจริงในแต่ละแมตช์เพื่อป้องกันการสวมสิทธิ์· เพิ่ม Validation + Exception Flow (`FRA-21`) |
| **Actor** | Scorekeeper |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 2, Stack: Fullstack, Ref: `Differentiator`)* |
| **Preconditions** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์อยู่ในช่วงเปิดเช็กอิน |
| **Trigger** | Scorekeeper ใช้กล้องมือถือสแกน QR บนบัตร E-ID ของนักกีฬาหน้าสนาม |
| **Main Flow** | 1) อ่าน `e_id_qr_token` 2) Server ตรวจว่านักกีฬาอยู่ `event_id` เดียวกัน, `is_verified=true`, อยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ และยังไม่เคยเช็กอินแมตช์นี้ 3) แสดงรูปถ่ายนักกีฬาขนาดใหญ่ให้กรรมการเทียบตัวจริง 4) ยืนยันบันทึก `match_rosters` |
| **Alternative Flow** | ค้นหาด้วยรหัสนักกีฬาแบบ Manual เมื่อกล้องมีปัญหา (บันทึก `checked_in_by` เหมือนกัน) |
| **Exception Flow** | Token ไม่ถูกต้อง/ยังไม่ Verify/อยู่ทีมอื่น/เช็กอินซ้ำ → แจ้งเตือนสี+ข้อความชัดเจนและปฏิเสธ (`403/409/422`) |
| **Postconditions** | บันทึกการลงสนามจริงของนักกีฬาใน `match_rosters` สำเร็จ |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-02` (Scorekeeper) · Permissions: `PERM-MAT-01` |
| **Related Data Entities** | `athletes`, `match_rosters`, `entry_athletes` |
| **Related Decisions** | `DEC-BIZ-004`, `DEC-BIZ-005` |
| **Related Audit Findings** | `BRA-03`, `FRA-21` |
| **Acceptance Criteria** | **`AC-FR-16`:** Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ [PENDING DEC-BIZ-005: ช่วงเวลา Check-in และผู้เล่นขั้นต่ำ] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Valid/Invalid/Cross-Team/Unverified QR Scan Test (T04) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-06.2: Mobile Scorekeeper Score Entry (Multi-Score Types)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-06.2` *(Original ID Preserved · `CHG-017`)* |
| **Requirement Name** | Mobile Scorekeeper Score Entry (Multi-Score Types) |
| **Description** | **Original Excel (`FR!E20`):** Scorekeeper ดูเฉพาะกีฬาที่รับผิดชอบ กรอกผลด้วยปุ่มใหญ่ +/- (Thumb-zone & High-contrast) รองรับคะแนนเลข เซต เวลา และเกม E-Sports · **Business Value & Remediated Detail (`CHG-017`):** ให้เจ้าหน้าที่สนามบันทึกคะแนนได้รวดเร็วกลางแจ้งด้วยมือเดียวและรองรับหลายประเภทกีฬา· Sub-FR Proposed: `FR-06.2a` (My Assigned Matches), `FR-06.2b` (Score Entry & Validation) |
| **Actor** | Scorekeeper |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F06`)* |
| **Preconditions** | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์ไม่ถูกล็อก (`RULE-03`) |
| **Trigger** | Scorekeeper เปิดหน้าบันทึกคะแนนแมตช์ในกีฬาที่รับผิดชอบและกดปุ่ม +/- หรือกรอกสกอร์ |
| **Main Flow** | 1) แสดงรายการแมตช์เฉพาะกีฬาที่ได้รับมอบหมาย 2) บันทึกคะแนนตาม `score_type` ด้วยปุ่มใหญ่ `>= 44px` ใน `<= 3 ขั้นตอน` (`NFR-01`) 3) ตรวจสอบคะแนนตามกติกาประเภทกีฬา (`DEC-BIZ-002`) 4) อัปเดต `matches`/`match_entries` พร้อม `version` |
| **Alternative Flow** | อัปเดตสกอร์สดระหว่างแข่ง (`live_provisional`) ก่อนกดส่งผลจบแมตช์ (`submitted`) |
| **รอบจัดอันดับ** | แสดงผู้เข้าแข่งขันตามช่องที่กำหนดในรอบ เจ้าหน้าที่บันทึกชั่วคราวได้เมื่อกรอกอย่างน้อย 2 รายการ และตรวจทานผลครบทุกคนก่อนส่ง ระบบจัดอันดับจากคะแนนสูงสุดหรือทิศทางเวลาของรุ่น ให้ลำดับเดียวกันเมื่อค่าเท่ากัน และส่งผลเข้าคิวตรวจสอบของผู้ดูแลงาน |
| **Exception Flow** | แมตช์ถูกล็อกแล้ว → `403` (ต้องให้ Event Admin ปลดล็อก); คะแนนผิดกติกา → `422`; `version` ชนกัน → `409 Conflict` |
| **Postconditions** | คะแนนถูกบันทึกและพร้อม Broadcast ไปยัง Live Scoreboard |
| **Business Rules** | `BR-002`, `RULE-03` |
| **Related Roles** | `ROLE-02` (Scorekeeper) · Permissions: `PERM-MAT-02` |
| **Related Data Entities** | `matches`, `match_entries` |
| **Related Decisions** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` |
| **Related Audit Findings** | `BRA-03`, `BRA-12`, `DBA-12`, `FRA-04`, `FRA-06`, `FRA-22`, `RBA-10`, `RBA-12`, `XDA-03` |
| **Acceptance Criteria** | **`AC-FR-17`:** Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล [PENDING DEC-BIZ-002, DEC-BIZ-007, DEC-BIZ-018] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Mobile Usability + Multi-Score Type Validation + Sport Scope Test (T04, T20) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-06.3: Offline-First PWA Score Queue & Idempotent Sync

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-06.3` *(Original ID Preserved · `CHG-018`)* |
| **Requirement Name** | Offline-First PWA Score Queue & Idempotent Sync |
| **Description** | **Original Excel (`FR!E21`):** Offline-First PWA Queue: บันทึกคะแนนลง IndexedDB เมื่อเน็ตสนามหลุด และซิงค์ขึ้น Server อัตโนมัติเมื่อต่อเน็ต · **Business Value & Remediated Detail (`CHG-018`):** ให้บันทึกผลหน้าสนามได้ต่อเนื่องแม้สัญญาณอินเทอร์เน็ตขาดหายโดยไม่เสียข้อมูลหรือบันทึกซ้ำ· แก้ Traceability จาก `NFR-02` เป็น `NFR-04` (`SRC-10`, `XDA-02`) และพึ่ง `idempotency_keys` (`DBA-09`) |
| **Actor** | Scorekeeper / System |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 2, Stack: Frontend, Ref: `NFR-02`)* |
| **Preconditions** | PWA Service Worker และ IndexedDB พร้อมทำงานบนอุปกรณ์ Scorekeeper |
| **Trigger** | อินเทอร์เน็ตหน้าสนามหลุดระหว่าง Scorekeeper บันทึกหรือส่งคะแนน |
| **Main Flow** | 1) PWA เก็บ Payload ลง IndexedDB Queue พร้อม `client_request_id` (UUID) และ `version` 2) แสดงสถานะ 'รอซิงค์' 3) เมื่อเชื่อมต่อเน็ตอีกครั้ง ซิงค์ขึ้น Server ตามลำดับ FIFO 4) Server ตรวจ `idempotency_keys` (`RULE-04`) และ `version` |
| **Alternative Flow** | กดปุ่ม 'ซิงค์ทันที' ด้วยมือเมื่อสัญญาณกลับมา |
| **Exception Flow** | Access Token หมดอายุ (`401`) → คงคิวใน IndexedDB และให้ Re-login แล้วซิงค์ต่อ; Server มีผลใหม่กว่า (`409`) → แจ้ง Conflict ตาม `DEC-TECH-003` |
| **Postconditions** | ไม่มีข้อมูลคะแนนสูญหายหรือบันทึกซ้ำซ้อนหลังกลับมาออนไลน์ |
| **Business Rules** | `RULE-04` |
| **Related Roles** | `ROLE-02` (Scorekeeper); System Scheduler / Worker · Permissions: `PERM-MAT-02` |
| **Related Data Entities** | `matches`, `match_entries`, `idempotency_keys` |
| **Related Decisions** | `DEC-BIZ-019`, `DEC-TECH-003` |
| **Related Audit Findings** | `DBA-09`, `FRA-06`, `FRA-23`, `SRC-10`, `XDA-02`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-18`:** Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ [PENDING DEC-TECH-003: นโยบาย 409 Conflict และ 401 Token Expiry ขณะออฟไลน์] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Offline-to-Online Sync, Duplicate Replay & Conflict/401 Test (T10) |
| **Requirement Status** | **PENDING TECHNICAL DECISION** |


### 4.7 Real-Time Live & OBS Overlay *(Original Module — Excel `FR` Sheet)*

#### FR-07.1: Real-Time Live Scoreboard for Spectators

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-07.1` *(Original ID Preserved · `CHG-019`)* |
| **Requirement Name** | Real-Time Live Scoreboard for Spectators |
| **Description** | **Original Excel (`FR!E22`):** Live Scoreboard ผ่าน WebSocket/SSE อัปเดตคะแนนบนจอมือถือผู้ชมทันทีโดยไม่ต้อง Refresh · **Business Value & Remediated Detail (`CHG-019`):** อัปเดตสกอร์สดบนมือถือผู้ชมทันทีโดยไม่ต้องรีเฟรชหน้าเว็บ· หมายเหตุ `SRC-10`: Source Ref `B-F09` ซ้ำกับ `FR-10.1` (`NEEDS EVIDENCE` — `DEC-BIZ-019`) |
| **Actor** | Public / System |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 2, Stack: Fullstack, Ref: `B-F09`)* |
| **Preconditions** | งานเปิดสาธารณะและมีระบบ Real-Time (`WebSocket` หรือ `SSE` ตาม `DEC-TECH-002`) + Redis Pub/Sub |
| **Trigger** | Server Commit การอัปเดตคะแนนของแมตช์สำเร็จ |
| **Main Flow** | 1) Backend Publish Event ผ่าน Redis Pub/Sub เฉพาะ Channel ของ `event_id`/`match_id` 2) Push ข้อมูลไปยังผู้ชมที่เชื่อมต่อ 3) หน้าจอมือถืออัปเดตคะแนนทันที `<= 1 วินาที` (`NFR-02`) โดยไม่ Refresh พร้อมป้าย Provisional/Official (`DEC-BIZ-007`) |
| **Alternative Flow** | Client เน็ตหลุดชั่วคราว → Reconnect อัตโนมัติและดึง Full State Resync |
| **Exception Flow** | ช่อง Real-Time ขัดข้อง → Fallback เป็น Polling ชั่วคราวและแสดงสถานะการเชื่อมต่อ |
| **Postconditions** | ผู้ชมเห็นสกอร์ล่าสุดสอดคล้องกับฐานข้อมูลภายใน `<= 1 วินาที` |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-01` (Public / Fan); System Scheduler / Worker · Permissions: `PERM-PUB-01` |
| **Related Data Entities** | `matches`, `match_entries` |
| **Related Decisions** | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` |
| **Related Audit Findings** | `BRA-17`, `FRA-06`, `FRA-24`, `SRC-10` |
| **Acceptance Criteria** | **`AC-FR-19`:** Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด [PENDING DEC-BIZ-007, DEC-TECH-002: แสดงป้าย Provisional/Official และเลือก WebSocket vs SSE] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | End-to-End Real-Time Latency & Reconnect Test (T04) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-07.2: OBS Live Broadcast Transparent Overlay URL

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-07.2` *(Original ID Preserved · `CHG-020`)* |
| **Requirement Name** | OBS Live Broadcast Transparent Overlay URL |
| **Description** | **Original Excel (`FR!E23`):** สร้าง OBS Browser Source URL พื้นหลังโปร่งใสสำหรับทีมไลฟ์สด (ดึงชื่อทีม โลโก้ สี เวลา และสกอร์สดจากระบบ) · **Business Value & Remediated Detail (`CHG-020`):** ให้ทีมถ่ายทอดสดนำสกอร์ โลโก้ และสีทีมขึ้นจอไลฟ์สดได้ทันทีด้วย Browser Source· เพิ่มการหมุนเวียน/เพิกถอน Token (`FRA-25`, `RBA-18`) |
| **Actor** | Event Admin / OBS Crew (DEC-BIZ-012) |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 2, Stack: Fullstack, Ref: `Differentiator`)* |
| **Preconditions** | แมตช์มี `obs_overlay_token` ที่ยังไม่ถูกเพิกถอน |
| **Trigger** | ทีมไลฟ์สดโหลด URL `/obs/overlay/:token` ใน OBS Browser Source |
| **Main Flow** | 1) ตรวจ `obs_overlay_token` (CSPRNG ≥128-bit) 2) เรนเดอร์พื้นหลังโปร่งใสพร้อมชื่อทีม โลโก้ สี เวลา และสกอร์ 3) รับอัปเดตสดผ่าน Real-Time Channel เดียวกับ `FR-07.1` |
| **Alternative Flow** | Event Admin สั่ง Rotate/Revoke `obs_overlay_token` เมื่อลิงก์รั่วไหล |
| **Exception Flow** | Token ไม่ถูกต้องหรือถูกเพิกถอน → `404/403` (ไม่แสดงข้อมูลแมตช์) |
| **Postconditions** | OBS Overlay แสดงผลโปร่งใสและอัปเดตคะแนนสด `<= 1 วินาที` |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin); OBS Crew *(Undefined — `DEC-BIZ-012`)* · Permissions: `PERM-OBS-01` |
| **Related Data Entities** | `teams`, `matches` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` |
| **Related Audit Findings** | `FRA-25`, `RBA-13`, `XDA-04` |
| **Acceptance Criteria** | **`AC-FR-20`:** Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ [PENDING DEC-BIZ-012, DEC-SEC-005: สิทธิ์สร้าง/หมุน Token และ Court-level URL] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | OBS Browser Source Render, Latency & Token Rotation Test (T04) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.8 Bracket อันดับ เหรียญ และ E-Cert *(Original Module — Excel `FR` Sheet)*

#### FR-08.1: Tournament Bracket Display, Auto-Advance & Lock/Unlock

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.1` *(Original ID Preserved · `CHG-021`)* |
| **Requirement Name** | Tournament Bracket Display, Auto-Advance & Lock/Unlock |
| **Description** | **Original Excel (`FR!E24`):** แสดงสายการแข่งขัน (Bracket) เลื่อนผู้ชนะเข้ารอบอัตโนมัติ และล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้) · **Business Value & Remediated Detail (`CHG-021`):** แสดงสายแข่งอัปเดตอัตโนมัติและป้องกันการแก้ผลย้อนหลังโดยพลการ· Sub-FR Proposed: `FR-08.1a` (Bracket UI), `FR-08.1b` (Auto-Advance), `FR-08.1c` (Lock/Unlock) |
| **Actor** | System / Event Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F07, B-F05`)* |
| **Preconditions** | รุ่นแข่งเป็น `knockout` หรือช่วง Knockout ของ `group_knockout` และมี `next_match_id` เชื่อมสายแล้ว |
| **Trigger** | แมตช์จบและเข้าเงื่อนไข Trigger เลื่อนสาย (`DEC-BIZ-007`) หรือ Event Admin สั่งปลดล็อก (`RULE-03`) |
| **Main Flow** | 1) แสดงแผนผังสายการแข่งขัน (Bracket) 2) เมื่อแมตช์ผ่าน Trigger ใน ACID Transaction ระบบนำผู้ชนะใส่ `next_match_id`/`next_slot` (และผู้แพ้ใส่ `loser_next_match_id` หาก `third_place_rule='single'`) 3) ล็อกไม่ให้ Scorekeeper แก้เมื่อแมตช์ถัดไปเริ่ม/จบ 4) Event Admin ปลดล็อกพร้อมระบุ `audit_logs.reason` และดำเนินการตาม Cascade Policy (`DEC-BIZ-009`) |
| **Alternative Flow** | แมตช์ที่เป็น `is_bye=true` เลื่อนทีมที่มีอยู่เข้ารอบถัดไปทันที |
| **Exception Flow** | คะแนนเสมอใน Knockout → ปฏิเสธจนกว่าจะกรอกผลชี้ขาด (`DEC-BIZ-004`); Scorekeeper พยายามแก้แมตช์ล็อก → `403` |
| **Postconditions** | สายการแข่งขันและประวัติการปลดล็อกถูกต้องสอดคล้องใน ACID Transaction |
| **Business Rules** | `BR-007`, `RULE-03` |
| **Related Roles** | `ROLE-04` (Event Admin); System Scheduler / Worker · Permissions: `PERM-MAT-03` |
| **Related Data Entities** | `matches`, `audit_logs` |
| **Related Decisions** | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Audit Findings** | `BRA-02`, `BRA-05`, `BRA-15`, `BRA-17`, `DBA-11`, `DBA-13`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-26`, `XDA-01`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-21`:** Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` [PENDING DEC-BIZ-004, DEC-BIZ-007, DEC-BIZ-009] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Auto-Advance + Bracket Lock + Admin Unlock Cascade & Audit Test (T05a, T07) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-08.2: Round Robin / Group Stage Standings & Tie-Breaker Calculation

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.2` *(Original ID Preserved · `CHG-022`)* |
| **Requirement Name** | Round Robin / Group Stage Standings & Tie-Breaker Calculation |
| **Description** | **Original Excel (`FR!E25`):** คำนวณตารางคะแนน Round Robin / Group Stage พร้อม Tie-breaker (คะแนน -> H2H -> ผลต่างประตู/เซต) · **Business Value & Remediated Detail (`CHG-022`):** คำนวณอันดับตารางคะแนนรอบพบกันหมดและรอบแบ่งกลุ่มอย่างถูกต้องตามกติกาของแต่ละกีฬา· เสนอปรับ Phase จาก Phase 3 มา Phase 1 (`XDA-01`, `DEC-BIZ-015`) |
| **Actor** | System |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 3, Stack: Backend, Ref: `Tournament`)* |
| **Preconditions** | รุ่นแข่งเป็น `round_robin` หรือรอบแบ่งกลุ่มของ `group_knockout` |
| **Trigger** | ผู้ชมเปิดตารางคะแนน หรือมีผลแมตช์ในกลุ่มได้รับการยืนยัน |
| **Main Flow** | 1) คำนวณตารางคะแนนสด/แคชจาก `match_entries` ตาม `RULE-02` 2) ใช้ตารางแต้มและลำดับ Tie-breaker ที่ตั้งค่าใน `divisions.scoring_config` / `tie_breaker_rules` (`DEC-BIZ-003`) 3) แสดงคะแนน ผลต่าง และอันดับกลุ่ม |
| **Alternative Flow** | Invalidate Redis Cache อัตโนมัติเมื่อมีการแก้ผลหรือปลดล็อกย้อนหลัง |
| **Exception Flow** | เสมอกันทุกเกณฑ์ → แสดงสถานะรอตัดสินตาม Final Tie-breaker ที่อนุมัติ (`DEC-BIZ-003`) |
| **Postconditions** | ตารางคะแนนตรงกับ `match_entries` 100% |
| **Business Rules** | `BR-003`, `RULE-02` |
| **Related Roles** | System Scheduler / Worker |
| **Related Data Entities** | `divisions`, `entries`, `match_entries` |
| **Related Decisions** | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Audit Findings** | `BRA-04`, `FRA-05`, `FRA-27`, `XDA-01`, `XDA-03` |
| **Acceptance Criteria** | **`AC-FR-22`:** Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` [PENDING DEC-BIZ-003, DEC-BIZ-015: กฎแต้ม/H2H 3+ ทีม และย้ายมา Phase 1] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Standings & Multi-Way Tie-Breaker Unit/Integration Test (T21) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-08.3: Placement Recording (Shared 3rd) & Medal Tally Aggregation

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.3` *(Original ID Preserved · `CHG-023`)* |
| **Requirement Name** | Placement Recording (Shared 3rd) & Medal Tally Aggregation |
| **Description** | **Original Excel (`FR!E26`):** บันทึกอันดับ 1–3 (รองรับอันดับ 3 ร่วม) และคำนวณตารางสรุปเหรียญรวมทุกกีฬาอัตโนมัติ · **Business Value & Remediated Detail (`CHG-023`):** สรุปอันดับรางวัล 1–3 (รองรับอันดับ 3 ร่วม) และตารางเหรียญรวมของงานอัตโนมัติ· Sub-FR Proposed: `FR-08.3a` (Placement Recording), `FR-08.3b` (Medal Tally) |
| **Actor** | Event Admin / System |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Fullstack, Ref: `A-F07, B-F06`)* |
| **Preconditions** | รุ่นแข่งขันสิ้นสุดและผลเป็นทางการ (`official`) |
| **Trigger** | Event Admin บันทึก/ยืนยันอันดับ 1–3 หรือผู้ชมเปิดตารางสรุปเหรียญรวม |
| **Main Flow** | 1) บันทึก `placements` (รองรับ 2 ทีมที่ `rank=3` เมื่อ `third_place_rule='shared'`) 2) ตรวจความสอดคล้อง `rank`↔`medal_type` 3) คำนวณตารางสรุปเหรียญรวมสด/แคชจาก `placements` โดยไม่เก็บยอดใน `teams` (`RULE-02`) เรียงตาม Medal Ordering Rule (`DEC-BIZ-004`) |
| **Alternative Flow** | คำนวณคะแนนถ้วยรวมจาก `SUM(placements.points)` หากงานเปิดใช้งาน |
| **Exception Flow** | บันทึกทีมเดิมซ้ำในรุ่นเดียวกัน → `409` (`UNIQUE(division_id, entry_id)`) |
| **Postconditions** | อันดับรางวัลและตารางสรุปเหรียญรวมอัปเดตถูกต้องสอดคล้องทุกกีฬา |
| **Business Rules** | `BR-004`, `RULE-02` |
| **Related Roles** | `ROLE-04` (Event Admin); System Scheduler / Worker · Permissions: `PERM-PLC-01` |
| **Related Data Entities** | `teams`, `placements` |
| **Related Decisions** | `DEC-BIZ-004`, `DEC-BIZ-012` |
| **Related Audit Findings** | `BRA-06`, `BRA-09`, `BRA-15`, `DBA-27`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-28` |
| **Acceptance Criteria** | **`AC-FR-23`:** Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` [PENDING DEC-BIZ-004: แหล่งข้อมูลอันดับ, เกณฑ์เรียงตารางเหรียญ และ `placements.points`] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Shared 3rd Place + Real-Time Medal Tally Consistency Test (T05a) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-08.4: Verified Online E-Certificate PDF & QR Verification

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-08.4` *(Original ID Preserved · `CHG-024`)* |
| **Requirement Name** | Verified Online E-Certificate PDF & QR Verification |
| **Description** | **Original Excel (`FR!E27`):** สร้างเกียรติบัตรออนไลน์ (Verified E-Certificate PDF) พร้อม QR Code ตรวจสอบความถูกต้องให้นักกีฬาที่ได้เหรียญ · **Business Value & Remediated Detail (`CHG-024`):** ออกเกียรติบัตรออนไลน์ที่ตรวจสอบความถูกต้องได้ด้วย QR Code ลดงานเอกสารหลังจบการแข่งขัน· แยกออกจาก T05 Phase 1 เป็น `T05b` (Phase 3) และเพิ่ม Revocation (`DBA-16`) |
| **Actor** | Event Admin / Team Manager / Public (DEC) |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 3, Stack: Backend/Frontend, Ref: `Differentiator`)* |
| **Preconditions** | มี `placements` ที่ได้รับการรับรอง (`official`) และมีรายชื่อนักกีฬาใน `entry_athletes` |
| **Trigger** | Event Admin สั่งออกเกียรติบัตรออนไลน์ หรือ Team Manager/ผู้มีสิทธิ์ดาวน์โหลด |
| **Main Flow** | 1) สร้างระเบียน `certificates` พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำด้วย Partial Unique) 2) สร้างไฟล์ PDF (PDFKit/Puppeteer) พร้อม QR Code ชี้ไปยังหน้าตรวจสอบ (`FR-15.4`) และเก็บใน Object Storage 3) อนุญาตดาวน์โหลดตามสิทธิ์ `PERM-CRT-01/02` (`DEC-BIZ-014`) |
| **Alternative Flow** | เพิกถอน (`status='revoked'`) และออกใหม่เมื่อผลแข่งถูกเปลี่ยนจาก Cascade (`DEC-BIZ-009`) |
| **Exception Flow** | ยังไม่มีรายชื่อนักกีฬาใน `entry_athletes` หรือผลยังไม่ `official` → ปฏิเสธ (`409`) |
| **Postconditions** | ออก E-Certificate PDF พร้อม QR ตรวจสอบได้ครบถ้วนและเพิกถอนได้เมื่อผลเปลี่ยน |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin); `ROLE-03` (Team Manager); `ROLE-01` (Public / Fan) · Permissions: `PERM-CRT-01`, `PERM-CRT-02`, `PERM-PLC-01` |
| **Related Data Entities** | `placements`, `certificates`, `entry_athletes` |
| **Related Decisions** | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` |
| **Related Audit Findings** | `DBA-08`, `DBA-16`, `FRA-05`, `FRA-29`, `RBA-03`, `RBA-07`, `XDA-01`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-24`:** Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` [PENDING DEC-BIZ-014, DEC-SEC-005: สิทธิ์ดาวน์โหลดสาธารณะและข้อมูล PII บนหน้า Verify] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | PDF Generation, Duplicate Guard, QR Verify & Revocation Test (T05b) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.9 Fan Mode, PR Card และผู้พัฒนา *(Original Module — Excel `FR` Sheet)*

#### FR-09.1: Zero-Login Fan Mode (Favorite Team Pinning)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-09.1` *(Original ID Preserved · `CHG-025`)* |
| **Requirement Name** | Zero-Login Fan Mode (Favorite Team Pinning) |
| **Description** | **Original Excel (`FR!E28`):** Zero-Login Fan Mode: กดติดตามทีมโปรดใน localStorage เพื่อปักหมุด "แมตช์ถัดไปของคุณ" และแผนที่สนามบนหน้าแรก · **Business Value & Remediated Detail (`CHG-025`):** ให้ผู้ชมติดตามทีมโปรดและดูแมตช์ถัดไปพร้อมแผนที่สนามบนหน้าแรกได้โดยไม่ต้องสมัครสมาชิก· Core `FR-09.1` สถานะ `CONFIRMED` (`FRA-30`); เชื่อม Push แยกติดตามใน `XDA-08` |
| **Actor** | Public / Fan |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 2, Stack: Frontend, Ref: `B-F08`)* |
| **Preconditions** | เบราว์เซอร์ผู้ชมรองรับ `localStorage` และงานเปิดสาธารณะ |
| **Trigger** | ผู้ชมกดปุ่ม 'ติดตามทีมโปรด' บนหน้าเว็บ `/e/:slug` |
| **Main Flow** | 1) บันทึก `team_id` โปรดลง `localStorage` ผูกกับ `slug` งาน 2) เมื่อเปิดหน้าแรก ระบบปักหมุดส่วน 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามของทีมนั้นโดยไม่ต้องล็อกอิน |
| **Alternative Flow** | กดยกเลิกติดตามหรือเปลี่ยนทีมโปรดได้ตลอดเวลา *(การเชื่อม Push รอ `DEC-BIZ-013`)* |
| **Exception Flow** | `localStorage` ถูกปิดใช้งาน → แสดงคำแนะนำและยังคงใช้งานหน้าเว็บปกติได้ |
| **Postconditions** | ผู้ชมติดตามแมตช์ถัดไปของทีมโปรดได้ทันทีแบบ Zero-Login |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-01` (Public / Fan) · Permissions: `PERM-PUB-01` |
| **Related Data Entities** | None (Client-side `localStorage`) |
| **Related Decisions** | `DEC-BIZ-013`, `DEC-BIZ-015` |
| **Related Audit Findings** | `FRA-30`, `SRC-06`, `XDA-03`, `XDA-08` |
| **Acceptance Criteria** | **`AC-FR-25`:** Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การเชื่อมกับ Push Notification รอ `DEC-BIZ-013`)* *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Client `localStorage` Persistence & Next-Match Pinning UI Test (T22) |
| **Requirement Status** | **CONFIRMED** |

#### FR-09.2: Match Result & Medal Tally Social Card Generator (PNG)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-09.2` *(Original ID Preserved · `CHG-026`)* |
| **Requirement Name** | Match Result & Medal Tally Social Card Generator (PNG) |
| **Description** | **Original Excel (`FR!E29`):** Match Result & Medal Tally Social Card Generator (HTML5 Canvas -> PNG) สำหรับฝ่าย PR แชร์ลง Facebook/LINE ทันที · **Business Value & Remediated Detail (`CHG-026`):** อำนวยความสะดวกฝ่ายประชาสัมพันธ์ในการสร้างภาพสรุปผลและเหรียญเพื่อแชร์ลงโซเชียล· เพิ่มข้อกำหนด CORS ของ Object Storage (`FRA-31`) |
| **Actor** | Event Admin / Public (DEC-BIZ-012) |
| **Priority** | `TBD` *(PROPOSED: Could Have; Original Excel Phase: Phase 3, Stack: Frontend, Ref: `Differentiator`)* |
| **Preconditions** | ผู้ใช้งานมีสิทธิ์ตาม Role ที่อนุมัติ (`DEC-BIZ-012`) และ Object Storage ตั้งค่า CORS ถูกต้อง |
| **Trigger** | ผู้ใช้เลือกแมตช์ที่จบแล้วหรือตารางเหรียญแล้วกดสร้าง Social Card |
| **Main Flow** | 1) โหลดชื่อทีม โลโก้ สีทีม และคะแนน/เหรียญ 2) เรนเดอร์ด้วย HTML5 Canvas (`html2canvas`) ตามธีมงาน 3) ดาวน์โหลดเป็นไฟล์ PNG สำหรับแชร์ Facebook/LINE |
| **Alternative Flow** | เลือก Template แนวตั้ง (Story) หรือสี่เหลี่ยมจัตุรัส (Post) หากกำหนดใน UI |
| **Exception Flow** | รูปโลโก้ติดปัญหา CORS → แสดง Fallback Badge สีทีม+ชื่อย่อแทนไม่ให้ Export ค้าง |
| **Postconditions** | ได้ไฟล์ภาพ PNG ครบถ้วนพร้อมใช้งานประชาสัมพันธ์ |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin); `ROLE-01` (Public / Fan) · Permissions: `PERM-CMS-01`, `PERM-PUB-01` |
| **Related Data Entities** | `matches`, `placements` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-BIZ-013` |
| **Related Audit Findings** | `FRA-06`, `FRA-31`, `RBA-13`, `XDA-04` |
| **Acceptance Criteria** | **`AC-FR-26`:** Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ [PENDING DEC-BIZ-012: ระบุ Role ผู้ใช้งาน 'ฝ่าย PR'] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Canvas PNG Export + Cross-Origin Asset CORS Test (T23) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-09.3: Event/Match Share Links, QR & Developer Information Page

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-09.3` *(Original ID Preserved · `CHG-027`)* |
| **Requirement Name** | Event/Match Share Links, QR & Developer Information Page |
| **Description** | **Original Excel (`FR!E30`):** ปุ่มแชร์ลิงก์/QR Code งานและแมตช์ รวมถึงหน้าเกี่ยวกับผู้พัฒนา (ชื่อ บทบาท และหน้าที่รับผิดชอบ) · **Business Value & Remediated Detail (`CHG-027`):** ให้ผู้ชมแชร์ลิงก์/QR ของงานหรือแมตช์ได้สะดวก และแสดงข้อมูลทีมผู้พัฒนาหากเป็นข้อกำหนดส่งมอบ· Sub-FR Proposed: `FR-09.3a` (Share/QR), `FR-09.3b` (Developer Info Page — รอ Confirm) |
| **Actor** | Public / Fan |
| **Priority** | `TBD` *(PROPOSED: Could Have; Original Excel Phase: Phase 1, Stack: Frontend, Ref: `A-F08, B-F07`)* |
| **Preconditions** | งานเปิดสาธารณะ |
| **Trigger** | ผู้ชมกดปุ่มแชร์ลิงก์/QR ของงานหรือแมตช์ หรือเปิดหน้าเกี่ยวกับผู้พัฒนา |
| **Main Flow** | 1) สร้าง Deep Link URL และ QR Code ของงาน/แมตช์ปัจจุบันให้คัดลอกหรือดาวน์โหลด 2) หน้าเกี่ยวกับผู้พัฒนาแสดงข้อมูล Static (ชื่อ บทบาท หน้าที่) *[ความจำเป็นของ Sub-FR `FR-09.3b` รอ `DEC-BIZ-013`]* |
| **Alternative Flow** | ใช้ Web Share API บนมือถือเมื่อเบราว์เซอร์รองรับ |
| **Exception Flow** | เบราว์เซอร์ไม่รองรับ Clipboard API → แสดงกล่องข้อความ URL ให้คัดลอกเอง |
| **Postconditions** | ผู้ชมแชร์ลิงก์/QR ได้ถูกต้องแม่นยำ |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-01` (Public / Fan) · Permissions: `PERM-PUB-01` |
| **Related Data Entities** | `events`, `matches` |
| **Related Decisions** | `DEC-BIZ-013` |
| **Related Audit Findings** | `FRA-04`, `FRA-32` |
| **Acceptance Criteria** | **`AC-FR-27`:** Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง [PENDING DEC-BIZ-013: ยืนยันความจำเป็นของ Sub-FR `FR-09.3b` หน้าเกี่ยวกับผู้พัฒนา] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Share Link/QR Validity + Static Page Render Test (T24) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.10 ระบบแจ้งเตือนหลายช่องทาง *(Original Module — Excel `FR` Sheet)*

#### FR-10.1: Multi-Channel Event Notifications (Web Push & LINE Messaging API)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-10.1` *(Original ID Preserved · `CHG-028`)* |
| **Requirement Name** | Multi-Channel Event Notifications (Web Push & LINE Messaging API) |
| **Description** | **Original Excel (`FR!E31`):** แจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม หรือผลแข่งออก ผ่าน Web Push Notification และ LINE Messaging API · **Business Value & Remediated Detail (`CHG-028`):** แจ้งเตือนผู้ติดตามก่อนแข่ง 15 นาที เมื่อเลื่อนสนาม หรือเมื่อผลแข่งออก· Sub-FR Proposed: `FR-10.1a` (Subscribe/Unsubscribe), `FR-10.1b` (Event Dispatch); ตัด LINE Notify (`SRC-07`); `B-F09` เป็น `NEEDS EVIDENCE` |
| **Actor** | System / Subscriber |
| **Priority** | `TBD` *(PROPOSED: Could Have; Original Excel Phase: Phase 3, Stack: Backend, Ref: `B-F09`)* |
| **Preconditions** | ผู้ใช้สมัครรับแจ้งเตือนใน `push_subscriptions` (Web Push keys หรือเป็นเพื่อน LINE OA แล้ว) |
| **Trigger** | ถึงเวลา 15 นาทีก่อน `matches.start_at`, มีการเลื่อนสนาม/เวลา หรือผลแมตช์ผ่านเกณฑ์แจ้งเตือน (`DEC-BIZ-007`) |
| **Main Flow** | 1) Scheduler/Event Worker สร้าง `dedup_key` ใน `notification_logs` กันส่งซ้ำ 2) ส่งผ่าน Web Push (RFC 8291) และ/หรือ LINE Messaging API *(ไม่ใช้ LINE Notify)* 3) บันทึกสถานะการส่งและจัดการ Retry |
| **Alternative Flow** | ผู้ใช้ยกเลิกการสมัครรับแจ้งเตือน (`is_active=false`) |
| **Exception Flow** | Endpoint หมดอายุ (`410 Gone`) → ปิด `is_active=false`; LINE โควตาเต็ม/Timeout → บันทึก Error และหยุด Retry ตามขีดจำกัด (`DEC-TECH-004`) |
| **Postconditions** | ผู้ติดตามได้รับแจ้งเตือนตรงเวลาโดยไม่เกิดการส่งซ้ำซ้อน |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | System Scheduler / Worker |
| **Related Data Entities** | `matches`, `push_subscriptions`, `notification_logs` |
| **Related Decisions** | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` |
| **Related Audit Findings** | `BRA-13`, `BRA-17`, `DBA-15`, `FRA-04`, `FRA-33`, `SRC-07`, `SRC-10`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-08` |
| **Acceptance Criteria** | **`AC-FR-28`:** Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ [PENDING DEC-TECH-004, DEC-BIZ-007, DEC-BIZ-019] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Subscription Lifecycle + Dedup Delivery + LINE/Web Push Integration Test (T25) |
| **Requirement Status** | **PENDING TECHNICAL DECISION** |


### 4.11 Audit Log และข้อพิพาทผลแข่ง *(Original Module — Excel `FR` Sheet)*

#### FR-11.1: Immutable Audit Logging & Historical Inspection

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-11.1` *(Original ID Preserved · `CHG-029`)* |
| **Requirement Name** | Immutable Audit Logging & Historical Inspection |
| **Description** | **Original Excel (`FR!E32`):** บันทึก Audit Log ทุกการแก้ไขคะแนน/สิทธิ์ (ผู้แก้ ค่าเดิม ค่าใหม่ เวลา IP) พร้อมดูประวัติย้อนหลัง · **Business Value & Remediated Detail (`CHG-029`):** รับประกันความโปร่งใสและตรวจสอบย้อนหลังได้ทุกการเปลี่ยนแปลงสำคัญในระบบ· Sub-FR Proposed: `FR-11.1a` (Audit Capture — เสนอ Phase 1), `FR-11.1b` (Audit Viewer UI — Phase 3) |
| **Actor** | System / Event Admin / Super Admin |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 3, Stack: Backend/Frontend, Ref: `Integrity`)* |
| **Preconditions** | เกิด Mutating Action สำคัญ (คะแนน, ปลดล็อก, สิทธิ์, อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน) |
| **Trigger** | Backend ทำ Transaction ของ Action ที่ต้องตรวจสอบเสร็จสิ้น หรือ Admin เปิดหน้าดูประวัติ |
| **Main Flow** | 1) บันทึก `audit_logs` (ผู้ทำ, `event_id` หรือ NULL สำหรับ Platform, `action`, `target_table`, `target_id`, `old_value`/`new_value` JSONB, `reason`, `ip_address` INET, เวลา) แบบ Append-only 2) Event Admin ดูได้เฉพาะงานตน, Super Admin ดูได้ทั้งระบบ |
| **Alternative Flow** | กรองประวัติตามช่วงเวลา ตาราง ผู้ใช้งาน หรือ `target_id` (Phase 3 UI) |
| **Exception Flow** | พยายาม UPDATE/DELETE แถวใน `audit_logs` → DB Engine ปฏิเสธด้วยสิทธิ์ระดับตาราง |
| **Postconditions** | มีหลักฐานตรวจสอบย้อนหลังที่แก้ไขไม่ได้ครบทุกเหตุการณ์สำคัญ |
| **Business Rules** | `RULE-03` |
| **Related Roles** | `ROLE-05` (Super Admin); `ROLE-04` (Event Admin); System Scheduler / Worker · Permissions: `PERM-AUD-01` |
| **Related Data Entities** | `audit_logs` |
| **Related Decisions** | `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Audit Findings** | `FRA-04`, `FRA-05`, `FRA-34`, `XDA-01` |
| **Acceptance Criteria** | **`AC-FR-29`:** Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant [PENDING DEC-BIZ-015: ย้าย `FR-11.1a` การบันทึกมา Phase 1] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Append-Only DB Privilege Check + Audit Coverage Test (T07) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-11.2: Match Result Dispute Submission by Team Manager

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-11.2` *(Original ID Preserved · `CHG-030`)* |
| **Requirement Name** | Match Result Dispute Submission by Team Manager |
| **Description** | **Original Excel (`FR!E33`):** Team Manager กดส่งคำร้องทักท้วงผล (Dispute) พร้อมหลักฐานให้ Event Admin ตรวจสอบก่อนปิดรับรองผล · **Business Value & Remediated Detail (`CHG-030`):** ให้ตัวแทนทีมที่เข้าแข่งขันส่งคำร้องทักท้วงผลพร้อมหลักฐานก่อนปิดรับรองผลได้อย่างเป็นระบบ· แก้ Conflict Guard `RBA-02` และย้ายข้อมูลจาก `audit_logs.dispute_note` ไป `disputes` (`DBA-07`) |
| **Actor** | Team Manager |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 3, Stack: Fullstack, Ref: `Integrity`)* |
| **Preconditions** | Team Manager ผ่าน `PERM-DSP-01` (`checkTeamScope`), ทีมเป็นคู่แข่งในแมตช์ และอยู่ในช่วง Dispute Window (`DEC-BIZ-011`) |
| **Trigger** | Team Manager กดส่งคำร้องทักท้วงผลพร้อมเหตุผลและไฟล์หลักฐาน |
| **Main Flow** | 1) ตรวจสิทธิ์และช่วงเวลาทักท้วง 2) ตรวจ File Validation ของหลักฐาน 3) บันทึกลงตาราง `disputes` (`status='open'`) และ `dispute_attachments` 4) เปลี่ยน `matches.result_status='disputed'` และระงับ Auto-Advance/E-Cert ตาม `DEC-BIZ-011` |
| **Alternative Flow** | Team Manager ติดตามสถานะคำร้องของทีมตนเอง (`PERM-DSP-01`) |
| **Exception Flow** | ทีมไม่ได้แข่งแมตช์นี้ → `403`; พ้น Dispute Window หรือผล `official` แล้ว → `409`; ไฟล์หลักฐานไม่ผ่าน → `422` |
| **Postconditions** | คำร้องทักท้วงเข้าสู่คิวตรวจสอบของ Event Admin (`FR-15.3`) พร้อมหลักฐานครบ |
| **Business Rules** | `BR-008` |
| **Related Roles** | `ROLE-03` (Team Manager) · Permissions: `PERM-DSP-01` |
| **Related Data Entities** | `disputes`, `dispute_attachments` |
| **Related Decisions** | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` |
| **Related Audit Findings** | `BRA-02`, `BRA-14`, `DBA-07`, `FRA-35`, `RBA-02`, `XDA-03`, `XDA-05` |
| **Acceptance Criteria** | **`AC-FR-30`:** Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin [PENDING DEC-BIZ-011: Dispute SLA & Freeze Policy] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Team Manager Submit + Non-Participant Reject (403) + Attachment Validation Test (T26) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.12 Auth, Multi-Tenant RBAC & Export *(Original Module — Excel `FR` Sheet)*

#### FR-12.1: JWT Authentication, Refresh Revocation & Multi-Tenant RBAC

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-12.1` *(Original ID Preserved · `CHG-031`)* |
| **Requirement Name** | JWT Authentication, Refresh Revocation & Multi-Tenant RBAC |
| **Description** | **Original Excel (`FR!E34`):** เข้าสู่ระบบ/ออกจากระบบด้วย JWT Access Token + Refresh Token (HttpOnly Cookie) พร้อม Revoke สิทธิ์และแยกสิทธิ์ข้ามงาน · **Business Value & Remediated Detail (`CHG-031`):** ควบคุมการยืนยันตัวตนและการแยกสิทธิ์ข้ามสถาบันอย่างปลอดภัยและถอนสิทธิ์ได้ทันที· Sub-FR Proposed: `FR-12.1a` (Auth/Session), `FR-12.1b` (Tenant RBAC Enforcement); ระบุ Platform Scope Exception (`XDA-07`) |
| **Actor** | All Authenticated Roles |
| **Priority** | `TBD` *(PROPOSED: Must Have; Original Excel Phase: Phase 1, Stack: Backend/Frontend, Ref: `B-F03, A-D07`)* |
| **Preconditions** | บัญชีผู้ใช้มี `users.is_active = true` และรหัสผ่านตรงกับ `password_hash` |
| **Trigger** | ผู้ใช้ส่งคำขอ Login, Refresh Token หรือ Logout/Revoke |
| **Main Flow** | 1) ตรวจ Credential + Rate Limit/Lockout (`DEC-SEC-004`) 2) ออก JWT Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) บันทึก Hash ใน `refresh_tokens` 3) ทุก API ผ่าน Middleware 4.5 ชั้นแยกสิทธิ์ข้ามงาน 4) เมื่อ Logout/Revoke ตั้งค่า `revoked_at` ทันที |
| **Alternative Flow** | Refresh Token Rotation ออก Token ใหม่และเพิกถอนตัวเก่า (`DEC-SEC-003`) |
| **Exception Flow** | รหัสผิดเกินเกณฑ์ → ล็อกชั่วคราว (`429/423`); บัญชีถูกระงับ (`is_active=false`) → `403`; Reuse Revoked Refresh Token → Revoke ทั้ง Family |
| **Postconditions** | ยืนยันตัวตนและแยกสิทธิ์ข้ามสถาบันได้ปลอดภัยพร้อมเพิกถอนสิทธิ์ทันที |
| **Business Rules** | `RULE-01` |
| **Related Roles** | `ROLE-02`..`ROLE-05` (Authenticated) · Permissions: `PERM-ACC-01` |
| **Related Data Entities** | `users`, `event_memberships`, `refresh_tokens` |
| **Related Decisions** | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` |
| **Related Audit Findings** | `FRA-04`, `FRA-36`, `RBA-04`, `RBA-09`, `RBA-17`, `XDA-03`, `XDA-07` |
| **Acceptance Criteria** | **`AC-FR-31`:** Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที [PENDING DEC-SEC-001, DEC-SEC-003, DEC-SEC-004] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Auth, Refresh Rotation, Revoke, Suspended User & Cross-Tenant IDOR Suite (T06) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-12.2: Official Competition Results & Medal Tally Export (PDF/Excel)

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-12.2` *(Original ID Preserved · `CHG-032`)* |
| **Requirement Name** | Official Competition Results & Medal Tally Export (PDF/Excel) |
| **Description** | **Original Excel (`FR!E35`):** Export รายงานสรุปผลการแข่งขันและตารางเหรียญฉบับทางการเป็น PDF/Excel เพื่อส่งผู้บริหารหลังจบงาน · **Business Value & Remediated Detail (`CHG-032`):** จัดทำรายงานสรุปผลฉบับทางการเพื่อนำเสนอผู้บริหารสถาบันหลังจบการแข่งขัน· ต้องแนบ Official Report Template ก่อนพัฒนา (`FRA-37`) |
| **Actor** | Event Admin |
| **Priority** | `TBD` *(PROPOSED: Should Have; Original Excel Phase: Phase 3, Stack: Backend, Ref: `B-F10`)* |
| **Preconditions** | Event Admin ผ่าน `PERM-PLC-01` ในงานตนเอง |
| **Trigger** | Event Admin สั่ง Export รายงานสรุปผลการแข่งขันและตารางเหรียญเป็น PDF หรือ Excel |
| **Main Flow** | 1) ตรวจสถานะการรับรองผล (แสดงป้าย Draft หากยังมีแมตช์ยังไม่ `official` ตาม `DEC-BIZ-011`) 2) ดึงข้อมูลจาก `placements`/`matches`/`match_entries` 3) สร้างไฟล์ตาม Official Template (`FR-12.2` / `FRA-37`) และส่งให้ดาวน์โหลด |
| **Alternative Flow** | เลือก Export เฉพาะบางชนิดกีฬาหรือสรุปรวมทั้งงาน |
| **Exception Flow** | งานขนาดใหญ่ใช้เวลานาน → รันเป็น Async Job และแจ้งลิงก์ดาวน์โหลดเมื่อพร้อม |
| **Postconditions** | ได้ไฟล์ PDF/Excel ฉบับทางการที่มีตัวเลขตรงกับฐานข้อมูล 100% |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-PLC-01` |
| **Related Data Entities** | `matches`, `match_entries`, `placements` |
| **Related Decisions** | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` |
| **Related Audit Findings** | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-05`, `FRA-37`, `RBA-13` |
| **Acceptance Criteria** | **`AC-FR-32`:** Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` [PENDING DEC-BIZ-011: Template ทางการและเงื่อนไขการรับรองผลครบ] *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | PDF/Excel Data Reconciliation vs DB Query Test (T27) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.13 Account, Membership & Event Lifecycle Administration *(Proposed Remediation Module — `GAP-01..05`, `RBA-08`)*

#### FR-13.1: User Provisioning & Event Membership Management *(Proposed New FR — `CHG-033`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.1` *(Proposed Remediation ID · `CHG-033`)* |
| **Requirement Name** | User Provisioning & Event Membership Management |
| **Description** | Super Admin สร้าง/ระงับบัญชีระดับแพลตฟอร์มและแต่งตั้ง Event Admin; Event Admin เชิญ/สร้าง/ปิดใช้งาน `event_memberships` เฉพาะในงานตนเองโดยห้ามแก้ Credential บัญชีที่มี Membership ในงานอื่น [PENDING DEC-SEC-001] · **Business Value & Source Gap:** ปิดช่องว่าง Orphan Permission ใน RBAC และป้องกัน Cross-Tenant Account Takeover (`RBA-08`) *(Source Basis: RBAC!E11, RBAC!F11, users.is_active (`GAP-01`, `RBA-08`))* |
| **Actor** | Super Admin (`ROLE-05`), Event Admin (`ROLE-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Super Admin (`PERM-ACC-03`) หรือ Event Admin (`PERM-ACC-02` ในงานตนเอง) |
| **Trigger** | สร้าง/เชิญ/แก้ไข/ปิดใช้งานสิทธิ์ผู้ใช้ในงาน |
| **Main Flow** | 1) Super Admin สร้างบัญชี/แต่งตั้ง `event_admin` หรือระงับ `users.is_active` 2) Event Admin เชิญหรือสร้าง Membership (`scorekeeper`/`team_manager`) ในงานตนและปิดสิทธิ์ผ่าน `event_memberships.is_active=false` โดยห้ามแก้ Credential บัญชีที่มี Membership งานอื่น (`DEC-SEC-001`) |
| **Alternative Flow** | ส่ง One-Time Activation Link ให้ผู้ใช้ใหม่ตั้งรหัสผ่านเอง |
| **Exception Flow** | Event Admin พยายามแก้รหัส/ระงับบัญชีที่มี Membership งานอื่นหรือ Super Admin → ปฏิเสธ `403` + บันทึก Audit |
| **Postconditions** | จัดการสิทธิ์ในงานได้โดยไม่เกิด Cross-Tenant Account Takeover |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-05` (Super Admin); `ROLE-04` (Event Admin) · Permissions: `PERM-ACC-02`, `PERM-ACC-03` |
| **Related Data Entities** | `users`, `event_memberships` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | RBAC!E11, RBAC!F11, users.is_active (`GAP-01`, `RBA-08`) |
| **Acceptance Criteria** | **`AC-FR-33`:** Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Cross-Tenant Account Escalation Negative Test (T06) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-13.2: Self-Service Password Management & Password Reset *(Proposed New FR — `CHG-034`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.2` *(Proposed Remediation ID · `CHG-034`)* |
| **Requirement Name** | Self-Service Password Management & Password Reset |
| **Description** | ผู้ใช้ที่มีบัญชีทุก Role เปลี่ยนรหัสผ่านตนเองได้เมื่อยืนยันรหัสเดิม และรีเซ็ตรหัสผ่านผ่าน One-Time Token ที่มีอายุจำกัด พร้อมบังคับ Password Policy และ Revoke Refresh Token เดิมทั้งหมด [PENDING DEC-SEC-004] · **Business Value & Source Gap:** รองรับการเปลี่ยนรหัสผ่านตนเองของทุก Role และกรณีลืมรหัสผ่านอย่างปลอดภัย *(Source Basis: RBAC!C11 (`GAP-02`, `FRA-36`, `RBA-04`))* |
| **Actor** | All Authenticated Users (`ROLE-02`..`ROLE-05`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | ผู้ใช้ที่มีบัญชีล็อกอิน (`PERM-ACC-01`) หรือร้องขอลืมรหัสผ่าน |
| **Trigger** | ผู้ใช้เปลี่ยนรหัสผ่านตนเองหรือกดลืมรหัสผ่าน |
| **Main Flow** | 1) เปลี่ยนรหัส: ยืนยันรหัสเดิม + ตรวจ Password Policy (`DEC-SEC-004`) + อัปเดต `password_hash` + Revoke `refresh_tokens` เดิมทั้งหมด 2) ลืมรหัส: ส่ง One-Time Token อายุจำกัดให้ตั้งรหัสใหม่ |
| **Alternative Flow** | บังคับเปลี่ยนรหัสครั้งแรกเมื่อ `must_change_password=true` |
| **Exception Flow** | รหัสเดิมไม่ถูกต้อง → `401`; รหัสใหม่ไม่ผ่านเกณฑ์ → `422`; Reset Token หมดอายุ → `410/400` |
| **Postconditions** | รหัสผ่านได้รับการอัปเดตอย่างปลอดภัยและ Session เดิมถูกเพิกถอน |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-02`..`ROLE-05` (Authenticated) · Permissions: `PERM-ACC-01` |
| **Related Data Entities** | `users`, `refresh_tokens` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | RBAC!C11 (`GAP-02`, `FRA-36`, `RBA-04`) |
| **Acceptance Criteria** | **`AC-FR-34`:** Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Password Policy + Token Expiry + Session Revocation Test (T06) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-13.3: Scorekeeper Sport Scope Assignment *(Proposed New FR — `CHG-035`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.3` *(Proposed Remediation ID · `CHG-035`)* |
| **Requirement Name** | Scorekeeper Sport Scope Assignment |
| **Description** | Event Admin มอบหมายหรือถอน `sport_id` ให้กับ `membership_id` ที่มี `role='scorekeeper'` ภายใน `event_id` เดียวกันเท่านั้น (ระบบป้องกันการมอบหมายให้ Role อื่นหรือกีฬาข้ามงาน) · **Business Value & Source Gap:** ให้ Event Admin กำหนดและเพิกถอนชนิดกีฬาที่ Scorekeeper แต่ละคนรับผิดชอบ *(Source Basis: Database!B21 (`scorekeeper_assignments`, `GAP-03`, `RBA-14`))* |
| **Actor** | Event Admin (`ROLE-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Event Admin ผ่าน `PERM-ACC-02`, มี Membership ที่ `role='scorekeeper'` และ `sport_id` ในงานเดียวกัน |
| **Trigger** | Event Admin มอบหมายหรือถอนชนิดกีฬาให้ Scorekeeper |
| **Main Flow** | 1) ตรวจว่า `membership_id` มี `role='scorekeeper'` และ `sport_id` อยู่ `event_id` เดียวกัน 2) บันทึก/ลบใน `scorekeeper_assignments` 3) บันทึก Audit Log |
| **Alternative Flow** | มอบหมายหลายชนิดกีฬาให้ Scorekeeper คนเดียว |
| **Exception Flow** | ผูกให้ Role อื่นที่ไม่ใช่ Scorekeeper หรือกีฬาข้ามงาน → `422/403` |
| **Postconditions** | Layer 4 `checkSportScope` บังคับสิทธิ์ได้ทันทีตามตารางมอบหมาย |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-ACC-02` |
| **Related Data Entities** | `sports`, `scorekeeper_assignments` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | Database!B21 (`scorekeeper_assignments`, `GAP-03`, `RBA-14`) |
| **Acceptance Criteria** | **`AC-FR-35`:** Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Sport Scope Assignment & Cross-Sport Rejection Test (T06) |
| **Requirement Status** | **PROPOSED** |

#### FR-13.4: Event Lifecycle Management (Pending / Active / Suspended / Archived) *(Proposed New FR — `CHG-036`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-13.4` *(Proposed Remediation ID · `CHG-036`)* |
| **Requirement Name** | Event Lifecycle Management (Pending / Active / Suspended / Archived) |
| **Description** | Super Admin เปลี่ยนสถานะงานตาม State Machine (`draft/pending/active/suspended/archived`) โดย Layer 2 บังคับสิทธิ์อ่าน/เขียนตามสถานะและ `is_public` [PENDING DEC-BIZ-010] · **Business Value & Source Gap:** ควบคุมการเปิด ระงับ และเก็บถาวรงานแข่งขันพร้อมผลต่อการเข้าถึงข้อมูล *(Source Basis: RBAC!A4, RBAC!C17 (`GAP-05`, `RBA-15`, `BRA-18`))* |
| **Actor** | Super Admin (`ROLE-05`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Super Admin ผ่าน `PERM-EVT-01` |
| **Trigger** | Super Admin เปลี่ยนสถานะงาน (`draft\|pending\|active\|suspended\|archived`) |
| **Main Flow** | 1) ตรวจความถูกต้องของ State Transition (`DEC-BIZ-010`) 2) อัปเดต `events.status` และบันทึก Audit Log 3) Layer 2 บังคับ Read-only (`archived`) หรือปิดการเข้าถึง (`suspended`) ทันที |
| **Alternative Flow** | ปลดระงับงานกลับเป็น `active` พร้อมบันทึกเหตุผล |
| **Exception Flow** | Transition ผิดลำดับ → `409`; Event Admin พยายามเปลี่ยนสถานะเอง → `403` |
| **Postconditions** | วงจรชีวิตงานถูกควบคุมอย่างเป็นระบบทุก Endpoint |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-05` (Super Admin) · Permissions: `PERM-EVT-01` |
| **Related Data Entities** | `events` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | RBAC!A4, RBAC!C17 (`GAP-05`, `RBA-15`, `BRA-18`) |
| **Acceptance Criteria** | **`AC-FR-36`:** Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Event State Transition & Layer 2 Access Enforcement Test (T11) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.14 Registration Governance & Manual Bracket Setup *(Proposed Remediation Module — `GAP-06..08`, `GAP-17`, `XDA-01`)*

#### FR-14.1: Registration Window Control & Athlete Verification Workflow *(Proposed New FR — `CHG-037`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-14.1` *(Proposed Remediation ID · `CHG-037`)* |
| **Requirement Name** | Registration Window Control & Athlete Verification Workflow |
| **Description** | Event Admin กำหนดวันเวลาเปิด-ปิดรับสมัคร และตรวจสอบอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลให้นักกีฬาที่ Team Manager ส่งเข้ามา [PENDING DEC-BIZ-005] · **Business Value & Source Gap:** บังคับการลงทะเบียนก่อนปิดรับสมัครและให้ Event Admin อนุมัติหรือปฏิเสธรายชื่อนักกีฬา *(Source Basis: RBAC!D7, RBAC!E7, athletes.is_verified (`GAP-06`, `GAP-07`, `FRA-16`))* |
| **Actor** | Event Admin (`ROLE-04`), Team Manager (`ROLE-03`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Event Admin ผ่าน `PERM-ATH-02` ในงานตนเอง |
| **Trigger** | Event Admin ตั้งช่วงเวลาเปิด-ปิดรับสมัคร หรือตรวจสอบอนุมัติ/ปฏิเสธรายชื่อนักกีฬา |
| **Main Flow** | 1) กำหนด `registration_open_at`/`registration_close_at` 2) ตรวจเอกสาร/รูปถ่ายนักกีฬา 3) กดอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลและแจ้ง Team Manager (`DEC-BIZ-005`) |
| **Alternative Flow** | อนุมัติแบบกลุ่ม (Bulk Verify) สำหรับนักกีฬาที่ผ่านเกณฑ์ครบ |
| **Exception Flow** | ปฏิเสธโดยไม่ระบุเหตุผล → `422` |
| **Postconditions** | เฉพาะนักกีฬาที่ผ่านอนุมัติเท่านั้นที่ออก E-ID และลงสนามได้ |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin); `ROLE-03` (Team Manager) · Permissions: `PERM-ATH-01`, `PERM-ATH-02` |
| **Related Data Entities** | `events`, `athletes` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | RBAC!D7, RBAC!E7, athletes.is_verified (`GAP-06`, `GAP-07`, `FRA-16`) |
| **Acceptance Criteria** | **`AC-FR-37`:** Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Registration Window Boundary & Approval/Rejection Flow Test (T02) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-14.2: Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) *(Proposed New FR — `CHG-038`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-14.2` *(Proposed Remediation ID · `CHG-038`)* |
| **Requirement Name** | Manual Division Entry, Seeding, Grouping & Bracket Setup (Phase 1) |
| **Description** | Event Admin จัดการ `entries` (`group_name`, `seed_number`, `status`) และสร้าง/เชื่อมโยงสายแข่ง (`matches.next_match_id`, `loser_next_match_id`, `is_bye`) แบบ Manual พร้อมตรวจป้องกัน Cycle [PENDING DEC-BIZ-015, DEC-BIZ-004] · **Business Value & Source Gap:** ปลดล็อกให้ Phase 1 สร้างสายแข่ง Knockout + Bye และกำหนดกลุ่ม/Seed ได้โดยไม่ต้องรอ Auto-Scheduler ใน Phase 3 *(Source Basis: Database!B13 (`entries`), Overview!D33 (`GAP-08`, `GAP-17`, `XDA-01`))* |
| **Actor** | Event Admin (`ROLE-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Event Admin ผ่าน `PERM-TEAM-01` และมี `divisions`/`teams` ในงานแล้ว |
| **Trigger** | Event Admin จัดกลุ่ม, วาง Seed หรือสร้างสายแข่ง Knockout + Bye แบบ Manual (Phase 1) |
| **Main Flow** | 1) กำหนด `entries.group_name` และ `seed_number` 2) สร้าง `matches` พร้อมผูก `next_match_id`, `loser_next_match_id` และ `is_bye` 3) ระบบตรวจป้องกัน Cycle และการเชื่อมข้าม Division (`DBA-29`) |
| **Alternative Flow** | แก้ไขสายแข่งก่อนแมตช์แรกเริ่มแข่ง |
| **Exception Flow** | พบ Loop/Cycle ใน `next_match_id` หรือเชื่อมข้ามรุ่น → ปฏิเสธ `422` |
| **Postconditions** | Phase 1 สามารถสร้างสายแข่งและวาง Bye ใช้งานได้จริงโดยไม่ต้องรอ Phase 3 |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-TEAM-01` |
| **Related Data Entities** | `entries`, `matches` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | Database!B13 (`entries`), Overview!D33 (`GAP-08`, `GAP-17`, `XDA-01`) |
| **Acceptance Criteria** | **`AC-FR-38`:** Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Manual Bracket Integrity, Cycle Rejection & Bye Advancement Test (T03a) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.15 Result Approval, Competition Exceptions, Dispute Resolution & Certificate Revocation *(Proposed Remediation Module — `GAP-11..14`, `GAP-23..24`)*

#### FR-15.1: Match Result Submission, Verification & Official Certification Workflow *(Proposed New FR — `CHG-039`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.1` *(Proposed Remediation ID · `CHG-039`)* |
| **Requirement Name** | Match Result Submission, Verification & Official Certification Workflow |
| **Description** | ควบคุมการเปลี่ยนสถานะผล `pending → live_provisional → submitted → verified → official` พร้อมระบุผู้ส่ง ผู้ยืนยัน และกฎ Segregation of Duties [PENDING DEC-BIZ-007, DEC-BIZ-008] · **Business Value & Source Gap:** เชื่อมโยงคอลัมน์ `reported_by`/`verified_by`/`result_status` ให้เป็น Workflow ยืนยันผลที่ปลอดภัยและโปร่งใส *(Source Basis: matches(reported_by, verified_by, result_status), RBAC!E9 (`GAP-11`, `BRA-02`))* |
| **Actor** | Scorekeeper (`ROLE-02`), Event Admin (`ROLE-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Scorekeeper (`PERM-MAT-02`) ส่งผลแล้ว และ Event Admin (`PERM-MAT-03`) ตรวจสอบ |
| **Trigger** | Scorekeeper กดส่งผล (`submitted`) และ Event Admin กดยืนยัน (`verified`) / รับรอง (`official`) |
| **Main Flow** | 1) บันทึก `reported_by` ตอนส่งผล 2) ตรวจกฎ Maker-Checker (`DEC-BIZ-008`) 3) บันทึก `verified_by` และเปลี่ยน `result_status` ตาม State Machine (`DEC-BIZ-007`) 4) Trigger Auto-Advance และ Notification ตามสถานะที่อนุมัติ |
| **Alternative Flow** | โหมด Fast-Track ต่อ Event หากอนุมัติ Option C ใน `DEC-BIZ-007` |
| **Exception Flow** | Scorekeeper พยายามเรียก Endpoint ยืนยันผล → `403`; ข้ามลำดับสถานะ → `409` |
| **Postconditions** | ผลการแข่งขันผ่านการรับรองอย่างโปร่งใสพร้อมหลักฐานผู้ส่งและผู้ยืนยัน |
| **Business Rules** | `BR-007` |
| **Related Roles** | `ROLE-04` (Event Admin); `ROLE-02` (Scorekeeper) · Permissions: `PERM-MAT-02`, `PERM-MAT-03` |
| **Related Data Entities** | `matches`, `match_entries` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | matches(reported_by, verified_by, result_status), RBAC!E9 (`GAP-11`, `BRA-02`) |
| **Acceptance Criteria** | **`AC-FR-39`:** Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Result State Machine + Unauthorized Verify Negative Test (T04, T07) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-15.2: Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) *(Proposed New FR — `CHG-040`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.2` *(Proposed Remediation ID · `CHG-040`)* |
| **Requirement Name** | Competition Exception Handling (Walkover, Forfeit, DQ, Cancel, Reschedule) |
| **Description** | Event Admin บันทึกผล `walkover`, `forfeit`, `disqualified`, ยกเลิก (`cancelled`) หรือเลื่อนแข่ง/ย้ายสนาม (`postponed` → ตรวจชนเวลาใหม่ + แจ้งเตือน) พร้อมบันทึกเหตุผลใน Audit Log [PENDING DEC-BIZ-004, DEC-BIZ-006] · **Business Value & Source Gap:** รองรับเหตุการณ์จริงหน้าสนามที่ไม่ได้จบด้วยการแข่งปกติ *(Source Basis: FR-10.1 ('เลื่อนสนาม') (`GAP-12`, `GAP-13`, `GAP-14`, `BRA-03`))* |
| **Actor** | Event Admin (`ROLE-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Event Admin ผ่าน `PERM-SCH-01` / `PERM-MAT-03` |
| **Trigger** | เกิดเหตุไม่ปกติหน้าสนาม (ทีมไม่มาแข่ง, ถูกตัดสิทธิ์, ยกเลิก, ฝนตกเลื่อนสนาม) |
| **Main Flow** | 1) เลือกประเภทข้อยกเว้น (`walkover\|forfeit\|disqualified\|cancelled\|postponed`) พร้อมระบุเหตุผล 2) หาก Walkover/DQ ใช้ Default Score/ผลต่อ Standings ตามกติการุ่น (`DEC-BIZ-004`) 3) หากเลื่อนแข่งให้ตรวจเวลาชนใหม่และส่งแจ้งเตือน (`FR-10.1`) 4) บันทึก Audit Log |
| **Alternative Flow** | ย้ายสนามโดยคงเวลาเดิม |
| **Exception Flow** | เวลาใหม่ชนกับแมตช์อื่น → แจ้งเตือน Conflict (`FR-05.2`); ไม่มีเหตุผล → `422` |
| **Postconditions** | เหตุการณ์พิเศษหน้าสนามถูกบันทึกและคำนวณผลต่อเนื่องอย่างถูกต้อง |
| **Business Rules** | `BR-004` |
| **Related Roles** | `ROLE-04` (Event Admin) · Permissions: `PERM-MAT-03`, `PERM-SCH-01` |
| **Related Data Entities** | `entries`, `matches`, `match_entries` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | FR-10.1 ('เลื่อนสนาม') (`GAP-12`, `GAP-13`, `GAP-14`, `BRA-03`) |
| **Acceptance Criteria** | **`AC-FR-40`:** Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Walkover, DQ, Cancellation & Rescheduling Integration Test (T28) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-15.3: Dispute Review & Resolution by Event Admin *(Proposed New FR — `CHG-041`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.3` *(Proposed Remediation ID · `CHG-041`)* |
| **Requirement Name** | Dispute Review & Resolution by Event Admin |
| **Description** | Event Admin ตรวจสอบคำร้อง `disputes` พร้อมไฟล์หลักฐาน และตัดสินรับคำร้อง (`uphold` → เปิดปลดล็อกแก้ผล) หรือปฏิเสธ (`dismiss`) พร้อมเหตุผลและแจ้งผลกลับไปยัง Team Manager [PENDING DEC-BIZ-011] · **Business Value & Source Gap:** ปิดวงจรคำร้องทักท้วงผลแข่งฝั่ง Event Admin ให้ครบถ้วน *(Source Basis: FR-11.2 ('ให้ Event Admin ตรวจสอบก่อนปิดรับรองผล') (`GAP-23`, `FRA-35`, `DBA-07`))* |
| **Actor** | Event Admin (`ROLE-04`), Team Manager (`ROLE-03`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Event Admin ผ่าน `PERM-DSP-02` และมีคำร้อง `disputes.status='open'` |
| **Trigger** | Event Admin ตรวจสอบคำร้องทักท้วงผลและบันทึกคำตัดสิน |
| **Main Flow** | 1) ตรวจเหตุผลและ `dispute_attachments` 2) เลือกตัดสิน `upheld` (รับคำร้อง → เปิดทางปลดล็อกแก้ผล) หรือ `dismissed` (ยกคำร้อง → ปลดระงับเดินหน้าต่อ) พร้อม `decision_note` 3) บันทึก `reviewed_by`/`resolved_at` และแจ้ง Team Manager |
| **Alternative Flow** | เปลี่ยนสถานะเป็น `under_review` ระหว่างเรียกสอบพยาน |
| **Exception Flow** | ตัดสินโดยไม่ระบุ `decision_note` → `422`; ตัดสินคำร้องที่ปิดไปแล้ว → `409` |
| **Postconditions** | คำร้องทักท้วงปิดกระบวนการพร้อมบันทึกหลักฐานครบถ้วน |
| **Business Rules** | `BR-008` |
| **Related Roles** | `ROLE-04` (Event Admin); `ROLE-03` (Team Manager) · Permissions: `PERM-DSP-02` |
| **Related Data Entities** | `audit_logs`, `disputes` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | FR-11.2 ('ให้ Event Admin ตรวจสอบก่อนปิดรับรองผล') (`GAP-23`, `FRA-35`, `DBA-07`) |
| **Acceptance Criteria** | **`AC-FR-41`:** Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Dispute End-to-End Resolution & Freeze Release Test (T26) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |

#### FR-15.4: Public E-Certificate Verification & Revocation Management *(Proposed New FR — `CHG-042`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-15.4` *(Proposed Remediation ID · `CHG-042`)* |
| **Requirement Name** | Public E-Certificate Verification & Revocation Management |
| **Description** | หน้าสาธารณะตรวจสอบ `verify_code` แสดงสถานะ `Valid` หรือ `Revoked` (พร้อมเหตุผล/วันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist และมี Rate Limiting [PENDING DEC-BIZ-014, DEC-SEC-005] · **Business Value & Source Gap:** รับประกันความน่าเชื่อถือของ QR เกียรติบัตรทั้งกรณีปกติและกรณีถูกเพิกถอนเมื่อผลเปลี่ยน *(Source Basis: FR-08.4 ('QR Code ตรวจสอบความถูกต้อง') (`GAP-24`, `FRA-29`, `DBA-16`))* |
| **Actor** | Event Admin (`ROLE-04`), Public / Fan (`ROLE-01`) |
| **Priority** | `TBD` *(PROPOSED: Should Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | มี `certificates.verify_code` ที่ออกโดยระบบ |
| **Trigger** | บุคคลทั่วไปสแกน QR บน E-Certificate หรือ Event Admin สั่งเพิกถอนเกียรติบัตร |
| **Main Flow** | 1) หน้าสาธารณะตรวจ `verify_code` ภายใต้ Rate Limit แสดงสถานะ `VALID` หรือ `REVOKED` (พร้อมวันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist (`DEC-BIZ-014`) 2) Event Admin เพิกถอนได้เมื่อผลเปลี่ยน (`DEC-BIZ-009`) |
| **Alternative Flow** | ออกเกียรติบัตรฉบับใหม่พร้อม `verify_code` ใหม่หลังแก้ผลเสร็จ |
| **Exception Flow** | รหัสไม่พบ → `404` (ข้อความทั่วไปกัน Enumeration); เรียกถี่เกินเกณฑ์ → `429` |
| **Postconditions** | ตรวจสอบความถูกต้องและสถานะการเพิกถอนเกียรติบัตรได้แบบ Real-Time |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-04` (Event Admin); `ROLE-01` (Public / Fan) · Permissions: `PERM-CRT-02`, `PERM-PLC-01` |
| **Related Data Entities** | `certificates` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | FR-08.4 ('QR Code ตรวจสอบความถูกต้อง') (`GAP-24`, `FRA-29`, `DBA-16`) |
| **Acceptance Criteria** | **`AC-FR-42`:** Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | QR Verify Valid/Revoked + Rate Limit + PII Redaction Test (T05b) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


### 4.16 Platform-Level Cross-Tenant Reporting *(Proposed Remediation Module — `GAP-26`, `XDA-04`)*

#### FR-16.1: Platform-Wide Analytics & Summary Report for Super Admin *(Proposed New FR — `CHG-043`)*

| Field | Specification |
|---|---|
| **Requirement ID** | `FR-16.1` *(Proposed Remediation ID · `CHG-043`)* |
| **Requirement Name** | Platform-Wide Analytics & Summary Report for Super Admin |
| **Description** | Super Admin ดูภาพรวมและ Export สถิติระดับแพลตฟอร์ม (จำนวนงาน, จำนวนนักกีฬา, จำนวนแมตช์, สถานะงานทุกสถาบัน) ผ่าน Platform Endpoint ที่ไม่ผูก `event_id` เดียว [PENDING DEC-BIZ-013] · **Business Value & Source Gap:** รองรับสิทธิ์ของ Super Admin ที่ระบุไว้ใน `RBAC!F10` *(Source Basis: RBAC!F10 ('ดูรายงานรวมทั้งแพลตฟอร์ม') (`GAP-26`, `XDA-04`))* |
| **Actor** | Super Admin (`ROLE-05`) |
| **Priority** | `TBD` *(PROPOSED: Could Have — Pending `DEC-BIZ-015`)* |
| **Preconditions** | Super Admin ผ่าน `PERM-PLT-01` (Platform Endpoint ไม่ผูก `event_id` เดียว) |
| **Trigger** | Super Admin เปิดหน้าแดชบอร์ดสรุประดับแพลตฟอร์มหรือสั่ง Export |
| **Main Flow** | 1) รวบรวมสถิติทุกสถาบัน (จำนวนงานตามสถานะ, จำนวนนักกีฬา, จำนวนแมตช์) 2) แสดงผลและรองรับ Export ตามข้อกำหนด (`DEC-BIZ-013`) |
| **Alternative Flow** | กรองตามปีการศึกษาหรือสถานะงาน |
| **Exception Flow** | Event Admin หรือ Role อื่นพยายามเข้าถึง → `403` |
| **Postconditions** | Super Admin เห็นภาพรวมทั้งแพลตฟอร์มโดยไม่เปิดเผย PII เกินจำเป็น |
| **Business Rules** | None *(Subject to General Tenant/RBAC Governance)* |
| **Related Roles** | `ROLE-05` (Super Admin) · Permissions: `PERM-PLT-01` |
| **Related Data Entities** | `events`, `athletes`, `matches` |
| **Related Decisions** | None *(Pending Working Copy Sign-Off)* |
| **Related Audit Findings** | RBAC!F10 ('ดูรายงานรวมทั้งแพลตฟอร์ม') (`GAP-26`, `XDA-04`) |
| **Acceptance Criteria** | **`AC-FR-43`:** Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 *(ดูรายละเอียด Test Steps & Pass Criteria ใน Section 12)* |
| **Verification Method** | Platform Report Aggregation & Role Isolation Test (T29) |
| **Requirement Status** | **PENDING BUSINESS DECISION** |


---

## 5. NON-FUNCTIONAL REQUIREMENTS

> **Strict Evidence Policy (ห้ามแต่งตัวเลขที่ไม่มีหลักฐาน):** ตัวเลขคุณภาพทั้งหมดในหมวดนี้มาจาก `NFR!C3:C9` ของ Excel ต้นฉบับเท่านั้น (เช่น `360px–430px`, `>= 44px`, `<= 3 ขั้นตอน`, `<= 2s`, `<= 500ms`, `<= 1s`, `<= 2MB`, `>= 4.5:1`, `100+` concurrent WS/แมตช์, `<= 15 นาที`) เกณฑ์ที่ยังไม่มีการอนุมัติ (Percentile, Peak Capacity, Uptime %, RPO/RTO, WCAG Level, Retention Days, Code Coverage %, Baseline Hardware/Network Spec) ระบุเป็น **`TBD`** พร้อมเหตุผลและ Decision ID ที่เกี่ยวข้องอย่างโปร่งใส


### 5.1 Performance

#### NFR-02: Page Load, API & Real-Time Performance

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-02` |
| **Requirement Description** | **Original (`NFR!C4`):** โหลดหน้าหลักผ่าน 4G <= 2 วินาที, REST API <= 500ms, WebSocket Latency <= 1 วินาที, บีบอัดรูป WebP <= 2MB · แยกเกณฑ์ขนาดไฟล์แสดงผลหน้าหลักออกจากไฟล์อัปโหลดและกำหนด Percentile/Workload ก่อนทดสอบ (`DEC-BIZ-016`, `DEC-TECH-002`) |
| **Measurement Criteria** | Confirmed จาก Excel: โหลดหน้าหลักผ่าน 4G `<= 2 วินาที`, REST API `<= 500ms`, WebSocket/Real-Time Latency `<= 1 วินาที`, รูปบีบอัด WebP `<= 2MB` · **Pending Targets (`TBD` — รอ `DEC-BIZ-016`):** Percentile (`p95`/`p99`), Workload/Concurrent Users เป้าหมาย และ Display Image Target Size |
| **Verification Method** | Chrome DevTools / Lighthouse (4G Profile) + Automated Load Test (`T04`, `T30`) · Ref: `AC-NFR-02` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Original Excel `NFR!A4:E4` · Working Copy `02_Updated_Non_Functional_Requirements.md` (`CHG-045`) · Findings `NFRA-01`, `NFRA-04` |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.2 Scalability

#### NFR-06: Multi-Tenant Scalability & Concurrent Connections

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-06` |
| **Requirement Description** | **Original (`NFR!C8`):** รองรับหลายสถาบันพร้อมกันบนฐานข้อมูลเดียว (Scoped by event_id) และรองรับ 100+ concurrent WebSocket connections ต่อแมตช์ · ต้องนิยาม Capacity Model ระดับแพลตฟอร์ม (`DEC-BIZ-016`) |
| **Measurement Criteria** | Confirmed จาก Excel: รองรับหลายสถาบันบนฐานข้อมูลเดียว (Scoped by `event_id`) และรองรับ `>= 100` concurrent WebSocket connections ต่อแมตช์ · **Pending Targets (`TBD` — รอ `DEC-BIZ-016`):** จำนวนงานแข่งขันพร้อมกันสูงสุด, จำนวนแมตช์สดพร้อมกัน และ Peak Connections รวมทั้งระบบ |
| **Verification Method** | WebSocket/SSE Stress Test + PostgreSQL `EXPLAIN ANALYZE` (`T30`) · Ref: `AC-NFR-06` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Original Excel `NFR!A8:E8` (`CHG-049`) · Findings `NFRA-01`, `NFRA-08` |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.3 Availability

#### NFR-08: Competition-Day Availability & Maintenance Window *(Proposed New)*

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-08` |
| **Requirement Description** | ระบบต้องพร้อมให้บริการอย่างต่อเนื่องในช่วงวันและเวลาแข่งขันที่ประกาศ และห้ามทำ Scheduled Maintenance ที่กระทบการให้บริการระหว่างตารางแข่งขัน (`GAP-31`, `RISK-11`) |
| **Measurement Criteria** | **Pending Targets (`TBD` — รอ `DEC-BIZ-017`):** Competition-Day Uptime % SLA, Maximum Planned Maintenance Window และ Automated Failover/Health Check Interval *(ห้ามแต่งตัวเลขก่อนเจ้าของระบบอนุมัติ)* |
| **Verification Method** | Uptime Monitoring Report + Synthetic Health Probe Verification (`T30`) · Ref: `AC-NFR-08` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Audit `GAP-31`, `NFRA-02`, `RISK-11` · Working Copy `02_Updated_Non_Functional_Requirements.md` (`CHG-051`) |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.4 Reliability

#### NFR-04: Offline Reliability, Transaction Integrity & Auditability

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-04` |
| **Requirement Description** | **Original (`NFR!C6`):** Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน *(หมายเหตุ: ส่วน Backup รายวันแยกไปขยายใน `NFR-09`)* · รับประกัน Atomicity ของการยืนยันผล/เลื่อนสายและ Idempotency ของคิวออฟไลน์ (`RULE-04`) |
| **Measurement Criteria** | Confirmed จาก Excel: Offline Queue (`IndexedDB`) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน (0 Duplicate / 0 Lost Score ใน `T10`) · **Pending Targets (`TBD` — รอ `DEC-TECH-003`, `DEC-BIZ-009`):** Conflict Resolution Policy, Offline Queue TTL และ Max Retry |
| **Verification Method** | Offline Fault Injection (`T10`) + DB Transaction Rollback Drill (`T05a`, `T07`) · Ref: `AC-NFR-04` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Original Excel `NFR!A6:E6` (`CHG-047`) · Findings `NFRA-01`, `NFRA-06`, `DBA-09` |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.5 Security

#### NFR-03: Security, Authentication & Multi-Tenant Isolation

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-03` |
| **Requirement Description** | **Original (`NFR!C5`):** HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS *(ตัด `T09` ที่อ้างผิดใน Excel ออกตาม `XDA-02`)* · เสริม OWASP ASVS Controls: Rate Limiting, Account Lockout, MFA (Super Admin), Password Policy, CSRF, CORS, Upload Validation และ Layer 4.5 Guard |
| **Measurement Criteria** | Confirmed จาก Excel: HTTPS, Argon2/bcrypt, JWT (15–30 นาที) + Refresh Cookie, 4-Layer Middleware, XSS Sanitization, ปฏิเสธ Cross-Tenant/Cross-Sport 100% · **Pending Targets (`TBD` — รอ `DEC-SEC-001..006`, `DEC-TECH-001`):** เลือก Hash Algorithm เดียว, เกณฑ์ Rate Limit/Lockout, MFA Scope และ DB Isolation Option (`DEC-DB-001`) |
| **Verification Method** | Automated Security Test Suite (`T06`) + OWASP ASVS Verification · Ref: `AC-NFR-03` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Original Excel `NFR!A5:E5` (`CHG-046`) · Findings `NFRA-05`, `RBA-17`, `XDA-02` |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.6 Privacy

#### NFR-10: PDPA Personal Data Protection & Retention *(Proposed New)*

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-10` |
| **Requirement Description** | คุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (`athletes`: ชื่อ, รหัสนักศึกษา, รูปถ่าย; `users`: อีเมล; `audit_logs`: IP) ด้วยการบันทึก Consent, Public API Field Whitelist และกลไกลบ/Anonymize หลังจบงาน (`GAP-27`, `RISK-09`) |
| **Measurement Criteria** | Public API ห้ามคืน `student_code` หรือข้อมูล PII นอก Whitelist · **Pending Targets (`TBD` — รอ `DEC-BIZ-014`):** Public E-Certificate Field Whitelist, ข้อความ Consent และจำนวนวัน Data Retention ก่อน Purge/Anonymize |
| **Verification Method** | Public API Payload Audit + Privacy/Retention Purge Job Test (`T05b`, `T30`) · Ref: `AC-NFR-10` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Audit `GAP-27`, `NFRA-02`, `RBA-16`, `DBA-25`, `RISK-09` (`CHG-053`) |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.7 Usability

#### NFR-01: Mobile-First Usability & PWA Installability

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-01` |
| **Requirement Description** | **Original (`NFR!C3`):** Mobile-first (360px–430px), ปุ่มกด >= 44px, Scorekeeper กรอกผลใน <= 3 ขั้นตอน, ติดตั้งเป็น PWA บนหน้าจอมือถือได้ *(ตัด `T03` ที่อ้างผิดใน Excel ออกตาม `XDA-02`)* · เพิ่มการรองรับหน้า Admin Back-Office บน Desktop |
| **Measurement Criteria** | Confirmed จาก Excel: Mobile Viewport `360px–430px`, ขนาดปุ่มกด `>= 44px`, Scorekeeper กรอกผลใน `<= 3 ขั้นตอน`, ติดตั้งเป็น PWA บนมือถือได้ · **Pending Targets (`TBD` — รอ `DEC-BIZ-018`):** นิยามชัดเจนของ `<= 3 ขั้นตอน`, อัตราทำสำเร็จของผู้ใช้ทดสอบ และ Desktop Breakpoints |
| **Verification Method** | Field Usability Test on iOS/Android + Lighthouse PWA Audit (`T04`) · Ref: `AC-NFR-01` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Original Excel `NFR!A3:E3` (`CHG-044`) · Findings `NFRA-01`, `NFRA-03`, `XDA-02` |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.8 Accessibility

#### NFR-05: Auto-Contrast & Color-Independent Status Accessibility

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-05` |
| **Requirement Description** | **Original (`NFR!C7`):** Contrast Ratio >= 4.5:1 อัตโนมัติ (Auto-Contrast) แม้เปลี่ยนสีธีม, สถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ *(เชื่อมสองทาง `NFR-05 ↔ T09` ตาม `XDA-02`)* |
| **Measurement Criteria** | Confirmed จาก Excel: Contrast Ratio `>= 4.5:1` อัตโนมัติแม้เปลี่ยนสีธีม และสถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ · **Pending Targets (`TBD` — รอ `DEC-BIZ-018`):** ระดับมาตรฐาน WCAG เป้าหมาย (เช่น WCAG 2.1 AA), Keyboard Navigation และ Screen Reader Scope |
| **Verification Method** | Lighthouse Accessibility Audit + WAVE Tool (`T09`) · Ref: `AC-NFR-05` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Original Excel `NFR!A7:E7` (`CHG-048`) · Findings `NFRA-07`, `XDA-02` |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.9 Maintainability

#### NFR-13: Maintainability, API Documentation & CI Quality Gates *(Proposed New)*

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-13` |
| **Requirement Description** | จัดทำเอกสารสัญญา API มาตรฐาน (OpenAPI 3.1 / AsyncAPI), มาตรฐาน Coding/Lint/Typecheck, Architecture Decision Records (ADRs) และ Automated Test Pipeline (`GAP-35`) |
| **Measurement Criteria** | CI Pipeline ผ่าน Lint & Typecheck 0 Errors และมี OpenAPI Spec ครบทุก Endpoint · **Pending Targets (`TBD` — รอ `DEC-TECH-006`):** เปอร์เซ็นต์ Code/Test Coverage ขั้นต่ำ และ Code Review Policy |
| **Verification Method** | CI/CD Pipeline Gate Inspection & OpenAPI/ADR Review · Ref: `AC-NFR-13` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Source Reference** | Audit `GAP-35`, `NFRA-02` (`CHG-056`) |
| **Status** | **PENDING TECHNICAL DECISION** |


### 5.10 Observability

#### NFR-11: Monitoring, Structured Logging & Alerting *(Proposed New)*

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-11` |
| **Requirement Description** | จัดให้มี Health Endpoints (`/healthz`, `/readyz`), Structured JSON Logs (ห้ามรั่ว Secret/PII), System Metrics และระบบแจ้งเตือนอัตโนมัติเมื่อบริการผิดปกติ (`GAP-33`, `RISK-11`) |
| **Measurement Criteria** | ต้องตรวจจับ DB/Redis Failure และ 5xx Spike ได้โดยไม่รั่ว Secret/PII ใน Log · **Pending Targets (`TBD` — รอ `DEC-TECH-006`):** Error Rate / Latency Alert Thresholds, Alert Delivery Latency และ Log Retention Days |
| **Verification Method** | Alert Simulation Drill & Log Redaction Audit (`T30`) · Ref: `AC-NFR-11` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Source Reference** | Audit `GAP-33`, `NFRA-02`, `RISK-11` (`CHG-054`) |
| **Status** | **PENDING TECHNICAL DECISION** |


### 5.11 Backup and Recovery

#### NFR-09: Backup, RPO/RTO & Scheduled Restore Drill *(Proposed New — Split from NFR-04)*

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-09` |
| **Requirement Description** | สำรองฐานข้อมูลอย่างน้อยรายวัน (`Confirmed` จาก `NFR-04`) พร้อมกำหนดกลไก WAL/PITR, Off-site Storage, การเข้ารหัส Backup และแผนทดสอบกู้คืนบน Staging (`GAP-32`, `RISK-12`) |
| **Measurement Criteria** | Confirmed จาก Excel: Backup รายวัน · **Pending Targets (`TBD` — รอ `DEC-BIZ-017`):** ค่า RPO, ค่า RTO, Off-site Backup Retention Days และความถี่การทำ Restore Drill *(ห้ามแต่งตัวเลขก่อนอนุมัติ)* |
| **Verification Method** | Scheduled Restore Drill + Post-Restore Data Integrity Check (`T30`) · Ref: `AC-NFR-09` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Source Reference** | Original Excel `NFR!C6` + Audit `GAP-32`, `NFRA-06`, `RISK-12` (`CHG-052`) |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.12 Compatibility

#### NFR-12: Browser, OS & Physical Field Device Compatibility *(Proposed New)*

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-12` |
| **Requirement Description** | รองรับเบราว์เซอร์และระบบปฏิบัติการมือถือ/เดสก์ท็อปและ OBS Browser Source รวมถึงข้อจำกัดกล้อง QR และ iOS PWA Web Push (`GAP-34`) |
| **Measurement Criteria** | Confirmed จาก Excel: กล่าวถึง iOS/Android (`NFR!D3`) และ OBS Browser Source (`FR-07.2`) · **Pending Targets (`TBD` — รอ `DEC-BIZ-018`, `DEC-TECH-004`):** Supported OS & Browser Minimum Version Matrix |
| **Verification Method** | Physical Device & Cross-Browser Matrix Testing (`T04`, `T10`) · Ref: `AC-NFR-12` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Source Reference** | Original Excel `NFR!D3` + Audit `GAP-34`, `NFRA-02` (`CHG-055`) |
| **Status** | **PENDING BUSINESS DECISION** |


#### Portability & Deployability (Included under Compatibility & Platform Readiness)

#### NFR-07: Portability & Clean-Machine Deployment (`<= 15 Minutes`)

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-07` |
| **Requirement Description** | **Original (`NFR!C9`):** แยก Config ใน .env, มี Docker Compose / Migration + Seed Script ติดตั้งเครื่องใหม่เสร็จใน <= 15 นาที · **หมายเหตุ Phase 5.1 (`NFRA-09` = OPEN Residual LOW Gap):** คู่มือ `A-D04` เป็น `NOT FOUND` (`SRC-09`) และ Baseline Hardware/Network Spec ยังเป็น `TBD` |
| **Measurement Criteria** | Confirmed จาก Excel: แยก Config ใน `.env`, มี Docker Compose / Migration + Seed Script ติดตั้งเครื่องใหม่เสร็จใน `<= 15 นาที` · **Residual Pending (`TBD` — `NFRA-09`):** Baseline Hardware/Network Spec (CPU/RAM/Bandwidth, รวมหรือแยกเวลา Pull Docker Image) |
| **Verification Method** | Clean-Machine Deployment Drill (`T08`) · Ref: `AC-NFR-07` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Source Reference** | Original Excel `NFR!A9:E9` (`CHG-050`) · Findings `NFRA-09` (OPEN Residual Gap), `SRC-09` |
| **Status** | **CONFIRMED *(Core `<= 15 min` Confirmed; Residual Baseline Spec `TBD`)*** |


#### Interoperability & Thai Localization (Included under Compatibility)

#### NFR-14: Interoperability (LINE/Web Push/OBS) & Thai Localization *(Proposed New)*

| Field | Specification |
|---|---|
| **NFR ID** | `NFR-14` |
| **Requirement Description** | รองรับ LINE Messaging API (ตัด LINE Notify ตาม `SRC-07`), Web Push RFC 8291 VAPID, Timeout/Retry/Idempotent Delivery, Timezone `Asia/Bangkok` และปฏิทิน พ.ศ./ค.ศ. (`GAP-37`, `GAP-38`) |
| **Measurement Criteria** | 0 Duplicate Notification เมื่อ Retry (`notification_logs.dedup_key`) · **Pending Targets (`TBD` — รอ `DEC-TECH-004`, `DEC-BIZ-018`):** LINE OA Quota Cap, Provider Timeout/Retry Policy, และรูปแบบวันที่ พ.ศ./ค.ศ. บนรายงาน/เกียรติบัตร |
| **Verification Method** | External Integration Fault Test & Thai Localization Check (`T25`) · Ref: `AC-NFR-14` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Source Reference** | Audit `GAP-37`, `GAP-38`, `SRC-07`, `FRA-33` (`CHG-057`) |
| **Status** | **PENDING BUSINESS DECISION** |


### 5.13 Data Integrity

ข้อกำหนดด้านความสมบูรณ์ของข้อมูลระดับสถาปัตยกรรมครอบคลุม 4 กฎหลักจาก `Database!A27:F30` (`RULE-01`–`RULE-04`) และข้อกำหนดข้อมูลระดับ SRS (`SRS-DATA-01`–`SRS-DATA-06` ใน Section 7) ดังนี้:

| Quality Dimension | Reference ID | Requirement Description | Measurement Criteria | Verification Method | Priority | Source Reference | Status |
|---|---|---|---|---|---|---|---|
| **Tenant Data Isolation** | `RULE-01` / `SRS-DATA-01` | แยกข้อมูลระดับ Tenant ด้วย `resolved_event_id` จาก Middleware และกลไกระดับ DB สำหรับ 7 ตารางลูก | ปฏิเสธการเข้าถึงหรือผูก FK ข้าม `event_id` 100% (0 Cross-Tenant Read/Write) | Cross-Tenant IDOR & DB FK Violation Test (`T06`, `AC-DAT-01`) | `TBD` *(PROPOSED: Must Have)* | `Database!A27:F27`, `DBA-03` (`CHG-095`) | **PENDING TECHNICAL DECISION (`DEC-DB-001`)** |
| **Real-Time Aggregate Integrity** | `RULE-02` | คำนวณตารางเหรียญ (`placements`) และตารางคะแนน (`match_entries`) แบบ Real-Time/Cached Query ห้ามเก็บยอดซ้ำใน `teams` | ยอดเหรียญและคะแนนตรงกับฐานข้อมูล 100% หลังการแก้ไขผลหรือข้อพิพาท | Aggregate Reconciliation & Cache Invalidation Test (`T05a`, `T21`, `AC-BR-02`) | `TBD` *(PROPOSED: Must Have)* | `Database!A28:F28`, `DBA-27`, `BRA-15` (`CHG-096`) | **CONFIRMED** |
| **Bracket & Cascade Atomicity** | `RULE-03` / `SRS-ERR-07` | ล็อกการแก้ผลหลังรอบถัดไปเริ่ม/จบ; การปลดล็อกและ Cascade ต้องทำงานใน ACID Transaction เดียวพร้อม Audit Reason | Rollback 100% เมื่อเกิด Error กลาง Transaction; เกียรติบัตรเดิมเปลี่ยนเป็น `revoked` ตรงตามนโยบายที่อนุมัติ | ACID Rollback & Unlock Cascade Test (`T07`, `AC-BR-03`) | `TBD` *(PROPOSED: Must Have)* | `Database!A29:F29`, `BRA-02` (`CHG-097`) | **PENDING BUSINESS DECISION (`DEC-BIZ-009`)** |
| **Idempotency & Concurrency** | `RULE-04` / `SRS-ERR-05` | บังคับ `client_request_id` (`idempotency_keys`) และ Optimistic Locking (`version`/`updated_at`) ทั้ง Online/Offline | 0 Duplicate Score เมื่อ Replay; Concurrent Edit ด้วย `version` เก่าคืน `409 Conflict` 100% | Offline Replay & Concurrent Patch Test (`T10`, `AC-BR-04`) | `TBD` *(PROPOSED: Must Have)* | `Database!A30:F30`, `DBA-09`, `BRA-16` (`CHG-098`) | **PENDING TECHNICAL DECISION (`DEC-TECH-003`)** |
| **Referential & Audit Immutability** | `SRS-DATA-03` / `SRS-DATA-05` | กำหนด `ON DELETE` ชัดเจนทุก FK (`DEC-DB-003`) และบังคับ `audit_logs` เป็น Append-Only (`REVOKE UPDATE, DELETE`) | DB ปฏิเสธการลบ Master Data ที่มีประวัติแมตช์ และปฏิเสธ `UPDATE`/`DELETE` บน `audit_logs` 100% | Referential Integrity & Append-Only DB Privilege Test (`T07`, `AC-DAT-03`, `AC-DAT-05`) | `TBD` *(PROPOSED: Must Have)* | `Database!E4:E23`, `DBA-05`, `DBA-22` | **PENDING BUSINESS DECISION (`DEC-DB-003`)** |

---

## 6. EXTERNAL INTERFACE REQUIREMENTS

> **ขอบเขตข้อกำหนดสัญญาเชื่อมต่อ (Contract Discipline):** ข้อกำหนดทั้ง **21 รายการ (`SRS-IF-*`)** ด้านล่างสังเคราะห์จากสถาปัตยกรรมและเอกสารต้นทางเท่านั้น โดยระบุ API Route Convention, Security Header, Protocol และ Integration Constraints เฉพาะส่วนที่มีหลักฐานรองรับ ส่วนที่ยังไม่เลือกเทคโนโลยี (เช่น WebSocket vs SSE ใน `DEC-TECH-002`, Backend Stack ใน `DEC-TECH-001`) คงสถานะ `PENDING TECHNICAL DECISION`

### 6.1 User Interface

#### SRS-IF-UI-01: Mobile-First Spectator & Fan PWA Interface

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-UI-01` |
| **Category** | User Interfaces |
| **Description** | หน้าสาธารณะสำหรับผู้ชมและ Fan Mode ต้องออกแบบแบบ Mobile-First (Viewport `360px–430px` confirmed จาก `NFR-01`), รองรับ Dynamic CSS Theme Engine ตาม `events.theme_config`, Auto-Contrast `>= 4.5:1` (`NFR-05`), และติดตั้งเป็น PWA ได้ |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **CONFIRMED** |
| **Source Reference** | Overview!A2, NFR!C3, NFR!C7, FR-01.2, FR-01.3, FR-09.1 |
| **Related Decisions** | DEC-BIZ-018 |
| **Related Audit Findings** | NFRA-03, FRA-09 |
| **Acceptance Criteria** | หน้าหลักแสดงผลครบไม่ล้นจอที่ `360px–430px`, ผ่าน Lighthouse PWA Check และ Contrast `>= 4.5:1` ทุกองค์ประกอบ (`T01`, `T09`) |
| **Verification Method** | Responsive Browser Test + Lighthouse PWA & Accessibility Audit |

#### SRS-IF-UI-02: Scorekeeper Field PWA Interface (Thumb-Zone & High-Contrast)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-UI-02` |
| **Category** | User Interfaces |
| **Description** | หน้าบันทึกคะแนนสำหรับ Scorekeeper ต้องมีปุ่มกด `+/-` ขนาด `>= 44px`, ออกแบบให้กรอกผลได้ใน `<= 3 ขั้นตอน`, มี High-Contrast ใช้งานกลางแจ้งได้, มีตัวบ่งชี้สถานะ Online/Offline Queue และรองรับกล้องสแกน QR Check-in (`FR-06.1..06.3`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR!E19:E21, NFR!C3 |
| **Related Decisions** | DEC-BIZ-018, DEC-TECH-003 |
| **Related Audit Findings** | NFRA-03, FRA-21, FRA-22, FRA-23 |
| **Acceptance Criteria** | ปุ่มกด `>= 44px`, นิยาม `<= 3 ขั้นตอน` ผ่านตาม `DEC-BIZ-018`, แสดงคิว Offline ชัดเจนและสแกน QR ได้บน iOS/Android |
| **Verification Method** | Field Usability Test on Physical iOS/Android Devices (`T04`, `T10`) |

#### SRS-IF-UI-03: Back-Office Web Interface (Event Admin, Team Manager, Super Admin)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-UI-03` |
| **Category** | User Interfaces |
| **Description** | หน้าหลังบ้านสำหรับตั้งค่างาน/Theme Studio (พร้อม Live Mobile Preview), CMS, จัดการนักกีฬา, จัดตาราง/Bracket, ยืนยัน/ปลดล็อกผล, จัดการข้อพิพาท และดู Audit Log ต้องรองรับ Desktop/Tablet Viewport *(Breakpoints ขั้นต่ำ = `TBD`)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-01.1..05.3, FR-11.1..16.1, NFRA-03 |
| **Related Decisions** | DEC-BIZ-018 |
| **Related Audit Findings** | NFRA-03, FRA-08 |
| **Acceptance Criteria** | Admin workflows ทุกหน้าทำงานได้ครบโดยไม่ถูกตัดทอน Layout บน Desktop Viewport ที่อนุมัติ (`TBD`) |
| **Verification Method** | Cross-Browser Desktop UI Functional Test |

#### SRS-IF-UI-04: OBS Transparent Broadcast Overlay Interface

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-UI-04` |
| **Category** | User Interfaces |
| **Description** | หน้าเว็บสำหรับ OBS Browser Source (`/obs/overlay/:token`) ต้องมีพื้นหลังโปร่งใส (Transparent Background), แสดงชื่อทีม โลโก้ สีประจำทีม เวลา และสกอร์สด, อนุญาต Framing เฉพาะ Route นี้ และอัปเดตคะแนน `<= 1 วินาที` (`FR-07.2`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR!E23, NFR!C4, RBA-17 |
| **Related Decisions** | DEC-BIZ-012, DEC-SEC-005 |
| **Related Audit Findings** | FRA-25, RBA-18 |
| **Acceptance Criteria** | เมื่อโหลดใน OBS Studio Browser Source พื้นหลังโปร่งใส สกอร์อัปเดต `<= 1s` และ Token ที่เพิกถอนคืน `403/404` (`T04`) |
| **Verification Method** | OBS Studio Browser Source Integration & Latency Test (`T04`) |

#### SRS-IF-UI-05: Public QR Entry Points (Venue Map QR & E-Certificate Verify Page)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-UI-05` |
| **Category** | User Interfaces |
| **Description** | หน้า Landing สาธารณะจากการสแกน Venue QR (`FR-05.1`) และ QR ตรวจสอบ E-Certificate (`FR-08.4`, `FR-15.4`) ต้องเปิดใช้งานได้แบบ Zero-Login โดยแสดงเฉพาะข้อมูลที่ผ่าน PDPA Whitelist และระบุสถานะ `VALID` หรือ `REVOKED` ชัดเจน |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR!E15, FR!E27, RBA-07, RBA-16 |
| **Related Decisions** | DEC-BIZ-013, DEC-BIZ-014, DEC-SEC-005 |
| **Related Audit Findings** | FRA-18, FRA-29, RBA-07, RBA-16 |
| **Acceptance Criteria** | สแกน QR เกียรติบัตรที่ถูกเพิกถอนต้องแสดง `REVOKED` ทันทีและไม่เปิดเผย `student_code` ต่อสาธารณะ (`T05b`, `T18`) |
| **Verification Method** | Public QR Scan, Revocation & PII Redaction Audit (`T05b`, `T18`) |


### 6.2 Software Interfaces

#### SRS-IF-SW-03: Object Storage Interface (Cloudflare R2 / AWS S3)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-SW-03` |
| **Category** | Software Interfaces |
| **Description** | ระบบจัดเก็บโลโก้, Banner, รูปข่าว/แกลเลอรี (WebP `<= 2MB`), ระเบียบการ PDF, รูปนักกีฬา, ไฟล์หลักฐาน Dispute และ E-Certificate PDF บน S3-Compatible Storage พร้อมตั้งค่า CORS Allowlist รองรับ `html2canvas` (`FR-09.2`) และจำกัดสิทธิ์เข้าถึง PII (`athletes.photo_url`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Overview!C29:D29, FR-01.2, FR-04.2, FR-08.4, FR-09.2 |
| **Related Decisions** | DEC-BIZ-014, DEC-SEC-004 |
| **Related Audit Findings** | FRA-08, FRA-31, RBA-16 |
| **Acceptance Criteria** | ไฟล์อัปโหลดผ่าน Magic-Byte Check + Re-encode ผ่าน Sharp, `html2canvas` Export PNG ไม่ติด CORS และรูปนักกีฬาไม่รั่วสาธารณะ |
| **Verification Method** | Object Storage Upload Validation, CORS & Signed URL Security Test |

#### SRS-IF-SW-04: PDF & Excel Document Generation Interface

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-SW-04` |
| **Category** | Software Interfaces |
| **Description** | ระบบใช้ PDFKit/Puppeteer สำหรับสร้าง Verified E-Certificate PDF (`FR-08.4`) และ Official Export PDF/Excel (`FR-12.2`) รองรับฟอนต์ภาษาไทยและรูปแบบวันที่/ปฏิทินตาม `DEC-BIZ-018` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Overview!D29, FR-08.4, FR-12.2 |
| **Related Decisions** | DEC-BIZ-011, DEC-BIZ-018 |
| **Related Audit Findings** | FRA-29, FRA-37 |
| **Acceptance Criteria** | เอกสาร PDF/Excel เรนเดอร์ภาษาไทยครบไม่เพี้ยนสระ/วรรณยุกต์ และตัวเลขตรงกับฐานข้อมูล 100% (`T05b`, `T27`) |
| **Verification Method** | Document Rendering & Data Reconciliation Test (`T05b`, `T27`) |


### 6.3 API Interfaces

#### SRS-IF-API-01: Path-Based Multi-Tenant REST API Convention (`/api/v1/e/:slug/*` & `/api/v1/admin/*`)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-API-01` |
| **Category** | API Interfaces |
| **Description** | แยก Namespace ชัดเจนระหว่าง Public Tenant API (`/api/v1/public/e/:slug/*`), Authenticated Tenant API (`/api/v1/e/:slug/*`), Platform Admin API (`/api/v1/admin/*`) และ Auth API (`/api/v1/auth/*`); **ห้ามรับ `event_id` จาก Request Body** (`RULE-01`); OpenAPI 3.1 Contract ละเอียด = `TBD` หลังตัดสิน `DEC-TECH-001` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Overview!B5, RULE-01, 06_Updated_Traceability |
| **Related Decisions** | DEC-TECH-001, DEC-DB-001, DEC-SEC-006 |
| **Related Audit Findings** | DBA-03, XDA-06, XDA-07 |
| **Acceptance Criteria** | ทุก Tenant Route resolve `event_id` จาก `:slug` เท่านั้น และปฏิเสธ Request ที่พยายาม Inject `event_id` อื่น (`T06`) |
| **Verification Method** | API Contract & Cross-Tenant Parameter Tampering Test (`T06`) |

#### SRS-IF-API-02: Authentication & Session API Interface (`/api/v1/auth/*`)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-API-02` |
| **Category** | API Interfaces |
| **Description** | รองรับ Login, Refresh (HttpOnly Cookie + CSRF Protection), Logout, Logout All Devices และ Change/Reset Password โดยออก Access Token (15–30 นาที) + Refresh Token Rotation (`DEC-SEC-003`, `DEC-SEC-004`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-12.1, FR-13.2, RBAC!C16 |
| **Related Decisions** | DEC-SEC-003, DEC-SEC-004 |
| **Related Audit Findings** | FRA-36, RBA-04, RBA-09, RBA-17 |
| **Acceptance Criteria** | Cookie มี `HttpOnly; Secure; SameSite`, Refresh Token เก่าที่ถูกนำกลับมาใช้ซ้ำทำให้ Revoke ทั้ง Family (`T06`) |
| **Verification Method** | Auth Session Security & CSRF Test (`T06`) |

#### SRS-IF-API-03: Idempotent & Optimistically Locked Score Mutation API

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-API-03` |
| **Category** | API Interfaces |
| **Description** | Endpoint บันทึก/ส่งคะแนน (`/api/v1/e/:slug/matches/:id/score`, `/submit`, `/verify`, `/unlock`) ต้องรองรับ `Idempotency-Key` / `client_request_id` (`RULE-04`) และ `version` / `If-Match` สำหรับ Optimistic Locking ทั้ง Online และ Offline (`DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-06.2, FR-06.3, RULE-04, BRA-16 |
| **Related Decisions** | DEC-TECH-003, DEC-BIZ-007, DEC-BIZ-009 |
| **Related Audit Findings** | FRA-23, DBA-09, BRA-16 |
| **Acceptance Criteria** | ส่ง `client_request_id` ซ้ำคืนผลเดิมไม่บันทึกเบิ้ล; ส่ง `version` เก่าคืน `409 Conflict` พร้อม Server State (`T10`) |
| **Verification Method** | Idempotency Replay & Concurrent 409 Conflict Test (`T10`) |

#### SRS-IF-API-04: Standardized Error Response Envelope

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-API-04` |
| **Category** | API Interfaces |
| **Description** | API ทุก Endpoint ต้องคืน Error Response เป็น JSON รูปแบบมาตรฐาน (`code`, `message`, `details`, `request_id`) โดย **ห้ามเปิดเผย Stack Trace, SQL Error หรือข้อมูลภายใน** ใน Production (`RBA-17`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBA-17, 03_RBAC_Security_Remediation §5 |
| **Related Decisions** | DEC-SEC-004 |
| **Related Audit Findings** | RBA-17, NFRA-05 |
| **Acceptance Criteria** | เมื่อจำลอง 400/401/403/404/409/422/429/500 Response เป็น JSON Envelope มาตรฐาน ไม่มี Stack Trace รั่วไหล |
| **Verification Method** | Negative API Error Fuzzing & Security Review |

#### SRS-IF-API-05: Health Check & Observability API (`/healthz`, `/readyz`)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-API-05` |
| **Category** | API Interfaces |
| **Description** | จัดเตรียม Endpoint ตรวจสอบสถานะแอปพลิเคชันและการเชื่อมต่อ PostgreSQL/Redis สำหรับ Container Orchestration และ Monitoring (`NFR-11`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | GAP-33, NFR-11(PROPOSED) |
| **Related Decisions** | DEC-TECH-006 |
| **Related Audit Findings** | NFRA-02 |
| **Acceptance Criteria** | `/readyz` คืน `503` เมื่อ DB หรือ Redis ไม่พร้อมใช้งาน และไม่เปิดเผยข้อมูล Secret/Config |
| **Verification Method** | Health Probe & Fault Simulation Test |


#### 6.3.1 Evidenced API Contract Summary (`PROPOSED` — Pending `DEC-TECH-001`, `DEC-SEC-004`)

| Route Prefix | Scope / Access | Required Guards | Key Contract Constraints |
|---|---|---|---|
| `/api/v1/auth/*` | Public / Authenticated | Rate Limit + Lockout (`DEC-SEC-004`) | JWT Access (`15–30 min`), Refresh HttpOnly Cookie (`SameSite`/`Secure`/CSRF), Rotation (`DEC-SEC-003`) |
| `/api/v1/admin/*` | Platform (`ROLE-05`) | `L1 + requireSuperAdmin` + MFA (`DEC-SEC-004`) | จัดการ Event Lifecycle (`PERM-EVT-01`), บัญชีระดับแพลตฟอร์ม (`PERM-ACC-03`), รายงานรวม (`PERM-PLT-01`) |
| `/api/v1/e/:slug/public/*` | Public (`ROLE-01`) | `L2 + requirePublicReadable` | คืนเฉพาะข้อมูล `is_public=true` และผ่าน PDPA Field Whitelist (ห้ามคืน `student_code`) |
| `/api/v1/e/:slug/*` | Event / Resource (`ROLE-02..04`) | `L1 + L2 + L3 + L4 + L4.5` | ห้ามรับ `event_id` จาก Request Body; Score mutations ต้องแนบ `client_request_id` และ `version` (`RULE-04`) |
| `/obs/overlay/:token` | Public Token | Token Lookup + Rate Limit + Specific CSP `frame-ancestors` | พื้นหลังโปร่งใสสำหรับ OBS Studio; อัปเดต `<= 1 วินาที` (`FR-07.2`) |
| `/verify/:verify_code` | Public Token | Rate Limit + PDPA Whitelist (`DEC-BIZ-014`) | แสดงสถานะ `VALID` หรือ `REVOKED` ทันที (`FR-08.4`, `FR-15.4`) |
| `/healthz`, `/readyz` | Internal / Infra | IP Allowlist / Internal Network | ตรวจ Liveness และ Readiness (PostgreSQL + Redis connectivity) (`NFR-11`) |

### 6.4 Database Interfaces

#### SRS-IF-SW-01: PostgreSQL 16 Relational Database Interface

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-SW-01` |
| **Category** | Software Interfaces |
| **Description** | Backend เชื่อมต่อ PostgreSQL 16 (JSONB, ACID Transactions, Composite FKs และ PostgreSQL RLS หากอนุมัติ `DEC-DB-001`) ผ่าน ORM/Query Builder ที่เลือกใน `DEC-TECH-001` โดยบังคับ Parameterized Queries 100% |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Overview!C28:D28, Database!A2 |
| **Related Decisions** | DEC-TECH-001, DEC-DB-001, DEC-DB-002 |
| **Related Audit Findings** | SRC-08, DBA-03, DBA-04 |
| **Acceptance Criteria** | ทุก Query เป็น Parameterized Query, ACID Rollback ทำงานครบเมื่อจำลอง DB Error (`NFR-04`), และ Tenant Isolation ผ่าน `T06` |
| **Verification Method** | DB Integration Test + Fault Injection + SQL Injection Security Check |

#### SRS-IF-SW-02: Redis 7+ Cache & Pub/Sub Interface

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-SW-02` |
| **Category** | Software Interfaces |
| **Description** | Backend ใช้ Redis 7+ สำหรับ Real-Time Score Pub/Sub (`FR-07.1`), Real-Time Medal/Standings Cache + Invalidation (`RULE-02`), Rate Limiting Counters (`DEC-SEC-004`) และ Token Version / Active User Cache (`DEC-SEC-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Overview!C28:D28, RULE-02, RBA-09 |
| **Related Decisions** | DEC-TECH-002, DEC-SEC-003, DEC-SEC-004 |
| **Related Audit Findings** | RBA-09, NFRA-05 |
| **Acceptance Criteria** | Cache ของตารางเหรียญถูก Invalidate ทันทีเมื่อแก้ผลแข่ง และ Pub/Sub กระจายผล `<= 1s` (`T04`, `T05a`) |
| **Verification Method** | Redis Pub/Sub Latency & Cache Invalidation Integration Test |


- **PostgreSQL 16 Connection & Tenant Context Contract:** Application DB Role ต้องแยกจาก Migration Admin Role; ห้ามให้ Application Role มีสิทธิ์ `UPDATE`/`DELETE` บน `audit_logs` (Append-Only); หากอนุมัติ `DEC-DB-001` Option A (RLS) ทุก Connection Pool Session (รวม PgBouncer transaction pooling) ต้องตั้งค่า `SET LOCAL app.current_event_id = :resolved_event_id` ภายใน Transaction เสมอ
- **Redis 7+ Contract:** ใช้สำหรับ Cached Read-Model (Invalidate ทันทีเมื่อ Commit ตาม `RULE-02`), Real-Time Pub/Sub Fan-out, Token Version Invalidation (`SRS-AUTH-02`) และ Sliding-Window Rate Limiting (`SRS-AUTH-03`)

### 6.5 Communication Interfaces

#### SRS-IF-COM-01: HTTPS / TLS Transport Encryption

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-COM-01` |
| **Category** | Communication Interfaces |
| **Description** | การสื่อสารทุกช่องทางระหว่าง Client, OBS, Webhook และ Backend ต้องเข้ารหัสผ่าน HTTPS/TLS (`NFR-03`) พร้อม HSTS Header (`DEC-SEC-004`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **CONFIRMED** |
| **Source Reference** | NFR!C5 (`NFR-03`) |
| **Related Decisions** | DEC-SEC-004 |
| **Related Audit Findings** | NFRA-05, RBA-17 |
| **Acceptance Criteria** | ปฏิเสธหรือ Redirect HTTP → HTTPS 100% และผ่าน TLS Configuration Check |
| **Verification Method** | TLS/SSL Security Scan |

#### SRS-IF-COM-02: Real-Time Live Score Channel (WebSocket vs SSE)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-COM-02` |
| **Category** | Communication Interfaces |
| **Description** | ช่องทางส่งคะแนนสดไปยัง Spectator PWA และ OBS Overlay ผ่าน WebSocket (Socket.io) หรือ Server-Sent Events (SSE) *(รอเลือกโปรโตคอลเดียวใน `DEC-TECH-002`)* พร้อม Auto-Reconnect + Full State Resync และรองรับ `100+` concurrent connections ต่อแมตช์ (`NFR-06`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-07.1, FR-07.2, NFR-02, NFR-06 |
| **Related Decisions** | DEC-TECH-002, DEC-BIZ-016 |
| **Related Audit Findings** | FRA-24, NFRA-04, NFRA-08 |
| **Acceptance Criteria** | อัปเดตคะแนนถึง Client `<= 1 วินาที` และซิงค์สถานะล่าสุดครบเมื่อ Reconnect (`T04`, `T30`) |
| **Verification Method** | Real-Time Latency & Reconnect Stress Test (`T04`, `T30`) |

#### SRS-IF-COM-03: PWA Offline Storage & Background Sync Protocol

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-COM-03` |
| **Category** | Communication Interfaces |
| **Description** | สื่อสารระหว่าง UI, Service Worker และ IndexedDB สำหรับคิวส่งคะแนนออฟไลน์ (`FR-06.3`) พร้อมตรวจจับสถานะเครือข่าย (`online`/`offline`) และจัดการ Re-Auth เมื่อ `401` (`DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-06.3, NFR-04, RULE-04 |
| **Related Decisions** | DEC-TECH-003 |
| **Related Audit Findings** | FRA-23, DBA-09 |
| **Acceptance Criteria** | ปิดเน็ตระหว่างส่งผล ข้อมูลคงอยู่ใน IndexedDB แม้ปิด-เปิดเบราว์เซอร์ใหม่ และซิงค์สำเร็จเมื่อออนไลน์ (`T10`) |
| **Verification Method** | Offline Fault Injection & Browser Restart Persistence Test (`T10`) |


### 6.6 External System Integrations

#### SRS-IF-INT-03: Interactive Campus / Venue Map Integration

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-INT-03` |
| **Category** | Integration Requirements |
| **Description** | แสดงตำแหน่งสนามจากพิกัด `map_lat`/`map_lng` หรือภาพแผนที่สถาบัน (`venues.map_image_url`) พร้อมลิงก์นำทางภายนอก (เช่น Google Maps Deep Link) — การระบุ Phase ระหว่าง Venue Map P1 กับ Campus Map P2 รอ `DEC-BIZ-015` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-05.1, FR-09.1, Overview!D34 |
| **Related Decisions** | DEC-BIZ-015, DEC-BIZ-013 |
| **Related Audit Findings** | SRC-06, FRA-18 |
| **Acceptance Criteria** | แสดงหมุดสนามถูกต้องตามพิกัดหรือภาพแผนที่และเปิดนำทางได้จากมือถือ (`T18`) |
| **Verification Method** | Mobile Map Rendering & Deep-Link Test (`T18`) |

#### SRS-IF-INT-04: Email / Notification Provider for Account Activation & Password Reset

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-INT-04` |
| **Category** | Integration Requirements |
| **Description** | หาก `DEC-SEC-001` เลือก Option A (Global `users` + Self-Activation) และ `FR-13.2` (Password Reset) ระบบต้องเชื่อมต่อ SMTP / Transactional Email Service สำหรับส่ง One-Time Token อายุจำกัด *(Provider = `TBD`)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-13.1, FR-13.2, DEC-SEC-001, DEC-SEC-004 |
| **Related Decisions** | DEC-SEC-001, DEC-SEC-004 |
| **Related Audit Findings** | RBA-08, FRA-36 |
| **Acceptance Criteria** | ส่งลิงก์ Activation/Reset ที่มีอายุจำกัดและใช้ได้ครั้งเดียว (One-Time Use) สำเร็จ และไม่เปิดเผยใน Log |
| **Verification Method** | Email Delivery & One-Time Token Expiry Security Test (`T06`) |


- **OBS Studio Browser Source Integration (`FR-07.2`):** รองรับการโหลด URL `/obs/overlay/:token` เข้าสู่ OBS Studio โดยอนุญาต `X-Frame-Options` / CSP `frame-ancestors` เฉพาะ Route Overlay และไม่พึ่งพา Session Cookie

### 6.7 Notification Interfaces

#### SRS-IF-INT-01: LINE Messaging API Integration (Replacing Deprecated LINE Notify)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-INT-01` |
| **Category** | Integration Requirements |
| **Description** | เชื่อมต่อ **LINE Messaging API** (LINE Official Account) สำหรับส่งแจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม และผลแข่งออก (`FR-10.1`) — **ห้ามใช้ LINE Notify** (`SRC-07`); รองรับ Feature Flag เปิด/ปิดต่อ Event ตามโควตาข้อความและควบคุมการส่งซ้ำผ่าน `notification_logs.dedup_key` (`DEC-TECH-004`) |
| **Priority** | `TBD` *(PROPOSED: Could Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR!E31, Overview!D35, SRC-07, GAP-37 |
| **Related Decisions** | DEC-TECH-004 |
| **Related Audit Findings** | SRC-07, FRA-33, DBA-15 |
| **Acceptance Criteria** | ส่งข้อความผ่าน LINE Messaging API สำเร็จไม่ซ้ำ และจัดการ Quota Exceeded / API Timeout ได้โดยไม่กระทบระบบหลัก (`T25`) |
| **Verification Method** | LINE Messaging API Sandbox & Timeout/Dedup Integration Test (`T25`) |

#### SRS-IF-INT-02: Web Push Notification Integration (RFC 8291 VAPID)

| Field | Specification |
|---|---|
| **Interface ID** | `SRS-IF-INT-02` |
| **Category** | Integration Requirements |
| **Description** | ส่ง Web Push ผ่าน VAPID โดยจัดเก็บ `web_push_endpoint`, `p256dh`, `auth` แยกคอลัมน์ใน `push_subscriptions` (`DBA-15`), จัดการ `410 Gone` อัตโนมัติ และระบุข้อจำกัด iOS Safari (ต้องติดตั้ง PWA ลง Home Screen ก่อน) |
| **Priority** | `TBD` *(PROPOSED: Could Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-10.1, push_subscriptions, DBA-15 |
| **Related Decisions** | DEC-TECH-004, DEC-BIZ-018 |
| **Related Audit Findings** | FRA-33, DBA-15, DBA-23 |
| **Acceptance Criteria** | สมัคร/ส่ง/ยกเลิก Web Push สำเร็จ และปิด Subscription อัตโนมัติเมื่อ Push Service คืน `410` (`T25`) |
| **Verification Method** | Web Push End-to-End & Subscription Expiry Test (`T25`) |


> **Deprecated Service Removal Notice (`SRC-07`):** LINE Notify ถูกตัดออกจากระบบอย่างเป็นทางการเนื่องจากยุติให้บริการแล้ว (รอยืนยันอย่างเป็นทางการใน `DEC-TECH-004`) ช่องทางแจ้งเตือนที่รองรับคือ **LINE Messaging API (ผ่าน OA + `notification_logs.dedup_key`)** และ **Web Push (RFC 8291 VAPID)** เท่านั้น

---

## 7. DATA REQUIREMENTS AND DATABASE SPECIFICATION

### 7.1 Data Architecture Overview

> **Schema Governance Separation (แยก Baseline เดิมออกจาก Proposed Schema อย่างชัดเจน):**
> - **Database Engine:** `PostgreSQL 16` (`CONFIRMED` จาก `Overview!C28`) ร่วมกับ `Redis 7+` (Cache / Pub-Sub / Token Version)
> - **Original Baseline Schema (Preserved 100% — 0 Deletions):** **20 ตารางเดิม / 162 คอลัมน์เดิม** จาก `Database!A4:F23` (จาก Audit `DBA-01` พบว่ามีเพียง 40/162 คอลัมน์ [24.7%] ที่ระบุ Data Type/Enum และ 7 คอลัมน์ที่ระบุ `nullable` จึงยังไม่มี Approved Final DDL)
> - **Proposed Remediated Schema (`NOT YET APPROVED`):** ปรับปรุง 20 ตารางเดิม (เพิ่ม `event_id NOT NULL` ใน 7 ตารางลูก + Composite Tenant FK + Data Types/Nullability/Defaults/Indexes) และเพิ่ม **5 ตารางใหม่** (`entry_athletes`, `disputes`, `dispute_attachments`, `idempotency_keys`, `notification_logs`) รวม **25 ตาราง** — **ทั้งหมดรอการอนุมัติ `DEC-DB-001`–`DEC-DB-005`**

### 7.2 Entity Relationship Overview

```mermaid
erDiagram
    events ||--o{ event_memberships : "scopes"
    users ||--o{ event_memberships : "holds"
    users ||--o{ refresh_tokens : "owns"
    events ||--o{ venues : "has"
    events ||--o{ sports : "defines"
    sports ||--o{ divisions : "contains"
    events ||--o{ teams : "registers"
    teams ||--o{ athletes : "includes"
    divisions ||--o{ entries : "enrolls"
    teams ||--o{ entries : "enters"
    entries ||--o{ entry_athletes : "PROPOSED_M_N"
    athletes ||--o{ entry_athletes : "PROPOSED_M_N"
    divisions ||--o{ matches : "schedules"
    venues ||--o{ matches : "hosts"
    matches ||--o{ match_entries : "scores"
    matches ||--o{ match_rosters : "checkins"
    matches ||--o{ disputes : "PROPOSED_dispute"
    disputes ||--o{ dispute_attachments : "PROPOSED_files"
    divisions ||--o{ placements : "awards"
    placements ||--o{ certificates : "issues"
    events ||--o{ news : "publishes"
    events ||--o{ media_assets : "stores"
    event_memberships ||--o{ scorekeeper_assignments : "assigns"
    events ||--o{ audit_logs : "audits"
    events ||--o{ push_subscriptions : "subscribes"
    push_subscriptions ||--o{ notification_logs : "PROPOSED_dedup"
    users ||--o{ idempotency_keys : "PROPOSED_idemp"
```

### 7.3 Entity Catalog

#### 7.3.1 Original Baseline Entities (20 Tables — 162 Original Columns Preserved Verbatim)

| # | Table Name | Origin | Orig Cols | Tenant-Scoped (`event_id`) | Original Purpose (`Database!F`) | Working Copy Status | Change Ref |
|---:|---|---|---:|---|---|---|---|
| 1 | `events` | Original (`Database!B4`) | 13 | Yes (Root) | ตัวแทนแต่ละสถาบัน/งาน (Tenant) เก็บค่า Theme Studio ทั้งหมด | **PENDING BUSINESS DECISION** | `CHG-071` |
| 2 | `users` | Original (`Database!B5`) | 8 | Platform (No) | บัญชีผู้ใช้กลาง สามารถถือสิทธิ์ต่างกันในหลายงานได้ | **PENDING TECHNICAL DECISION** | `CHG-072` |
| 3 | `event_memberships` | Original (`Database!B6`) | 6 | Yes | กำหนดสิทธิ์ผู้ใช้แยกตามสถาบัน/งาน (Multi-Tenant RBAC) | **PENDING BUSINESS DECISION** | `CHG-073` |
| 4 | `refresh_tokens` | Original (`Database!B7`) | 6 | Platform (No) | รองรับ Logout และการถอนสิทธิ์ Token จริง (A-D07) | **PENDING TECHNICAL DECISION** | `CHG-074` |
| 5 | `venues` | Original (`Database!B8`) | 8 | Yes | สนามแข่ง พิกัดแผนที่สถาบัน และ QR ประจำสนาม | **PROPOSED** | `CHG-075` |
| 6 | `sports` | Original (`Database!B9`) | 13 | Yes | ชนิดกีฬา + CMS ข้อมูลเพิ่มเติม และโควตานักกีฬา | **PENDING BUSINESS DECISION** | `CHG-076` |
| 7 | `divisions` | Original (`Database!B10`) | 7 | **Yes (ADDED `DBA-03`)** | รุ่นกีฬา กติการูปแบบแข่ง อันดับ 3 ร่วม และกฎ Tie-breaker | **PENDING TECHNICAL DECISION** | `CHG-077` |
| 8 | `teams` | Original (`Database!B11`) | 7 | Yes | ข้อมูลทีม (คณะ / สี / สถาบัน) | **PROPOSED** | `CHG-078` |
| 9 | `athletes` | Original (`Database!B12`) | 8 | Yes | ทะเบียนนักกีฬา + Digital E-ID QR (กันลงซ้ำข้ามทีม) | **PENDING BUSINESS DECISION** | `CHG-079` |
| 10 | `entries` | Original (`Database!B13`) | 5 | **Yes (ADDED `DBA-03`)** | การส่งทีมลงแข่งในแต่ละรุ่น (รองรับแบ่งสาย A/B) | **PENDING TECHNICAL DECISION** | `CHG-080` |
| 11 | `matches` | Original (`Database!B14`) | 15 | **Yes (ADDED `DBA-03`)** | ตารางแข่ง สาย Bracket/Bye และ Token สำหรับ OBS Live Overlay | **PENDING BUSINESS DECISION** | `CHG-081` |
| 12 | `match_entries` | Original (`Database!B15`) | 8 | **Yes (ADDED `DBA-03`)** | คะแนนแต่ละฝั่ง รองรับตัวเลข เซต เวลา และเกม E-Sports | **PENDING BUSINESS DECISION** | `CHG-082` |
| 13 | `match_rosters` | Original (`Database!B16`) | 6 | **Yes (ADDED `DBA-03`)** | บันทึกการสแกน QR Check-in นักกีฬาหน้าสนามจริง | **PENDING TECHNICAL DECISION** | `CHG-083` |
| 14 | `placements` | Original (`Database!B17`) | 6 | **Yes (ADDED `DBA-03`)** | อันดับรางวัล 1–3 (รองรับอันดับ 3 ร่วม) ใช้คำนวณตารางเหรียญ | **PENDING TECHNICAL DECISION** | `CHG-084` |
| 15 | `certificates` | Original (`Database!B18`) | 7 | Yes | เกียรติบัตรออนไลน์ (E-Certificate) พร้อมรหัส QR ตรวจสอบจริง | **PENDING BUSINESS DECISION** | `CHG-085` |
| 16 | `news` | Original (`Database!B19`) | 12 | Yes | CMS ข่าวสาร รองรับ Rich-Text ปักหมุด และ Live Ticker | **PENDING BUSINESS DECISION** | `CHG-086` |
| 17 | `media_assets` | Original (`Database!B20`) | 7 | Yes | คลังภาพบรรยากาศการแข่งขันและสื่อประกอบข่าว | **PROPOSED** | `CHG-087` |
| 18 | `scorekeeper_assignments` | Original (`Database!B21`) | 3 | **Yes (ADDED `DBA-03`)** | ผูกสิทธิ์เจ้าหน้าที่เข้ากับชนิดกีฬาเฉพาะภายในงานนั้น | **PENDING TECHNICAL DECISION** | `CHG-088` |
| 19 | `audit_logs` | Original (`Database!B22`) | 11 | Nullable (Platform+Tenant) | บันทึกประวัติแก้คะแนน/สิทธิ์ และการแจ้งทักท้วง (Dispute) | **PROPOSED** | `CHG-089` |
| 20 | `push_subscriptions` | Original (`Database!B23`) | 6 | Yes | เก็บข้อมูลผู้ติดตามทีมโปรดสำหรับส่งแจ้งเตือนก่อนแข่ง/ผลออก | **PENDING TECHNICAL DECISION** | `CHG-090` |

#### 7.3.2 Proposed New Entities (5 Tables — `NOT YET APPROVED` · Zero Original Tables Deleted)

| # | Proposed Table Name | Origin / Audit Finding | Tenant-Scoped (`event_id`) | Purpose | Status | Decision | Change Ref |
|---:|---|---|---|---|---|---|---|
| 21 | `entry_athletes` | **NEW (`DBA-08`)** | Yes (`NOT NULL`) | ตารางเชื่อม M:N `entries`↔`athletes` (แก้ข้อความ `Database!E12` ที่ระบุ M:N แต่ขาดตารางกลาง) ใช้ตรวจโควตาและระบุผู้รับ E-Cert | **PROPOSED** | Pending Sign-Off | `CHG-091` |
| 22 | `disputes` | **NEW (`DBA-07`)** | Yes (`NOT NULL`) | จัดเก็บคำร้องทักท้วงผลการแข่งขัน 2 ฝั่ง (Team Manager ยื่น / Event Admin ตัดสิน) แทนการใช้ `audit_logs.dispute_note` | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` | `CHG-092` |
| 23 | `dispute_attachments` | **NEW (`DBA-07`)** | Yes (`NOT NULL`) | จัดเก็บไฟล์หลักฐานประกอบคำร้องทักท้วงผล (`mime_type`, `file_size_bytes`) | **PENDING BUSINESS DECISION** | `DEC-BIZ-011` | `CHG-092` |
| 24 | `idempotency_keys` | **NEW (`DBA-09`)** | Nullable | จัดเก็บ `client_request_id` (`UNIQUE(user_id, client_request_id)`) เพื่อรองรับ `RULE-04` Offline Queue Idempotency | **PENDING TECHNICAL DECISION** | `DEC-TECH-003` | `CHG-093` |
| 25 | `notification_logs` | **NEW (`DBA-15`)** | Yes (`NOT NULL`) | บันทึกประวัติการส่ง LINE/Web Push พร้อม `dedup_key (UNIQUE)` ป้องกันส่งซ้ำและติดตาม Provider Error | **PENDING TECHNICAL DECISION** | `DEC-TECH-004` | `CHG-094` |

### 7.4 Attribute Definitions

#### 7.4.1 Full Original Column Preservation & Proposed Additions (20 Original Tables — All 162 Original Columns Preserved)

| # | Table | Original Columns & Types (`Database!C4:C23` — Preserved Verbatim) | Original Indexes / Constraints (`Database!D`) | Original Relationships (`Database!E`) | Proposed Column & Constraint Additions (`PROPOSED` / `PENDING`) | Related Decisions |
|---:|---|---|---|---|---|---|
| 1 | `events` | id (PK), slug (VARCHAR UNIQUE), institution_name, name, description, team_label, logo_url, hero_banner_url, favicon_url, theme_config (JSONB), status, is_public, created_at | UNIQUE(slug), INDEX(status, is_public) | 1:N กับทุกตารางระดับงาน (Tenants) | `status` CHECK (`DEC-BIZ-010`), `start_date`, `end_date`, `timezone`, `registration_open_at`, `registration_close_at`, `approved_by`, `approved_at`, `cloned_from_event_id`, `updated_at`, JSONB Schema | DEC-BIZ-010, DEC-BIZ-005, DEC-BIZ-018 |
| 2 | `users` | id (PK), username (VARCHAR UNIQUE), email (VARCHAR UNIQUE), password_hash (VARCHAR), full_name, is_super_admin (BOOLEAN), is_active, created_at | UNIQUE(username), UNIQUE(email) | 1:N กับ event_memberships, refresh_tokens | `CITEXT` username/email, `failed_login_count`, `locked_until`, `password_changed_at`, `last_login_at`, `must_change_password`, `updated_at` | DEC-SEC-001, DEC-SEC-004 |
| 3 | `event_memberships` | id (PK), user_id (FK), event_id (FK), role (event_admin \| team_manager \| scorekeeper), team_id (FK nullable), created_at | UNIQUE(user_id, event_id) | N:1 กับ users, events, teams | `is_active BOOLEAN DEFAULT true`, `updated_at`, `INDEX(event_id)`, CHECK `role='team_manager' => team_id IS NOT NULL`, Composite FK `(team_id, event_id)` | DEC-SEC-001, DEC-BIZ-005 |
| 4 | `refresh_tokens` | id (PK), user_id (FK), token_hash (VARCHAR), expires_at (TIMESTAMP), revoked_at (TIMESTAMP nullable), created_at | INDEX(user_id), INDEX(token_hash) | N:1 กับ users | `UNIQUE(token_hash)` (แทน INDEX เดิม), `token_family_id`, `replaced_by_id` | DEC-SEC-003 |
| 5 | `venues` | id (PK), event_id (FK), name, location_note, map_lat (DECIMAL), map_lng (DECIMAL), map_image_url, qr_code_token (VARCHAR) | INDEX(event_id) | N:1 กับ events; 1:N กับ matches, sports | `UNIQUE(qr_code_token)`, `DECIMAL(9,6)` lat/lng + CHECK range (`-90..90`, `-180..180`), `created_at`, `updated_at` | DEC-SEC-005 |
| 6 | `sports` | id (PK), event_id (FK), name, slug, icon_url, cover_image, description, rules_content (TEXT), rulebook_url, default_venue_id (FK), contact_info, max_athletes_per_team, is_active | UNIQUE(event_id, slug) | N:1 กับ events, venues; 1:N กับ divisions | `sport_category`, `min_athletes_per_team`, `default_match_duration_min`, `created_at`, `updated_at`, Composite FK `(default_venue_id, event_id)` | DEC-BIZ-001, DEC-BIZ-006 |
| 7 | `divisions` | id (PK), sport_id (FK), name, format (knockout \| round_robin \| group_knockout \| ranking \| esports), third_place_rule (single \| shared), score_type, tie_breaker_rules (JSONB) | CHECK (format IN ('knockout','round_robin','group_knockout','ranking','esports')) | N:1 กับ sports; 1:N กับ entries, matches, placements | เพิ่ม `event_id NOT NULL` + Composite FK `(sport_id, event_id)`, `INDEX(sport_id)`, `UNIQUE(sport_id, name)`, แยก `esports` ออกจาก `format`, `score_type` CHECK, `scoring_config`, `qualification_config`, `created_at`, `updated_at` | **DEC-DB-001**, DEC-BIZ-001..003 |
| 8 | `teams` | id (PK), event_id (FK), name, short_name, color_hex, logo_url, created_at | INDEX(event_id) | N:1 กับ events; 1:N กับ athletes, entries | `UNIQUE(event_id, name)`, CHECK `color_hex ~ '^#[0-9A-Fa-f]{6}$'`, `updated_at` | DEC-BIZ-001 |
| 9 | `athletes` | id (PK), event_id (FK), team_id (FK), student_code, full_name, photo_url, e_id_qr_token (VARCHAR UNIQUE), is_verified (BOOLEAN) | UNIQUE(event_id, student_code), UNIQUE(e_id_qr_token) | N:1 กับ events, teams; M:N กับ entries/matches | ปรับ Unique `student_code` รองรับงานหลายสถาบัน (`DEC-DB-004`), `identifier_type`, `consent_at`, `anonymized_at`, `created_at`, `updated_at`, Composite FK `(team_id, event_id)` | DEC-DB-004, DEC-BIZ-014 |
| 10 | `entries` | id (PK), division_id (FK), team_id (FK), group_name (VARCHAR nullable), seed_number (INT nullable) | UNIQUE(division_id, team_id) | N:1 กับ divisions, teams; M:N กับ matches | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(team_id)`, `status`, optional `athlete_id` (`DEC-BIZ-001`), `created_at`, `updated_at` | **DEC-DB-001**, DEC-BIZ-001 |
| 11 | `matches` | id (PK), division_id (FK), venue_id (FK), round_number, match_number, start_at (TIMESTAMP), status, is_bye (BOOLEAN), next_match_id (FK self), next_slot, result_status, obs_overlay_token (UNIQUE), reported_by (FK), verified_by (FK), updated_at | INDEX(division_id, start_at), INDEX(venue_id, start_at), UNIQUE(obs_overlay_token) | N:1 กับ divisions, venues; 1:N Self-ref | เพิ่ม `event_id NOT NULL` + Composite FKs, `scheduled_end_at`, `loser_next_match_id/slot`, `stage`, `group_name`, `status`/`result_status` CHECK, `is_unlocked/unlocked_by/unlocked_at`, `version`, `created_at`, CHECK `next_match_id <> id`, `INDEX(next_match_id)` | **DEC-DB-001**, DEC-BIZ-006, **DEC-BIZ-007**, **DEC-BIZ-009** |
| 12 | `match_entries` | id (PK), match_id (FK), entry_id (FK), slot (INT), score_numeric (DECIMAL), score_display (VARCHAR), score_detail (JSONB), outcome (win \| loss \| draw \| bye) | UNIQUE(match_id, entry_id) | N:1 กับ matches, entries | เพิ่ม `event_id NOT NULL` + Composite FKs, `UNIQUE(match_id, slot)`, `INDEX(entry_id)`, ขยาย `outcome` (`walkover\|forfeit\|dq\|no_contest`), `rank_position`, `version`, `created_at`, `updated_at` (แก้ `RULE-04`) | **DEC-DB-001**, DEC-TECH-003, DEC-BIZ-004 |
| 13 | `match_rosters` | id (PK), match_id (FK), athlete_id (FK), entry_id (FK), checked_in_at (TIMESTAMP), checked_in_by (FK users) | UNIQUE(match_id, athlete_id) | N:1 กับ matches, athletes, entries | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(athlete_id)`, Integrity Constraint `entry_id`↔`athlete.team_id`, `created_at` | **DEC-DB-001**, DEC-DB-005 |
| 14 | `placements` | id (PK), division_id (FK), entry_id (FK), rank (INT), medal_type (gold \| silver \| bronze \| none), points (INT) | UNIQUE(division_id, entry_id), ไม่ตั้ง UNIQUE บน rank | N:1 กับ divisions, entries | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(entry_id)`, CHECK `rank↔medal_type`, `created_at`, `updated_at` *(คงไม่ตั้ง UNIQUE บน `rank` — `CONFIRMED` `DBA-27`)* | **DEC-DB-001**, DEC-BIZ-004 |
| 15 | `certificates` | id (PK), event_id (FK), placement_id (FK), athlete_id (FK nullable), verify_code (VARCHAR UNIQUE), pdf_url, issued_at (TIMESTAMP) | UNIQUE(verify_code) | N:1 กับ events, placements, athletes | `status (active\|revoked)`, `revoked_at`, `revoked_reason`, Partial `UNIQUE(placement_id, athlete_id) WHERE status='active'`, `INDEX(placement_id)`, Composite FKs | **DEC-BIZ-009**, DEC-BIZ-014 |
| 16 | `news` | id (PK), event_id (FK), author_id (FK users), title, slug, category, content (TEXT), cover_image, is_pinned (BOOLEAN), is_ticker (BOOLEAN), status, published_at | UNIQUE(event_id, slug), INDEX(event_id, status, is_pinned) | N:1 กับ events, users | `status` CHECK (`draft\|scheduled\|published\|archived`), `created_at`, `updated_at` | DEC-BIZ-013 |
| 17 | `media_assets` | id (PK), event_id (FK), match_id (FK nullable), file_url, caption, uploaded_by (FK users), created_at | INDEX(event_id, match_id) | N:1 กับ events, matches | `news_id (FK nullable)`, `mime_type`, `file_size_bytes`, Composite FK `(match_id, event_id)` | DEC-SEC-004 |
| 18 | `scorekeeper_assignments` | id (PK), membership_id (FK event_memberships), sport_id (FK sports) | UNIQUE(membership_id, sport_id) | N:1 กับ event_memberships, sports | เพิ่ม `event_id NOT NULL` + Composite FKs, `INDEX(sport_id)`, Domain Check `membership.role='scorekeeper'`, `created_at` | **DEC-DB-001**, DEC-BIZ-010 |
| 19 | `audit_logs` | id (PK), event_id (FK), user_id (FK users), action, target_table, target_id, old_value (JSONB), new_value (JSONB), dispute_note, ip_address, created_at | INDEX(event_id, target_table, created_at) | N:1 กับ events, users | `event_id NULLABLE`, `ip_address INET`, `reason TEXT`, `user_agent`, Append-Only (`REVOKE UPDATE/DELETE`); คง `dispute_note` เป็น deprecated และย้าย Workflow ไป `disputes` | DEC-SEC-002, DEC-BIZ-011 |
| 20 | `push_subscriptions` | id (PK), event_id (FK), team_id (FK nullable), channel (web_push \| line), endpoint_or_line_id, created_at | INDEX(event_id, team_id) | N:1 กับ events, teams | แยก `web_push_endpoint (UNIQUE)`, `p256dh`, `auth`, `line_user_id`, `notification_types (JSONB)`, `is_active`, `last_error_at`, `updated_at` | DEC-TECH-004 |

#### 7.4.2 Proposed New Tables Attribute Definitions (5 Proposed Tables)

| # | Proposed Table | Proposed Columns & Data Types | Proposed Indexes & Constraints | Related Findings / Decisions |
|---:|---|---|---|---|
| 21 | `entry_athletes` | `id (PK)`, `event_id (FK NOT NULL)`, `entry_id (FK NOT NULL)`, `athlete_id (FK NOT NULL)`, `status (VARCHAR DEFAULT 'active')`, `created_at (TIMESTAMPTZ NOT NULL DEFAULT now())` | `UNIQUE(entry_id, athlete_id)`, `INDEX(event_id, athlete_id)`, Composite FKs `(entry_id, event_id)`, `(athlete_id, event_id)` | `DBA-08`, `FR-04.2`, `FR-08.4` |
| 22 | `disputes` | `id (PK)`, `event_id (FK NOT NULL)`, `match_id (FK NOT NULL)`, `team_id (FK NOT NULL)`, `submitted_by (FK users NOT NULL)`, `reason (TEXT NOT NULL)`, `status (VARCHAR CHECK open\|under_review\|upheld\|dismissed)`, `reviewed_by (FK users NULL)`, `decision_note (TEXT NULL)`, `submitted_at (TIMESTAMPTZ NOT NULL)`, `resolved_at (TIMESTAMPTZ NULL)`, `created_at (TIMESTAMPTZ)`, `updated_at (TIMESTAMPTZ)` | `INDEX(event_id, match_id, status)`, Composite FKs `(match_id, event_id)`, `(team_id, event_id)` | `DBA-07`, `FR-11.2`, `FR-15.3`, `DEC-BIZ-011` |
| 23 | `dispute_attachments` | `id (PK)`, `event_id (FK NOT NULL)`, `dispute_id (FK NOT NULL)`, `file_url (VARCHAR(512) NOT NULL)`, `mime_type (VARCHAR(100) NOT NULL)`, `file_size_bytes (BIGINT NOT NULL)`, `uploaded_by (FK users NOT NULL)`, `created_at (TIMESTAMPTZ NOT NULL)` | `INDEX(event_id, dispute_id)`, Composite FK `(dispute_id, event_id) ON DELETE CASCADE` | `DBA-07`, `DEC-BIZ-011`, `DEC-SEC-004` |
| 24 | `idempotency_keys` | `id (PK)`, `event_id (FK NULL)`, `user_id (FK users NOT NULL)`, `client_request_id (UUID/VARCHAR(128) NOT NULL)`, `endpoint (VARCHAR(255) NOT NULL)`, `request_hash (CHAR(64) NOT NULL)`, `response_status (SMALLINT NOT NULL)`, `response_body (JSONB)`, `expires_at (TIMESTAMPTZ NOT NULL)`, `created_at (TIMESTAMPTZ NOT NULL)` | `UNIQUE(user_id, client_request_id)`, `INDEX(expires_at)` | `DBA-09`, `RULE-04`, `DEC-TECH-003` |
| 25 | `notification_logs` | `id (PK)`, `event_id (FK NOT NULL)`, `subscription_id (FK push_subscriptions NOT NULL)`, `match_id (FK matches NULL)`, `event_type (VARCHAR(64) NOT NULL)`, `dedup_key (VARCHAR(128) NOT NULL)`, `status (VARCHAR CHECK queued\|sent\|failed)`, `provider_error (TEXT NULL)`, `sent_at (TIMESTAMPTZ NULL)`, `created_at (TIMESTAMPTZ NOT NULL)` | `UNIQUE(dedup_key)`, `INDEX(event_id, status, created_at)`, Composite FK `(subscription_id, event_id)` | `DBA-15`, `FR-10.1`, `DEC-TECH-004` |

#### 7.4.3 Proposed Standard Data Type & Nullability Policy (`DBA-01`, `DBA-04` — Pending `DEC-DB-002`)

- **Primary Keys:** `TBD` *(PROPOSED: `UUID` v7 `NOT NULL PRIMARY KEY` vs `BIGSERIAL` — รอ `DEC-DB-002`)*
- **Timestamps:** `TIMESTAMPTZ NOT NULL DEFAULT now()` สำหรับ `created_at`; `TIMESTAMPTZ` (จัดเก็บเป็น UTC และแสดงผลตาม `events.timezone`)
- **Booleans:** `BOOLEAN NOT NULL DEFAULT false` (ยกเว้น `is_active`, `is_public` ใช้ `DEFAULT true`)
- **Strings:** `VARCHAR(n)` ที่กำหนดความยาวชัดเจน (`slug VARCHAR(100)`, `color_hex CHAR(7)`, `student_code VARCHAR(64)`, `*_url VARCHAR(512)`), `CITEXT` สำหรับ `users.username`/`email`, `TEXT` สำหรับเนื้อหา Rich-Text/Rules/Reason
- **Coordinates & Scores:** `map_lat DECIMAL(9,6)`, `map_lng DECIMAL(9,6)`, `score_numeric NUMERIC(12,3)`

### 7.5 Primary Keys

- ตารางทั้ง 20 ตารางเดิมและ 5 ตารางเสนอเพิ่มใช้คอลัมน์ `id` เป็น Surrogate Primary Key (`NOT NULL PRIMARY KEY`)
- **Pending Decision (`DEC-DB-002` / `DBA-04`):** ต้นฉบับไม่ได้ระบุ Data Type ของ `id` — Database Architect & Backend Architect ต้องตัดสินใจเลือกระหว่าง **UUID v7 (Recommended Proposed — ป้องกัน ID Enumeration ข้าม Tenant และเรียงเวลาได้)** หรือ **BIGSERIAL / BIGINT** ก่อนสร้าง DDL จริง

### 7.6 Foreign Keys

- คง Foreign Keys เดิมทั้งหมดจาก `Database!C4:E23` (รวม Self-Referencing `matches.next_match_id → matches.id` และเพิ่ม `matches.loser_next_match_id → matches.id` สำหรับแมตช์ชิงที่ 3)
- **Proposed B-Tree Indexes บน Foreign Keys ที่ขาด (`DBA-18` — 9+ จุด):** เพิ่ม `INDEX` บน `event_memberships(event_id)`, `divisions(sport_id)`, `entries(team_id)`, `matches(next_match_id)`, `match_entries(entry_id)`, `match_rosters(athlete_id)`, `placements(entry_id)`, `certificates(placement_id)`, `scorekeeper_assignments(sport_id)`
- **Composite Tenant Foreign Keys (`DBA-03` — Pending `DEC-DB-001`):** หากอนุมัติ Option A หรือ C ตารางระดับ Tenant ทุกตัวต้องสร้าง `UNIQUE(id, event_id)` บนตารางแม่และอ้างอิงด้วย `FOREIGN KEY (ref_id, event_id) REFERENCES parent(id, event_id)` เพื่อป้องกัน Cross-Tenant FK Corruption ในระดับ Engine

### 7.7 Unique Constraints

| Table | Original UNIQUE (`Database!D`) | Proposed UNIQUE Additions / Modifications (`DBA-14`, `DBA-17`) | Status |
|---|---|---|---|
| `events` | `UNIQUE(slug)` | คงเดิม + ป้องกันคำสงวน (Reserved Slugs) | `PENDING BUSINESS DECISION` (`DEC-BIZ-010`) |
| `users` | `UNIQUE(username)`, `UNIQUE(email)` | ใช้ `CITEXT` (Case-Insensitive Unique) | `PENDING TECHNICAL DECISION` (`DEC-SEC-001`) |
| `event_memberships` | `UNIQUE(user_id, event_id)` | คงเดิม *(หรือปรับหากอนุมัติ Multi-Role ใน `DEC-BIZ-005`)* | `PENDING BUSINESS DECISION` (`DEC-BIZ-005`) |
| `refresh_tokens` | *(เดิมเป็น INDEX)* | เปลี่ยนเป็น `UNIQUE(token_hash)` (`DBA-17`) | `PENDING TECHNICAL DECISION` (`DEC-SEC-003`) |
| `venues` | *(ไม่มีบน token)* | เพิ่ม `UNIQUE(qr_code_token)` (`DBA-17`, `RBA-18`) | `PROPOSED` (`DEC-SEC-005`) |
| `sports` / `divisions` / `teams` | `sports`: `UNIQUE(event_id, slug)` | เพิ่ม `divisions`: `UNIQUE(sport_id, name)`; `teams`: `UNIQUE(event_id, name)` | `PROPOSED` |
| `athletes` | `UNIQUE(event_id, student_code)`, `UNIQUE(e_id_qr_token)` | ปรับ `student_code` เป็น Multi-Institution Scope (`UNIQUE(event_id, team_id, student_code)` หรือ `institution_id`) ตาม `DEC-DB-004` | `PENDING BUSINESS DECISION` (`DEC-DB-004`) |
| `entries` / `match_entries` / `match_rosters` | `UNIQUE(division_id, team_id)`, `UNIQUE(match_id, entry_id)`, `UNIQUE(match_id, athlete_id)` | เพิ่ม `match_entries`: `UNIQUE(match_id, slot)`; ปรับ `entries` หากรองรับกีฬาบุคคล (`DEC-BIZ-001`) | `PENDING BUSINESS DECISION` |
| `placements` | `UNIQUE(division_id, entry_id)` · **ไม่ตั้ง UNIQUE บน `rank`** | **คงการไม่ตั้ง UNIQUE บน `rank`** เพื่อรองรับอันดับ 3 ร่วม (`CONFIRMED` `DBA-27`) | **`CONFIRMED`** *(Non-UNIQUE `rank`)* |
| `certificates` | `UNIQUE(verify_code)` | เพิ่ม Partial `UNIQUE(placement_id, athlete_id) WHERE status = 'active'` (`DBA-16`) | `PENDING BUSINESS DECISION` (`DEC-BIZ-009`) |
| `news` / `scorekeeper_assignments` | `UNIQUE(event_id, slug)`, `UNIQUE(membership_id, sport_id)` | คงเดิม | `PROPOSED` |
| `entry_athletes` / `idempotency_keys` / `notification_logs` | *(New Tables)* | `UNIQUE(entry_id, athlete_id)`, `UNIQUE(user_id, client_request_id)`, `UNIQUE(dedup_key)` | `PROPOSED` / `PENDING` |

### 7.8 Composite Constraints & Domain Checks

1. **Composite Tenant Foreign Keys (`DEC-DB-001`):** `FOREIGN KEY (parent_id, event_id) REFERENCES parent(id, event_id)` บนทุกตารางลูกระดับ Tenant
2. **Domain CHECK Constraints (`DBA-17`):**
   - `teams.color_hex ~ '^#[0-9A-Fa-f]6$'`
   - `venues.map_lat BETWEEN -90 AND 90` และ `map_lng BETWEEN -180 AND 180`
   - `matches`: `CHECK (next_match_id IS NULL OR next_match_id <> id)` และ `CHECK (loser_next_match_id IS NULL OR loser_next_match_id <> id)`
   - `event_memberships`: `CHECK (role <> 'team_manager' OR team_id IS NOT NULL)`
   - `placements`: `CHECK ((rank = 1 AND medal_type = 'gold') OR (rank = 2 AND medal_type = 'silver') OR (rank = 3 AND medal_type = 'bronze') OR (rank > 3 AND medal_type = 'none'))` *(รอยืนยันใน `DEC-BIZ-004`)*
3. **Cross-Entity Integrity (`match_rosters` & `scorekeeper_assignments`):** `match_rosters` ต้องตรวจสอบว่า `athlete.team_id` ตรงกับ `entry.team_id` ของแมตช์นั้น (`DBA-23`); `scorekeeper_assignments` ต้องอ้างอิงเฉพาะ `membership.role = 'scorekeeper'` (`DBA-26`)

### 7.9 Referential Integrity (`ON DELETE` Policy — Pending `DEC-DB-003`)

| Relationship Category | Proposed `ON DELETE` Action | Affected Relationships | Rationale |
|---|---|---|---|
| **Historical Competition, Results, Medals & Audit** | **`ON DELETE RESTRICT`** | `events→*`, `teams→entries`, `divisions→matches/placements`, `placements→certificates`, `users→audit_logs` | ป้องกันการลบประวัติการแข่งขัน ผลคะแนน เหรียญ หรือ Audit Log โดยไม่ตั้งใจ |
| **Technical Ephemeral / Owned Sub-Records** | **`ON DELETE CASCADE`** | `users→refresh_tokens`, `event_memberships→scorekeeper_assignments`, `disputes→dispute_attachments` | ลบอัตโนมัติเมื่อระเบียนหลักถูกลบอย่างถูกต้อง |
| **Optional References** | **`ON DELETE SET NULL`** | `venues→sports.default_venue_id`, `matches→media_assets.match_id`, `teams→push_subscriptions.team_id` | รักษาสื่อ/ข้อมูลหลักไว้แม้ลบตัวเลือกอ้างอิง |

### 7.10 Data Validation Rules

1. **Versioned JSONB Schemas (`DEC-TECH-005` / `DBA-20`):** บังคับ Validate JSON Schema พร้อมฟิลด์ `schema_version` ก่อนเขียนลง 4 คอลัมน์ JSONB: `events.theme_config`, `divisions.tie_breaker_rules`, `match_entries.score_detail`, และ `audit_logs.old_value`/`new_value`
2. **Multi-Sport Score Validation (`BR-002` / `DEC-BIZ-002`):** Validate ช่วงคะแนนและโครงสร้างเซต/เวลา/ระยะทางตาม `divisions.score_type` และ `scoring_config`
3. **File Upload Validation (`DEC-SEC-004` / `RBA-17`):** ตรวจสอบทั้ง File Extension, MIME Type, Magic Bytes และขนาดไฟล์ (WebP `<= 2MB` ตาม `NFR-02`) และปฏิเสธไฟล์ SVG/Script Executable ที่เสี่ยง Stored XSS
4. **Input Sanitization (`NFR-03`):** เนื้อหา Rich-Text ใน `news.content` และ `sports.rules_content` ต้องผ่าน Server-side HTML Sanitization ก่อนบันทึกและแสดงผล

### 7.11 Data Lifecycle

- **Event Lifecycle (`BR-001`, `DEC-BIZ-010`):** `draft → pending → active → suspended | archived` (งาน `archived` เป็น Read-Only ห้าม Hard Delete)
- **Athlete Lifecycle (`FR-04.2`, `FR-14.1`):** ลงทะเบียนใน Registration Window → ตรวจอนุมัติ (`is_verified = true`) → ออก Digital E-ID → เช็กอินสนาม → หลังจบงานตาม Retention Period ดำเนินการ Anonymize PII (`anonymized_at`) โดยคงสถิติทีม/เหรียญ
- **Match & Result Lifecycle (`BR-006`, `BR-007`):** Match: `scheduled → in_progress → completed | postponed | cancelled`; Result: `pending → live_provisional → submitted → verified → official` (+ `disputed`) — รายละเอียด State Machine รอ `DEC-BIZ-006` และ `DEC-BIZ-007`
- **Certificate Lifecycle (`FR-08.4`, `FR-15.4`):** `active` → `revoked` (พร้อม `revoked_at`, `revoked_reason`) เมื่อเกิดการแก้ผลย้อนหลัง (`DEC-BIZ-009`) ห้ามลบระเบียนเดิมเพื่อให้ QR เดิมแสดง `REVOKED`

### 7.12 Data Retention (`NFR-10` — Pending `DEC-BIZ-014`)

- **Personal Data (`athletes.student_code`, `athletes.photo_url`, `users.email`, `audit_logs.ip_address`):** ระยะเวลาจัดเก็บก่อนลบหรือ Anonymize = **`TBD`** *(รอ DPO / Business Owner อนุมัติใน `DEC-BIZ-014`)*
- **Competition Results & Medal Records (`matches`, `match_entries`, `placements`):** เก็บไว้เป็นประวัติถาวรเมื่อ Event เข้าสถานะ `archived` (ไม่ขึ้นกับข้อมูล PII ของนักกีฬา)
- **Idempotency Keys (`idempotency_keys`):** ลบอัตโนมัติตาม `expires_at` (`TBD` — รอ `DEC-TECH-003`)
- **Backup Retention (`NFR-09`):** `TBD` *(รอ `DEC-BIZ-017`)*

### 7.13 Data Ownership

| Data Tier | Entities | Data Owner Role | Access Governance |
|---|---|---|---|
| **Platform Data** | `users`, `refresh_tokens`, Platform `audit_logs`, Platform `events` registry | Super Admin (`ROLE-05`) / Platform Owner | ห้าม Event Admin แก้ไขข้อมูลข้าม Tenant (`DEC-SEC-001`) |
| **Tenant Operational Data** | `venues`, `sports`, `divisions`, `teams`, `entries`, `matches`, `match_entries`, `placements`, `certificates`, `news`, `media_assets`, `disputes` | Event Admin (`ROLE-04`) / Host Institution | แยกขาดตาม `event_id` (`RULE-01`, `DEC-DB-001`) |
| **Athlete Personal Data (PII)** | `athletes`, `entry_athletes`, `match_rosters` | Data Controller (Host Institution / DPO) | คุ้มครองตาม PDPA (`NFR-10`, `DEC-BIZ-014`) |

### 7.14 Tenant Isolation (`RULE-01` & `DEC-DB-001` — CRITICAL)

- **ปัญหาวิกฤต (`DBA-03` — CRITICAL, `RISK-01` Score 20):** `RULE-01` กำหนดให้ทุก Query ระดับงานกรองด้วย `WHERE event_id = :resolved_event_id` แต่ใน Excel ต้นฉบับ **7 ตารางลูกไม่มีคอลัมน์ `event_id`** (`divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `scorekeeper_assignments`) และไม่มี Composite Tenant FK ป้องกันการผูกข้อมูลข้ามสถาบัน
- **3 ทางเลือกที่รอ Database Architect & Security Architect ตัดสินใจใน `remediation/06_Critical_Decision_Review/01_DEC-DB-001_Tenant_Isolation.md`:**
  - **Option A *(Proposed Recommended)*:** เพิ่ม `event_id NOT NULL` ในทั้ง 7 ตารางลูก + Composite Tenant FK `(ref_id, event_id)` + PostgreSQL Row-Level Security (RLS) + Layer 4.5 Repository Guard
  - **Option B:** คง Schema 3NF เดิม (ไม่เพิ่ม `event_id` ใน 7 ตารางลูก) + แก้ข้อความ `RULE-01` + ใช้ Join-Based RLS & DB Triggers
  - **Option C *(Hybrid)*:** เพิ่ม `event_id NOT NULL` + Composite Tenant FK โดยไม่ใช้ PostgreSQL RLS (พึ่ง Layer 4.5 Repository Middleware สำหรับ Read Isolation)

### 7.15 Transaction Integrity

1. **Result Confirmation & Auto-Advance (`NFR-04`, `FR-08.1`):** การบันทึกผล `verified`/`official`, การเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id`), การบันทึก `placements` และการเขียน `audit_logs` ต้องทำงานภายใต้ **ACID Transaction เดียว** พร้อม Row-Level Lock (`SELECT ... FOR UPDATE`) กัน Race Condition เมื่อ 2 รอบรองจบพร้อมกัน (`SRS-ERR-06`)
2. **Unlock Cascade & Certificate Revocation (`RULE-03`, `DEC-BIZ-009`):** การปลดล็อก แก้ผล รีเซ็ตแมตช์ปลายทาง คำนวณเหรียญใหม่ เพิกถอน `certificates` เดิม และบันทึก `audit_logs.reason` ต้องเป็น Atomic Transaction เดียว (Rollback 100% หากขั้นตอนใดล้มเหลว)
3. **Online & Offline Optimistic Concurrency (`RULE-04`, `DEC-TECH-003`):** ใช้ `idempotency_keys` (`client_request_id`) กัน Replay ซ้ำ และใช้คอลัมน์ `version` + `updated_at` บน `matches` และ `match_entries` ป้องกัน Lost Update

### 7.16 Audit Data & Structured Data Requirements (`SRS-DATA-01`–`SRS-DATA-06`)

- **Append-Only Audit Trail (`audit_logs`):** บันทึกทุก Action วิกฤต (`event_id NULLABLE` เพื่อรองรับทั้ง Event และ Platform events, `user_id`, `action`, `target_table`, `target_id`, `old_value JSONB`, `new_value JSONB`, `reason TEXT`, `ip_address INET`, `user_agent`, `created_at`); แอปพลิเคชันต้องไม่มีสิทธิ์ `UPDATE` หรือ `DELETE` บนตารางนี้ (`DBA-22`); คงคอลัมน์ `dispute_note` ไว้ใน Schema เดิมแบบ Deprecated และย้าย Dispute Workflow ไปตาราง `disputes`

| Req ID | Title | Description | Status | Decisions | Audit Findings | AC Ref |
|---|---|---|---|---|---|---|
| `SRS-DATA-01` | CRITICAL: Database-Level Multi-Tenant Isolation & Composite FK Integrity (`DEC-DB-001`) | บังคับการแยกข้อมูลข้ามสถาบันในระดับ Database Engine สำหรับ 7 ตารางลูก (`divisions`, `entries`, `matches`, `match_entries`, `match_rosters`, `placements`, `scorekeeper_assignments`) และสอดคล้องกับ `RULE-01` ตาม Option ที่ได้รับอนุมัติใน `DEC-DB-001` | **PENDING TECHNICAL DECISION** | **DEC-DB-001 (CRITICAL)**, DEC-DB-002 | **DBA-03 (CRITICAL)**, DBA-04, DBA-29 | AC-DAT-01 (`T06`) |
| `SRS-DATA-02` | Column Data Types, Primary Key Standard, Constraints & FK Indexing | ทุกคอลัมน์ต้องกำหนด Data Type, Length/Precision, Nullability (`NOT NULL`/`NULL`) และ Default ใน DDL ตามมาตรฐาน §7.4.3, ใช้ PK มาตรฐานเดียว (`DEC-DB-002`), เพิ่ม 6+ UNIQUE/CHECK (`DBA-17`) และเพิ่ม B-Tree Index บน FK ที่ขาดทั้งหมด 9+ จุด (`DBA-18`) | **PENDING TECHNICAL DECISION** | DEC-DB-002 | DBA-01, DBA-04, DBA-17, DBA-18 | AC-DAT-02 (`T30`) |
| `SRS-DATA-03` | Referential Actions (`ON DELETE`) & Soft Delete / Archive Lifecycle | กำหนด `ON DELETE` ชัดเจนทุก Foreign Key (`DEC-DB-003`: เสนอ `RESTRICT` สำหรับข้อมูลแข่งขัน/ผล/เหรียญ/Audit, `CASCADE` เฉพาะตารางเทคนิค, `SET NULL` เฉพาะ Optional FK) และใช้ Soft Delete/Archive แทน Hard Delete สำหรับ Master Data ที่มีประวัติแมตช์แล้ว | **PENDING BUSINESS DECISION** | DEC-DB-003 | DBA-05 | AC-DAT-03 |
| `SRS-DATA-04` | Data Validation (JSONB Schemas, Multi-Institution Athlete ID & File Uploads) | กำหนด Versioned JSON Schema สำหรับ 4 คอลัมน์ JSONB (`theme_config`, `tie_breaker_rules`, `score_detail`, `old_value/new_value` — `DEC-TECH-005`), ปรับ Unique ของ `athletes.student_code` รองรับงานหลายสถาบัน (`DEC-DB-004`), และตรวจ MIME + Magic Bytes + ปฏิเสธ SVG (`DEC-SEC-004`) | **PENDING BUSINESS DECISION** | DEC-TECH-005, DEC-DB-004, DEC-SEC-004 | DBA-14, DBA-20, DBA-26, RBA-17 | AC-DAT-04 (`T02`) |
| `SRS-DATA-05` | Personal Data Retention, Anonymization & Audit Log Immutability | กำหนดระยะเวลาจัดเก็บและกลไก Anonymize PII ในตาราง `athletes` (`student_code`, `photo_url`) หลังจบงานตาม `DEC-BIZ-014` โดยไม่กระทบยอดเหรียญใน `placements`, และบังคับตาราง `audit_logs` เป็น Append-Only (`REVOKE UPDATE, DELETE`) | **PENDING BUSINESS DECISION** | DEC-BIZ-014 | DBA-22, DBA-25, RBA-16 | AC-DAT-05 (`T07`, `T30`) |
| `SRS-DATA-06` | Schema Migration Versioning & Clean-Machine Seed Reproducibility | การเปลี่ยนแปลงฐานข้อมูลทั้งหมดต้องควบคุมด้วย Versioned Migration Scripts ที่รันซ้ำได้อย่างปลอดภัย (Idempotent Migration + Seed) เพื่อรองรับการติดตั้งเครื่องเปล่าภายใน `<= 15 นาที` (`NFR-07`, `T08`) โดยคง `NFRA-09` Baseline Env Spec = `TBD` | **PROPOSED** | DEC-TECH-001, DEC-DB-002 | NFRA-09, DBA-01 | AC-DAT-06 (`T08`) |

---

## 8. SPORTS BUSINESS RULES

> **Multi-Sport Governance Principle (ห้ามกำหนดกติกาโดยไม่มีหลักฐาน):** ระบบต้องรองรับหลายชนิดกีฬาในงานเดียวกัน (ฟุตบอล วอลเลย์บอล บาสเกตบอล แบดมินตัน กรีฑา อีสปอร์ต ฯลฯ) ยกเว้นกฎที่ยืนยันแล้วจากต้นฉบับ (`RULE-02` Real-Time Medal/Standings Computation, อันดับ 3 ร่วม `shared`, Auto-Contrast `>= 4.5:1`) กติกาการแข่งขันทั้งหมดในหมวดนี้ถูกออกแบบให้ตั้งค่าได้ต่อชนิดกีฬา/รุ่น (`divisions`) และคงสถานะ **`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION`** จนกว่า Sports Director & Business Owner จะอนุมัติ

### 8.1 Coverage Matrix Across All 16 Evidenced Sports Domains

| # | Sports Business Domain Topic | Primary Rule IDs | Related FRs | Pending Decisions | Evidence Status |
|---:|---|---|---|---|---|
| 1 | Competition Management | `BR-001`, `RULE-01` | `FR-01.1`, `FR-13.4` | `DEC-BIZ-010`, `DEC-DB-001` | Pending Decision |
| 2 | Sport Categories | `BR-002` | `FR-03.1`, `FR-03.2` | `DEC-BIZ-001`, `DEC-BIZ-013` | Pending Decision |
| 3 | Competition Registration | `BR-005` | `FR-04.2`, `FR-14.1` | `DEC-BIZ-005`, `DEC-DB-004` | Pending Decision |
| 4 | Athlete Eligibility | `BR-005` | `FR-04.2`, `FR-04.3`, `FR-06.1`, `FR-14.1` | `DEC-BIZ-005`, `DEC-BIZ-014` | Pending Decision |
| 5 | Team Management | `BR-005`, `BR-002` | `FR-04.1`, `FR-04.2` | `DEC-BIZ-001`, `DEC-BIZ-005` | Pending Decision |
| 6 | Match Scheduling | `BR-006` | `FR-05.1`–`FR-05.4`, `FR-15.2` | `DEC-BIZ-006`, `DEC-BIZ-004` | Pending Decision |
| 7 | Competition Structure | `BR-002`, `BR-004` | `FR-03.2`, `FR-05.3`, `FR-14.2` | `DEC-BIZ-001`, `DEC-BIZ-004` | Pending Decision |
| 8 | Scoring | `BR-002`, `RULE-04` | `FR-06.2`, `FR-06.3` | `DEC-BIZ-002`, `DEC-TECH-003` | Pending Decision |
| 9 | Result Submission | `BR-007`, `RULE-04` | `FR-06.2`, `FR-06.3`, `FR-15.1` | **`DEC-BIZ-007`**, `DEC-TECH-003` | Pending Critical Decision |
| 10 | Result Verification | `BR-007`, `BR-008` | `FR-15.1`, `FR-11.2`, `FR-15.3` | **`DEC-BIZ-007`**, `DEC-BIZ-008`, `DEC-BIZ-011` | Pending Critical Decision |
| 11 | Official Result Publication | `BR-007`, `RULE-02` | `FR-07.1`, `FR-07.2`, `FR-08.3`, `FR-12.2` | **`DEC-BIZ-007`**, `DEC-BIZ-004` | `RULE-02` Confirmed / Rest Pending |
| 12 | Tournament Progression | `BR-003`, `BR-004`, `RULE-02` | `FR-08.1`, `FR-08.2` | `DEC-BIZ-003`, `DEC-BIZ-004` | Pending Decision |
| 13 | Bracket Management | `BR-004`, `RULE-03` | `FR-05.3`, `FR-08.1`, `FR-14.2` | `DEC-BIZ-004`, **`DEC-BIZ-009`** | Pending Critical Decision |
| 14 | Match Dependency | `RULE-03`, `BR-007` | `FR-08.1`, `FR-15.2` | **`DEC-BIZ-009`**, `DEC-BIZ-004` | Pending Critical Decision |
| 15 | Cascade Reset | `RULE-03`, `BR-007` | `FR-08.1`, `FR-15.4`, `FR-11.1` | **`DEC-BIZ-009`** | Pending Critical Decision |
| 16 | Certificate Issuance | `BR-007`, `BR-005` | `FR-08.4`, `FR-15.4` | **`DEC-BIZ-009`**, `DEC-BIZ-014`, `DEC-SEC-005` | Pending Critical Decision |

### 8.2 Detailed Rules Specification (All 12 Rules — 11 Mandatory Fields Each)

#### RULE-01: Tenant Isolation

| Field | Specification |
|---|---|
| **Rule ID** | `RULE-01` |
| **Rule Name** | Tenant Isolation |
| **Description** | ทุก Query และ Operation ระดับงานต้องแยกข้อมูลด้วย `WHERE event_id = :resolved_event_id` จาก Middleware (ห้ามรับ `event_id` จาก Request Body) ควบคู่กลไกระดับฐานข้อมูลตาม `DEC-DB-001` โดยยกเว้น Platform Tables (`users`, `refresh_tokens`, Platform rows ใน `audit_logs`/`idempotency_keys`) |
| **Trigger** | ทุก API Request หรือ Database Query ที่เข้าถึง/แก้ไขข้อมูลภายใต้ `/e/:slug` |
| **Conditions** | Request ระบุ `:slug` ผ่าน Layer 2 `resolveEventFromSlug` และ Resource เป้าหมายเป็นตารางระดับ Tenant |
| **Expected Behavior** | ระบบกรองเฉพาะแถวที่มี `event_id = :resolved_event_id` ทั้งระดับ Repository (Layer 4.5) และระดับ Database Engine (Composite FK / RLS ตาม `DEC-DB-001`) |
| **Exception Handling** | หากพบ Object ID ของ Tenant อื่นหรือพยายามผูก FK ข้าม `event_id` ให้ปฏิเสธด้วย `403/404` ระดับ API และ Foreign Key/RLS Violation ระดับ DB พร้อมบันทึก Security Audit Log |
| **Related Requirements** | `FR-01.1`, `FR-12.1`, `NFR-03`, `NFR-06`, `SRS-AUTHZ-03`, `SRS-DATA-01` |
| **Related Decisions** | **`DEC-DB-001` (CRITICAL)**, `DEC-SEC-006` |
| **Acceptance Criteria** | `AC-BR-01` (`T06`): การเข้าถึงหรือผูกข้อมูลข้าม `event_id` ถูกปฏิเสธ 100% ทั้งระดับ API และ DB |
| **Status** | **PENDING TECHNICAL DECISION** |

#### RULE-02: Medal Tally & Standings Real-Time Computation

| Field | Specification |
|---|---|
| **Rule ID** | `RULE-02` |
| **Rule Name** | Medal Tally & Standings Real-Time Computation |
| **Description** | คำนวณตารางสรุปเหรียญรางวัลจากตาราง `placements` และคำนวณตารางคะแนน Round Robin จาก `match_entries` แบบ Real-Time หรือ Cached Query ที่ Invalidate ทันทีเมื่อผลเปลี่ยน โดยห้ามเก็บยอดรวมเหรียญหรือคะแนนสะสมซ้ำซ้อนในตาราง `teams` |
| **Trigger** | เมื่อมีผู้ใช้ร้องขอตารางเหรียญ/ตารางคะแนน หรือเมื่อผลแมตช์/อันดับใน `match_entries`/`placements` ถูกบันทึกหรือเปลี่ยนแปลง |
| **Conditions** | มีข้อมูลแมตช์ที่ยืนยันแล้วใน `match_entries` หรืออันดับรางวัลใน `placements` (รองรับ 2 ทีมที่ `rank=3` เมื่อ `third_place_rule='shared'`) |
| **Expected Behavior** | ระบบคำนวณยอดเหรียญและคะแนนสดจากฐานข้อมูล (หรืออ่านจาก Redis Cache ที่ถูก Invalidate ใน Transaction เดียวกับการเปลี่ยนผล) ทำให้ตัวเลขตรงกัน 100% เสมอ |
| **Exception Handling** | หาก Redis Cache ขัดข้อง ระบบต้อง Fallback ไป Query ตรงจาก PostgreSQL โดยไม่คืนข้อมูลที่คลาดเคลื่อน |
| **Related Requirements** | `FR-08.2`, `FR-08.3`, `NFR-04`, `SRS-IF-SW-02` |
| **Related Decisions** | None *(Core Rule Confirmed; การเรียงลำดับ Gold-first vs Points รอ `DEC-BIZ-004`)* |
| **Acceptance Criteria** | `AC-BR-02` (`T05a`, `T21`): หลังแก้ผลแข่งหรืออันดับ ตารางเหรียญและตารางคะแนนตรงกับ `placements`/`match_entries` 100% |
| **Status** | **CONFIRMED** |

#### RULE-03: Bracket Lock & Anti-Tampering Rule

| Field | Specification |
|---|---|
| **Rule ID** | `RULE-03` |
| **Rule Name** | Bracket Lock & Anti-Tampering Rule |
| **Description** | ห้าม Scorekeeper แก้ไขผลแมตช์เมื่อแมตช์รอบถัดไป (`next_match_id` หรือ `loser_next_match_id`) เริ่มแข่งขัน (`in_progress`) หรือจบแล้ว (`completed`); เฉพาะ Event Admin เท่านั้นที่ปลดล็อกได้โดยต้องระบุเหตุผลใน `audit_logs.reason` และปฏิบัติตาม Unlock Cascade Policy (`DEC-BIZ-009`) |
| **Trigger** | เมื่อ Scorekeeper หรือ Event Admin พยายามแก้ไขผลแมตช์ที่มี `next_match_id` หรือ `result_status` ถูกล็อก |
| **Conditions** | แมตช์ต้นทางมีแมตช์ปลายทาง (`next_match_id`) อยู่ในสถานะ `in_progress` หรือ `completed` |
| **Expected Behavior** | ระบบปฏิเสธ Scorekeeper ทันที; หากเป็น Event Admin ต้องผ่านขั้นตอน Unlock ระบุ `audit_logs.reason` และดำเนินการตาม Cascade Policy ที่อนุมัติใน `DEC-BIZ-009` ใน ACID Transaction เดียว |
| **Exception Handling** | หาก Scorekeeper พยายามเรียก API แก้ผลตรงคืน `403 Forbidden`; หาก Event Admin ไม่ระบุเหตุผล (`reason`) คืน `422`; หาก Transaction Cascade ล้มเหลว Rollback 100% |
| **Related Requirements** | `FR-06.2`, `FR-08.1`, `FR-11.1`, `FR-15.1`, `FR-15.4`, `NFR-04`, `SRS-ERR-07` |
| **Related Decisions** | **`DEC-BIZ-009` (CRITICAL)**, **`DEC-BIZ-007` (CRITICAL)** |
| **Acceptance Criteria** | `AC-BR-03` (`T07`): Scorekeeper ถูกปฏิเสธ `403` เมื่อแมตช์ถูกล็อก; Event Admin ปลดล็อกต้องมี `reason` และปฏิบัติตาม Cascade Policy |
| **Status** | **PENDING BUSINESS DECISION** |

#### RULE-04: Offline Queue Idempotency & Online Optimistic Concurrency

| Field | Specification |
|---|---|
| **Rule ID** | `RULE-04` |
| **Rule Name** | Offline Queue Idempotency & Online Optimistic Concurrency |
| **Description** | ทุกการส่งผลคะแนนทั้งจาก PWA Offline Queue และโหมด Online ต้องแนบ `client_request_id` (ตรวจสอบผ่าน `idempotency_keys`) และ `version`/`updated_at` (Optimistic Locking บน `matches` และ `match_entries`) เพื่อป้องกันการบันทึกซ้ำและการเขียนทับผลที่ใหม่กว่า |
| **Trigger** | เมื่อ Scorekeeper กดส่งผลคะแนน (Online) หรือเมื่อ PWA Background Sync ส่งรายการค้างจาก IndexedDB เมื่อต่อเน็ตกลับ |
| **Conditions** | Request แก้ไขผลคะแนนทุกครั้งต้องมี `client_request_id` และ `version` ล่าสุดที่ Client ถืออยู่ |
| **Expected Behavior** | หาก `client_request_id` เคยประมวลผลสำเร็จแล้วให้คืนผลลัพธ์เดิม (Idempotent); หาก `version` ตรงกับ Server ให้บันทึกและเพิ่ม `version + 1`; หาก `version` เก่ากว่าให้ปฏิเสธการเขียนทับ |
| **Exception Handling** | Request ซ้ำไม่สร้างแถวเบิ้ล; Concurrent Edit หรือ Stale Offline Sync ที่ `version` ไม่ตรงคืน `409 Conflict` พร้อม Server State ล่าสุด (ห้าม Blind Last-Write-Wins); หาก JWT หมดอายุขณะออฟไลน์คืน `401` ให้ Re-Auth โดยไม่ลบคิว |
| **Related Requirements** | `FR-06.3`, `NFR-04`, `SRS-IF-API-03`, `SRS-IF-COM-03`, `SRS-ERR-05`, `SRS-ERR-06`, `SRS-ERR-11` |
| **Related Decisions** | `DEC-TECH-003` |
| **Acceptance Criteria** | `AC-BR-04` (`T10`): ส่ง Request ซ้ำไม่บันทึกเบิ้ล; แก้ไขชนกันคืน `409 Conflict` ไม่เขียนทับผลใหม่กว่า |
| **Status** | **PENDING TECHNICAL DECISION** |

#### BR-001: Event Lifecycle & Access Boundary

| Field | Specification |
|---|---|
| **Rule ID** | `BR-001` |
| **Rule Name** | Event Lifecycle & Access Boundary |
| **Description** | วงจรชีวิตของงานแข่งขันประกอบด้วยสถานะ `draft → pending → active → suspended \| archived`; งานสถานะ `archived` เป็น Read-Only สำหรับทุก Role ระดับงาน และงาน `suspended` หรือ `is_public = false` ปิดการเข้าถึงหน้าสาธารณะ *(Source Findings: `BRA-18`, `RBA-15`; `CHG-099`)* |
| **Trigger** | เมื่อ Super Admin เปลี่ยนสถานะงาน หรือเมื่อผู้ใช้/ผู้ชมส่ง Request เข้ามายัง `/e/:slug` |
| **Conditions** | ตรวจสอบคู่ค่า (`events.status`, `events.is_public`) ร่วมกับ Role ของผู้เรียกใน Layer 2 `checkEventLifecycle` |
| **Expected Behavior** | อนุญาตเฉพาะ Transition ที่ถูกต้องและบังคับสิทธิ์อ่าน/เขียนตาม Event Lifecycle Access Matrix (§3.5.2) พร้อมบันทึก `audit_logs` ทุกครั้งที่เปลี่ยนสถานะ |
| **Exception Handling** | การส่งคำขอเขียนข้อมูลในงาน `archived` หรือ `suspended` คืน `403/409`; การเข้าถึงงาน `draft`/`pending` หรือ `is_public=false` โดยผู้ชมสาธารณะคืน `404` |
| **Related Requirements** | `FR-01.1`, `FR-13.4`, `PERM-EVT-01`, `SRS-AUTHZ-05` |
| **Related Decisions** | `DEC-BIZ-010` |
| **Acceptance Criteria** | `AC-BR-05` (`T11`): งาน `archived` ปฏิเสธการแก้ไขจาก Event Admin/Scorekeeper (`403/409`) และยังอ่านย้อนหลังได้ตาม `is_public` |
| **Status** | **PENDING BUSINESS DECISION** |

#### BR-002: Multi-Sport Category, Format & Score Type Configurability

| Field | Specification |
|---|---|
| **Rule ID** | `BR-002` |
| **Rule Name** | Multi-Sport Category, Format & Score Type Configurability |
| **Description** | แยกประเภทกีฬา `sport_category` (`team \| individual \| esports`) ออกจากรูปแบบการแข่ง `format` (`knockout \| round_robin \| group_knockout \| ranking`) และกำหนด `score_type`, `score_detail` JSON Schema และทิศทางผู้ชนะ (`higher_is_better`) แบบตั้งค่าอิสระต่อ `division` (ห้ามใช้กติกาเดียวกับทุกกีฬา) |
| **Trigger** | เมื่อ Event Admin ตั้งค่ารุ่นกีฬา (`divisions`) หรือเมื่อ Scorekeeper บันทึกผลแมตช์ในรุ่นนั้น |
| **Conditions** | `division` ต้องมีค่า `format`, `score_type` และ `scoring_config` ที่ผ่าน Schema Validation |
| **Expected Behavior** | ระบบตรวจสอบรูปแบบคะแนนและตัดสินผู้ชนะตามกฎของแต่ละรุ่นกีฬาโดยเฉพาะ เช่น เซตวอลเลย์บอล (`sets_bo5`), ประตูฟุตบอล (`points_high`), หรือเวลากรีฑา (`time_low` — น้อยกว่าชนะ) |
| **Exception Handling** | หากคะแนนที่กรอกขัดกับกติกาของรุ่น (เช่น คะแนนติดลบ, จำนวนเซตเกิน Best-of-N, โครงสร้าง `score_detail` ผิด Schema) คืน `422 Unprocessable Entity` |
| **Related Requirements** | `FR-03.2`, `FR-04.1`, `FR-06.2`, `SRS-DATA-04`, `SRS-ERR-01` |
| **Related Decisions** | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-TECH-005` |
| **Acceptance Criteria** | `AC-BR-06` (`T16`, `T20`): รุ่นวอลเลย์บอล (`sets_bo5`) และรุ่นวิ่ง 100 ม. (`time_low`) ในงานเดียวกันตรวจสอบและตัดสินผู้ชนะแยกตามกติการุ่นไม่ปะปนกัน |
| **Status** | **PENDING BUSINESS DECISION** |

#### BR-003: Configurable Round Robin Points, Tie-Breakers & Group Qualification

| Field | Specification |
|---|---|
| **Rule ID** | `BR-003` |
| **Rule Name** | Configurable Round Robin Points, Tie-Breakers & Group Qualification |
| **Description** | คำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) โดยใช้ตารางแต้ม (`points_config`), ลำดับ Tie-Breaker (รวมกรณี Head-to-Head ตั้งแต่ 3 ทีมขึ้นไป และ Final Tie-Breaker) และกฎเลื่อนชั้นจากรอบแบ่งกลุ่ม (`qualification_config`: Top-N, Cross-Seeding เช่น A1 vs B2) ที่ตั้งค่าต่อ `division` |
| **Trigger** | เมื่อมีผลแมตช์ในรุ่น `round_robin` หรือ `group_knockout` ได้รับการยืนยันหรือแก้ไข |
| **Conditions** | รุ่นกำหนด `points_config`, `tie_breaker_rules` และ `qualification_config` ครบถ้วน |
| **Expected Behavior** | ระบบคำนวณคะแนนและเรียงอันดับตามลำดับ Tie-Breaker ของรุ่นนั้นโดยอัตโนมัติ และระบุทีมเข้ารอบ Knockout ตามกฎไขว้สายที่ตั้งค่าไว้ |
| **Exception Handling** | หากทุกเกณฑ์อัตโนมัติยังเสมอกัน (Multi-Way Tie) ระบบต้องแจ้งสถานะ `TIE_RESOLUTION_REQUIRED` ให้ Event Admin บันทึกผลชี้ขาดตาม Final Tie-Breaker (เช่น จับสลาก/เพลย์ออฟ) พร้อม Audit Log ห้ามสุ่มเงียบ |
| **Related Requirements** | `FR-03.2`, `FR-08.2`, `RULE-02` |
| **Related Decisions** | `DEC-BIZ-003`, `DEC-BIZ-015` |
| **Acceptance Criteria** | `AC-BR-07` (`T21`): กลุ่มที่มี 3 ทีมคะแนนเท่ากันถูกเรียงอันดับตามลำดับ Tie-Breaker ของรุ่นและส่งทีมเข้ารอบไขว้สายถูกต้อง |
| **Status** | **PENDING BUSINESS DECISION** |

#### BR-004: Competition Exceptions (Walkover, Forfeit, DQ, Cancellation), KO Draw, Seeding/Bye & Medal Tally

| Field | Specification |
|---|---|
| **Rule ID** | `BR-004` |
| **Rule Name** | Competition Exceptions (Walkover, Forfeit, DQ, Cancellation), KO Draw, Seeding/Bye & Medal Tally |
| **Description** | (1) ห้ามผลเสมอ (`outcome='draw'`) เป็นผลสุดท้ายในสาย Knockout (ต้องบันทึกช่วงต่อเวลา/จุดโทษใน `score_detail`); (2) รองรับ `walkover \| forfeit \| disqualified \| no_contest` พร้อมสกอร์มาตรฐานต่อกีฬา; (3) รองรับแมตช์ชิงที่ 3 (`loser_next_match_id` เมื่อ `third_place_rule='single'`) และอันดับ 3 ร่วม (`shared`) รวมถึงกรณีผู้สมัคร `< 4` ทีม; (4) นิยาม Standard Seeding/Bye; (5) ตั้งค่าลำดับตารางเหรียญ (Gold-first vs Points) ต่องาน |
| **Trigger** | เมื่อสร้างสายการแข่งขัน (`FR-05.3`/`FR-14.2`), บันทึกผลแมตช์ (`FR-06.2`/`FR-15.2`), หรือคำนวณอันดับเหรียญ (`FR-08.3`) |
| **Conditions** | แมตช์อยู่ในรุ่น Knockout หรือเกิดเหตุยกเว้นการแข่งขัน หรือมีการสรุปอันดับเหรียญรางวัล |
| **Expected Behavior** | ระบบบังคับผลชี้ขาดใน Knockout, ปรับผล/การเลื่อนสายตาม Default Score ของกรณี Walkover/Forfeit/DQ, สร้างแมตช์ชิงที่ 3 เมื่อตั้งค่า `single` และเรียงตารางเหรียญตามนโยบายที่ตั้งค่าไว้ |
| **Exception Handling** | หากพยายามส่ง `outcome='draw'` ใน Knockout คืน `422`; หากกรณี `< 4` ทีมขัดเงื่อนไขแจกเหรียญ ระบบใช้กติกาพิเศษที่อนุมัติใน `DEC-BIZ-004` |
| **Related Requirements** | `FR-05.3`, `FR-08.1`, `FR-08.3`, `FR-14.2`, `FR-15.2`, `RULE-02` |
| **Related Decisions** | `DEC-BIZ-004` |
| **Acceptance Criteria** | `AC-BR-08` (`T05a`, `T28`): แมตช์ Knockout เสมอถูกบังคับกรอกผลชี้ขาด; กรณี Walkover/Forfeit อัปเดตสายแข่งและตารางเหรียญถูกต้อง |
| **Status** | **PENDING BUSINESS DECISION** |

#### BR-005: Athlete Registration Window, Quota, Duplicate & Eligibility Rules

| Field | Specification |
|---|---|
| **Rule ID** | `BR-005` |
| **Rule Name** | Athlete Registration Window, Quota, Duplicate & Eligibility Rules |
| **Description** | Team Manager ลงทะเบียน/แก้ไขนักกีฬาได้เฉพาะภายในช่วง `events.registration_open_at..registration_close_at`; ห้ามนักกีฬาลงซ้ำข้ามทีมในงานเดียวกัน; ตรวจโควตา `min/max_athletes_per_team` ผ่าน `entry_athletes`; ตรวจ Eligibility ตามรุ่น (เพศ/อายุ/ชั้นปี ตาม Config); รองรับรหัสนักศึกษาต่างสถาบันในงานกีฬาสัมพันธ์ (`DEC-DB-004`); และต้องผ่านการอนุมัติ (`is_verified=true`) ก่อนออก E-ID และเช็กอินสนาม |
| **Trigger** | เมื่อ Team Manager ส่งรายชื่อนักกีฬา (`FR-04.2`), Event Admin อนุมัติ (`FR-14.1`), หรือ Scorekeeper สแกน E-ID เช็กอิน (`FR-06.1`) |
| **Conditions** | ตรวจสอบช่วงเวลาเปิดรับสมัคร, ความเป็นสมาชิกทีม (`team_id`), โควตากีฬา, สถานะ `is_verified` และ PDPA Consent |
| **Expected Behavior** | อนุญาตลงทะเบียนเฉพาะรายการที่ผ่านทุกเงื่อนไข บันทึกความสัมพันธ์ลง `athletes` และ `entry_athletes` พร้อมเก็บ `consent_at` |
| **Exception Handling** | ส่งนอกช่วงเวลารับสมัครคืน `403`; ชื่อซ้ำข้ามทีมหรือเกินโควตาคืน `409 Conflict` พร้อมระบุเหตุผลชัดเจน; นักกีฬาที่ `is_verified=false` ถูกปฏิเสธเมื่อออก E-ID หรือเช็กอินสนาม |
| **Related Requirements** | `FR-04.2`, `FR-04.3`, `FR-06.1`, `FR-14.1`, `NFR-10`, `SRS-ERR-02` |
| **Related Decisions** | `DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014` |
| **Acceptance Criteria** | `AC-BR-09` (`T02`): ปฏิเสธการลงทะเบียนเกินโควตา ซ้ำข้ามทีม หรือเลยเวลาปิดรับ และปฏิเสธเช็กอินนักกีฬาที่ยังไม่ `is_verified` |
| **Status** | **PENDING BUSINESS DECISION** |

#### BR-006: Match 5-Status Lifecycle, Schedule Overlap & Rescheduling

| Field | Specification |
|---|---|
| **Rule ID** | `BR-006` |
| **Rule Name** | Match 5-Status Lifecycle, Schedule Overlap & Rescheduling |
| **Description** | แมตช์มี 5 สถานะ (`scheduled \| in_progress \| completed \| postponed \| cancelled`); การจัดตารางและตรวจชนเวลาต้องคำนวณช่วงเวลา `[start_at, scheduled_end_at]` บวกเวลาพักขั้นต่ำของทีมและ Buffer สนาม; เมื่อเลื่อนแข่งต้องตรวจชนเวลาใหม่ บันทึก Audit Log และแจ้งผู้ติดตาม |
| **Trigger** | เมื่อ Event Admin สร้าง/แก้ไข/เลื่อนเวลาแมตช์ (`FR-05.2`, `FR-05.3`, `FR-15.2`) หรือเปลี่ยนสถานะแมตช์ |
| **Conditions** | แมตช์ต้องระบุ `start_at` และ `scheduled_end_at` (หรือคำนวณจาก `sports.default_match_duration_min`) และสนาม/ทีมคู่แข่ง |
| **Expected Behavior** | ระบบตรวจสอบช่วงเวลาทับซ้อนทั้งระดับสนาม (`venue_id`) และระดับทีม (`entry_id`), อนุญาตเฉพาะ State Transition ที่ถูกต้อง, และส่งแจ้งเตือนเมื่อเลื่อนเวลาหรือเปลี่ยนสนาม |
| **Exception Handling** | หากพบช่วงเวลาทับซ้อน คืน `409 Conflict` พร้อมรายการแมตช์ที่ชน (หรือให้ Event Admin ยืนยัน Override พร้อม Audit Log เฉพาะกรณีอนุมัติ Soft Warning ใน `DEC-BIZ-006`); Transition ข้ามขั้นตอนคืน `409` |
| **Related Requirements** | `FR-05.2`, `FR-05.3`, `FR-10.1`, `FR-15.2`, `SRS-ERR-02`, `SRS-ERR-08` |
| **Related Decisions** | `DEC-BIZ-006` |
| **Acceptance Criteria** | `AC-BR-10` (`T03a`, `T28`): ตรวจจับการชนเวลาสนามหรือทีมได้ 100% ทั้งตอนสร้างตารางและตอนเลื่อนเวลาแมตช์ |
| **Status** | **PENDING BUSINESS DECISION** |

#### BR-007: CRITICAL: Result Approval Workflow, Consumer Visibility & Unlock Cascade Policy

| Field | Specification |
|---|---|
| **Rule ID** | `BR-007` |
| **Rule Name** | CRITICAL: Result Approval Workflow, Consumer Visibility & Unlock Cascade Policy |
| **Description** | วงจรการรับรองผลประกอบด้วย `pending → live_provisional → submitted → verified → official` (+ `disputed`); Live Scoreboard และ OBS Overlay แสดงผลชั่วคราวพร้อมป้ายกำกับชัดเจน (`Provisional` vs `Official`); Auto-Advance ทำงานเมื่อผลเข้าเงื่อนไขตามที่อนุมัติใน `DEC-BIZ-007`; เมื่อ Event Admin ปลดล็อกและเปลี่ยนผู้ชนะหลังแมตช์รอบถัดไปเริ่มหรือจบแล้ว ระบบต้องดำเนินการตาม Cascade Policy (`DEC-BIZ-009`) พร้อมเพิกถอน `certificates` เดิมใน ACID Transaction และบันทึก `audit_logs.reason` |
| **Trigger** | เมื่อ Scorekeeper ส่งผลคะแนน (`FR-06.2`), Event Admin รับรองผล (`FR-15.1`), หรือ Event Admin ปลดล็อกแก้ผลย้อนหลัง (`FR-08.1`) |
| **Conditions** | ขึ้นกับ Option ที่อนุมัติใน `DEC-BIZ-007` (Option A: Admin Verify / B: Auto-Verify / C: Per-Event Toggle), `DEC-BIZ-008` (Maker-Checker) และ `DEC-BIZ-009` (Option A: Controlled Cascade Reset / B: Strict Winner Freeze / C: Manual Override) |
| **Expected Behavior** | ผลที่ยังไม่รับรองแสดงป้ายชั่วคราวและยังไม่เลื่อนสาย/ออกเกียรติบัตร (ตาม Option A); เมื่อรับรองแล้วจึงเลื่อนสายและคำนวณเหรียญ; เมื่อปลดล็อกเปลี่ยนผู้ชนะให้ทำ Cascade + Revoke เกียรติบัตรเดิมและบันทึก Audit ครบใน Transaction เดียว |
| **Exception Handling** | หากมี Dispute สถานะ `open`/`under_review` อยู่ให้ระงับ Auto-Advance และ E-Cert; หาก Transaction Cascade ล้มเหลวให้ Rollback 100% ไม่ให้ Bracket/เหรียญ/เกียรติบัตรขัดแย้งกัน (`RISK-03`) |
| **Related Requirements** | `FR-06.2`, `FR-07.1`, `FR-08.1`, `FR-08.4`, `FR-11.1`, `FR-15.1`, `FR-15.4`, `RULE-03`, `SRS-ERR-07` |
| **Related Decisions** | **`DEC-BIZ-007` (CRITICAL)**, `DEC-BIZ-008`, **`DEC-BIZ-009` (CRITICAL)** |
| **Acceptance Criteria** | `AC-BR-11` (`T04`, `T05b`, `T07`): ปลดล็อกแก้ผู้ชนะรอบรองหลังรอบชิงจบแล้ว แมตช์ปลายทาง/เหรียญอัปเดตสอดคล้อง เกียรติบัตรเดิมเป็น `revoked` และ `audit_logs` บันทึก `reason` ครบใน Transaction เดียว |
| **Status** | **PENDING BUSINESS DECISION** |

#### BR-008: Dispute SLA, Auto-Advance Freeze & Resolution Authority

| Field | Specification |
|---|---|
| **Rule ID** | `BR-008` |
| **Rule Name** | Dispute SLA, Auto-Advance Freeze & Resolution Authority |
| **Description** | Team Manager ยื่นคำร้องทักท้วงผลแข่งที่ทีมตนลงแข่งขันได้ภายในช่วงเวลาที่กำหนดหลัง `submitted` และก่อน `official`; ระหว่างที่คำร้องอยู่ในสถานะ `open` หรือ `under_review` ระบบต้องระงับ Auto-Advance และการออกเกียรติบัตรของแมตช์นั้นจนกว่า Event Admin จะตัดสิน `upheld` หรือ `dismissed` พร้อม `decision_note` |
| **Trigger** | เมื่อ Team Manager ส่งคำร้องทักท้วง (`FR-11.2`) หรือ Event Admin บันทึกคำตัดสิน (`FR-15.3`) |
| **Conditions** | ผู้ยื่นต้องเป็น `team_manager` ของทีมคู่แข่งในแมตช์นั้น (`PERM-DSP-01`) และอยู่ในกรอบเวลา Dispute Window (`TBD` — `DEC-BIZ-011`) |
| **Expected Behavior** | สร้างระเบียนใน `disputes` (+ `dispute_attachments`), เปลี่ยนผลแมตช์เป็น `disputed` และระงับ Auto-Advance/E-Cert ชั่วคราว; เมื่อ Event Admin ตัดสิน `upheld` ให้เข้าสู่ขั้นตอนแก้ไข/ปลดล็อกผล หาก `dismissed` ให้ปลดล็อกการระงับและเดินหน้าต่อ |
| **Exception Handling** | ยื่นทักท้วงข้ามทีมหรือหลังหมดเวลารับคำร้องคืน `403/409`; พยายามออก E-Cert หรือเลื่อนสายขณะมี Dispute ค้างคืน `409 Conflict` |
| **Related Requirements** | `FR-11.2`, `FR-15.3`, `PERM-DSP-01`, `PERM-DSP-02` |
| **Related Decisions** | `DEC-BIZ-011`, **`DEC-BIZ-007`**, **`DEC-BIZ-009`** |
| **Acceptance Criteria** | `AC-BR-12` (`T26`): ขณะมีคำร้อง `open` ระบบระงับ Auto-Advance และ E-Cert จนกว่า Event Admin บันทึกคำตัดสินพร้อม `decision_note` |
| **Status** | **PENDING BUSINESS DECISION** |


---

## 9. SYSTEM WORKFLOWS

> **Workflow Governance Note:** แผนภาพกระบวนการทั้ง 10 หมวดด้านล่างสอดคล้องกับ Business Rules ใน Section 8 และ **แสดงจุดรอการตัดสินใจ (`PENDING DEC-*`) อย่างโปร่งใส** แทนการสร้าง Final Flow แทนผู้มีอำนาจตัดสินใจ (เฉพาะกรณีที่ `DEC-SEC-001`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-TECH-003` ยังไม่ได้รับอนุมัติ)

### 9.1 User and Role Management Workflow *(Pending `DEC-SEC-001`, `DEC-SEC-002`)*

```mermaid
flowchart TD
    A["Super Admin or Event Admin Initiates User Action"] --> B{"Target Scope?"}
    B -->|"Platform / Event Admin"| C["Super Admin PERM-ACC-03 Creates Global User & Assigns event_admin"]
    B -->|"Tenant Staff (Team Manager / Scorekeeper)"| D{"PENDING DEC-SEC-001 Decision Fork"}
    D -->|"Option A Proposed: Tenant Membership Boundary"| E["Event Admin Invites / Links Existing User in event_memberships Only"]
    E --> F["User Sets or Resets Own Password via One-Time Link"]
    D -->|"Option B: Tenant-Scoped Accounts"| G["Event Admin Creates Isolated Tenant Account"]
    D -->|"Option C: Centralized Provisioning"| H["Super Admin Provisions All Accounts Centrally"]
    E --> I["Event Admin Assigns sport_id in scorekeeper_assignments or team_id"]
    I --> J["Log Action in Append-Only audit_logs"]
    J --> K["Revocation: Set is_active=false -> Immediate Token Invalidation DEC-SEC-003"]
```

### 9.2 Event Management Workflow *(Pending `DEC-BIZ-010`)*

```mermaid
stateDiagram-v2
    [*] --> draft : "Create or Clone Event (PENDING DEC-BIZ-010)"
    draft --> pending : "Submit for Approval (If Self-Registration Enabled)"
    draft --> active : "Direct Publish by Super Admin"
    pending --> active : "Super Admin Approves Event"
    pending --> draft : "Super Admin Requests Revision"
    active --> suspended : "Super Admin Suspends Event (Public Blocked)"
    suspended --> active : "Super Admin Unsuspends Event"
    active --> archived : "Event Concluded (Read-Only for Event Roles)"
    suspended --> archived : "Force Archive by Super Admin"
```

### 9.3 Competition Registration Workflow *(Pending `DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014`)*

```mermaid
flowchart TD
    A["Event Admin Opens Registration Window & Configures Sports/Divisions/Teams"] --> B["Team Manager Submits Athlete Roster + Photo + PDPA Consent"]
    B --> C{"Within registration_open_at..close_at?"}
    C -->|"No"| ERR1["Reject 403 Registration Closed"]
    C -->|"Yes"| D{"Pass Quota, Multi-Institution ID DEC-DB-004 & No Cross-Team Duplicate?"}
    D -->|"No"| ERR2["Reject 409 Conflict with Reason"]
    D -->|"Yes"| E["Save athletes + entry_athletes with is_verified=false"]
    E --> F["Event Admin Reviews Eligibility FR-14.1"]
    F -->|"Reject"| G["Return for Correction with Reason"]
    F -->|"Approve"| H["Set is_verified=true -> Issue Digital E-ID QR Token FR-04.3"]
```

### 9.4 Match Scheduling Workflow *(Pending `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-015`)*

```mermaid
flowchart TD
    A["Event Admin Configures Venues & Divisions"] --> B{"Scheduling Mode?"}
    B -->|"Phase 1 Manual Setup FR-14.2"| C["Event Admin Places Seeds/Byes & Creates Matches Manually"]
    B -->|"Phase 3 Auto-Scheduler FR-05.3"| D["System Generates Knockout / Round Robin / Group Matches DEC-BIZ-004"]
    C --> E["Overlap Check: Venue & Team Time Window + Rest Buffer DEC-BIZ-006"]
    D --> E
    E --> F{"Conflict Detected?"}
    F -->|"Yes - Hard Block"| G["Reject 409 Conflict Listing Conflicting Matches"]
    F -->|"Yes - Soft Warning DEC-BIZ-006"| H["Warn Admin & Require Explicit Override + Audit Log"]
    F -->|"No"| I["Save Matches as status=scheduled & Publish to Public Schedule FR-05.4"]
```

### 9.5 Match Execution Workflow *(QR Check-In & Match 5-Status Lifecycle — Pending `DEC-BIZ-006`)*

```mermaid
stateDiagram-v2
    [*] --> scheduled : "Match Created & Published"
    scheduled --> in_progress : "Scorekeeper QR Check-In FR-06.1 & Start Match"
    scheduled --> postponed : "Event Admin Postpones & Reschedules FR-15.2"
    scheduled --> cancelled : "Event Admin Cancels / Walkover FR-15.2"
    postponed --> scheduled : "New Slot Passes Overlap Check"
    in_progress --> completed : "Match Ends & Score Recorded"
    in_progress --> postponed : "Match Suspended (Weather / Incident)"
    in_progress --> cancelled : "Match Abandoned / No Contest"
```

### 9.6 Score Submission Workflow *(Online & Offline PWA Queue — Pending `DEC-TECH-003`)*

```mermaid
flowchart TD
    A["Scorekeeper Enters Score via Thumb-Zone UI FR-06.2"] --> B["Validate Score Against Division score_type BR-002"]
    B -->|"Invalid"| ERR1["Show 422 Validation Error"]
    B -->|"Valid"| C{"Device Online?"}
    C -->|"No - Offline"| D["Store in IndexedDB Queue with client_request_id & version RULE-04"]
    D --> E["Network Restored -> Auto Background Sync"]
    C -->|"Yes"| F["Send Mutation with client_request_id & version"]
    E --> F
    F --> G{"Token Valid?"}
    G -->|"401 Expired"| H["Prompt Re-Authentication Without Deleting Queue DEC-TECH-003"]
    G -->|"Valid"| I{"Idempotency & Version Check?"}
    I -->|"Duplicate client_request_id"| J["Return Previous Success Response (0 Duplicate)"]
    I -->|"Stale version"| K["Return 409 Conflict with Latest Server State DEC-TECH-003"]
    I -->|"Match Locked RULE-03"| L["Reject 403 Forbidden (Admin Unlock Required)"]
    I -->|"OK"| M["Commit Score & Increment version + Broadcast Real-Time <= 1s"]
```

### 9.7 Result Approval Workflow *(CRITICAL Decision Fork — Pending `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-011`)*

```mermaid
flowchart TD
    A["Scorekeeper Submits Final Match Score"] --> B["result_status = submitted"]
    B --> C{"PENDING DEC-BIZ-007 Critical Decision Fork"}
    C -->|"Option A Proposed: Admin Verify"| D["Live Score Shows Provisional Badge; Await Event Admin Verification"]
    C -->|"Option B: Fast-Track Auto-Verify"| E["Immediately Verified & Trigger Auto-Advance on Submit"]
    C -->|"Option C: Per-Event Toggle"| F["Check Event Mode Setting (Strict Admin Verify vs Fast-Track)"]
    D --> G{"Active Dispute Open BR-008?"}
    F --> G
    G -->|"Yes"| H["Freeze Auto-Advance & E-Cert Until Event Admin Resolves FR-15.3"]
    G -->|"No"| I["Event Admin Certifies Result FR-15.1 (Check Maker-Checker DEC-BIZ-008)"]
    I --> J["result_status = verified / official + Record verified_by & audit_logs"]
    E --> J
```

### 9.8 Official Result Publication Workflow *(RULE-02 Confirmed + Pending `DEC-BIZ-004`, `DEC-BIZ-007`)*

```mermaid
flowchart TD
    A["Match Score Updated or Certified Official"] --> B{"Provisional or Official?"}
    B -->|"Live / Provisional"| C["Push Live Score <= 1s to Public Board FR-07.1 & OBS Overlay FR-07.2 with Provisional Tag"]
    B -->|"Verified / Official"| D["Invalidate Redis Read Cache RULE-02"]
    D --> E["Recompute Round Robin Standings from match_entries FR-08.2"]
    D --> F["Update Placements (Single or Shared 3rd Place) & Recompute Medal Tally from placements FR-08.3"]
    F --> G["Publish Official Results, Enable PR Social Card FR-09.2 & Official PDF/Excel Export FR-12.2"]
    F --> H["Enqueue Match Result Notifications via notification_logs Dedup FR-10.1"]
```

### 9.9 Tournament Progression & Unlock Cascade Workflow *(CRITICAL Decision Fork — Pending `DEC-BIZ-009`)*

```mermaid
flowchart TD
    A["Knockout Match Certified Official"] --> B["ACID Transaction: Advance Winner to next_match_id & Loser to loser_next_match_id if single 3rd"]
    B --> C{"Downstream Match Started or Completed?"}
    C -->|"No"| D["Normal Edit Permitted per Role Scope"]
    C -->|"Yes"| E["Bracket Lock Active RULE-03: Block Scorekeeper 403"]
    E --> F["Event Admin Requests Unlock with Mandatory audit_logs.reason"]
    F --> G{"Winner Changed?"}
    G -->|"No - Score Adjustment Only"| H["Update Score + Audit Log in Single Transaction"]
    G -->|"Yes - Winner Changed"| I{"PENDING DEC-BIZ-009 Critical Decision Fork"}
    I -->|"Option A Proposed: Controlled Cascade Reset"| J["ACID Transaction: Reset Affected Downstream Matches, Recompute Placements, Revoke Issued Certificates FR-15.4, Write Audit Log"]
    I -->|"Option B: Strict Winner Freeze"| K["Reject Winner Change Once Downstream Match Started"]
    I -->|"Option C: Manual Override Only"| L["Allow Admin Manual Edit Across Downstream Matches (High RISK-03 Warning)"]
```

### 9.10 Certificate Generation, Verification & Revocation Workflow *(Pending `DEC-BIZ-009`, `DEC-BIZ-014`, `DEC-SEC-005`)*

```mermaid
flowchart TD
    A["Division Placements Confirmed as Official & No Open Disputes"] --> B["Event Admin Triggers E-Certificate Issuance FR-08.4"]
    B --> C["Resolve Eligible Athletes via placements + entry_athletes"]
    C --> D["Generate Unique CSPRNG verify_code DEC-SEC-005 & Enforce Partial UNIQUE Active Cert"]
    D --> E["Render PDF with Thai Font & QR Code -> Store in R2/S3 -> Save certificates status=active"]
    E --> F["Team Manager Downloads Team Certs PERM-CRT-01 / Public Scans QR PERM-CRT-02"]
    F --> G{"Certificate Status Check"}
    G -->|"active"| H["Display VALID Status + PDPA Whitelist Fields Only DEC-BIZ-014"]
    G -->|"revoked via FR-15.4 / DEC-BIZ-009"| I["Display REVOKED Banner with Revoked Timestamp & Block Old PDF Download"]
```

---

## 10. ERROR HANDLING AND EXCEPTION REQUIREMENTS

> **Standard Error Response Envelope (`SRS-IF-API-04`):** API ทุก Endpoint ต้องคืน Error Response เป็น JSON รูปแบบมาตรฐานเดียวกัน (`error.code`, `error.message`, `error.details[]`, `request_id`, `timestamp`) โดย **ห้ามเปิดเผย Stack Trace, SQL Statement หรือ Internal Path** ในสภาพแวดล้อม Production (`RBA-17`, `DEC-SEC-004`)

### 10.1 Input Validation

#### SRS-ERR-01: Input Schema, Score Range & File Upload Validation Errors (`422`)

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-01` |
| **Category** | Validation Errors |
| **Description** | เมื่อ Input ขาดฟิลด์บังคับ, รูปแบบไม่ถูกต้อง (`slug`, `color_hex`, `lat/lng`, JSONB Schema), คะแนนผิดกติกา `score_type`, หรือไฟล์อัปโหลดไม่ผ่าน MIME/Magic-Byte/Size ระบบต้องปฏิเสธด้วย `422 Unprocessable Entity` พร้อมระบุชื่อฟิลด์และรหัสข้อผิดพลาดใน Standard Error Envelope |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#4, #8), `RBA-17` |
| **Related Decisions** | DEC-BIZ-002, DEC-SEC-004, DEC-TECH-005 |
| **Related Audit Findings** | FRA-08, FRA-22, DBA-20, RBA-17 |
| **Acceptance Criteria** | ส่ง Input ผิดรูปแบบหรือไฟล์ปลอมนามสกุลต้องคืน `422` แบบ Standard Envelope โดยไม่บันทึกข้อมูลบางส่วนลง DB |
| **Verification Method** | API Negative Validation & File Upload Fuzz Test |


### 10.2 Authentication Errors

#### SRS-ERR-03: Unauthenticated, Expired Token & Suspended Account Handling (`401`/`403`)

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-03` |
| **Category** | Authorization Errors |
| **Description** | ไม่มี Token หรือ Token หมดอายุ/ไม่ถูกต้องคืน `401 Unauthorized`; บัญชีถูกระงับ (`users.is_active=false` หรือ `event_memberships.is_active=false`) หรือไม่มี Permission คืน `403 Forbidden` โดยห้ามเปิดเผยเหตุผลเชิงลึกที่ช่วยผู้โจมตีเดาข้อมูล |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | RBAC!A16:D20, Audit `04_RBAC_Security_Audit.md` §5, `RBA-09` |
| **Related Decisions** | DEC-SEC-003, DEC-SEC-004 |
| **Related Audit Findings** | RBA-09, RBA-17 |
| **Acceptance Criteria** | ทุก Request ที่ไม่มี Token คืน `401`; บัญชีถูกระงับหรือผิด Role คืน `403` ทันที (`T06`) |
| **Verification Method** | Auth/AuthZ Negative Security Suite (`T06`) |

- **Brute-Force & Lockout (`SRS-AUTH-03`):** เมื่อล็อกอินผิดเกินจำนวนครั้งที่กำหนด (`TBD` — `DEC-SEC-004`) คืน `429 Too Many Requests` หรือ `423 Locked` พร้อม `Retry-After` Header โดยไม่ระบุแยกว่ารหัสผ่านหรือชื่อผู้ใช้ผิด (ป้องกัน Account Enumeration)

### 10.3 Authorization Errors

#### SRS-ERR-04: Cross-Tenant & Object-Level IDOR Rejection (`403`/`404`)

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-04` |
| **Category** | Authorization Errors |
| **Description** | เมื่อผู้ใช้ส่ง Object ID ของ Tenant อื่นภายใต้ `/e/:slug`, พยายามแก้ไข Credential บัญชีข้ามงาน (`DEC-SEC-001`), หรือเรียกแมตช์นอก Sport/Team Scope ระบบต้องปฏิเสธ (`403` หรือ `404` เพื่อกัน Enumeration) และบันทึก Security Audit Event |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#3), `DBA-03`, `RBA-08`, `XDA-06` |
| **Related Decisions** | DEC-DB-001 (CRITICAL), DEC-SEC-001 (CRITICAL), DEC-SEC-006 |
| **Related Audit Findings** | DBA-03, RBA-08, XDA-06 |
| **Acceptance Criteria** | Cross-Tenant IDOR และ Cross-Tenant Account Escalation ถูกปฏิเสธ 100% พร้อมบันทึก Audit Log (`T06`) |
| **Verification Method** | Cross-Tenant IDOR & Account Escalation Suite (`T06`) |

- **Bracket Lock & Event Lifecycle Denials:** Scorekeeper ที่ส่งผลแมตช์ซึ่งถูกล็อก (`RULE-03`) คืน `403 Forbidden` พร้อมรหัส `MATCH_LOCKED_ADMIN_REQUIRED`; การเขียนข้อมูลในงาน `archived` คืน `403/409` (`EVENT_ARCHIVED_READ_ONLY`)

### 10.4 Data Integrity Errors

#### SRS-ERR-02: Duplicate Registration & Schedule Conflict Errors (`409`)

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-02` |
| **Category** | Validation Errors |
| **Description** | เมื่อตรวจพบนักกีฬาซ้ำข้ามทีม, เกินโควตา, ชื่อทีม/รุ่นซ้ำ, หรือเวลา/สนามชนกัน (`FR-05.2`) ระบบต้องคืน `409 Conflict` พร้อมรายละเอียดระเบียนที่ชนกัน (และรองรับ Override พร้อม Audit เฉพาะกรณี Soft Warning ใน `DEC-BIZ-006`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#1, #7), `FR-04.2`, `FR-05.2` |
| **Related Decisions** | DEC-BIZ-005, DEC-BIZ-006, DEC-DB-004 |
| **Related Audit Findings** | FRA-16, FRA-19, DBA-10, DBA-14 |
| **Acceptance Criteria** | ลงทะเบียนซ้ำหรือจัดเวลาชนกันคืน `409` พร้อมรายการที่ขัดแย้งชัดเจน (`T02`, `T03a`) |
| **Verification Method** | Duplicate & Schedule Overlap Negative Test (`T02`, `T03a`) |

#### SRS-ERR-08: Invalid State Transition & Referential Delete Protection (`409`)

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-08` |
| **Category** | Transaction Failures |
| **Description** | การเปลี่ยนสถานะข้ามลำดับ (เช่น บันทึกผลให้แมตช์ `cancelled`, ตัดสิน Dispute ที่ปิดแล้ว) หรือพยายามลบระเบียนที่มีข้อมูลอ้างอิง (`ON DELETE RESTRICT`) ต้องคืน `409 Conflict` พร้อมสถานะปัจจุบันและเหตุผล |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#5, #11), `DBA-02`, `DBA-05` |
| **Related Decisions** | DEC-BIZ-006, DEC-BIZ-007, DEC-DB-003 |
| **Related Audit Findings** | DBA-02, DBA-05, FRA-19 |
| **Acceptance Criteria** | Transition ผิดลำดับหรือลบทีมที่มีแมตช์แล้วคืน `409` และข้อมูลใน DB ไม่เปลี่ยนแปลง |
| **Verification Method** | State Machine & FK Restrict Negative Test |


### 10.5 Concurrency Conflicts

#### SRS-ERR-05: Online & Offline Optimistic Locking Conflict (`409`)

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-05` |
| **Category** | Concurrency Conflicts |
| **Description** | เมื่อ Scorekeeper 2 คนแก้ไขแมตช์เดียวกันพร้อมกัน หรือ Offline Queue ซิงค์ `version` ที่เก่ากว่าบน Server ระบบต้องปฏิเสธการเขียนทับด้วย `409 Conflict` พร้อมแนบ Server State ล่าสุดให้ Client ตัดสินใจ (ไม่ใช้ Blind Last-Write-Wins — `DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#9), `RULE-04`, `BRA-16` |
| **Related Decisions** | DEC-TECH-003 |
| **Related Audit Findings** | DBA-09, BRA-16, FRA-23 |
| **Acceptance Criteria** | Concurrent PATCH ด้วย `version` เดียวกันต้องสำเร็จเพียง 1 Request และอีก Request คืน `409` พร้อมข้อมูลล่าสุด (`T10`) |
| **Verification Method** | Concurrent Update & Stale Offline Sync Test (`T10`) |

#### SRS-ERR-06: Duplicate API Request & Quota/Bracket Race Conditions

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-06` |
| **Category** | Concurrency Conflicts |
| **Description** | ป้องกัน Duplicate Submission ด้วย `idempotency_keys` (`RULE-04`) และป้องกัน Race Condition (ลงทะเบียนเต็มโควตาพร้อมกัน, 2 รอบรองจบพร้อมกันอัปเดต `next_match_id`, กด Verify พร้อม Dispute) ด้วย DB Row-Level Lock (`SELECT ... FOR UPDATE`) + Unique Constraints |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#6, #14, #15), `NFR-04` |
| **Related Decisions** | DEC-TECH-003, DEC-DB-001 |
| **Related Audit Findings** | DBA-09, BRA-16 |
| **Acceptance Criteria** | ยิง 10 Concurrent Requests ลงทะเบียนที่โควตาเหลือ 1 ที่ ต้องผ่านเพียง 1 รายการและอีก 9 คืน `409` |
| **Verification Method** | Concurrency Stress & Idempotency Replay Test (`T10`, `T30`) |


### 10.6 Transaction Failures

#### SRS-ERR-07: ACID Transaction Rollback on Result, Bracket & Cascade Failures

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-07` |
| **Category** | Transaction Failures |
| **Description** | Operation ที่เปลี่ยนหลายตารางพร้อมกัน (ยืนยันผล + เลื่อนสาย + บันทึกอันดับ + Unlock Cascade + เพิกถอนเกียรติบัตร + Audit Log) ต้องหุ้มด้วย PostgreSQL ACID Transaction; หากขั้นตอนใดล้มเหลวต้อง Rollback ทั้งหมดและคืน `500` (Standard Envelope) โดยไม่ทิ้งข้อมูลค้างครึ่งกลาง (`NFR-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!C6 (`NFR-04`), Audit `06_Sports_Business_Rules_Audit.md` §4 (#12) |
| **Related Decisions** | DEC-BIZ-009 (CRITICAL), DEC-BIZ-007 (CRITICAL) |
| **Related Audit Findings** | NFRA-06, BRA-02 |
| **Acceptance Criteria** | จำลอง DB Error กลางขั้นตอนเลื่อนสาย/Cascade ต้อง Rollback 100% ไม่มีแมตช์หรือเกียรติบัตรค้างสถานะผิด (`T05a`, `T07`) |
| **Verification Method** | DB Fault Injection & Atomicity Verification (`T05a`, `T07`) |


### 10.7 Integration Failures

#### SRS-ERR-10: Object Storage & PDF Generation Failure Handling

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-10` |
| **Category** | Integration Failures |
| **Description** | หาก R2/S3 หรือ PDFKit/Puppeteer ล้มเหลวระหว่างอัปโหลดสื่อหรือสร้าง E-Certificate ระบบต้องไม่สร้างระเบียนที่ชี้ไปยัง URL เสีย (ใช้ Transactional Outbox หรือ Upload-before-Commit + Cleanup) และรองรับการสั่งสร้างซ้ำแบบ Idempotent |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PROPOSED** |
| **Source Reference** | FR-02.2, FR-08.4, Overview!C29 |
| **Related Decisions** | DEC-BIZ-014 |
| **Related Audit Findings** | FRA-11, FRA-29, DBA-16 |
| **Acceptance Criteria** | จำลอง Storage Error ตอนออก E-Certificate ต้องไม่มีระเบียน `certificates` ที่มี `pdf_url` ว่างหรือเสียค้างอยู่ใน DB |
| **Verification Method** | Storage Failure Rollback & Retry Test |


### 10.8 Notification Failures

#### SRS-ERR-09: External Notification Provider Failure (LINE Messaging API & Web Push)

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-09` |
| **Category** | Integration Failures |
| **Description** | ความล้มเหลวของ LINE Messaging API (Timeout, 429 Quota, 5xx) หรือ Web Push (`410 Gone`) ต้องถูกแยกเป็น Asynchronous Worker โดย **ห้ามทำให้ Transaction บันทึกผลแข่งล้มเหลว**; บันทึก Error ใน `notification_logs`, ใช้ Bounded Exponential Backoff Retry และปิด `is_active=false` เมื่อ `410` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-10.1, DBA-15, GAP-37 |
| **Related Decisions** | DEC-TECH-004 |
| **Related Audit Findings** | FRA-33, DBA-15 |
| **Acceptance Criteria** | จำลอง LINE API Timeout ขณะบันทึกผลแข่ง: ผลแข่งบันทึกสำเร็จปกติและ `notification_logs` บันทึกสถานะ Retry/Failed ไม่ส่งซ้ำ (`T25`) |
| **Verification Method** | External Provider Outage Fault Isolation Test (`T25`) |


### 10.9 Recovery Behavior

#### SRS-ERR-11: PWA Offline Network Loss & Expired Token Sync Recovery

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-11` |
| **Category** | Recovery Behavior |
| **Description** | เมื่อเน็ตหลุดระหว่าง Scorekeeper ส่งผล (`FR-06.3`) ข้อมูลต้องถูกเก็บใน IndexedDB อย่างถาวรจนกว่า Server ตอบรับสำเร็จ; หาก Access Token หมดอายุระหว่างออฟไลน์ (`401`) ห้ามลบคิว ให้แสดงหน้า Re-Login แล้วซิงค์ต่อตามลำดับ FIFO (`DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#13), `FR-06.3`, `T10` |
| **Related Decisions** | DEC-TECH-003 |
| **Related Audit Findings** | FRA-23, NFRA-10 |
| **Acceptance Criteria** | จำลองปิดเน็ต + Token หมดอายุ → เปิดเน็ตและ Re-Login → คิวใน IndexedDB ซิงค์ครบ 100% (`T10`) |
| **Verification Method** | Offline + Expired JWT Recovery Test (`T10`) |

#### SRS-ERR-12: Real-Time Stream Reconnect & Database Disaster Recovery

| Field | Specification |
|---|---|
| **Error Req ID** | `SRS-ERR-12` |
| **Category** | Recovery Behavior |
| **Description** | เมื่อ WebSocket/SSE ขาดการเชื่อมต่อ Client ต้อง Reconnect อัตโนมัติพร้อมดึง Full State Resync เพื่อไม่ให้สกอร์/OBS ค้างค่าเก่า; และระดับระบบต้องกู้คืนฐานข้อมูลได้ตาม RPO/RTO ที่อนุมัติใน `NFR-09` (`DEC-BIZ-017`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#13), `NFR-04`, `NFR-09` |
| **Related Decisions** | DEC-TECH-002, DEC-BIZ-017 |
| **Related Audit Findings** | FRA-24, NFRA-06 |
| **Acceptance Criteria** | ตัดการเชื่อมต่อเครือข่าย Client 30 วินาทีขณะมีการเปลี่ยนสกอร์ 3 ครั้ง → เมื่อต่อใหม่หน้าผู้ชมและ OBS แสดงสกอร์ล่าสุดตรง DB ภายใน `<= 1s` หลัง Reconnect |
| **Verification Method** | Stream Reconnect Resync Test (`T04`) + DB Restore Drill (`T30`) |


### 10.10 Audit Logging of Exceptions & Security Events

1. **Security & Authorization Failures:** ทุกความพยายามเข้าถึงข้าม Tenant (`SRS-ERR-04`), พยายามแก้บัญชีข้ามงาน (`DEC-SEC-001`), การล็อกอินผิดซ้ำจนถูก Lockout, และการปลดล็อก Bracket (`RULE-03`) ต้องถูกบันทึกใน `audit_logs` หรือ Security Event Stream พร้อม `user_id` (ถ้ามี), `event_id`, `ip_address`, `user_agent` และ `request_id`
2. **Traceability to 15 Audit Edge Cases (`06_Sports_Business_Rules_Audit.md` §4):**
   - Registration/Duplicate/Quota (#1, #7) → `SRS-ERR-02`, `SRS-ERR-06`
   - Cross-Tenant/IDOR (#3) → `SRS-ERR-04`
   - Invalid Score/JSONB/Upload (#4, #8) → `SRS-ERR-01`
   - Offline Sync Conflict / Concurrent Edit / Token Expiry (#6, #9, #14, #15) → `SRS-ERR-05`, `SRS-ERR-06`, `SRS-ERR-11`
   - Cascade Rollback & State Transition (#2, #5, #10–#13) → `SRS-ERR-07`, `SRS-ERR-08`, `SRS-ERR-12`

---

## 11. SECURITY AND PRIVACY REQUIREMENTS

> **Governance Separation (แยก Confirmed Baseline ออกจากประเด็นที่รอ Security Architect อนุมัติ):**
> - **Confirmed Baseline Controls (จาก Excel `NFR!C5`, `RBAC!A16:D20`, `Database!A27`):** การใช้ HTTPS, Password Hashing (Argon2/bcrypt), JWT Access (15–30 นาที) + Refresh Token Cookie, สถาปัตยกรรม 4-Layer Server Middleware (`RBA-20` Confirmed), การ Sanitize ข้อมูล CMS ป้องกัน XSS และหลักการห้ามรับ `event_id` ตรงจาก Request Body
> - **Pending Security Architect / Business Owner Decisions (`0 / 6 DEC-SEC Approved` + `DEC-DB-001` + `DEC-BIZ-014`):** การจำกัดขอบเขต Event Admin บนตาราง `users` (**`DEC-SEC-001` CRITICAL**), การแยก Tenant ระดับ DB (**`DEC-DB-001` CRITICAL**), Super Admin Break-Glass (`DEC-SEC-002`), Active Check & Refresh Rotation (`DEC-SEC-003`), OWASP Baseline/MFA/Lockout (`DEC-SEC-004`), Public Token Entropy (`DEC-SEC-005`), Layer 4.5 Guard (`DEC-SEC-006`) และ PDPA Retention/Whitelist (`DEC-BIZ-014`)

### 11.1 Security Principles

1. **Defense in Depth:** ไม่พึ่งพาการตรวจสอบสิทธิ์เพียงชั้นเดียว ต้องป้องกันซ้อนกันทั้ง API Middleware (4.5 Layers), Application Repository Guard และ Database Constraints (`DEC-DB-001`, `DEC-SEC-006`)
2. **Deny by Default:** ทุก Endpoint ที่ไม่ได้ระบุเป็น Public Route อย่างชัดเจนต้องบังคับผ่าน Layer 1 (`authenticateJWT`) และตรวจสอบ Granular Permission (`PERM-*`)
3. **Zero Trust on Client Input:** ห้ามเชื่อถือ `event_id`, `role`, `team_id` หรือ `user_id` ที่ส่งมาจาก Client Request Body หรือ Query Parameter

### 11.2 Authentication

- **Confirmed Core:** ใช้ JWT Access Token (อายุ 15–30 นาที) คู่กับ Refresh Token เก็บใน `HttpOnly` Cookie (`NFR-03`, `RBAC!C16`) และเข้ารหัสรหัสผ่านด้วย Algorithm ที่ปลอดภัย (`Argon2` หรือ `bcrypt`)
- **Pending Security Architect Approval (`DEC-TECH-001`, `DEC-SEC-003`, `DEC-SEC-004`):**
  1. เลือก Password Hashing Algorithm เดียวเป็นมาตรฐาน (`PROPOSED: Argon2id`)
  2. บังคับ Refresh Token Rotation + Reuse Detection (`refresh_tokens.token_family_id`, `replaced_by_id`)
  3. บังคับ Login Rate Limiting, Account Lockout (`failed_login_count`, `locked_until`), Password Policy ขั้นต่ำ และ **MFA (TOTP) สำหรับ Super Admin** (`SRS-AUTH-03`)

### 11.3 Authorization

- **Confirmed Core:** 4-Layer Middleware (`authenticateJWT`, `resolveEventFromSlug`, `authorizeEventRole`, `checkSportScope`/`checkTeamScope`)
- **Proposed / Pending Approval:** ผูกทุก Endpoint กับ 23 Granular Permissions (`PERM-*`, §3.4.2), ปิด Guard Conflict 3 จุด (`RBA-02`, `RBA-03`, `RBA-04`), เสริม Layer 4.5 `verifyObjectTenant` (`DEC-SEC-006`) และบังคับ Event Lifecycle Gate (`DEC-BIZ-010`)

### 11.4 Least Privilege

- **Scorekeeper (`ROLE-02`):** จำกัดสิทธิ์เฉพาะ `sport_id` ใน `scorekeeper_assignments` (ความละเอียดระดับ Match รอ `DEC-BIZ-010`) และเฉพาะแมตช์ที่ `!is_locked` (`RULE-03`)
- **Team Manager (`ROLE-03`):** จำกัดสิทธิ์เฉพาะ `team_id` ของตนเอง, เฉพาะช่วงเปิดรับสมัครสำหรับลงทะเบียน และเฉพาะแมตช์ที่ทีมตนลงแข่งสำหรับยื่น Dispute (`PERM-DSP-01`)
- **Super Admin (`ROLE-05` — Pending `DEC-SEC-002`):** แก้ความขัดแย้ง `RBAC!F9` vs Layer 3 โดยจำกัดสิทธิ์เขียนข้อมูลการแข่งขันในงานให้อยู่ภายใต้โหมด Read-Only หรือ Audited Break-Glass (บังคับระบุ `reason` + Audit Log + แจ้งเตือน Event Admin)
- **Database Application Role (`SRS-DATA-05`):** แยกจาก Migration Role และถอนสิทธิ์ `UPDATE`/`DELETE` บน `audit_logs`

### 11.5 Tenant Isolation

- **Application Layer:** Layer 2 แปลง `:slug → resolved_event_id` จากฐานข้อมูล; Layer 4.5 บังคับ `WHERE event_id = :resolved_event_id` ในทุก Query (`DEC-SEC-006`)
- **Database Layer (CRITICAL — Pending `DEC-DB-001`):** ปิดช่องโหว่ 7 ตารางลูกขาด `event_id` (`DBA-03`, `RISK-01`) ด้วย Composite Tenant FK `(ref_id, event_id)` + PostgreSQL RLS (Option A Proposed) หรือ Option B/C ตามที่ Database Architect & Security Architect อนุมัติ

### 11.6 Shared Account Protection (`DEC-SEC-001` — CRITICAL)

- **ความเสี่ยงหลัก (`RBA-08`, `RISK-02`):** เนื่องจากตาราง `users` เป็นบัญชีกลางที่ 1 ผู้ใช้ถือสิทธิ์ได้หลายงาน (`Database!F5`) หาก Event Admin งาน A สามารถรีเซ็ตรหัสผ่านหรือระงับ `users.is_active` ของผู้ใช้ที่มีสิทธิ์ในงาน B จะเกิด **Cross-Tenant Account Takeover / Denial of Service**
- **มาตรการป้องกัน (`SRS-AUTHZ-01` — Pending `DEC-SEC-001`):** Option A เสนอให้ Event Admin จัดการได้เฉพาะ `event_memberships` ของ `event_id` ตนเอง และห้ามแก้ `password_hash`, `email`, `is_super_admin` หรือ `users.is_active` ของบัญชีที่ใช้ร่วมข้ามงาน (การตั้ง/รีเซ็ตรหัสผ่านต้องทำผ่าน Self-Service One-Time Link เท่านั้น)

### 11.7 Session Management

- Access Token อายุสั้น `15–30 นาที` (เก็บใน Memory ฝั่ง Client เพื่อลดความเสี่ยง XSS)
- Refresh Token เก็บใน `HttpOnly`, `Secure`, `SameSite=Lax/Strict` Cookie พร้อม CSRF Token สำหรับ State-Changing Requests (`DEC-SEC-003`)
- **Immediate Session Invalidation (`SRS-AUTH-02`, `RBA-09`):** เมื่อเปลี่ยนรหัสผ่าน (`FR-13.2`), Logout, ระงับ `users.is_active`, หรือปิด `event_memberships.is_active` ต้องเพิกถอน Refresh Tokens และตรวจ Token Version ผ่าน Redis เพื่อตัดสิทธิ์ทันทีโดยไม่รอ Access Token หมดอายุ

### 11.8 Sensitive Data Protection

- **Data in Transit (`SRS-IF-COM-01` — `CONFIRMED`):** บังคับ HTTPS/TLS 1.2+ ทุกการเชื่อมต่อ (REST, WS/SSE, OBS Overlay, Verify QR) พร้อม HSTS
- **Credentials & Secrets:** ห้ามเก็บ Plaintext Password หรือ Plaintext Refresh Token (เก็บเฉพาะ Hash); Secrets แยกใน `.env` / Secret Manager (`NFR-07`) ห้าม Commit ลง Repository
- **Public Tokens (`SRS-AUTH-04` — Pending `DEC-SEC-005`):** `obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token` ต้องสร้างด้วย CSPRNG Entropy `>= 128-bit` (Proposed), มี `UNIQUE`, จำกัดอัตราเรียก (`429`) และ Rotate/Revoke ได้
- **File Uploads (`DEC-SEC-004`):** ตรวจ MIME + Magic Bytes + Size Limit, บีบอัด WebP (`NFR-02`), ปฏิเสธ SVG/Executable และเก็บใน Object Storage แยก Domain

### 11.9 Audit Trail

- บันทึกทุกเหตุการณ์สำคัญด้านความปลอดภัยและการแข่งขันลง `audit_logs` แบบ Append-Only (`REVOKE UPDATE, DELETE`): การแก้คะแนน, ปลดล็อก Bracket พร้อม `reason`, เปลี่ยนสิทธิ์/Membership, เปลี่ยนสถานะงาน, อนุมัตินักกีฬา, ตัดสิน Dispute, ออก/เพิกถอน E-Cert, Break-Glass Access ของ Super Admin และความพยายาม IDOR/Lockout

### 11.10 Security Monitoring (`NFR-11` — Pending `DEC-TECH-006`)

- จัดทำ Structured JSON Security Logs (ตัด Password, Token, Cookie และ PII ออกก่อนเขียน Log)
- เฝ้าระวังและแจ้งเตือนอัตโนมัติเมื่อเกิด Spike ของ `401`/`403` (IDOR / Brute-Force), Refresh Token Reuse Detection หรือ `5xx` Errors *(Alert Thresholds = `TBD` รอ `DEC-TECH-006`)*

### 11.11 Data Privacy (PDPA Compliance — Pending `DEC-BIZ-014`)

- **Personal Data Inventory:** `athletes` (`full_name`, `student_code`, `photo_url`), `users` (`email`, `full_name`), `audit_logs` (`ip_address`), `push_subscriptions` (`line_user_id`, `web_push_endpoint`)
- **Required Controls (`NFR-10`, `SRS-DATA-05`):**
  1. บันทึก `athletes.consent_at` ก่อนเก็บข้อมูลส่วนบุคคล
  2. บังคับ Public API Field Whitelist — **ห้ามคืน `student_code` ใน Public Endpoint ใดๆ**
  3. หน้าตรวจสอบเกียรติบัตร (`/verify/:verify_code`) แสดงเฉพาะข้อมูลที่ผ่าน PDPA Whitelist ที่ DPO อนุมัติ (`DEC-BIZ-014`)
  4. Scheduled Retention & Anonymization Job ล้าง PII หลังครบกำหนดเวลา (`TBD`) โดยไม่กระทบยอดเหรียญรางวัลใน `placements`

### 11.12 Security Incident Handling

- **Credential / Token Compromise:** รองรับการ Revoke Refresh Token ทั้ง Family ทันทีเมื่อพบ Reuse (`DEC-SEC-003`), การสั่ง Logout All Devices (`PERM-ACC-01`), การระงับบัญชีระดับระบบ (`PERM-ACC-03`), และการ Rotate Public Tokens (`obs_overlay_token`, `e_id_qr_token`)
- **Tenant Compromise / Abuse:** Super Admin สามารถเปลี่ยนสถานะงานเป็น `suspended` (`FR-13.4`) เพื่อระงับการเข้าถึงสาธารณะและการเขียนข้อมูลของงานนั้นทันทีขณะสืบสวนโดยคงหลักฐานทั้งหมดใน Append-Only `audit_logs`
- **Incident Response SLA & DPO Breach Notification Workflow (72-Hour PDPA Rule):** ขั้นตอนปฏิบัติการแจ้งเหตุละเมิดข้อมูลส่วนบุคคลตาม PDPA รอการรับรองใน `DEC-BIZ-014`

---

## 12. ACCEPTANCE CRITERIA AND VERIFICATION

> **Verification Governance:** เกณฑ์ตรวจรับทั้ง **97 รายการ (`AC-*`)** ด้านล่างครอบคลุมครบทุก Requirement ในขอบเขต (43 FRs, 14 NFRs, 12 Business/Architectural Rules, 9 Auth/AuthZ, 6 Data, 21 External Interfaces และ 12 Error Handling) โดยทุกเกณฑ์ตรวจสอบได้จริง (Testable & Measurable) และแยกชัดเจนระหว่างเกณฑ์ที่ยืนยันแล้วกับพารามิเตอร์ที่รอการอนุมัติ (`DEC-*` / `TBD`) — **ห้ามใช้เป็นเกณฑ์ตรวจรับสัญญา (UAT Sign-Off) จนกว่า SRS จะผ่านการอนุมัติเป็น `APPROVED SRS BASELINE`**

### 12.1 Functional Acceptance Criteria (`AC-FR-01` – `AC-FR-43`)

| AC ID | Related Requirement ID | Preconditions | Test Steps | Expected Results | Verification Method | Pass Criteria | Related Test Case ID |
|---|---|---|---|---|---|---|---|
| `AC-FR-01` | `FR-01.1` | Super Admin ผ่าน Layer 1 (`authenticateJWT` + `requireActiveUser`) และมี `is_super_admin=true` | Super Admin สั่งสร้างงานใหม่หรือโคลนโครงสร้างจากงานเดิม → 1) กรอกข้อมูลงาน (`slug`, `institution_name`, `name`, `team_label`) หรือเลือกงานต้นแบบ 2) ระบบตรวจ `slug` ไม่ซ้ำ 3) สร้างระเบียน `events` (และคัดลอกโครงสร้างตาม Clone Scope ที่อนุมัติ) 4) แต่งตั้ง Event Admin เริ่มต้น | สร้างงานใหม่ `/e/:slug` สำเร็จพร้อม Audit Log และ Event Admin เริ่มต้น | API & UI Functional Test (T11) + ตรวจ Unique `slug` และ Clone Scope | Given Super Admin ผ่านการยืนยันตัวตน When สร้างหรือโคลนงานกีฬาด้วย `slug` ที่ไม่ซ้ำ Then ระบบสร้างระเบียน `events` พร้อมกำหนดสิทธิ์ Event Admin เริ่มต้น [PENDING DEC-BIZ-010: โมเดล Onboarding, Clone Scope และกฎ `slug`] | `T11` |
| `AC-FR-02` | `FR-01.2` | Event Admin ผ่าน Layer 1–3 ใน `event_id` ของตนเอง | Event Admin แก้ไขข้อมูลงาน, อัปโหลดโลโก้/Banner/Favicon หรือปรับธีมสี/ฟอนต์/`team_label` → 1) เลือกค่าธีมและอัปโหลดสื่อ 2) ระบบตรวจไฟล์อัปโหลดและแสดง Live Mobile Preview 3) กดบันทึก 4) อัปเดต `events` และ `theme_config` JSONB | หน้า `/e/:slug` แสดงอัตลักษณ์และคำเรียกทีมใหม่ทันทีโดยไม่กระทบ Tenant อื่น | Cross-Tenant Theme Switch Test (T01) + File Upload Security Test | Given Event Admin อยู่ในงานตนเอง When อัปโหลดโลโก้/Banner/Favicon และปรับสีธีม/ฟอนต์/คำเรียกทีม Then Live Mobile Preview อัปเดตทันทีและเมื่อบันทึกหน้า `/e/:slug` แสดงผลแยกตามสถาบัน (T01) [PENDING DEC-BIZ-013, DEC-SEC-004: ข้อจำกัดไฟล์อัปโหลดและพฤติกรรม Light/Dark mode] | `T01` |
| `AC-FR-03` | `FR-01.3` | มีการเลือกสีธีมใน `events.theme_config` (และ `teams.color_hex` ตามข้อเสนอ `FRA-09`) | Event Admin เปลี่ยนค่าสีธีมหรือระบบเรนเดอร์องค์ประกอบ UI → 1) ระบบแปลงค่าสีเป็น Relative Luminance ตามสูตร WCAG 2) คำนวณ Contrast เทียบขาว/ดำ 3) เลือกสีตัวอักษรที่มี Contrast `>= 4.5:1` อัตโนมัติ | ทุกปุ่มและแถบหัวข้อมี Contrast `>= 4.5:1` | Automated Contrast Calculation Unit Test + Lighthouse/WAVE Audit (T09) | Given Event Admin เลือกสีธีม (และข้อเสนอขยายรวม `teams.color_hex` ตาม `FRA-09`) When ระบบคำนวณ WCAG Luminance Then สีตัวอักษรขาว/ดำที่เลือกต้องผ่าน Contrast Ratio `>= 4.5:1` ทุกปุ่มและป้ายสถานะ (T09) | `T09` |
| `AC-FR-04` | `FR-02.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin สร้าง/แก้ไขข่าวสารหรือตั้งเวลาเผยแพร่ → 1) กรอกหัวข้อ, หมวดหมู่, Rich-Text, รูปปก, สถานะ (`draft\|scheduled\|published`) และปักหมุด 2) ระบบ Sanitize HTML กัน XSS (`NFR-03`) 3) บันทึก `news` 4) หากเป็น `scheduled` ตัวตั้งเวลาจะเปลี่ยนเป็น `published` เมื่อถึง `published_at` | ข่าวถูกจัดเก็บอย่างปลอดภัยและแสดงตามสถานะที่กำหนด | CMS CRUD + XSS Sanitization + Scheduled Job Test (T12) | Given Event Admin สร้างข่าวพร้อมหมวดหมู่และรูปปก When บันทึกเป็น `draft`, `scheduled` หรือ `published` Then เนื้อหาผ่าน XSS Sanitization (`NFR-03`) และข่าว `scheduled` เผยแพร่อัตโนมัติเมื่อถึงเวลา [PENDING DEC-BIZ-013, DEC-DB-003: Master หมวดหมู่และนโยบาย Soft/Hard Delete] | `T12` |
| `AC-FR-05` | `FR-02.2` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin เปิดประกาศด่วน (Live Ticker) หรืออัปโหลดภาพเข้า Match/Event Gallery → 1) สำหรับ Ticker: กรอกข้อความประกาศด่วนและเวลาหมดอายุ (PROPOSED) แล้วเปิด `is_ticker=true` 2) สำหรับ Gallery: อัปโหลดภาพ, ระบบบีบอัด WebP (`<= 2MB`) และบันทึก `media_assets` | แถบ Ticker และแกลเลอรีพร้อมแสดงผลบนหน้าสาธารณะ | UI Ticker Display/Expiry Test + Image Compression Verification (T13) | Given Event Admin เปิดประกาศ Live Ticker หรืออัปโหลดภาพลงแกลเลอรี When บันทึกสำเร็จ Then Ticker แสดงบนหน้าสาธารณะจนกว่าจะหมดอายุ และภาพถูกบีบอัด WebP ตาม `NFR-02` [PENDING DEC-BIZ-013, DEC-BIZ-014: Ticker Expiry และ PDPA/Media Consent] | `T13` |
| `AC-FR-06` | `FR-02.3` | งานมี `events.is_public = true` และสถานะอ่านสาธารณะได้ (`active\|archived`) | ผู้ชมทั่วไปเปิดหน้าข่าวสารหรือแกลเลอรีของ `/e/:slug` โดยไม่ล็อกอิน → 1) Middleware `resolveEventFromSlug` ยืนยันงานเปิดสาธารณะ 2) Query เฉพาะ `news.status = 'published'` ของ `event_id` นั้น 3) เรียงข่าวปักหมุดขึ้นก่อนและรองรับกรองหมวดหมู่ 4) แสดงแกลเลอรีภาพ | ผู้ชมอ่านข่าวและดูภาพได้โดยไม่มีข้อมูล Draft หรือข้อมูลข้ามงานรั่วไหล | Public Access Positive + Draft Leakage Negative Test (T14) | Given งานมี `is_public = true` และสถานะอ่านได้ (`active`/`archived`) When ผู้ชมเข้าชมโดยไม่ล็อกอิน Then แสดงเฉพาะข่าว `status = 'published'` เรียงข่าวปักหมุดก่อน กรองตามหมวดหมู่และดูแกลเลอรีได้ ห้ามคืนข่าว `draft`/`scheduled` | `T14` |
| `AC-FR-07` | `FR-03.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin เพิ่ม แก้ไข หรือปรับสถานะการแสดงผลชนิดกีฬา → 1) กรอกชื่อกีฬา, `slug`, รูปปก, รายละเอียด, ระเบียบการ PDF, `default_venue_id`, ผู้ประสานงาน, `max_athletes_per_team` 2) ตรวจ PDF Validation 3) บันทึก `sports` | ชนิดกีฬาถูกจัดเก็บและปรับแสดงผลได้โดยไม่ต้องแก้โค้ด | Sport CRUD + PDF Validation + Visibility Impact Test (T15) | Given Event Admin เพิ่ม/แก้ไขชนิดกีฬาพร้อม PDF กติกาและ `max_athletes_per_team` When บันทึก Then ชนิดกีฬาแสดงตามสถานะ `is_active` [PENDING DEC-BIZ-013, DEC-SEC-004: ผลของการปิดกีฬาหลังมีแมตช์แล้ว, โควตาขั้นต่ำ และ PDF File Validation] | `T15` |
| `AC-FR-08` | `FR-03.2` | Event Admin ผ่าน Layer 1–3 และมีชนิดกีฬา (`sports`) ในงานแล้ว | Event Admin สร้างหรือแก้ไขรุ่น/ประเภทการแข่งขัน (`divisions`) → 1) ระบุชื่อรุ่น, รูปแบบแข่ง, `third_place_rule` (`single\|shared`), `score_type`, `tie_breaker_rules` 2) ระบบตรวจสอบพารามิเตอร์ตาม Format [PENDING `DEC-BIZ-001/002/003`] 3) บันทึก `divisions` | รุ่นกีฬาพร้อมรับการส่งทีมเข้าแข่งขัน (`entries`) | Division Validation & Format Config Test (T16) | Given Event Admin สร้างรุ่นกีฬา (`divisions`) When เลือกรูปแบบแข่ง กติกาอันดับ 3 (`single`/`shared`), `score_type` และ `tie_breaker_rules` Then ระบบบันทึกพร้อม Validate ค่าพารามิเตอร์ [PENDING DEC-BIZ-001, DEC-BIZ-002, DEC-BIZ-003: แยก `esports` ออกจาก `format`, ขอบเขต `ranking` และค่า enum `score_type`] | `T16` |
| `AC-FR-09` | `FR-04.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin สร้าง/แก้ไขข้อมูลทีมและส่งทีมลงแข่งในรุ่นกีฬา → 1) กรอกชื่อทีม, ชื่อย่อ, `color_hex`, โลโก้ 2) ตรวจชื่อทีมไม่ซ้ำในงานและรูปแบบ Hex 3) บันทึก `teams` 4) สร้างความสัมพันธ์ M:N ใน `entries` | ข้อมูลทีมและรายการลงแข่งพร้อมสำหรับลงทะเบียนนักกีฬาและจัดตาราง | Team CRUD + Duplicate Name Negative Test + Enrollment Test (T17) | Given Event Admin สร้างทีมพร้อมชื่อ ชื่อย่อ สีประจำทีม (`color_hex`) และโลโก้ When ผูกทีมลงรุ่นกีฬา (`entries`) Then ระบบป้องกันชื่อทีมซ้ำในงานเดียวกันและบันทึก Entry ถูกต้อง [PENDING DEC-BIZ-001, DEC-BIZ-016: จำนวนทีมสูงสุดต่อรุ่น และอนุญาต >1 Entry ต่อทีมในกีฬาบุคคลหรือไม่] | `T17` |
| `AC-FR-10` | `FR-04.2` | Team Manager ผ่าน Layer 1–4 (`checkTeamScope`) และอยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) | Team Manager ลงทะเบียนรายชื่อนักกีฬา รูปถ่าย และรหัสนักศึกษาเข้าทีมและรุ่น → 1) กรอกข้อมูลนักกีฬา + อัปโหลดรูป + บันทึก PDPA Consent (`DEC-BIZ-014`) 2) ผูกนักกีฬาเข้า `entry_athletes` (PROPOSED) 3) ระบบตรวจโควตา `max_athletes_per_team`, Eligibility และกันซ้ำข้ามทีม [PENDING `DEC-BIZ-005`, `DEC-DB-004`] 4) บันทึก `athletes` (`is_verified=false` รออนุมัติ) | รายชื่อนักกีฬาถูกบันทึกพร้อมเข้าสู่ขั้นตอนตรวจสอบอนุมัติ (`FR-14.1`) | Quota Boundary + Cross-Team Duplicate + Closed Window Test (T02) | Given อยู่ในช่วงเปิดรับสมัคร (`registration_open_at..close_at`) When Team Manager ลงทะเบียนนักกีฬาพร้อมรูปและรหัสเข้าทีม/รุ่น (`entry_athletes`) Then ระบบตรวจโควตา `max_athletes_per_team` และปฏิเสธชื่อซ้ำข้ามทีม [PENDING DEC-BIZ-005, DEC-DB-004, DEC-BIZ-014: กฎซ้ำข้ามรุ่น, Eligibility, รหัสข้ามสถาบัน และ PDPA Consent] | `T02` |
| `AC-FR-11` | `FR-04.3` | นักกีฬาอยู่ในระบบและผ่านเงื่อนไขออกบัตร (`is_verified=true` รอ `DEC-BIZ-012`) | Event Admin (หรือระบบหลังอนุมัติ) สั่งออกหรือออกใหม่บัตร Digital Athlete E-ID → 1) สร้าง `e_id_qr_token` แบบ CSPRNG ≥128-bit ไม่ซ้ำ 2) แสดงบัตรออนไลน์พร้อมรูป ชื่อ สังกัด และ QR Code 3) รองรับการเพิกถอนและสร้าง Token ใหม่เมื่อบัตรรั่วไหล | นักกีฬามีบัตร E-ID QR ประจำตัวพร้อมใช้เช็กอินหน้าสนาม | E-ID Generation, Token Uniqueness & Revoke/Reissue Test (T02) | Given นักกีฬาผ่านเงื่อนไขการออกบัตร (`is_verified = true` — รอยืนยัน) When ระบบสร้าง Digital E-ID Then ออก `e_id_qr_token` ที่ไม่ซ้ำ (CSPRNG ≥128-bit) แสดงชื่อ รูปถ่าย และสังกัด พร้อมรองรับการเพิกถอน/ออกใหม่ [PENDING DEC-BIZ-012, DEC-SEC-005] | `T02` |
| `AC-FR-12` | `FR-05.1` | Event Admin ผ่าน Layer 1–3 ในงานตนเอง | Event Admin สร้าง/แก้ไขข้อมูลสนามแข่งและสร้าง Venue QR → 1) กรอกชื่อสนาม, หมายเหตุ, `map_lat`/`map_lng` (หรืออัปโหลดภาพแผนที่) 2) ตรวจช่วงพิกัด Lat(-90..90)/Lng(-180..180) 3) สร้าง `qr_code_token` ไม่ซ้ำ 4) บันทึก `venues` | สนามและแผนที่พร้อมใช้งานในตารางแข่งและหน้าสาธารณะ | Venue CRUD + Lat/Lng Validation + Venue QR Scan Test (T18) | Given Event Admin เพิ่มสนามพร้อมพิกัด `map_lat`/`map_lng` หรือภาพแผนที่ When บันทึก Then ระบบตรวจช่วงพิกัดและสร้าง `qr_code_token` ที่ไม่ซ้ำ [PENDING DEC-BIZ-013, DEC-BIZ-015: พฤติกรรมเมื่อสแกน Venue QR และ Phase ของ Campus Map] | `T18` |
| `AC-FR-13` | `FR-05.2` | Event Admin ผ่าน Layer 1–3 และมี `divisions`, `entries`, `venues` พร้อมแล้ว | Event Admin สร้างหรือแก้ไขตารางการแข่งขัน → 1) เลือกรุ่น คู่แข่ง สนาม `start_at` และ `scheduled_end_at` (หรือคำนวณจาก duration) และสถานะ (5 สถานะตาม `DEC-BIZ-006`) 2) ระบบตรวจช่วงเวลาทับซ้อนของสนามและทีม 3) แจ้งเตือน/บล็อกตามนโยบายที่อนุมัติ 4) บันทึก `matches` และ `match_entries` | ตารางแข่งถูกบันทึกพร้อมสถานะที่ถูกต้องและตรวจสอบการชนเวลาแล้ว | Schedule Overlap Positive/Negative + Status Transition Test (T03a) | Given Event Admin สร้าง/แก้ไขแมตช์พร้อม `start_at` และ `scheduled_end_at` (หรือ duration) When ทีมหรือสนามมีช่วงเวลาซ้อนทับกัน Then ระบบแจ้งเตือนทันทีพร้อมระบุแมตช์ที่ชน [PENDING DEC-BIZ-006: ชื่อ 5 สถานะ, Transition, เวลาพักขั้นต่ำ และนโยบาย Soft Warning vs Hard Block] | `T03a` |
| `AC-FR-14` | `FR-05.3` | Event Admin ผ่าน Layer 1–3, มี `entries` และสนามพร้อมกำหนด Constraints | Event Admin สั่ง Auto-Schedule สำหรับ 1 `division` → 1) ระบุช่วงเวลาสนาม, ระยะเวลาแมตช์, เวลาพักทีม และวิธีวาง Seed/Bye (`DEC-BIZ-004/006`) 2) ระบบสร้างสาย Knockout (วาง Bye อัตโนมัติ) หรือ Round Robin/Group Stage 3) ตรวจไม่มีเวลาชน 4) แสดง Preview ให้ยืนยันแล้วบันทึกใน Transaction เดียว | ได้ตารางแข่งครบทั้งรุ่นโดยไม่มีการชนเวลา/สนาม | Auto-Scheduler Determinism & Zero-Conflict Verification (T03b) | Given รุ่นมีรายชื่อ `entries`, สนามที่พร้อมใช้ และช่วงเวลาจัดแข่ง When Event Admin สั่ง Auto-Schedule Then ระบบสร้างแมตช์ตาม Format โดยไม่ชนเวลาสนาม/ทีมและวาง Seed/Bye ตามกติกา [PENDING DEC-BIZ-004, DEC-BIZ-006: กฎ Seed/Bye และ Scheduling Constraints] | `T03b` |
| `AC-FR-15` | `FR-05.4` | งานเปิดสาธารณะ (`is_public=true`) | ผู้ชมเปิดหน้าตารางแข่งและเลือกตัวกรองบนมือถือ → 1) เลือกตัวกรองอย่างน้อย 1 อย่าง (กีฬา, ทีม, วันที่, สนาม, สถานะ) 2) ระบบ Query เฉพาะ `event_id` ของ `/e/:slug` 3) แสดงรายการแมตช์แบบ Mobile-first พร้อมสถานะที่มีข้อความและไอคอนคู่สี (`NFR-05`) | ผู้ชมค้นหาตารางแข่งที่ต้องการได้ภายในเกณฑ์เวลาของ `NFR-02` | Mobile Filter Combination & Query Performance Test (T19) | Given งานเปิดสาธารณะ When ผู้ชมกรองตารางแข่งตามกีฬา ทีม วันที่ สนาม หรือสถานะบนจอมือถือ (360–430px) Then แสดงรายการแมตช์ที่ตรงเงื่อนไขภายในเกณฑ์เวลาตอบสนองของ `NFR-02` | `T19` |
| `AC-FR-16` | `FR-06.1` | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์อยู่ในช่วงเปิดเช็กอิน | Scorekeeper ใช้กล้องมือถือสแกน QR บนบัตร E-ID ของนักกีฬาหน้าสนาม → 1) อ่าน `e_id_qr_token` 2) Server ตรวจว่านักกีฬาอยู่ `event_id` เดียวกัน, `is_verified=true`, อยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ และยังไม่เคยเช็กอินแมตช์นี้ 3) แสดงรูปถ่ายนักกีฬาขนาดใหญ่ให้กรรมการเทียบตัวจริง 4) ยืนยันบันทึก `match_rosters` | บันทึกการลงสนามจริงของนักกีฬาใน `match_rosters` สำเร็จ | Valid/Invalid/Cross-Team/Unverified QR Scan Test (T04) | Given Scorekeeper ได้รับมอบหมายกีฬานี้ When สแกน QR บัตร E-ID ของนักกีฬาหน้าสนาม Then ระบบตรวจว่า `is_verified = true` และนักกีฬาอยู่ใน `entry_athletes` ของทีมคู่แข่งในแมตช์นี้ แสดงรูปถ่ายเพื่อยืนยัน และบันทึก `match_rosters` ไม่ซ้ำ [PENDING DEC-BIZ-005: ช่วงเวลา Check-in และผู้เล่นขั้นต่ำ] | `T04` |
| `AC-FR-17` | `FR-06.2` | Scorekeeper ผ่าน Layer 1–4 (`checkSportScope`) และแมตช์ไม่ถูกล็อก (`RULE-03`) | Scorekeeper เปิดหน้าบันทึกคะแนนแมตช์ในกีฬาที่รับผิดชอบและกดปุ่ม +/- หรือกรอกสกอร์ → 1) แสดงรายการแมตช์เฉพาะกีฬาที่ได้รับมอบหมาย 2) บันทึกคะแนนตาม `score_type` ด้วยปุ่มใหญ่ `>= 44px` ใน `<= 3 ขั้นตอน` (`NFR-01`) 3) ตรวจสอบคะแนนตามกติกาประเภทกีฬา (`DEC-BIZ-002`) 4) อัปเดต `matches`/`match_entries` พร้อม `version` | คะแนนถูกบันทึกและพร้อม Broadcast ไปยัง Live Scoreboard | Mobile Usability + Multi-Score Type Validation + Sport Scope Test (T04, T20) | Given Scorekeeper เข้าหน้าบันทึกผลของกีฬาที่ได้รับมอบหมาย (ไม่ตัดสิทธิ์ดูหน้าสาธารณะตาม `RBAC!C3`) When กดปุ่มใหญ่ +/- (`>= 44px`, `<= 3 ขั้นตอน`) กรอกคะแนนตาม `score_type` แล้วส่งผล Then ระบบตรวจสอบความถูกต้องตามกติกาประเภทคะแนนและบันทึกสถานะผล [PENDING DEC-BIZ-002, DEC-BIZ-007, DEC-BIZ-018] | `T04`, `T20` |
| `AC-FR-18` | `FR-06.3` | PWA Service Worker และ IndexedDB พร้อมทำงานบนอุปกรณ์ Scorekeeper | อินเทอร์เน็ตหน้าสนามหลุดระหว่าง Scorekeeper บันทึกหรือส่งคะแนน → 1) PWA เก็บ Payload ลง IndexedDB Queue พร้อม `client_request_id` (UUID) และ `version` 2) แสดงสถานะ 'รอซิงค์' 3) เมื่อเชื่อมต่อเน็ตอีกครั้ง ซิงค์ขึ้น Server ตามลำดับ FIFO 4) Server ตรวจ `idempotency_keys` (`RULE-04`) และ `version` | ไม่มีข้อมูลคะแนนสูญหายหรือบันทึกซ้ำซ้อนหลังกลับมาออนไลน์ | Offline-to-Online Sync, Duplicate Replay & Conflict/401 Test (T10) | Given อุปกรณ์ Scorekeeper ออฟไลน์ When บันทึกผลลง IndexedDB พร้อม `client_request_id` และ `version` แล้วกลับออนไลน์ Then ระบบซิงค์อัตโนมัติแบบ Idempotent ไม่สร้างรายการซ้ำ [PENDING DEC-TECH-003: นโยบาย 409 Conflict และ 401 Token Expiry ขณะออฟไลน์] | `T10` |
| `AC-FR-19` | `FR-07.1` | งานเปิดสาธารณะและมีระบบ Real-Time (`WebSocket` หรือ `SSE` ตาม `DEC-TECH-002`) + Redis Pub/Sub | Server Commit การอัปเดตคะแนนของแมตช์สำเร็จ → 1) Backend Publish Event ผ่าน Redis Pub/Sub เฉพาะ Channel ของ `event_id`/`match_id` 2) Push ข้อมูลไปยังผู้ชมที่เชื่อมต่อ 3) หน้าจอมือถืออัปเดตคะแนนทันที `<= 1 วินาที` (`NFR-02`) โดยไม่ Refresh พร้อมป้าย Provisional/Official (`DEC-BIZ-007`) | ผู้ชมเห็นสกอร์ล่าสุดสอดคล้องกับฐานข้อมูลภายใน `<= 1 วินาที` | End-to-End Real-Time Latency & Reconnect Test (T04) | Given มีการบันทึกคะแนนแมตช์ When Server commit สำเร็จ Then ผลคะแนนถูกส่งถึงหน้าผู้ชมภายใน `<= 1 วินาที` (`NFR-02`) พร้อม State Resync เมื่อเน็ตหลุด [PENDING DEC-BIZ-007, DEC-TECH-002: แสดงป้าย Provisional/Official และเลือก WebSocket vs SSE] | `T04` |
| `AC-FR-20` | `FR-07.2` | แมตช์มี `obs_overlay_token` ที่ยังไม่ถูกเพิกถอน | ทีมไลฟ์สดโหลด URL `/obs/overlay/:token` ใน OBS Browser Source → 1) ตรวจ `obs_overlay_token` (CSPRNG ≥128-bit) 2) เรนเดอร์พื้นหลังโปร่งใสพร้อมชื่อทีม โลโก้ สี เวลา และสกอร์ 3) รับอัปเดตสดผ่าน Real-Time Channel เดียวกับ `FR-07.1` | OBS Overlay แสดงผลโปร่งใสและอัปเดตคะแนนสด `<= 1 วินาที` | OBS Browser Source Render, Latency & Token Rotation Test (T04) | Given มี `obs_overlay_token` ที่ถูกต้อง When OBS โหลด URL พื้นหลังโปร่งใส Then แสดงชื่อทีม โลโก้ สี เวลา และสกอร์อัปเดตสด `<= 1 วินาที` โดยอนุญาต Framing เฉพาะ Route นี้ [PENDING DEC-BIZ-012, DEC-SEC-005: สิทธิ์สร้าง/หมุน Token และ Court-level URL] | `T04` |
| `AC-FR-21` | `FR-08.1` | รุ่นแข่งเป็น `knockout` หรือช่วง Knockout ของ `group_knockout` และมี `next_match_id` เชื่อมสายแล้ว | แมตช์จบและเข้าเงื่อนไข Trigger เลื่อนสาย (`DEC-BIZ-007`) หรือ Event Admin สั่งปลดล็อก (`RULE-03`) → 1) แสดงแผนผังสายการแข่งขัน (Bracket) 2) เมื่อแมตช์ผ่าน Trigger ใน ACID Transaction ระบบนำผู้ชนะใส่ `next_match_id`/`next_slot` (และผู้แพ้ใส่ `loser_next_match_id` หาก `third_place_rule='single'`) 3) ล็อกไม่ให้ Scorekeeper แก้เมื่อแมตช์ถัดไปเริ่ม/จบ 4) Event Admin ปลดล็อกพร้อมระบุ `audit_logs.reason` และดำเนินการตาม Cascade Policy (`DEC-BIZ-009`) | สายการแข่งขันและประวัติการปลดล็อกถูกต้องสอดคล้องใน ACID Transaction | Auto-Advance + Bracket Lock + Admin Unlock Cascade & Audit Test (T05a, T07) | Given แมตช์ในสาย Knockout ได้รับผลตามเงื่อนไข Trigger When บันทึกใน ACID Transaction Then ระบบเลื่อนผู้ชนะไปยัง `next_match_id` (และผู้แพ้ไปยัง `loser_next_match_id` หาก `third_place_rule='single'`) และล็อกไม่ให้ Scorekeeper แก้เมื่อรอบถัดไปเริ่ม/จบ; Event Admin ปลดล็อกได้พร้อมบันทึก `reason` ใน `audit_logs` [PENDING DEC-BIZ-004, DEC-BIZ-007, DEC-BIZ-009] | `T05a`, `T07` |
| `AC-FR-22` | `FR-08.2` | รุ่นแข่งเป็น `round_robin` หรือรอบแบ่งกลุ่มของ `group_knockout` | ผู้ชมเปิดตารางคะแนน หรือมีผลแมตช์ในกลุ่มได้รับการยืนยัน → 1) คำนวณตารางคะแนนสด/แคชจาก `match_entries` ตาม `RULE-02` 2) ใช้ตารางแต้มและลำดับ Tie-breaker ที่ตั้งค่าใน `divisions.scoring_config` / `tie_breaker_rules` (`DEC-BIZ-003`) 3) แสดงคะแนน ผลต่าง และอันดับกลุ่ม | ตารางคะแนนตรงกับ `match_entries` 100% | Standings & Multi-Way Tie-Breaker Unit/Integration Test (T21) | Given รุ่นแข่งแบบ `round_robin` หรือ `group_knockout` When มีผลแมตช์ยืนยัน Then ระบบคำนวณตารางคะแนนจาก `match_entries` (ตาม `RULE-02`) ด้วยกฎแต้มและ Tie-breaker ที่ตั้งค่าต่อ `division` [PENDING DEC-BIZ-003, DEC-BIZ-015: กฎแต้ม/H2H 3+ ทีม และย้ายมา Phase 1] | `T21` |
| `AC-FR-23` | `FR-08.3` | รุ่นแข่งขันสิ้นสุดและผลเป็นทางการ (`official`) | Event Admin บันทึก/ยืนยันอันดับ 1–3 หรือผู้ชมเปิดตารางสรุปเหรียญรวม → 1) บันทึก `placements` (รองรับ 2 ทีมที่ `rank=3` เมื่อ `third_place_rule='shared'`) 2) ตรวจความสอดคล้อง `rank`↔`medal_type` 3) คำนวณตารางสรุปเหรียญรวมสด/แคชจาก `placements` โดยไม่เก็บยอดใน `teams` (`RULE-02`) เรียงตาม Medal Ordering Rule (`DEC-BIZ-004`) | อันดับรางวัลและตารางสรุปเหรียญรวมอัปเดตถูกต้องสอดคล้องทุกกีฬา | Shared 3rd Place + Real-Time Medal Tally Consistency Test (T05a) | Given รุ่นแข่งขันจบลง When บันทึก/ยืนยันอันดับลง `placements` (รองรับ 2 ทีมที่ rank=3 เมื่อ `third_place_rule='shared'`) Then ตารางสรุปเหรียญรวมคำนวณสด/แคชจาก `placements` โดยไม่เก็บยอดซ้ำใน `teams` [PENDING DEC-BIZ-004: แหล่งข้อมูลอันดับ, เกณฑ์เรียงตารางเหรียญ และ `placements.points`] | `T05a` |
| `AC-FR-24` | `FR-08.4` | มี `placements` ที่ได้รับการรับรอง (`official`) และมีรายชื่อนักกีฬาใน `entry_athletes` | Event Admin สั่งออกเกียรติบัตรออนไลน์ หรือ Team Manager/ผู้มีสิทธิ์ดาวน์โหลด → 1) สร้างระเบียน `certificates` พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำด้วย Partial Unique) 2) สร้างไฟล์ PDF (PDFKit/Puppeteer) พร้อม QR Code ชี้ไปยังหน้าตรวจสอบ (`FR-15.4`) และเก็บใน Object Storage 3) อนุญาตดาวน์โหลดตามสิทธิ์ `PERM-CRT-01/02` (`DEC-BIZ-014`) | ออก E-Certificate PDF พร้อม QR ตรวจสอบได้ครบถ้วนและเพิกถอนได้เมื่อผลเปลี่ยน | PDF Generation, Duplicate Guard, QR Verify & Revocation Test (T05b) | Given ผลการแข่งขันเป็น `official` และมีรายชื่อนักกีฬาใน `entry_athletes` When Event Admin สั่งออกเกียรติบัตร Then ระบบสร้าง PDF พร้อม `verify_code` ไม่ซ้ำ (ป้องกันออกซ้ำ) และหากผลถูกเปลี่ยนภายหลังต้องเปลี่ยนสถานะเป็น `revoked` [PENDING DEC-BIZ-014, DEC-SEC-005: สิทธิ์ดาวน์โหลดสาธารณะและข้อมูล PII บนหน้า Verify] | `T05b` |
| `AC-FR-25` | `FR-09.1` | เบราว์เซอร์ผู้ชมรองรับ `localStorage` และงานเปิดสาธารณะ | ผู้ชมกดปุ่ม 'ติดตามทีมโปรด' บนหน้าเว็บ `/e/:slug` → 1) บันทึก `team_id` โปรดลง `localStorage` ผูกกับ `slug` งาน 2) เมื่อเปิดหน้าแรก ระบบปักหมุดส่วน 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามของทีมนั้นโดยไม่ต้องล็อกอิน | ผู้ชมติดตามแมตช์ถัดไปของทีมโปรดได้ทันทีแบบ Zero-Login | Client `localStorage` Persistence & Next-Match Pinning UI Test (T22) | Given ผู้ชมกดติดตามทีมโปรดบนหน้าเว็บ When กลับมาเปิดหน้าแรกบนอุปกรณ์เดิม Then ระบบอ่านจาก `localStorage` ปักหมุด 'แมตช์ถัดไปของคุณ' และลิงก์แผนที่สนามถูกต้อง *(การเชื่อมกับ Push Notification รอ `DEC-BIZ-013`)* | `T22` |
| `AC-FR-26` | `FR-09.2` | ผู้ใช้งานมีสิทธิ์ตาม Role ที่อนุมัติ (`DEC-BIZ-012`) และ Object Storage ตั้งค่า CORS ถูกต้อง | ผู้ใช้เลือกแมตช์ที่จบแล้วหรือตารางเหรียญแล้วกดสร้าง Social Card → 1) โหลดชื่อทีม โลโก้ สีทีม และคะแนน/เหรียญ 2) เรนเดอร์ด้วย HTML5 Canvas (`html2canvas`) ตามธีมงาน 3) ดาวน์โหลดเป็นไฟล์ PNG สำหรับแชร์ Facebook/LINE | ได้ไฟล์ภาพ PNG ครบถ้วนพร้อมใช้งานประชาสัมพันธ์ | Canvas PNG Export + Cross-Origin Asset CORS Test (T23) | Given ผู้มีสิทธิ์เลือกแมตช์หรือตารางเหรียญ When กดสร้าง Social Card (HTML5 Canvas → PNG) Then ภาพโลโก้/สีทีมเรนเดอร์ครบ (CORS ถูกต้อง) และดาวน์โหลดเป็น PNG ได้ [PENDING DEC-BIZ-012: ระบุ Role ผู้ใช้งาน 'ฝ่าย PR'] | `T23` |
| `AC-FR-27` | `FR-09.3` | งานเปิดสาธารณะ | ผู้ชมกดปุ่มแชร์ลิงก์/QR ของงานหรือแมตช์ หรือเปิดหน้าเกี่ยวกับผู้พัฒนา → 1) สร้าง Deep Link URL และ QR Code ของงาน/แมตช์ปัจจุบันให้คัดลอกหรือดาวน์โหลด 2) หน้าเกี่ยวกับผู้พัฒนาแสดงข้อมูล Static (ชื่อ บทบาท หน้าที่) *[ความจำเป็นของ Sub-FR `FR-09.3b` รอ `DEC-BIZ-013`]* | ผู้ชมแชร์ลิงก์/QR ได้ถูกต้องแม่นยำ | Share Link/QR Validity + Static Page Render Test (T24) | Given ผู้ชมกดปุ่มแชร์งานหรือแมตช์ When เลือกคัดลอกลิงก์หรือแสดง QR Then URL ชี้ตรงไปยัง `/e/:slug` หรือแมตช์นั้นถูกต้อง [PENDING DEC-BIZ-013: ยืนยันความจำเป็นของ Sub-FR `FR-09.3b` หน้าเกี่ยวกับผู้พัฒนา] | `T24` |
| `AC-FR-28` | `FR-10.1` | ผู้ใช้สมัครรับแจ้งเตือนใน `push_subscriptions` (Web Push keys หรือเป็นเพื่อน LINE OA แล้ว) | ถึงเวลา 15 นาทีก่อน `matches.start_at`, มีการเลื่อนสนาม/เวลา หรือผลแมตช์ผ่านเกณฑ์แจ้งเตือน (`DEC-BIZ-007`) → 1) Scheduler/Event Worker สร้าง `dedup_key` ใน `notification_logs` กันส่งซ้ำ 2) ส่งผ่าน Web Push (RFC 8291) และ/หรือ LINE Messaging API *(ไม่ใช้ LINE Notify)* 3) บันทึกสถานะการส่งและจัดการ Retry | ผู้ติดตามได้รับแจ้งเตือนตรงเวลาโดยไม่เกิดการส่งซ้ำซ้อน | Subscription Lifecycle + Dedup Delivery + LINE/Web Push Integration Test (T25) | Given ผู้ใช้สมัครรับแจ้งเตือนผ่าน Web Push (`p256dh`/`auth`) หรือ LINE Messaging API (เป็นเพื่อน OA แล้ว) When ถึงเวลาก่อนแข่ง 15 นาที หรือสถานะสนาม/ผลเปลี่ยน Then ระบบส่งแจ้งเตือนผ่าน `notification_logs` ที่มี `dedup_key` ไม่ส่งซ้ำ [PENDING DEC-TECH-004, DEC-BIZ-007, DEC-BIZ-019] | `T25` |
| `AC-FR-29` | `FR-11.1` | เกิด Mutating Action สำคัญ (คะแนน, ปลดล็อก, สิทธิ์, อนุมัตินักกีฬา, ตาราง, ตั้งค่างาน) | Backend ทำ Transaction ของ Action ที่ต้องตรวจสอบเสร็จสิ้น หรือ Admin เปิดหน้าดูประวัติ → 1) บันทึก `audit_logs` (ผู้ทำ, `event_id` หรือ NULL สำหรับ Platform, `action`, `target_table`, `target_id`, `old_value`/`new_value` JSONB, `reason`, `ip_address` INET, เวลา) แบบ Append-only 2) Event Admin ดูได้เฉพาะงานตน, Super Admin ดูได้ทั้งระบบ | มีหลักฐานตรวจสอบย้อนหลังที่แก้ไขไม่ได้ครบทุกเหตุการณ์สำคัญ | Append-Only DB Privilege Check + Audit Coverage Test (T07) | Given มีการแก้คะแนน ปลดล็อกผล เปลี่ยนสิทธิ์ อนุมัตินักกีฬา แก้ตาราง หรือตั้งค่างาน When Action สำเร็จ Then ระบบบันทึก `audit_logs` (ผู้ทำ, ค่าเดิม/ใหม่ JSONB, `reason`, `ip_address`, เวลา) แบบ Append-only (ห้ามแก้ไข/ลบ) และผู้มีสิทธิ์สืบค้นย้อนหลังได้ตามขอบเขต Tenant [PENDING DEC-BIZ-015: ย้าย `FR-11.1a` การบันทึกมา Phase 1] | `T07` |
| `AC-FR-30` | `FR-11.2` | Team Manager ผ่าน `PERM-DSP-01` (`checkTeamScope`), ทีมเป็นคู่แข่งในแมตช์ และอยู่ในช่วง Dispute Window (`DEC-BIZ-011`) | Team Manager กดส่งคำร้องทักท้วงผลพร้อมเหตุผลและไฟล์หลักฐาน → 1) ตรวจสิทธิ์และช่วงเวลาทักท้วง 2) ตรวจ File Validation ของหลักฐาน 3) บันทึกลงตาราง `disputes` (`status='open'`) และ `dispute_attachments` 4) เปลี่ยน `matches.result_status='disputed'` และระงับ Auto-Advance/E-Cert ตาม `DEC-BIZ-011` | คำร้องทักท้วงเข้าสู่คิวตรวจสอบของ Event Admin (`FR-15.3`) พร้อมหลักฐานครบ | Team Manager Submit + Non-Participant Reject (403) + Attachment Validation Test (T26) | Given แมตช์อยู่ในช่วงเปิดทักท้วงและทีมของ Team Manager เป็นคู่แข่งในแมตช์นั้น When ส่งคำร้องพร้อมเหตุผลและหลักฐาน Then Guard `PERM-DSP-01` อนุญาตและบันทึกในตาราง `disputes` พร้อมแจ้ง Event Admin [PENDING DEC-BIZ-011: Dispute SLA & Freeze Policy] | `T26` |
| `AC-FR-31` | `FR-12.1` | บัญชีผู้ใช้มี `users.is_active = true` และรหัสผ่านตรงกับ `password_hash` | ผู้ใช้ส่งคำขอ Login, Refresh Token หรือ Logout/Revoke → 1) ตรวจ Credential + Rate Limit/Lockout (`DEC-SEC-004`) 2) ออก JWT Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) บันทึก Hash ใน `refresh_tokens` 3) ทุก API ผ่าน Middleware 4.5 ชั้นแยกสิทธิ์ข้ามงาน 4) เมื่อ Logout/Revoke ตั้งค่า `revoked_at` ทันที | ยืนยันตัวตนและแยกสิทธิ์ข้ามสถาบันได้ปลอดภัยพร้อมเพิกถอนสิทธิ์ทันที | Auth, Refresh Rotation, Revoke, Suspended User & Cross-Tenant IDOR Suite (T06) | Given ผู้ใช้ล็อกอินด้วยข้อมูลถูกต้องและ `users.is_active = true` When ออก Access Token (15–30 นาที) + Refresh Token (HttpOnly Cookie) Then ทุก Request ผ่าน 4.5-Layer Guard แยกสิทธิ์ข้ามงาน และ Logout/Revoke เพิกถอน Refresh Token ทันที [PENDING DEC-SEC-001, DEC-SEC-003, DEC-SEC-004] | `T06` |
| `AC-FR-32` | `FR-12.2` | Event Admin ผ่าน `PERM-PLC-01` ในงานตนเอง | Event Admin สั่ง Export รายงานสรุปผลการแข่งขันและตารางเหรียญเป็น PDF หรือ Excel → 1) ตรวจสถานะการรับรองผล (แสดงป้าย Draft หากยังมีแมตช์ยังไม่ `official` ตาม `DEC-BIZ-011`) 2) ดึงข้อมูลจาก `placements`/`matches`/`match_entries` 3) สร้างไฟล์ตาม Official Template (`FR-12.2` / `FRA-37`) และส่งให้ดาวน์โหลด | ได้ไฟล์ PDF/Excel ฉบับทางการที่มีตัวเลขตรงกับฐานข้อมูล 100% | PDF/Excel Data Reconciliation vs DB Query Test (T27) | Given Event Admin สั่ง Export รายงานทางการ When เลือกรูปแบบ PDF หรือ Excel Then ไฟล์มีข้อมูลผลการแข่งขันและตารางเหรียญตรงกับ `placements`/`match_entries` [PENDING DEC-BIZ-011: Template ทางการและเงื่อนไขการรับรองผลครบ] | `T27` |
| `AC-FR-33` | `FR-13.1` | Super Admin (`PERM-ACC-03`) หรือ Event Admin (`PERM-ACC-02` ในงานตนเอง) | สร้าง/เชิญ/แก้ไข/ปิดใช้งานสิทธิ์ผู้ใช้ในงาน → 1) Super Admin สร้างบัญชี/แต่งตั้ง `event_admin` หรือระงับ `users.is_active` 2) Event Admin เชิญหรือสร้าง Membership (`scorekeeper`/`team_manager`) ในงานตนและปิดสิทธิ์ผ่าน `event_memberships.is_active=false` โดยห้ามแก้ Credential บัญชีที่มี Membership งานอื่น (`DEC-SEC-001`) | จัดการสิทธิ์ในงานได้โดยไม่เกิด Cross-Tenant Account Takeover | Cross-Tenant Account Escalation Negative Test (T06) | Given Event Admin งาน A พยายามแก้รหัสหรือระงับบัญชีที่มีสิทธิ์ในงาน B When เรียก API Then ระบบปฏิเสธ 403 และอนุญาตเฉพาะการปิด `event_memberships.is_active` ในงาน A | `T06` |
| `AC-FR-34` | `FR-13.2` | ผู้ใช้ที่มีบัญชีล็อกอิน (`PERM-ACC-01`) หรือร้องขอลืมรหัสผ่าน | ผู้ใช้เปลี่ยนรหัสผ่านตนเองหรือกดลืมรหัสผ่าน → 1) เปลี่ยนรหัส: ยืนยันรหัสเดิม + ตรวจ Password Policy (`DEC-SEC-004`) + อัปเดต `password_hash` + Revoke `refresh_tokens` เดิมทั้งหมด 2) ลืมรหัส: ส่ง One-Time Token อายุจำกัดให้ตั้งรหัสใหม่ | รหัสผ่านได้รับการอัปเดตอย่างปลอดภัยและ Session เดิมถูกเพิกถอน | Password Policy + Token Expiry + Session Revocation Test (T06) | Given ผู้ใช้เปลี่ยนรหัสผ่านสำเร็จ When ตรวจ `refresh_tokens` Then Token เดิมถูก Revoke ทั้งหมดและรหัสใหม่ผ่าน Password Policy ที่อนุมัติ | `T06` |
| `AC-FR-35` | `FR-13.3` | Event Admin ผ่าน `PERM-ACC-02`, มี Membership ที่ `role='scorekeeper'` และ `sport_id` ในงานเดียวกัน | Event Admin มอบหมายหรือถอนชนิดกีฬาให้ Scorekeeper → 1) ตรวจว่า `membership_id` มี `role='scorekeeper'` และ `sport_id` อยู่ `event_id` เดียวกัน 2) บันทึก/ลบใน `scorekeeper_assignments` 3) บันทึก Audit Log | Layer 4 `checkSportScope` บังคับสิทธิ์ได้ทันทีตามตารางมอบหมาย | Sport Scope Assignment & Cross-Sport Rejection Test (T06) | Given Event Admin มอบหมายกีฬา A ให้ Scorekeeper X When X ส่งผลกีฬา A ระบบอนุญาต แต่เมื่อส่งผลกีฬา B ระบบคืน 403 | `T06` |
| `AC-FR-36` | `FR-13.4` | Super Admin ผ่าน `PERM-EVT-01` | Super Admin เปลี่ยนสถานะงาน (`draft\|pending\|active\|suspended\|archived`) → 1) ตรวจความถูกต้องของ State Transition (`DEC-BIZ-010`) 2) อัปเดต `events.status` และบันทึก Audit Log 3) Layer 2 บังคับ Read-only (`archived`) หรือปิดการเข้าถึง (`suspended`) ทันที | วงจรชีวิตงานถูกควบคุมอย่างเป็นระบบทุก Endpoint | Event State Transition & Layer 2 Access Enforcement Test (T11) | Given งานถูกเปลี่ยนเป็น `suspended` หรือ `archived` When Public หรือ Scorekeeper ส่ง Request Then ถูกบล็อกหรือจำกัดเป็น Read-only ตาม Access Matrix ที่อนุมัติ | `T11` |
| `AC-FR-37` | `FR-14.1` | Event Admin ผ่าน `PERM-ATH-02` ในงานตนเอง | Event Admin ตั้งช่วงเวลาเปิด-ปิดรับสมัคร หรือตรวจสอบอนุมัติ/ปฏิเสธรายชื่อนักกีฬา → 1) กำหนด `registration_open_at`/`registration_close_at` 2) ตรวจเอกสาร/รูปถ่ายนักกีฬา 3) กดอนุมัติ (`is_verified=true`) หรือปฏิเสธพร้อมระบุเหตุผลและแจ้ง Team Manager (`DEC-BIZ-005`) | เฉพาะนักกีฬาที่ผ่านอนุมัติเท่านั้นที่ออก E-ID และลงสนามได้ | Registration Window Boundary & Approval/Rejection Flow Test (T02) | Given พ้นเวลา `registration_close_at` When Team Manager พยายามเพิ่ม/แก้ไขนักกีฬา Then ระบบปฏิเสธ 403 และเฉพาะนักกีฬาที่ `is_verified=true` จึงออก E-ID/เช็กอินได้ | `T02` |
| `AC-FR-38` | `FR-14.2` | Event Admin ผ่าน `PERM-TEAM-01` และมี `divisions`/`teams` ในงานแล้ว | Event Admin จัดกลุ่ม, วาง Seed หรือสร้างสายแข่ง Knockout + Bye แบบ Manual (Phase 1) → 1) กำหนด `entries.group_name` และ `seed_number` 2) สร้าง `matches` พร้อมผูก `next_match_id`, `loser_next_match_id` และ `is_bye` 3) ระบบตรวจป้องกัน Cycle และการเชื่อมข้าม Division (`DBA-29`) | Phase 1 สามารถสร้างสายแข่งและวาง Bye ใช้งานได้จริงโดยไม่ต้องรอ Phase 3 | Manual Bracket Integrity, Cycle Rejection & Bye Advancement Test (T03a) | Given Event Admin สร้างสายแข่ง 4–6 ทีมแบบ Manual พร้อม Bye When บันทึก Then ระบบตรวจไม่ให้เกิด Cycle/Cross-division และแสดง Bracket ถูกต้องใน `FR-08.1` | `T03a` |
| `AC-FR-39` | `FR-15.1` | Scorekeeper (`PERM-MAT-02`) ส่งผลแล้ว และ Event Admin (`PERM-MAT-03`) ตรวจสอบ | Scorekeeper กดส่งผล (`submitted`) และ Event Admin กดยืนยัน (`verified`) / รับรอง (`official`) → 1) บันทึก `reported_by` ตอนส่งผล 2) ตรวจกฎ Maker-Checker (`DEC-BIZ-008`) 3) บันทึก `verified_by` และเปลี่ยน `result_status` ตาม State Machine (`DEC-BIZ-007`) 4) Trigger Auto-Advance และ Notification ตามสถานะที่อนุมัติ | ผลการแข่งขันผ่านการรับรองอย่างโปร่งใสพร้อมหลักฐานผู้ส่งและผู้ยืนยัน | Result State Machine + Unauthorized Verify Negative Test (T04, T07) | Given Scorekeeper ส่งผล (`submitted`) When Event Admin กดยืนยัน (`verified`/`official`) Then ระบบบันทึก `verified_by`, Trigger Auto-Advance และบันทึก Audit Log | `T04`, `T07` |
| `AC-FR-40` | `FR-15.2` | Event Admin ผ่าน `PERM-SCH-01` / `PERM-MAT-03` | เกิดเหตุไม่ปกติหน้าสนาม (ทีมไม่มาแข่ง, ถูกตัดสิทธิ์, ยกเลิก, ฝนตกเลื่อนสนาม) → 1) เลือกประเภทข้อยกเว้น (`walkover\|forfeit\|disqualified\|cancelled\|postponed`) พร้อมระบุเหตุผล 2) หาก Walkover/DQ ใช้ Default Score/ผลต่อ Standings ตามกติการุ่น (`DEC-BIZ-004`) 3) หากเลื่อนแข่งให้ตรวจเวลาชนใหม่และส่งแจ้งเตือน (`FR-10.1`) 4) บันทึก Audit Log | เหตุการณ์พิเศษหน้าสนามถูกบันทึกและคำนวณผลต่อเนื่องอย่างถูกต้อง | Walkover, DQ, Cancellation & Rescheduling Integration Test (T28) | Given Event Admin บันทึก Walkover หรือเลื่อนเวลาแมตช์ When บันทึก Then สกอร์มาตรฐาน/การเลื่อนสาย/ตารางคะแนนปรับตามกติการุ่นกีฬาที่อนุมัติและตรวจชนเวลาใหม่ | `T28` |
| `AC-FR-41` | `FR-15.3` | Event Admin ผ่าน `PERM-DSP-02` และมีคำร้อง `disputes.status='open'` | Event Admin ตรวจสอบคำร้องทักท้วงผลและบันทึกคำตัดสิน → 1) ตรวจเหตุผลและ `dispute_attachments` 2) เลือกตัดสิน `upheld` (รับคำร้อง → เปิดทางปลดล็อกแก้ผล) หรือ `dismissed` (ยกคำร้อง → ปลดระงับเดินหน้าต่อ) พร้อม `decision_note` 3) บันทึก `reviewed_by`/`resolved_at` และแจ้ง Team Manager | คำร้องทักท้วงปิดกระบวนการพร้อมบันทึกหลักฐานครบถ้วน | Dispute End-to-End Resolution & Freeze Release Test (T26) | Given มีคำร้อง `open` อยู่บนแมตช์ When Event Admin ตัดสินพร้อม `decision_note` Then สถานะเปลี่ยนเป็น `upheld`/`dismissed`, บันทึก `resolved_at`/`reviewed_by` และปลดการระงับตามผลตัดสิน | `T26` |
| `AC-FR-42` | `FR-15.4` | มี `certificates.verify_code` ที่ออกโดยระบบ | บุคคลทั่วไปสแกน QR บน E-Certificate หรือ Event Admin สั่งเพิกถอนเกียรติบัตร → 1) หน้าสาธารณะตรวจ `verify_code` ภายใต้ Rate Limit แสดงสถานะ `VALID` หรือ `REVOKED` (พร้อมวันที่เพิกถอน) โดยเปิดเผยเฉพาะฟิลด์ที่ผ่าน PDPA Whitelist (`DEC-BIZ-014`) 2) Event Admin เพิกถอนได้เมื่อผลเปลี่ยน (`DEC-BIZ-009`) | ตรวจสอบความถูกต้องและสถานะการเพิกถอนเกียรติบัตรได้แบบ Real-Time | QR Verify Valid/Revoked + Rate Limit + PII Redaction Test (T05b) | Given เกียรติบัตรถูกเพิกถอนหลังแก้ผลย้อนหลัง When สแกน QR เดิม Then หน้า Verify แสดงสถานะ `REVOKED` ทันทีและปฏิเสธการดาวน์โหลดไฟล์เดิม | `T05b` |
| `AC-FR-43` | `FR-16.1` | Super Admin ผ่าน `PERM-PLT-01` (Platform Endpoint ไม่ผูก `event_id` เดียว) | Super Admin เปิดหน้าแดชบอร์ดสรุประดับแพลตฟอร์มหรือสั่ง Export → 1) รวบรวมสถิติทุกสถาบัน (จำนวนงานตามสถานะ, จำนวนนักกีฬา, จำนวนแมตช์) 2) แสดงผลและรองรับ Export ตามข้อกำหนด (`DEC-BIZ-013`) | Super Admin เห็นภาพรวมทั้งแพลตฟอร์มโดยไม่เปิดเผย PII เกินจำเป็น | Platform Report Aggregation & Role Isolation Test (T29) | Given Super Admin เรียก Platform Report Endpoint When ขอรายงานรวม Then คืนข้อมูลรวมทุกสถาบันถูกต้อง ส่วน Event Admin ที่เรียก Endpoint นี้ต้องได้รับ 403 | `T29` |

### 12.2 Non-Functional Acceptance Criteria (`AC-NFR-01` – `AC-NFR-14`)

| AC ID | Related Requirement ID | Preconditions | Test Steps | Expected Results | Verification Method | Pass Criteria | Related Test Case ID |
|---|---|---|---|---|---|---|---|
| `AC-NFR-01` | `NFR-01` | PWA ติดตั้งบนอุปกรณ์ iOS/Android ขนาดจอ 360px–430px | 1) เปิดหน้าผู้ชมและหน้า Scorekeeper 2) วัดขนาดปุ่ม +/- 3) ทดสอบขั้นตอนกรอกผลและติดตั้ง PWA | หน้าจอไม่ล้นแนวนอน ปุ่ม >= 44px กรอกผล <= 3 ขั้นตอน และติดตั้ง PWA ได้ | Field Usability Test + Lighthouse PWA Audit | Viewport 360–430px ผ่าน, ปุ่ม >= 44px, <= 3 ขั้นตอน (นิยามรอ `DEC-BIZ-018`) | `T04` |
| `AC-NFR-02` | `NFR-02` | ระบบรันบน Staging ภายใต้ Workload และ 4G Throttling Profile | 1) วัดเวลาโหลดหน้าหลัก 4G 2) ยิง REST API 3) ส่งผลคะแนนและวัด Latency ถึงหน้าผู้ชม 4) อัปโหลดรูป WebP | เวลาโหลด <= 2s, API <= 500ms, Real-Time <= 1s, WebP <= 2MB | Chrome DevTools/Lighthouse 4G + Automated Load Test | ผ่านเกณฑ์ Confirmed ทั้ง 4 ค่า (Percentile/Load เป้าหมายรอ `DEC-BIZ-016`) | `T04`, `T30` |
| `AC-NFR-03` | `NFR-03` | มีผู้ใช้งานครบ 5 บทบาทและอย่างน้อย 2 งานกีฬา (Event A, Event B) | 1) ทดสอบ Cross-Tenant IDOR, Cross-Sport, Account Escalation 2) ทดสอบ XSS บน CMS 3) ทดสอบ Brute-Force/Token | ปฏิเสธการเข้าถึงผิดสิทธิ์ 100% และ Sanitize XSS สมบูรณ์ | Automated Security Suite + OWASP ASVS Check | 0 Cross-Tenant/Unauthorized Success; Security Controls ผ่านตาม `DEC-SEC-001..006` | `T06` |
| `AC-NFR-04` | `NFR-04` | Scorekeeper ล็อกอินและโหลดรายการแมตช์ใน PWA แล้ว | 1) ปิดอินเทอร์เน็ตและส่งผลซ้ำ 2) เปิดเน็ตให้ Sync 3) จำลอง DB Error กลาง Transaction ยืนยันผล | ข้อมูลซิงค์ครบไม่ซ้ำและ Transaction ที่ล้มเหลว Rollback 100% | Offline Fault Injection + ACID Rollback Drill | 0 Duplicate / 0 Lost Score; 100% Rollback เมื่อ Error กลาง Transaction | `T05a`, `T07`, `T10` |
| `AC-NFR-05` | `NFR-05` | Event Admin ตั้งค่าสีธีมหลายเฉด (อ่อน/เข้ม) ใน Theme Studio | 1) เปลี่ยนสีธีมหลัก/รอง/สีทีม 2) ตรวจ Contrast Ratio ด้วย WAVE/Lighthouse 3) ตรวจสถานะแมตช์ | Auto-Contrast ปรับสีตัวอักษรขาว/ดำอัตโนมัติและมีข้อความ/ไอคอนคู่สีทุกสถานะ | Lighthouse Accessibility Audit + WAVE | Contrast >= 4.5:1 ทุกปุ่ม/ป้ายสถานะ (ระดับ WCAG รอ `DEC-BIZ-018`) | `T09` |
| `AC-NFR-06` | `NFR-06` | Staging รองรับ Load Generator จำลองผู้ใช้หลายสถาบันพร้อมกัน | 1) เปิด >= 100 concurrent WS/SSE ต่อแมตช์ 2) ตรวจ Latency และ PostgreSQL Query Plan | การสื่อสารเสถียรไม่มี Connection Drop และ Query ไม่ทำ Full Table Scan | WebSocket/SSE Stress Test + `EXPLAIN ANALYZE` | >= 100 concurrent connections/แมตช์ ภายใต้ Latency <= 1s (Peak รวมรอ `DEC-BIZ-016`) | `T30` |
| `AC-NFR-07` | `NFR-07` | เครื่องเปล่าตาม Baseline Environment Spec (`TBD` — `NFRA-09`) | 1) ตั้งค่า `.env` 2) รัน Docker Compose 3) รัน Migration + Seed Script และจับเวลาจนระบบพร้อมใช้ | ระบบทำงานครบและเข้าใช้งานได้ตาม Smoke Test | Clean-Machine Deployment Drill | ติดตั้งเสร็จสมบูรณ์ใน <= 15 นาที (Core Confirmed; Baseline Env Spec รอปิด `NFRA-09`) | `T08` |
| `AC-NFR-08` | `NFR-08` | ระบบเชื่อมต่อ Monitoring และ Synthetic Health Checks | 1) เฝ้าระวัง Uptime ตลอดช่วงเวลาแข่งขันจำลอง 2) ตรวจ Policy ห้าม Maintenance ระหว่างแข่ง | ระบบตอบสนอง `/healthz` และ `/readyz` 200 OK ต่อเนื่อง | Uptime Monitoring Report + Health Probe Check | Uptime >= ค่าเป้าหมายที่อนุมัติ (`TBD` — `DEC-BIZ-017`) และ 0 Planned Downtime ระหว่างแข่ง | `T30` |
| `AC-NFR-09` | `NFR-09` | มี Automated Daily Backup ทำงานและมี Staging Server เปล่า | 1) จำลองข้อมูลเสียหาย 2) กู้คืน Backup บน Staging 3) ตรวจความครบถ้วนผลแข่งและ `audit_logs` | กู้คืนระบบสำเร็จข้อมูลผลแข่งและ Audit Log ครบ 100% | Scheduled Restore Drill + Integrity Reconciliation | มี Backup รายวัน (Confirmed) และกู้คืนผ่านค่า RPO/RTO ที่อนุมัติ (`TBD` — `DEC-BIZ-017`) | `T30` |
| `AC-NFR-10` | `NFR-10` | มีข้อมูลนักกีฬาและเกียรติบัตรพร้อมกำหนด Retention Policy (`DEC-BIZ-014`) | 1) ตรวจ JSON Payload ของทุก Public API 2) ตรวจหน้า Verify E-Cert 3) รัน Purge/Anonymize Job | Public API ไม่คืน `student_code`; Purge Job ล้าง PII โดยไม่กระทบยอดเหรียญ | Public Payload Audit + Retention Purge Job Test | 0 PII Leakage นอก Whitelist และยอดเหรียญหลัง Anonymize ตรงเดิม 100% | `T05b`, `T30` |
| `AC-NFR-11` | `NFR-11` | Monitoring Stack และ Alerting Channel เชื่อมต่อแล้ว | 1) จำลอง DB Disconnect และ 5xx Error Spike 2) ตรวจสอบ JSON Logs และ Alert Notification | ระบบส่ง Alert ภายในเวลาที่กำหนด และไม่มี Secret/Password/PII ใน Log | Alert Simulation Drill + Log Redaction Inspection | Alert ทำงานภายใน SLA (`TBD` — `DEC-TECH-006`) และ 0 Secret/PII Leak ใน Log | `T30` |
| `AC-NFR-12` | `NFR-12` | เตรียมชุดอุปกรณ์ทดสอบตาม Supported OS/Browser Matrix (`DEC-BIZ-018`) | 1) ทดสอบ QR Scan, Offline Queue, Live Score และ OBS Overlay บนทุกเครื่อง/เบราว์เซอร์ | ฟังก์ชันหลักทำงานครบถ้วนไม่มี Blocking UI Defect | Physical Device & Cross-Browser Matrix Testing | ผ่าน 100% บนอุปกรณ์/เบราว์เซอร์ที่อนุมัติใน Device Matrix (`TBD`) | `T04`, `T10` |
| `AC-NFR-13` | `NFR-13` | Repository เชื่อมต่อ CI/CD Pipeline และมี OpenAPI 3.1 Spec | 1) รัน CI Lint/Typecheck/Unit/Integration Test 2) ตรวจสอบ OpenAPI ตรงกับ Route จริง | CI ผ่านทั้งหมด 0 Errors และ Coverage ถึงเกณฑ์ | CI/CD Pipeline Gate & OpenAPI Review | 0 Lint/Typecheck Error, OpenAPI ครบทุก Endpoint, Coverage >= `TBD` (`DEC-TECH-006`) | `CI Gate` |
| `AC-NFR-14` | `NFR-14` | เชื่อมต่อ Sandbox LINE Messaging API & Web Push + ตั้งค่า Timezone | 1) จำลอง API Timeout/Retry 2) ตรวจสอบการแสดงวันเวลาและ พ.ศ./ค.ศ. บนตาราง/เกียรติบัตร | ระบบไม่ส่งข้อความซ้ำเมื่อ Retry และแสดงวันเวลาตรงเขตเวลาที่อนุมัติ | External Integration Fault Test & Localization Check | 0 Duplicate Push/LINE (`dedup_key`) และวันเวลาตรงตาม `DEC-BIZ-018`/`DEC-TECH-004` | `T25` |

### 12.3 Sports Business Rules & Data Integrity Rules Acceptance Criteria (`AC-BR-01` – `AC-BR-12`)

| AC ID | Related Requirement ID | Preconditions | Test Steps | Expected Results | Verification Method | Pass Criteria | Related Test Case ID |
|---|---|---|---|---|---|---|---|
| `AC-BR-01` | `RULE-01` | มีงาน Event A และ Event B ในฐานข้อมูลเดียวกัน | 1) ส่ง Object ID ของ Event B ใต้ `/api/v1/e/event-a/...` 2) ทดลอง INSERT FK ข้าม `event_id` ใน DB | API ปฏิเสธ 403/404 และ DB ปฏิเสธด้วย Composite FK/RLS Violation | Cross-Tenant IDOR & DB Constraint Test | ปฏิเสธข้าม Tenant 100% ทั้ง API และ DB (ตาม Option ที่อนุมัติใน `DEC-DB-001`) | `T06` |
| `AC-BR-02` | `RULE-02` | มีผลแมตช์ใน `match_entries` และอันดับใน `placements` (รวมอันดับ 3 ร่วม) | 1) แก้ไขผลแมตช์และอันดับ 2) เปรียบเทียบตารางเหรียญ/ตารางคะแนนที่แสดงกับ SQL Aggregate ตรงจาก DB | ตัวเลขตรงกับ `placements` และ `match_entries` ทันที ไม่มีคอลัมน์ยอดรวมค้างใน `teams` | Aggregate Reconciliation & Cache Invalidation Test | ตรงกับ DB 100% (0 Discrepancy) — **CONFIRMED** | `T05a`, `T21` |
| `AC-BR-03` | `RULE-03` | แมตช์รอบรองมี `next_match_id` (รอบชิง) สถานะ `in_progress` หรือ `completed` | 1) Scorekeeper พยายามแก้ผลรอบรอง 2) Event Admin ปลดล็อกโดยไม่ใส่ `reason` 3) Event Admin ปลดล็อกพร้อม `reason` | Scorekeeper ได้ 403; ไม่มี `reason` ได้ 422; ปลดล็อกสำเร็จบันทึก `audit_logs` และทำตาม Cascade Policy | Bracket Lock/Unlock & Cascade ACID Test | บล็อก Scorekeeper 100% และปฏิบัติตาม `DEC-BIZ-009` ใน Transaction เดียว | `T07` |
| `AC-BR-04` | `RULE-04` | Scorekeeper ออฟไลน์และมี Scorekeeper คนที่ 2 แก้แมตช์เดียวกันออนไลน์ | 1) ส่ง `client_request_id` เดิมซ้ำ 2 ครั้ง 2) ส่ง PATCH ด้วย `version` เก่ากว่าบน Server | Request ซ้ำคืนผลเดิมไม่สร้างแถวเบิ้ล; `version` เก่าคืน `409 Conflict` พร้อม Server State ล่าสุด | Offline Replay & Concurrent Patch Test | 0 Duplicate Score และ 0 Lost Update (`DEC-TECH-003`) | `T10` |
| `AC-BR-05` | `BR-001` | งานกีฬาเปลี่ยนสถานะเป็น `archived` และอีกงานเป็น `suspended` | 1) Event Admin/Scorekeeper พยายามแก้ข้อมูลในงาน `archived` 2) Public เข้าชมงาน `suspended` | ปฏิเสธการเขียน 403/409 ในงาน `archived` และปิดหน้าสาธารณะงาน `suspended` | Event State Transition & Access Matrix Test | สอดคล้อง Access Matrix §3.5.2 100% (`DEC-BIZ-010`) | `T11` |
| `AC-BR-06` | `BR-002` | มีรุ่นวอลเลย์บอล (`sets_bo5`) และรุ่นวิ่ง 100 ม. (`time_low`) ในงานเดียวกัน | 1) กรอกผลเซตและเวลาแข่ง 2) ทดลองกรอกค่าผิดรูปแบบ (เช่น คะแนนติดลบ) | ตัดสินผู้ชนะถูกตามทิศทางของแต่ละรุ่น และคืน 422 เมื่อสกอร์ผิดกติการุ่น | Multi-Sport Score Validation & Winner Test | ตัดสินผู้ชนะถูก 100% ทั้งสองชนิดกีฬา (`DEC-BIZ-001`, `DEC-BIZ-002`) | `T16`, `T20` |
| `AC-BR-07` | `BR-003` | รุ่น Round Robin / Group มี 3 ทีมคะแนนเท่ากันในกลุ่ม A | 1) บันทึกผลครบทุกคู่ในกลุ่ม 2) ตรวจลำดับตารางคะแนนและทีมที่เลื่อนเข้าไขว้สาย Knockout | เรียงอันดับตามลำดับ Tie-Breaker ของรุ่นและส่งทีมเข้าไขว้สายถูกคู่ (หรือแจ้ง `TIE_RESOLUTION_REQUIRED`) | Multi-Way Tie-Breaker & Qualification Test | ลำดับอันดับและการไขว้สายตรงกติกาที่อนุมัติ (`DEC-BIZ-003`) | `T21` |
| `AC-BR-08` | `BR-004` | มีแมตช์ Knockout เสมอเวลาปกติ, เคส Walkover, และรุ่นที่ใช้ `third_place_rule='shared'` | 1) พยายามส่ง `outcome='draw'` ใน KO 2) บันทึก Walkover 3) สรุปเหรียญอันดับ 3 ร่วม | ปฏิเสธ `draw` (422), บันทึก Default Score สำหรับ Walkover และออกเหรียญทองแดง 2 ทีมได้ | Exception Handling, KO Draw & Medal Test | ผ่านครบทั้ง KO Draw, Walkover/DQ และ Medal Ordering (`DEC-BIZ-004`) | `T05a`, `T28` |
| `AC-BR-09` | `BR-005` | กำหนด `registration_close_at` และ `max_athletes_per_team` เรียบร้อยแล้ว | 1) ลงทะเบียนเกินโควตา 2) ลงชื่อซ้ำข้ามทีม 3) ลงทะเบียนหลังปิดรับ 4) เช็กอินนักกีฬา `is_verified=false` | ระบบปฏิเสธทั้ง 4 เคสด้วยรหัส 403/409 พร้อมเหตุผลชัดเจน | Registration Boundary, Quota & Eligibility Test | ปฏิเสธเงื่อนไขผิดกฎ 100% (`DEC-BIZ-005`, `DEC-DB-004`) | `T02` |
| `AC-BR-10` | `BR-006` | มีสนาม 1 และทีม A ที่มีแมตช์เวลา 10:00–11:00 อยู่แล้ว | 1) สร้างหรือเลื่อนแมตช์อื่นให้ทับเวลา 10:30–11:30 บนสนาม 1 หรือทีม A 2) ทดลองเปลี่ยนสถานะข้ามขั้นตอน | ตรวจจับการชนและคืน 409 Conflict พร้อมระบุแมตช์ที่ชน | Schedule Overlap & State Transition Test | จับชนเวลาสนามและทีมได้ 100% (`DEC-BIZ-006`) | `T03a`, `T28` |
| `AC-BR-11` | `BR-007` | รอบรองและรอบชิงจบแล้วและออก E-Certificate สถานะ `active` แล้ว | 1) Event Admin ปลดล็อกแก้ผู้ชนะรอบรองพร้อม `reason` 2) ตรวจแมตช์รอบชิง เหรียญ เกียรติบัตร และ `audit_logs` | Cascade ปรับสาย/เหรียญสอดคล้อง เกียรติบัตรเดิมเปลี่ยนเป็น `revoked` และบันทึก `reason` ใน Transaction เดียว | Bracket Unlock Cascade & Cert Revocation ACID Test | 0 Data Inconsistency หลัง Unlock Cascade (`DEC-BIZ-007`, `DEC-BIZ-009`) | `T05b`, `T07` |
| `AC-BR-12` | `BR-008` | แมตช์สถานะ `submitted` และ Team Manager เป็นคู่แข่งในแมตช์ | 1) Team Manager ยื่น Dispute 2) พยายาม Auto-Advance/ออก E-Cert ระหว่าง `open` 3) Event Admin ตัดสิน | ระบบระงับ Auto-Advance/E-Cert ระหว่าง `open` และปลดระงับเมื่อบันทึกคำตัดสินพร้อม `decision_note` | Dispute Freeze & Resolution Test | ระงับได้ 100% ระหว่างข้อพิพาทและบันทึก `reviewed_by`/`resolved_at` ครบ (`DEC-BIZ-011`) | `T26` |

### 12.4 Security, Data, Interface & Error Handling Acceptance Criteria (`AC-SEC-*`, `AC-DAT-*`, `AC-IF-*`, `AC-ERR-*` — 28 Items)

| AC ID | Related Requirement ID | Preconditions | Test Steps | Expected Results | Verification Method | Pass Criteria | Related Test Case ID |
|---|---|---|---|---|---|---|---|
| `AC-SEC-01` | `SRS-AUTH-01` | ผู้ใช้ล็อกอินได้รับ Access Token และ Refresh Cookie | 1) รอ Access Token หมดอายุ 2) สั่ง Logout 3) ทดลองนำ Refresh Token เก่าที่ถูก Rotate แล้วมาใช้ซ้ำ | Token หมดอายุคืน 401; Logout บล็อก Refresh ทันที; Reuse เพิกถอนทั้ง Family | Auth Token Lifecycle & Reuse Security Test | ผ่านครบทั้ง 3 เคส (`DEC-SEC-003`) | `T06` |
| `AC-SEC-02` | `SRS-AUTH-02` | ผู้ใช้ถือ Access Token ที่ยังไม่หมดอายุ | 1) ปิด `users.is_active=false` หรือ `event_memberships.is_active=false` 2) ส่ง API Request ทันที | Request ถัดไปถูกปฏิเสธ 401/403 ทันทีโดยไม่รอ JWT หมดอายุ | Immediate Account Revocation Negative Test | ตัดสิทธิ์ทันที 100% (`DEC-SEC-003`) | `T06` |
| `AC-SEC-03` | `SRS-AUTH-03` | มีบัญชีผู้ใช้ทั่วไปและบัญชี Super Admin | 1) ยิง Login รหัสผิดเกินเกณฑ์ 2) Super Admin ล็อกอินโดยไม่กรอก MFA TOTP | คืน 429/423 เมื่อเดารหัสเกินเกณฑ์; ปฏิเสธ Super Admin ที่ไม่ผ่าน MFA | Brute-Force Lockout & MFA Negative Test | Lockout และ MFA ทำงาน 100% (`DEC-SEC-004`) | `T06` |
| `AC-SEC-04` | `SRS-AUTH-04` | สร้าง OBS Token, E-ID Token, Venue QR และ Verify Code | 1) ตรวจความสุ่ม/UNIQUE 2) สั่ง Rotate Token 3) ยิง Public Verify เกิน Rate Limit | Token เดิมใช้ไม่ได้หลัง Rotate; เกิน Rate Limit คืน 429 | Token Entropy, Rotation & Rate Limit Test | UNIQUE 100%, Rotate มีผลทันที, Rate Limit คืน 429 (`DEC-SEC-005`) | `T04`, `T05b` |
| `AC-SEC-05` | `SRS-AUTHZ-01` | ผู้ใช้ X มี Membership ทั้งใน Event A และ Event B | Event Admin งาน A ส่ง Request แก้รหัสผ่าน/อีเมล หรือปิด `users.is_active` ของผู้ใช้ X | ปฏิเสธ 403 100% และอนุญาตเฉพาะปิด `event_memberships.is_active` ในงาน A | Cross-Tenant Account Escalation Negative Test | 0 Cross-Tenant Account Impact (`DEC-SEC-001` CRITICAL) | `T06` |
| `AC-SEC-06` | `SRS-AUTHZ-02` | Super Admin เข้าถึงข้อมูลผลแข่งใน Event A | Super Admin พยายามแก้ไขผลแข่งโดยไม่ระบุ Break-Glass Reason (ตามนโยบายที่อนุมัติ) | ปฏิเสธหรือบังคับระบุ `reason` + บันทึก `audit_logs` + แจ้ง Event Admin | Super Admin Scope & Break-Glass Audit Test | ปฏิบัติตาม Option ที่อนุมัติใน `DEC-SEC-002` 100% | `T06` |
| `AC-SEC-07` | `SRS-AUTHZ-03` | มี Match ID ของ Event B อยู่ในระบบ | ส่ง `PATCH /api/v1/e/event-a/matches/{match_b_id}` ด้วย Token Event Admin งาน A | Layer 4.5 `verifyObjectTenant` ปฏิเสธ 403/404 และบันทึก Security Event | Object-Level Cross-Tenant IDOR Test | ปฏิเสธ Cross-Tenant IDOR 100% (`DEC-SEC-006`, `DEC-DB-001`) | `T06` |
| `AC-SEC-08` | `SRS-AUTHZ-04` | Team Manager ถือสิทธิ์ `PERM-DSP-01`, `PERM-CRT-01` และผู้ใช้ทั่วไปถือ `PERM-ACC-01` | 1) Team Manager ยื่น Dispute ทีมตนและโหลด E-Cert ทีมตน 2) ทดลอง Approve นักกีฬาหรือยื่น Dispute ทีมอื่น | อนุญาตเฉพาะรายการใน Scope ทีมตน และปฏิเสธ 403 เมื่อออกนอกขอบเขต | RBAC Guard Conflict Resolution Test | ปิด Conflict `RBA-02`, `RBA-03`, `RBA-04` 100% | `T06`, `T26` |
| `AC-SEC-09` | `SRS-AUTHZ-05` | Event อยู่ในสถานะ `draft`, `suspended` และ `archived` | ทดสอบการอ่าน/เขียนของทุก Role 5 บทบาทในแต่ละสถานะงาน | สิทธิ์อ่าน/เขียนตรงตามตาราง §3.5.2 ทุกช่อง | Event Lifecycle Access Matrix Test | 100% Matrix Compliance (`DEC-BIZ-010`) | `T11` |
| `AC-DAT-01` | `SRS-DATA-01` | Schema ฐานข้อมูลถูก Migrate ตาม Option ที่อนุมัติใน `DEC-DB-001` | รัน SQL INSERT/UPDATE ผูก `division_id`/`entry_id`/`match_id` ข้าม `event_id` โดยตรง | PostgreSQL Engine ปฏิเสธด้วย FK/RLS Violation 100% | Direct SQL Cross-Tenant Constraint Test | 0 Cross-Tenant Row Accepted (`DEC-DB-001` CRITICAL) | `T06` |
| `AC-DAT-02` | `SRS-DATA-02` | DDL Migrations ทั้ง 25 ตารางรันเสร็จบน PostgreSQL 16 | 1) ตรวจ Data Types/Nullability/Defaults 2) รัน `EXPLAIN ANALYZE` บน Join หลัก 3) ใส่ `color_hex`/`lat` ผิด | ไม่มี Sequential Scan บน FK Join หลัก และ CHECK ปฏิเสธค่าผิดรูปแบบ | DDL Lint, Constraint Negative & Query Plan Audit | ผ่านครบ PK Standard, 6+ CHECK/UNIQUE และ 9+ FK Indexes (`DEC-DB-002`) | `T30` |
| `AC-DAT-03` | `SRS-DATA-03` | มี Team/Sport/Venue ที่มีประวัติแมตช์และการบันทึกผลแล้ว | พยายามสั่ง Hard `DELETE` บนระเบียน Master Data ที่มีประวัติแมตช์ | PostgreSQL ปฏิเสธด้วย `ON DELETE RESTRICT` ไม่ทำให้ประวัติผลแข่งหรือ Audit Log หาย | Referential Integrity Delete Negative Test | 0 Orphaned/Lost Historical Records (`DEC-DB-003`) | `T30` |
| `AC-DAT-04` | `SRS-DATA-04` | งานกีฬาสัมพันธ์มี 2 มหาวิทยาลัยที่มี `student_code` ตรงกัน | 1) ลงทะเบียนนักศึกษา 2 สถาบันที่รหัสตรงกัน 2) ส่ง JSONB ผิด Schema 3) อัปโหลดไฟล์ SVG ปลอมเป็น PNG | ลงทะเบียนต่างสถาบันได้ไม่ชนกัน; JSONB และไฟล์ปลอมถูกปฏิเสธ 422 | Multi-Institution Registration & Validation Fuzz Test | ผ่านครบ JSONB Schema, Multi-Institution ID และ Upload Magic Bytes (`DEC-DB-004`, `DEC-TECH-005`) | `T02` |
| `AC-DAT-05` | `SRS-DATA-05` | Application DB Role เชื่อมต่อ PostgreSQL และมี Job Anonymize PII | 1) พยายามรัน `UPDATE`/`DELETE` บน `audit_logs` ด้วย App Role 2) รัน Anonymize Job แล้วตรวจตารางเหรียญ | DB ปฏิเสธ `UPDATE`/`DELETE` บน `audit_logs` และยอดเหรียญหลัง Anonymize คงเดิม 100% | Append-Only DB Privilege & Privacy Purge Test | 0 Audit Mutation และ 0 Medal Discrepancy (`DEC-BIZ-014`) | `T07`, `T30` |
| `AC-DAT-06` | `SRS-DATA-06` | เครื่องเปล่าพร้อม Docker และ Migration/Seed Scripts | รัน Migration + Seed Script 2 รอบต่อเนื่องกัน (Idempotency) และจับเวลาการติดตั้ง | รันซ้ำไม่ Error ไม่มี Seed ซ้ำ และติดตั้งเสร็จภายใน <= 15 นาที | Clean-Machine Migration Idempotency Drill | 0 Migration Error และผ่านเกณฑ์ `<= 15 นาที` (`NFR-07`) | `T08` |
| `AC-IF-01` | `SRS-IF-UI-01..05` | ตั้งค่าธีมงานกีฬา, OBS Token, Venue QR และ Verify Code แล้ว | ทดสอบหน้า Mobile Spectator, Scorekeeper PWA, Admin Back-Office, OBS Overlay และ QR Landing | Mobile 360–430px ผ่าน, ปุ่ม >= 44px, OBS โปร่งใส <= 1s, Verify แสดง VALID/REVOKED ตาม PDPA | UI Responsive, OBS & Public QR Integration Test | ผ่านครบทั้ง 5 UI Surfaces (`T01`, `T04`, `T05b`, `T09`, `T18`) | `T01`, `T04`, `T05b`, `T09`, `T18` |
| `AC-IF-02` | `SRS-IF-SW-01..04` | เชื่อมต่อ PostgreSQL 16, Redis 7+, R2/S3 และ PDF/Excel Engine | ทดสอบ Query/Cache Invalidation, Upload/Download WebP และสร้าง PDF/Excel ภาษาไทย | Cache Invalidate ทันที, รูปบีบอัด WebP <= 2MB, PDF ภาษาไทยไม่เพี้ยน | Software Component Integration Suite | ผ่านครบ 4 Software Interfaces (`T04`, `T05b`, `T27`) | `T04`, `T05b`, `T27` |
| `AC-IF-03` | `SRS-IF-API-01..05` | Backend API และ `/healthz`, `/readyz` ทำงานบน Staging | ทดสอบ REST Route Prefix, Auth Endpoints, Idempotent Score API, Error Envelope และ Health Probes | Standard Error Envelope 0 Stack Trace, `/readyz` คืน 503 เมื่อ DB ล่ม | API Contract & OpenAPI Conformance Test | ผ่าน OpenAPI Contract 100% (`T06`, `T10`) | `T06`, `T10` |
| `AC-IF-04` | `SRS-IF-COM-01..03` | เปิด HTTPS/TLS, Real-Time Stream (WS/SSE) และ PWA Offline Storage | 1) ทดสอบ Redirect HTTP→HTTPS 2) จำลองเน็ตหลุดแล้ว Reconnect 3) Sync คิว IndexedDB | HTTPS บังคับ 100%, Reconnect ทำ State Resync ครบ, คิวออฟไลน์ซิงค์ไม่ซ้ำ | Transport Security, Stream Reconnect & Offline Sync Test | Latency <= 1s และ 0 Dropped State (`DEC-TECH-002/003`) | `T04`, `T10`, `T30` |
| `AC-IF-05` | `SRS-IF-INT-01..02` | เชื่อมต่อ LINE Messaging API Sandbox และ Web Push VAPID | ส่งแจ้งเตือนก่อนแข่ง 15 นาทีและจำลอง Provider Timeout/Retry | ส่งถึงปลายทางและไม่มีข้อความซ้ำ (`notification_logs.dedup_key`); ไม่มีการเรียก LINE Notify | Notification Delivery & Dedup Integration Test | 0 Duplicate Notification และ 0 LINE Notify Call (`DEC-TECH-004`) | `T25` |
| `AC-IF-06` | `SRS-IF-INT-03` | บันทึกพิกัด `map_lat`/`map_lng` หรือภาพแผนที่สนามใน `venues` | เปิดหน้าแผนที่สนามสาธารณะและสแกน Venue QR บนมือถือ | แสดงตำแหน่ง/แผนที่สนามและตารางแมตช์ของสนามนั้นถูกต้อง | Venue Map & QR Integration Test | แสดงพิกัด/แผนที่ถูกต้องไม่ Error (`DEC-BIZ-013`, `DEC-BIZ-015`) | `T18` |
| `AC-IF-07` | `SRS-IF-INT-04` | ตั้งค่า Email/SMTP Provider สำหรับส่ง One-Time Activation/Reset Link | เชิญเจ้าหน้าที่ใหม่หรือกดลืมรหัสผ่านแล้วใช้ลิงก์ตั้งรหัสผ่านใหม่ | ได้รับลิงก์แบบใช้ครั้งเดียว หมดอายุตามกำหนด และลิงก์เดิมใช้ซ้ำไม่ได้ | Email Activation & Password Reset E2E Test | 100% Single-Use Token Enforcement (`DEC-SEC-001`, `DEC-SEC-004`) | `T06` |
| `AC-ERR-01` | `SRS-ERR-01..02` | API เปิดใช้งาน Validation และ Overlap/Duplicate Detection | ส่ง Input ผิด Schema/ไฟล์ปลอม (422) และส่งลงทะเบียนซ้ำ/ตารางชนเวลา (409) | คืน 422/409 พร้อม Standard Error Envelope ระบุฟิลด์และระเบียนที่ชนชัดเจน | API Negative Validation & Conflict Suite | 0 Partial Write และ Error Code ตรงมาตรฐาน | `T02`, `T03a` |
| `AC-ERR-02` | `SRS-ERR-03..04` | มี Token หมดอายุ, บัญชีถูกระงับ และ Object ID ข้าม Tenant | ยิง Request ผิดสิทธิ์ทั้ง 401 และ 403/404 | ปฏิเสธตรง Status Code โดยไม่รั่วข้อมูลภายในและบันทึก Security Audit Event | Auth/AuthZ & IDOR Error Handling Test | 100% Safe Rejection + Audit Event Logged | `T06` |
| `AC-ERR-03` | `SRS-ERR-05..06` | ยิง Concurrent Score Update และ Quota Registration พร้อมกัน 2 Threads | ส่งคำขอพร้อมกันด้วย `version` เดียวกันและโควตาที่เหลือ 1 ที่นั่ง | สำเร็จ 1 คำขอ อีกคำขอคืน `409 Conflict` ไม่เกิด Oversubscription หรือ Lost Update | Concurrency & Race Condition Stress Test | 0 Race Condition Anomaly (`DEC-TECH-003`) | `T10` |
| `AC-ERR-04` | `SRS-ERR-07..08` | จำลอง DB Fault ระหว่าง Cascade Transaction และส่ง State Transition ข้ามขั้น | 1) Trigger Error กลาง Transaction 2) ส่งคำขอเปลี่ยนสถานะผิดกฎหรือลบ Master Data | Rollback 100% ไม่มีข้อมูลค้างครึ่งกลาง และคืน 409 สำหรับ Invalid Transition | Fault Injection & State Machine Negative Test | 100% ACID Atomicity (`DEC-BIZ-009`, `DEC-DB-003`) | `T05a`, `T07` |
| `AC-ERR-05` | `SRS-ERR-09..10` | จำลอง LINE API 500/429, R2/S3 Timeout และ PDF Generation Error | สั่งส่งแจ้งเตือน, อัปโหลดรูป และออก E-Cert ขณะ External Provider ขัดข้อง | ไม่บล็อกการบันทึกผลแข่งหลัก, บันทึก `provider_error`, รองรับ Retry ไม่ซ้ำ | External Dependency Fault Injection Test | Core Match Flow ไม่ล่ม และ Retry ทำงานปลอดภัย | `T25` |
| `AC-ERR-06` | `SRS-ERR-11..12` | Scorekeeper ออฟไลน์จน Access Token หมดอายุ และจำลอง WS Disconnect | 1) ต่อเน็ตกลับเมื่อ Token หมดอายุ 2) ตัด WS แล้วต่อใหม่ระหว่างคะแนนเปลี่ยน | แจ้ง Re-Auth โดยไม่ลบคิว IndexedDB; WS Reconnect ดึง State Snapshot ล่าสุดครบ | Offline Auth Recovery & Stream Resync Test | 0 Lost Offline Queue และ 100% State Consistency | `T04`, `T10`, `T30` |

### 12.5 Master Test Scenarios Catalogue (`T01` – `T30`)

#### 12.5.1 Original 10 Core Test Cases (`NFR!A14:D23` — Preserved Verbatim)

| Test ID | Origin | Original Test Scenario (`NFR!B`) | Original Expected Result (`NFR!C`) | Original Ref (`NFR!D`) |
|---|---|---|---|---|
| `T01` | Original (`NFR!A14`) | เปลี่ยนธีมสี โลโก้ และคำเรียกทีม พร้อมสลับดู 2 สถาบัน (/e/npru vs /e/pcnk) | แสดงผลแยกสีและข้อมูลถูกต้องทันทีโดยไม่แก้โค้ด | `FR-01.2` |
| `T02` | Original (`NFR!A15`) | Team Manager ลงทะเบียนนักกีฬาและส่งทีมลงหลายกีฬา | กันชื่อซ้ำข้ามทีม/เกินโควตา และออกบัตร E-ID QR สำเร็จ | `FR-04.2, FR-04.3` |
| `T03` | Original (`NFR!A16`) | จัดตารางอัตโนมัติ (4–6 ทีม) และตรวจชนตารางเวลา/สนาม | ไม่มีคู่ชนเวลาและวาง Bye ถูกต้อง | `FR-05.2, FR-05.3` |
| `T04` | Original (`NFR!A17`) | Scorekeeper สแกน QR เช็กอินนักกีฬาและกรอกผลผ่านมือถือ | อัปเดตหน้าเว็บผู้ชมและ OBS Overlay แบบ Real-Time <= 1 วินาที | `FR-06.1, FR-07.1, FR-07.2` |
| `T05` | Original (`NFR!A18`) | ยืนยันผล Knockout และบันทึกอันดับ 3 ร่วม | เลื่อนผู้ชนะอัตโนมัติและคำนวณตารางเหรียญ + E-Certificate ถูกต้อง | `FR-08.1, FR-08.3, FR-08.4` |
| `T06` | Original (`NFR!A19`) | ทดสอบความปลอดภัยข้ามบทบาทและข้ามสถาบัน (Cross-Tenant IDOR) | Event Admin งาน A แก้งาน B ไม่ได้, Scorekeeper แก้ข้ามกีฬาไม่ได้ | `NFR-03` |
| `T07` | Original (`NFR!A20`) | แก้ผลย้อนหลังหลังรอบถัดไปเริ่มแข่งแล้ว + ตรวจ Audit Log | บล็อก Scorekeeper และบันทึกประวัติการแก้เมื่อ Event Admin ปลดล็อก | `FR-08.1, FR-11.1` |
| `T08` | Original (`NFR!A21`) | ทดลองติดตั้งระบบบนเครื่องเปล่าตามคู่มือติดตั้ง (Docker/Manual) | ใช้งานได้ครบใน <= 15 นาที | `NFR-07, A-D04` |
| `T09` | Original (`NFR!A22`) | สมัครเปิดงานสถาบันใหม่และทดสอบ Auto-Contrast สีธีม | ตัวอักษรอ่านออกชัดเจนทุกปุ่มผ่าน Contrast >= 4.5:1 | `FR-01.3, NFR-05` |
| `T10` | Original (`NFR!A23`) | จำลองปิดอินเทอร์เน็ตขณะ Scorekeeper กดส่งผล แล้วเปิดเน็ตใหม่ | ข้อมูลเก็บใน Offline Queue และซิงค์อัปเดตสำเร็จเมื่อต่อเน็ต | `FR-06.3, NFR-04` |

#### 12.5.2 Proposed Test Case Splits & Expanded Scenarios (`T03a/b`, `T05a/b`, `T11`–`T30` — `PROPOSED`)

| Test ID | Scope / Remediation Note (`06_Updated_Cross_Domain_Traceability.md`) | Target Requirements | Status |
|---|---|---|---|
| `T03a` / `T03b` | แยก `T03` ออกเป็น (a) Conflict Detection & Manual Bracket (Phase 1) และ (b) Auto-Scheduler (Phase 3) เพื่อแก้ Phase Dependency (`XDA-01`) | `FR-05.2`, `FR-14.2` / `FR-05.3` | **PROPOSED** |
| `T05a` / `T05b` | แยก `T05` ออกเป็น (a) Knockout + Shared 3rd + Medal Tally (Phase 1) และ (b) E-Certificate + Revocation + PDPA Verify (Phase 3) | `FR-08.1`, `FR-08.3` / `FR-08.4`, `FR-15.4`, `NFR-10` | **PROPOSED** |
| `T11`–`T29` | เพิ่ม 19 Test Scenarios ครอบคลุม 18 Original FRs ที่เดิมไม่มี Test Case (`XDA-03`) และ Proposed FRs ใหม่ (`FR-13.4`, `FR-15.2`, `FR-15.3`, `FR-16.1`) | `FR-01.1`, `02.1..02.3`, `03.1..03.2`, `04.1`, `05.1`, `05.4`, `06.2`, `08.2`, `09.1..09.3`, `10.1`, `11.2`, `12.2`, `13.4`, `15.2`, `15.3`, `16.1` | **PROPOSED** |
| `T30` | Scalability, Capacity, Availability, Backup Restore Drill, PDPA Retention Purge & Observability Suite | `NFR-02`, `NFR-06`, `NFR-08`–`NFR-11`, `SRS-DATA-02/03/05` | **PROPOSED** |

---

## 13. REQUIREMENTS TRACEABILITY MATRIX

> **Traceability Integrity Statement (ห้ามอ้าง 100% หากหลักฐานไม่ครบ):**
> ตาราง Traceability ฉบับรวมนี้เชื่อมโยง **117 Structured Requirements** (`43 FR + 14 NFR + 12 Rules + 48 SRS-*`) เข้ากับแหล่งที่มา, `CHG-*`, Business Rules, RBAC, Database Entities, Decisions, Audit Findings, Acceptance Criteria (`AC-*`) และ Test Scenarios (`T01`–`T30`) อย่างครบถ้วนภายใน Workspace — **อย่างไรก็ตาม External Upstream Traceability ไปยังเอกสารภายนอก (`A-F*`, `B-F*`, `A-D*`, `C06`, `B-Scope`) มีค่าจริงเท่ากับ `0 / 32 (0.0%)` เนื่องจากเอกสารภายนอก `NOT FOUND` (`SRC-09`, `SRC-10`, `DEC-BIZ-019`)**

### 13.1 Functional Requirements Traceability Matrix (43 FRs: 32 Original + 11 Proposed)

| Original FR / Source Ref | Updated Req ID & Status | Change ID | Business Rules | RBAC | Database Entities | Decisions | Audit Findings | Acceptance Criteria | Test Cases |
|---|---|---|---|---|---|---|---|---|---|
| `FR-01.1` (`FR!E4` · Ext Ref `A-F01` *NOT FOUND*) | `FR-01.1` (PENDING BUSINESS DECISION) | `CHG-001` | `BR-001` | `PERM-EVT-01` | `events`, `event_memberships` | `DEC-BIZ-010`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-04`, `FRA-07`, `SRC-11`, `XDA-03`, `XDA-05`, `XDA-07` | `AC-FR-01` | `T11` |
| `FR-01.2` (`FR!E5` · Ext Ref `A-F01` *NOT FOUND*) | `FR-01.2` (PENDING BUSINESS DECISION) | `CHG-002` | — | `PERM-EVT-02` | `events` | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` | `FRA-04`, `FRA-08`, `NFRA-04`, `RBA-05` | `AC-FR-02` | `T01` |
| `FR-01.3` (`FR!E6` · Ext Ref `NFR-05` *NOT FOUND*) | `FR-01.3` (PROPOSED) | `CHG-003` | — | — | `events`, `teams` | `DEC-BIZ-018` | `FRA-06`, `FRA-09`, `NFRA-07` | `AC-FR-03` | `T09` |
| `FR-02.1` (`FR!E7` · Ext Ref `A-F02` *NOT FOUND*) | `FR-02.1` (PENDING BUSINESS DECISION) | `CHG-004` | — | `PERM-CMS-01` | `news` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-10`, `NFRA-04`, `XDA-03` | `AC-FR-04` | `T12` |
| `FR-02.2` (`FR!E8` · Ext Ref `CMS` *NOT FOUND*) | `FR-02.2` (PENDING BUSINESS DECISION) | `CHG-005` | — | `PERM-CMS-01` | `news`, `media_assets` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-11`, `SRC-05` | `AC-FR-05` | `T13` |
| `FR-02.3` (`FR!E9` · Ext Ref `A-F02` *NOT FOUND*) | `FR-02.3` (PROPOSED) | `CHG-006` | — | `PERM-PUB-01` | `news`, `media_assets` | — | `FRA-12` | `AC-FR-06` | `T14` |
| `FR-03.1` (`FR!E10` · Ext Ref `A-F03` *NOT FOUND*) | `FR-03.1` (PENDING BUSINESS DECISION) | `CHG-007` | — | `PERM-CMS-01` | `venues`, `sports` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-13`, `XDA-03` | `AC-FR-07` | `T15` |
| `FR-03.2` (`FR!E11` · Ext Ref `A-F03, A-F07` *NOT FOUND*) | `FR-03.2` (PENDING BUSINESS DECISION) | `CHG-008` | `BR-002`, `BR-003` | `PERM-CMS-01` | `divisions` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-06`, `BRA-08`, `BRA-11`, `BRA-15`, `DBA-11`, `DBA-12`, `FRA-05`, `FRA-14`, `FRA-27`, `XDA-01`, `XDA-05` | `AC-FR-08` | `T16` |
| `FR-04.1` (`FR!E12` · Ext Ref `A-F04` *NOT FOUND*) | `FR-04.1` (PENDING BUSINESS DECISION) | `CHG-009` | — | `PERM-TEAM-01` | `teams`, `entries` | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` | `FRA-05`, `FRA-06`, `FRA-15`, `SRC-12`, `XDA-03` | `AC-FR-09` | `T17` |
| `FR-04.2` (`FR!E13` · Ext Ref `B-Scope` *NOT FOUND*) | `FR-04.2` (PENDING BUSINESS DECISION) | `CHG-010` | `BR-005` | `PERM-ATH-01` | `athletes`, `entry_athletes` | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` | `BRA-10`, `DBA-08`, `DBA-14`, `FRA-04`, `FRA-16`, `XDA-05` | `AC-FR-10` | `T02` |
| `FR-04.3` (`FR!E14` · Ext Ref `Differentiator` *NOT FOUND*) | `FR-04.3` (PENDING BUSINESS DECISION) | `CHG-011` | — | `PERM-EID-01` | `athletes` | `DEC-BIZ-012`, `DEC-SEC-005` | `FRA-05`, `FRA-17` | `AC-FR-11` | `T02` |
| `FR-05.1` (`FR!E15` · Ext Ref `A-F05` *NOT FOUND*) | `FR-05.1` (PENDING BUSINESS DECISION) | `CHG-012` | — | `PERM-SCH-01` | `venues` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` | `FRA-04`, `FRA-05`, `FRA-06`, `FRA-18`, `SRC-06`, `XDA-03`, `XDA-04` | `AC-FR-12` | `T18` |
| `FR-05.2` (`FR!E16` · Ext Ref `A-F05, B-F04` *NOT FOUND*) | `FR-05.2` (PENDING BUSINESS DECISION) | `CHG-013` | `BR-006` | `PERM-SCH-01` | `venues`, `matches` | `DEC-BIZ-006`, `DEC-BIZ-012` | `BRA-13`, `DBA-10`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-19`, `XDA-05` | `AC-FR-13` | `T03a` |
| `FR-05.3` (`FR!E17` · Ext Ref `C06` *NOT FOUND*) | `FR-05.3` (PENDING BUSINESS DECISION) | `CHG-014` | `BR-004` | `PERM-SCH-01` | `venues`, `entries`, `matches` | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-07`, `BRA-13`, `DBA-10`, `FRA-05`, `FRA-06`, `FRA-20`, `XDA-01`, `XDA-05` | `AC-FR-14` | `T03b` |
| `FR-05.4` (`FR!E18` · Ext Ref `B-F01` *NOT FOUND*) | `FR-05.4` (PROPOSED) | `CHG-015` | — | `PERM-PUB-01` | `venues`, `sports`, `teams`, `matches` | `DEC-BIZ-015` | `SRC-05`, `XDA-03` | `AC-FR-15` | `T19` |
| `FR-06.1` (`FR!E19` · Ext Ref `Differentiator` *NOT FOUND*) | `FR-06.1` (PENDING BUSINESS DECISION) | `CHG-016` | — | `PERM-MAT-01` | `athletes`, `match_rosters`, `entry_athletes` | `DEC-BIZ-004`, `DEC-BIZ-005` | `BRA-03`, `FRA-21` | `AC-FR-16` | `T04` |
| `FR-06.2` (`FR!E20` · Ext Ref `A-F06` *NOT FOUND*) | `FR-06.2` (PENDING BUSINESS DECISION) | `CHG-017` | `BR-002`, `RULE-03` | `PERM-MAT-02` | `matches`, `match_entries` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` | `BRA-03`, `BRA-12`, `DBA-12`, `FRA-04`, `FRA-06`, `FRA-22`, `RBA-10`, `RBA-12`, `XDA-03` | `AC-FR-17` | `T04`, `T20` |
| `FR-06.3` (`FR!E21` · Ext Ref `NFR-02` *NOT FOUND*) | `FR-06.3` (PENDING TECHNICAL DECISION) | `CHG-018` | `RULE-04` | `PERM-MAT-02` | `matches`, `match_entries`, `idempotency_keys` | `DEC-BIZ-019`, `DEC-TECH-003` | `DBA-09`, `FRA-06`, `FRA-23`, `SRC-10`, `XDA-02`, `XDA-05` | `AC-FR-18` | `T10` |
| `FR-07.1` (`FR!E22` · Ext Ref `B-F09` *NOT FOUND*) | `FR-07.1` (PENDING BUSINESS DECISION) | `CHG-019` | — | `PERM-PUB-01` | `matches`, `match_entries` | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` | `BRA-17`, `FRA-06`, `FRA-24`, `SRC-10` | `AC-FR-19` | `T04` |
| `FR-07.2` (`FR!E23` · Ext Ref `Differentiator` *NOT FOUND*) | `FR-07.2` (PENDING BUSINESS DECISION) | `CHG-020` | — | `PERM-OBS-01` | `teams`, `matches` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` | `FRA-25`, `RBA-13`, `XDA-04` | `AC-FR-20` | `T04` |
| `FR-08.1` (`FR!E24` · Ext Ref `A-F07, B-F05` *NOT FOUND*) | `FR-08.1` (PENDING BUSINESS DECISION) | `CHG-021` | `BR-007`, `RULE-03` | `PERM-MAT-03` | `matches`, `audit_logs` | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-02`, `BRA-05`, `BRA-15`, `BRA-17`, `DBA-11`, `DBA-13`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-26`, `XDA-01`, `XDA-05` | `AC-FR-21` | `T05a`, `T07` |
| `FR-08.2` (`FR!E25` · Ext Ref `Tournament` *NOT FOUND*) | `FR-08.2` (PENDING BUSINESS DECISION) | `CHG-022` | `BR-003`, `RULE-02` | — | `divisions`, `entries`, `match_entries` | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-04`, `FRA-05`, `FRA-27`, `XDA-01`, `XDA-03` | `AC-FR-22` | `T21` |
| `FR-08.3` (`FR!E26` · Ext Ref `A-F07, B-F06` *NOT FOUND*) | `FR-08.3` (PENDING BUSINESS DECISION) | `CHG-023` | `BR-004`, `RULE-02` | `PERM-PLC-01` | `teams`, `placements` | `DEC-BIZ-004`, `DEC-BIZ-012` | `BRA-06`, `BRA-09`, `BRA-15`, `DBA-27`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-28` | `AC-FR-23` | `T05a` |
| `FR-08.4` (`FR!E27` · Ext Ref `Differentiator` *NOT FOUND*) | `FR-08.4` (PENDING BUSINESS DECISION) | `CHG-024` | — | `PERM-CRT-01`, `PERM-CRT-02`, `PERM-PLC-01` | `placements`, `certificates`, `entry_athletes` | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` | `DBA-08`, `DBA-16`, `FRA-05`, `FRA-29`, `RBA-03`, `RBA-07`, `XDA-01`, `XDA-05` | `AC-FR-24` | `T05b` |
| `FR-09.1` (`FR!E28` · Ext Ref `B-F08` *NOT FOUND*) | `FR-09.1` (CONFIRMED) | `CHG-025` | — | `PERM-PUB-01` | — (Client) | `DEC-BIZ-013`, `DEC-BIZ-015` | `FRA-30`, `SRC-06`, `XDA-03`, `XDA-08` | `AC-FR-25` | `T22` |
| `FR-09.2` (`FR!E29` · Ext Ref `Differentiator` *NOT FOUND*) | `FR-09.2` (PENDING BUSINESS DECISION) | `CHG-026` | — | `PERM-CMS-01`, `PERM-PUB-01` | `matches`, `placements` | `DEC-BIZ-012`, `DEC-BIZ-013` | `FRA-06`, `FRA-31`, `RBA-13`, `XDA-04` | `AC-FR-26` | `T23` |
| `FR-09.3` (`FR!E30` · Ext Ref `A-F08, B-F07` *NOT FOUND*) | `FR-09.3` (PENDING BUSINESS DECISION) | `CHG-027` | — | `PERM-PUB-01` | `events`, `matches` | `DEC-BIZ-013` | `FRA-04`, `FRA-32` | `AC-FR-27` | `T24` |
| `FR-10.1` (`FR!E31` · Ext Ref `B-F09` *NOT FOUND*) | `FR-10.1` (PENDING TECHNICAL DECISION) | `CHG-028` | — | — | `matches`, `push_subscriptions`, `notification_logs` | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` | `BRA-13`, `BRA-17`, `DBA-15`, `FRA-04`, `FRA-33`, `SRC-07`, `SRC-10`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-08` | `AC-FR-28` | `T25` |
| `FR-11.1` (`FR!E32` · Ext Ref `Integrity` *NOT FOUND*) | `FR-11.1` (PENDING BUSINESS DECISION) | `CHG-029` | `RULE-03` | `PERM-AUD-01` | `audit_logs` | `DEC-BIZ-012`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-34`, `XDA-01` | `AC-FR-29` | `T07` |
| `FR-11.2` (`FR!E33` · Ext Ref `Integrity` *NOT FOUND*) | `FR-11.2` (PENDING BUSINESS DECISION) | `CHG-030` | `BR-008` | `PERM-DSP-01` | `disputes`, `dispute_attachments` | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` | `BRA-02`, `BRA-14`, `DBA-07`, `FRA-35`, `RBA-02`, `XDA-03`, `XDA-05` | `AC-FR-30` | `T26` |
| `FR-12.1` (`FR!E34` · Ext Ref `B-F03, A-D07` *NOT FOUND*) | `FR-12.1` (PENDING BUSINESS DECISION) | `CHG-031` | `RULE-01` | `PERM-ACC-01` | `users`, `event_memberships`, `refresh_tokens` | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` | `FRA-04`, `FRA-36`, `RBA-04`, `RBA-09`, `RBA-17`, `XDA-03`, `XDA-07` | `AC-FR-31` | `T06` |
| `FR-12.2` (`FR!E35` · Ext Ref `B-F10` *NOT FOUND*) | `FR-12.2` (PENDING BUSINESS DECISION) | `CHG-032` | — | `PERM-PLC-01` | `matches`, `match_entries`, `placements` | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-05`, `FRA-37`, `RBA-13` | `AC-FR-32` | `T27` |
| *(New — Audit Gap)* | `FR-13.1` (PENDING BUSINESS DECISION) | `CHG-033` | — | `PERM-ACC-02`, `PERM-ACC-03` | `users`, `event_memberships` | — | RBAC!E11, RBAC!F11, users.is_active (`GAP-01`, `RBA-08`) | `AC-FR-33` | `T06` |
| *(New — Audit Gap)* | `FR-13.2` (PENDING BUSINESS DECISION) | `CHG-034` | — | `PERM-ACC-01` | `users`, `refresh_tokens` | — | RBAC!C11 (`GAP-02`, `FRA-36`, `RBA-04`) | `AC-FR-34` | `T06` |
| *(New — Audit Gap)* | `FR-13.3` (PROPOSED) | `CHG-035` | — | `PERM-ACC-02` | `sports`, `scorekeeper_assignments` | — | Database!B21 (`scorekeeper_assignments`, `GAP-03`, `RBA-14`) | `AC-FR-35` | `T06` |
| *(New — Audit Gap)* | `FR-13.4` (PENDING BUSINESS DECISION) | `CHG-036` | — | `PERM-EVT-01` | `events` | — | RBAC!A4, RBAC!C17 (`GAP-05`, `RBA-15`, `BRA-18`) | `AC-FR-36` | `T11` |
| *(New — Audit Gap)* | `FR-14.1` (PENDING BUSINESS DECISION) | `CHG-037` | — | `PERM-ATH-01`, `PERM-ATH-02` | `events`, `athletes` | — | RBAC!D7, RBAC!E7, athletes.is_verified (`GAP-06`, `GAP-07`, `FRA-16`) | `AC-FR-37` | `T02` |
| *(New — Audit Gap)* | `FR-14.2` (PENDING BUSINESS DECISION) | `CHG-038` | — | `PERM-TEAM-01` | `entries`, `matches` | — | Database!B13 (`entries`), Overview!D33 (`GAP-08`, `GAP-17`, `XDA-01`) | `AC-FR-38` | `T03a` |
| *(New — Audit Gap)* | `FR-15.1` (PENDING BUSINESS DECISION) | `CHG-039` | `BR-007` | `PERM-MAT-02`, `PERM-MAT-03` | `matches`, `match_entries` | — | matches(reported_by, verified_by, result_status), RBAC!E9 (`GAP-11`, `BRA-02`) | `AC-FR-39` | `T04`, `T07` |
| *(New — Audit Gap)* | `FR-15.2` (PENDING BUSINESS DECISION) | `CHG-040` | `BR-004` | `PERM-MAT-03`, `PERM-SCH-01` | `entries`, `matches`, `match_entries` | — | FR-10.1 ('เลื่อนสนาม') (`GAP-12`, `GAP-13`, `GAP-14`, `BRA-03`) | `AC-FR-40` | `T28` |
| *(New — Audit Gap)* | `FR-15.3` (PENDING BUSINESS DECISION) | `CHG-041` | `BR-008` | `PERM-DSP-02` | `audit_logs`, `disputes` | — | FR-11.2 ('ให้ Event Admin ตรวจสอบก่อนปิดรับรองผล') (`GAP-23`, `FRA-35`, `DBA-07`) | `AC-FR-41` | `T26` |
| *(New — Audit Gap)* | `FR-15.4` (PENDING BUSINESS DECISION) | `CHG-042` | — | `PERM-CRT-02`, `PERM-PLC-01` | `certificates` | — | FR-08.4 ('QR Code ตรวจสอบความถูกต้อง') (`GAP-24`, `FRA-29`, `DBA-16`) | `AC-FR-42` | `T05b` |
| *(New — Audit Gap)* | `FR-16.1` (PENDING BUSINESS DECISION) | `CHG-043` | — | `PERM-PLT-01` | `events`, `athletes`, `matches` | — | RBAC!F10 ('ดูรายงานรวมทั้งแพลตฟอร์ม') (`GAP-26`, `XDA-04`) | `AC-FR-43` | `T29` |

### 13.2 Non-Functional Requirements Traceability Matrix (14 NFRs: 7 Original + 7 Proposed)

| Original NFR / Basis | Updated NFR ID & Status | Change ID | Business Rules | RBAC | Database Entities | Decisions | Audit Findings | Acceptance Criteria | Test Cases |
|---|---|---|---|---|---|---|---|---|---|
| `NFR-01` (`NFR!C3`) | `NFR-01` (PENDING BUSINESS) | `CHG-044` | — | `PERM-PUB-01`, `PERM-MAT-02` | — | `DEC-BIZ-018` | `NFRA-01`, `NFRA-03`, `XDA-02` | `AC-NFR-01` | `T04` |
| `NFR-02` (`NFR!C4`) | `NFR-02` (PENDING BUSINESS) | `CHG-045` | — | — | `matches`, `media_assets` | `DEC-BIZ-016`, `DEC-TECH-002` | `NFRA-01`, `NFRA-04` | `AC-NFR-02` | `T04`, `T30` |
| `NFR-03` (`NFR!C5`) | `NFR-03` (PENDING BUSINESS) | `CHG-046` | `RULE-01` | `L1`–`L4.5`, All `PERM-*` | `users`, `refresh_tokens`, `event_memberships` | `DEC-SEC-001..006`, `DEC-TECH-001` | `NFRA-05`, `RBA-17`, `XDA-02` | `AC-NFR-03` | `T06` |
| `NFR-04` (`NFR!C6`) | `NFR-04` (PENDING BUSINESS) | `CHG-047` | `RULE-02..04`, `BR-007` | `PERM-MAT-02/03` | `matches`, `match_entries`, `idempotency_keys`, `audit_logs` | `DEC-TECH-003`, `DEC-BIZ-009` | `NFRA-06`, `DBA-09` | `AC-NFR-04` | `T05a`, `T07`, `T10` |
| `NFR-05` (`NFR!C7`) | `NFR-05` (PENDING BUSINESS) | `CHG-048` | — | `PERM-EVT-02` | `events`, `teams` | `DEC-BIZ-018` | `NFRA-07`, `FRA-09`, `XDA-02` | `AC-NFR-05` | `T09` |
| `NFR-06` (`NFR!C8`) | `NFR-06` (PENDING BUSINESS) | `CHG-049` | `RULE-01` | — | All 25 Tables | `DEC-BIZ-016` | `NFRA-08` | `AC-NFR-06` | `T30` |
| `NFR-07` (`NFR!C9`) | `NFR-07` (CONFIRMED Core + Residual `TBD`) | `CHG-050` | — | — | All 25 Tables | `DEC-BIZ-019` *(A-D04)* | `NFRA-09` *(OPEN)*, `SRC-09` | `AC-NFR-07` | `T08` |
| *(New — `GAP-31`)* | `NFR-08` (PENDING BUSINESS) | `CHG-051` | — | — | — | `DEC-BIZ-017` | `NFRA-02` | `AC-NFR-08` | `T30` |
| *(Split `NFR-04`)* | `NFR-09` (PENDING BUSINESS) | `CHG-052` | — | — | All 25 Tables | `DEC-BIZ-017` | `NFRA-06` | `AC-NFR-09` | `T30` |
| *(New — `GAP-27`)* | `NFR-10` (PENDING BUSINESS) | `CHG-053` | `BR-005` | `PERM-CRT-02` | `athletes`, `certificates`, `media_assets` | `DEC-BIZ-014` | `NFRA-02`, `RBA-16`, `DBA-25` | `AC-NFR-10` | `T05b`, `T30` |
| *(New — `GAP-33`)* | `NFR-11` (PENDING TECHNICAL) | `CHG-054` | — | — | `audit_logs` | `DEC-TECH-006` | `NFRA-02` | `AC-NFR-11` | `T30` |
| *(New — `GAP-34`)* | `NFR-12` (PENDING BUSINESS) | `CHG-055` | — | — | — | `DEC-BIZ-018`, `DEC-TECH-004` | `NFRA-02` | `AC-NFR-12` | `T04`, `T10` |
| *(New — `GAP-35`)* | `NFR-13` (PENDING TECHNICAL) | `CHG-056` | — | — | — | `DEC-TECH-006` | `NFRA-02` | `AC-NFR-13` | `CI Gate` |
| *(New — `GAP-37/38`)* | `NFR-14` (PENDING BUSINESS) | `CHG-057` | — | — | `push_subscriptions`, `notification_logs` | `DEC-TECH-004`, `DEC-BIZ-018` | `SRC-07`, `FRA-33` | `AC-NFR-14` | `T25` |

### 13.3 Sports Business Rules & Architectural Rules Traceability Matrix (12 Rules)

| Original Rule / Basis | Rule ID & Status | Change ID | Related FR/NFR | RBAC | Database Entities | Decisions | Audit Findings | Acceptance Criteria | Test Cases |
|---|---|---|---|---|---|---|---|---|---|
| `RULE-01` (`Database!A27`) | `RULE-01` (PENDING TECHNICAL) | `CHG-095` | `FR-01.1`, `FR-12.1`, `NFR-03` | `L2`, `L4.5` | All Tenant Tables (20+5) | **`DEC-DB-001`**, `DEC-SEC-006` | **`DBA-03`**, `XDA-06`, `XDA-07` | `AC-BR-01` | `T06` |
| `RULE-02` (`Database!A28`) | `RULE-02` (**CONFIRMED**) | `CHG-096` | `FR-08.2`, `FR-08.3`, `NFR-04` | `PERM-PLC-01` | `placements`, `match_entries`, `teams` | None *(Ordering `DEC-BIZ-004`)* | `DBA-27`, `BRA-15` | `AC-BR-02` | `T05a`, `T21` |
| `RULE-03` (`Database!A29`) | `RULE-03` (PENDING BUSINESS) | `CHG-097` | `FR-08.1`, `FR-11.1`, `FR-15.1` | `PERM-MAT-02/03` | `matches`, `audit_logs`, `certificates` | **`DEC-BIZ-009`**, **`DEC-BIZ-007`** | **`BRA-02`**, `DBA-13`, `BRA-15` | `AC-BR-03` | `T07` |
| `RULE-04` (`Database!A30`) | `RULE-04` (PENDING TECHNICAL) | `CHG-098` | `FR-06.3`, `NFR-04` | `PERM-MAT-02` | `matches`, `match_entries`, `idempotency_keys` | `DEC-TECH-003` | `DBA-09`, `BRA-16`, `FRA-23` | `AC-BR-04` | `T10` |
| *(New — `BRA-18`)* | `BR-001` (PENDING BUSINESS) | `CHG-099` | `FR-01.1`, `FR-13.4` | `PERM-EVT-01` | `events` | `DEC-BIZ-010` | `BRA-18`, `RBA-15` | `AC-BR-05` | `T11` |
| *(New — `BRA-08/12`)* | `BR-002` (PENDING BUSINESS) | `CHG-100` | `FR-03.2`, `FR-06.2` | `PERM-CMS-01`, `PERM-MAT-02` | `sports`, `divisions`, `match_entries` | `DEC-BIZ-001`, `DEC-BIZ-002` | `BRA-08`, `BRA-12`, `FRA-14` | `AC-BR-06` | `T16`, `T20` |
| *(New — `BRA-04/11`)* | `BR-003` (PENDING BUSINESS) | `CHG-101` | `FR-03.2`, `FR-08.2` | `PERM-CMS-01` | `divisions`, `entries`, `match_entries` | `DEC-BIZ-003` | `BRA-04`, `BRA-11` | `AC-BR-07` | `T21` |
| *(New — `BRA-03..09`)* | `BR-004` (PENDING BUSINESS) | `CHG-102` | `FR-05.3`, `FR-08.1/08.3`, `FR-14.2/15.2` | `PERM-SCH-01`, `PERM-PLC-01` | `matches`, `match_entries`, `placements` | `DEC-BIZ-004` | `BRA-03/05/06/07/09` | `AC-BR-08` | `T05a`, `T28` |
| *(New — `BRA-10`)* | `BR-005` (PENDING BUSINESS) | `CHG-103` | `FR-04.2`, `FR-14.1` | `PERM-ATH-01/02` | `events`, `athletes`, `entry_athletes` | `DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014` | `BRA-10`, `FRA-16`, `DBA-14` | `AC-BR-09` | `T02` |
| *(New — `BRA-13`)* | `BR-006` (PENDING BUSINESS) | `CHG-104` | `FR-05.2`, `FR-05.3`, `FR-15.2` | `PERM-SCH-01` | `matches`, `venues` | `DEC-BIZ-006` | `BRA-13`, `DBA-10`, `FRA-19` | `AC-BR-10` | `T03a`, `T28` |
| *(New — `BRA-02`)* | `BR-007` (PENDING BUSINESS) | `CHG-105` | `FR-06.2`, `FR-07.1`, `FR-08.1/08.4`, `FR-15.1/15.4` | `PERM-MAT-02/03`, `PERM-PLC-01` | `matches`, `placements`, `certificates`, `audit_logs` | **`DEC-BIZ-007`**, `DEC-BIZ-008`, **`DEC-BIZ-009`** | **`BRA-02`**, `BRA-17`, `RBA-12`, `DBA-16` | `AC-BR-11` | `T04`, `T05b`, `T07` |
| *(New — `BRA-14`)* | `BR-008` (PENDING BUSINESS) | `CHG-106` | `FR-11.2`, `FR-15.3` | `PERM-DSP-01/02` | `disputes`, `dispute_attachments`, `audit_logs` | `DEC-BIZ-011` | `BRA-14`, `FRA-35`, `DBA-07` | `AC-BR-12` | `T26` |

### 13.4 SRS-Specific Requirements Traceability Matrix (48 `SRS-*` IDs)

| SRS Requirement Group | Count | Source Basis | Business Rules / RBAC / DB | Decisions | Audit Findings | Acceptance Criteria | Test Cases |
|---|---:|---|---|---|---|---|---|
| `SRS-IF-UI-01..05` | 5 | `FR-01..09`, `NFR-01/05` | `PERM-PUB-01`, `PERM-OBS-01`, `PERM-CRT-02` | `DEC-BIZ-012/014/018`, `DEC-SEC-005` | `NFRA-03`, `FRA-25`, `RBA-07/16` | `AC-IF-01` | `T01`, `T04`, `T05b`, `T09`, `T18` |
| `SRS-IF-SW-01..04` | 4 | `Overview!C26:F29`, `NFR-04` | `RULE-01`, `RULE-02`, PostgreSQL/Redis/R2-S3 | `DEC-TECH-001/002`, `DEC-DB-001`, `DEC-BIZ-014/018` | `SRC-08`, `DBA-03`, `FRA-31` | `AC-IF-02` | `T04`, `T05b`, `T06`, `T27` |
| `SRS-IF-API-01..05` | 5 | `FR-06/12`, `RULE-01/04`, `RBA-17` | `L1`–`L4.5`, `idempotency_keys` | `DEC-DB-001`, `DEC-SEC-003/004/006`, `DEC-TECH-003/006` | `DBA-03/09`, `XDA-06`, `RBA-17` | `AC-IF-03` | `T06`, `T10` |
| `SRS-IF-COM-01..03` | 3 | `FR-06.3/07.1`, `NFR-02/03/04/06` | `RULE-04`, WS/SSE, IndexedDB | `DEC-TECH-002/003`, `DEC-BIZ-016` | `FRA-23/24`, `NFRA-04/08` | `AC-IF-04` | `T04`, `T10`, `T30` |
| `SRS-IF-INT-01..04` | 4 | `FR-05.1/10.1/13.1/13.2` | `push_subscriptions`, `notification_logs`, `venues` | `DEC-TECH-004`, `DEC-SEC-001/004`, `DEC-BIZ-015` | `SRC-06/07`, `FRA-33`, `DBA-15`, `RBA-08` | `AC-IF-05`–`07` | `T06`, `T18`, `T25` |
| `SRS-AUTH-01..04` | 4 | `FR-12.1/13.2`, `NFR-03`, `RBAC!C16` | `users`, `refresh_tokens`, `L1` | `DEC-SEC-003/004/005`, `DEC-TECH-001` | `FRA-36`, `RBA-09/17/18`, `DBA-24` | `AC-SEC-01`–`04` | `T04`, `T05b`, `T06` |
| `SRS-AUTHZ-01..05` | 5 | `RBAC!A3:D20`, `RULE-01` | `L2`–`L4.5`, 23 `PERM-*`, `event_memberships` | `DEC-SEC-001/002/006`, `DEC-DB-001`, `DEC-BIZ-005/010` | `RBA-01..08`, `RBA-15`, `DBA-03`, `XDA-06` | `AC-SEC-05`–`09` | `T02`, `T06`, `T11`, `T26` |
| `SRS-DATA-01..06` | 6 | `Database!A4:F30`, `NFR-07/10` | `RULE-01..04`, All 25 Tables | `DEC-DB-001..005`, `DEC-BIZ-014`, `DEC-TECH-005` | `DBA-01..29`, `NFRA-09` | `AC-DAT-01`–`06` | `T02`, `T06`, `T07`, `T08`, `T30` |
| `SRS-ERR-01..12` | 12 | Audit `06_...` (15 Edge Cases), `NFR-04` | `RULE-01/03/04`, `BR-006/007`, ACID | `DEC-DB-001/003`, `DEC-SEC-001/003/004/006`, `DEC-BIZ-002/006/007/009/017`, `DEC-TECH-002..005` | `DBA-02/03/05/09`, `RBA-08/09/17`, `BRA-02/16`, `FRA-16/19/23` | `AC-ERR-01`–`06` | `T02`, `T03a`, `T04`, `T05a`, `T06`, `T07`, `T10`, `T25`, `T30` |

### 13.5 Traceability Coverage Metrics, Orphans, Unmapped Findings & Broken/Missing References

| Traceability Metric | Actual Count / Denominator | Percentage | Honest Assessment & Root Cause |
|---|---:|---:|---|
| **Internal Draft Traceability** (Req → Source/Finding/AC/Test) | **`117 / 117`** | **`100.0%`** | ทุกข้อกำหนด (43 FR + 14 NFR + 12 Rules + 48 `SRS-*`) มีแหล่งอ้างอิงภายในและผูกกับ `AC-*` ครบ |
| **Original IDs Preserved Verbatim** | **`32 FR + 7 NFR + 4 Rules + 10 TCs + 20 Tables`** | **`100.0%`** | คง Original IDs ครบทุกตัว 0 การลบ 0 การเปลี่ยนชื่อ |
| **External Upstream Backward Trace** (`FR` → `A-F*`/`B-F*`/`A-D*`/`C06`) | **`0 / 32`** | **`0.0%`** | **MISSING EVIDENCE (`SRC-09`, `SRC-10`, `DEC-BIZ-019`):** เอกสารภายนอก 23 รหัส `NOT FOUND` ใน Workspace และพบรหัส `B-F09` ซ้ำระหว่าง `FR-07.1` กับ `FR-10.1` |
| **Approved Decision Traceability** | **`0 / 36`** | **`0.0%`** | **APPROVAL PENDING:** 0 / 4 Critical Decisions และ 0 / 32 Remaining Decisions ได้รับอนุมัติ |
| **Baseline-Ready Requirements** (ไม่มี `PENDING`/`PROPOSED`/`TBD` Blocker) | **`4 / 117`** | **`3.4%`** | มีเพียง `FR-09.1`, `RULE-02`, `SRS-IF-UI-01`, `SRS-IF-COM-01` *(หมายเหตุ: `NFR-07` Core ยืนยันแล้วแต่ยังมี Residual LOW Gap `NFRA-09` Baseline Env = `TBD`)* |
| **Orphan Requirements** (ไม่มี Source Basis หรือไม่มี AC/Test) | **`0 / 117`** | **`0.0%`** | ข้อกำหนดใหม่ทั้งหมด (`FR-13.1..16.1`, `NFR-08..14`, `BR-001..008`, `SRS-*`) ผูกกับ Audit Finding/Gap ID จริงทุกข้อ |
| **Unmapped Audit Findings** (จากทั้งหมด 134 Findings) | **`0 / 134`** | **`0.0%`** | ทั้ง 134 Findings ถูกจำแนกครบใน Phase 5.1 (`10 VERIFIED + 23 RESOLVED + 4 CONFIRMED + 97 OPEN = 134`) |
| **Broken Internal Cross-References** (ภายใน SRS และ Workspace) | **`0`** | **`0.0%`** | แก้ไข 3 Broken Excel Links (`XDA-02`: `NFR-01→T03`, `NFR-03→T09`, `NFR-05↔T09`) แล้วใน Working Spec |

### 13.6 Change Control Summary (`CHG-001` – `CHG-108`)

การเปลี่ยนแปลงทั้งหมดจาก Original Excel ไปสู่ Remediated Working Specification ถูกควบคุมด้วย Change ID รวม **108 รายการ** ใน `remediation/04_Updated_Specification/CHANGELOG.md` (สถานะทั้งหมด `PENDING APPROVAL`):
- **`CHG-001`–`CHG-032`:** ปรับปรุง 32 Original FRs (เพิ่ม 11 ฟิลด์/19 ฟิลด์, แตก 15 Sub-FRs, แก้ความคลุมเครือ)
- **`CHG-033`–`CHG-043`:** เพิ่ม 11 Proposed FRs (`FR-13.1`–`FR-16.1`) ปิด Audit Gaps & Orphan RBAC Permissions
- **`CHG-044`–`CHG-057`:** ปรับปรุง 7 Original NFRs + เพิ่ม 7 Proposed NFRs (`NFR-08`–`NFR-14`)
- **`CHG-058`–`CHG-070`:** กำหนด `ROLE-01..05`, แตก 23 `PERM-*`, ปิด Guard Conflicts (`RBA-02..04`), เพิ่ม Layer 4.5
- **`CHG-071`–`CHG-094`:** ปรับปรุง 20 Original Tables + เพิ่ม 5 Proposed New Tables (`entry_athletes`, `disputes`, `dispute_attachments`, `idempotency_keys`, `notification_logs`)
- **`CHG-095`–`CHG-106`:** ปรับปรุง `RULE-01..04` + เพิ่ม `BR-001..008`
- **`CHG-107`–`CHG-108`:** ขยาย Traceability Matrix และ Test Scenarios (`T01`–`T30`)

---

## 14. ASSUMPTIONS, CONSTRAINTS AND DEPENDENCIES

> ตารางด้านล่างจำแนก Assumptions, Constraints และ Dependencies ที่มีหลักฐานจริงออกเป็น **5 สถานะตาม Governance (§4)** อย่างโปร่งใส

### 14.1 Confirmed (ยืนยันจาก Source Specification Baseline)

| ID | Type | Description | Source Evidence | Impact |
|---|---|---|---|---|
| `ACD-C01` | Constraint | สถาปัตยกรรมเป็น Path-Based Multi-Tenancy (`/e/:slug`) บน `PostgreSQL 16` + `Redis 7+` แยกข้อมูลระดับงานด้วย `event_id` ห้ามรับ `event_id` จาก Request Body | `Overview!A5:B5`, `Overview!C28`, `Database!A27` | กำหนดโครงสร้าง Routing, Middleware และ DB Isolation |
| `ACD-C02` | Constraint | ตารางเหรียญและตารางคะแนนต้องคำนวณจาก `placements` และ `match_entries` แบบ Real-Time/Cached Query ห้ามเก็บยอดรวมซ้ำใน `teams` (`RULE-02`) | `Database!A28:F28`, `DBA-27`, `BRA-15` | ป้องกัน Data Inconsistency เมื่อผลแข่งเปลี่ยน |
| `ACD-C03` | Constraint | ไม่ตั้ง `UNIQUE` บน `placements.rank` เพื่อรองรับอันดับ 3 ร่วม (`third_place_rule = 'shared'`) | `Database!D17`, `DBA-27` | รองรับงานกีฬาสัมพันธ์ (เช่น พ.จ.น.ก. สัมพันธ์) |
| `ACD-C04` | Constraint | รูปแบบส่วนติดต่อผู้ใช้เป็น Mobile-First PWA (`360px–430px`), ปุ่ม `>= 44px`, Auto-Contrast `>= 4.5:1`, HTTPS และติดตั้งเครื่องเปล่า `<= 15 นาที` | `NFR!C3:C9`, `FR-09.1` | กำหนดมาตรฐาน Frontend, Accessibility และ Deployment |
| `ACD-C05` | Constraint | ระบบต้องรักษา Original IDs ทั้งหมด (`FR-01.1..12.2`, `NFR-01..07`, `RULE-01..04`, `T01..T10`, 20 ชื่อตาราง) โดยไม่ลบหรือเปลี่ยนชื่อ | Remediation Baseline Rules & `02_Original_ID_Registry.md` | รักษา Audit & Requirement Traceability ตลอดโครงการ |

### 14.2 Proposed (ข้อเสนอจากการ Remediation — รอ Sign-Off)

| ID | Type | Description | Source Evidence | Related Decision |
|---|---|---|---|---|
| `ACD-P01` | Constraint | เพิ่ม Layer 4.5 `verifyObjectTenant` ใน Repository Layer ควบคู่ Composite Tenant FK และ RLS ใน 7 ตารางลูก | `03_Updated_RBAC_Permission_Matrix.md`, `01_DEC-DB-001` | **`DEC-DB-001`**, `DEC-SEC-006` |
| `ACD-P02` | Constraint | บังคับ Tenant Membership Boundary บนตาราง `users` (ห้าม Event Admin แก้รหัส/ระงับบัญชีข้ามงาน; ใช้ Self-Service One-Time Link) | `02_DEC-SEC-001_Event_Admin_Permissions.md` | **`DEC-SEC-001`** |
| `ACD-P03` | Constraint | เพิ่ม 5 ตารางใหม่ (`entry_athletes`, `disputes`, `dispute_attachments`, `idempotency_keys`, `notification_logs`) และ 11 Proposed FRs (`FR-13.1..16.1`) | `04_Updated_Specification/` (`CHG-033..043`, `CHG-091..094`) | `DEC-BIZ-011`, `DEC-TECH-003/004` |
| `ACD-P04` | Dependency | ปรับแผนส่งมอบ Phase 1–3 (Phase Re-Alignment) ย้าย Manual Bracket (`FR-14.2`), Round Robin Standings (`FR-08.2`) และ Audit Logging (`FR-11.1a`) มา Phase 1 | `01_Updated_Functional_Requirements.md`, `XDA-01` | `DEC-BIZ-015` |
| `ACD-P05` | Constraint | แยก Application DB Role จาก Migration Role และบังคับ Append-Only (`REVOKE UPDATE, DELETE`) บน `audit_logs` | `04_Updated_Database_Specification.md`, `DBA-22` | `DEC-DB-003`, `DEC-SEC-002` |

### 14.3 Pending Confirmation (สมมติฐานและความพึ่งพาที่รอการยืนยัน — `TBC` / `NEEDS EVIDENCE`)

| ID | Type | Description | Required Confirmation Owner | Related Decision |
|---|---|---|---|---|
| `ACD-T01` | Assumption | อุปกรณ์ Scorekeeper หน้าสนามรองรับกล้องสแกน QR, Service Worker และ IndexedDB อย่างสมบูรณ์ | UX Lead / QA Lead / Product Owner | `DEC-BIZ-018` |
| `ACD-T02` | Assumption | เขตเวลาเริ่มต้นของระบบคือ `Asia/Bangkok (UTC+7)` และวันที่บนเกียรติบัตรแสดง พ.ศ. | Business Owner / Product Owner | `DEC-BIZ-018` |
| `ACD-T03` | Assumption | เจ้าหน้าที่และผู้จัดการทีมทุกสถาบันมีอีเมลใช้งานจริงสำหรับรับ Activation/Reset Link (จำเป็นหากเลือก `DEC-SEC-001` Option A) | Business Owner / Security Architect | **`DEC-SEC-001`** |
| `ACD-T04` | Assumption | งบประมาณและโควตาข้อความ LINE Messaging API OA เพียงพอต่อยอดผู้ติดตามในวันแข่งขัน | Business Owner / Backend Architect | `DEC-TECH-004` |
| `ACD-T05` | Dependency | การส่งมอบเอกสารต้นทางภายนอกที่ `NOT FOUND` (`A-F*`, `B-F*`, `A-D*`, `C06`, `B-Scope`) หรือหนังสืออนุมัติ Waiver | Project Manager / Business Owner | `DEC-BIZ-019` (`SRC-09/10`) |
| `ACD-T06` | Dependency | การกำหนด Baseline Hardware/Network Environment Spec สำหรับ `T08` (`NFR-07` `<= 15 นาที`) | DevOps Lead / Technical Lead | `NFRA-09` (`BLK-12`) |
| `ACD-T07` | Dependency | การเลือก 1 Backend Stack (`Node.js` vs `Go`), 1 Password Hash (`Argon2id` vs `bcrypt`), 1 Real-Time Protocol (`WS` vs `SSE`) และ 1 PK Type (`UUID v7` vs `BIGSERIAL`) | Solution / Backend / DB Architect | `DEC-TECH-001`, `DEC-TECH-002`, `DEC-DB-002` |

### 14.4 Rejected (รายการที่ถูกปฏิเสธหรือคัดออก)

| ID | Type | Description | Status / Evidence | Notes |
|---|---|---|---|---|
| `ACD-R01` | External Service *(Technical Exclusion)* | **LINE Notify Integration** (เดิมกล่าวถึงใน `FR-10.1` ของ Excel) | **Technically Excluded (`SRC-07`, `CHG-029`) — รอ Formal Sign-off ใน `DEC-TECH-004`** | LINE Notify ยุติให้บริการอย่างเป็นทางการแล้ว เปลี่ยนไปใช้ LINE Messaging API OA เท่านั้น |
| — | Formal Decision Rejections | รายการข้อกำหนดที่ถูก Decision Owner ลงนาม `REJECTED` อย่างเป็นทางการ | **0 รายการ (None to date)** | ยังไม่มีการลงนามตัดสินใจใดๆ (`0 / 36 Decisions`) |

### 14.5 Deferred (รายการที่รอพิจารณาเลื่อนระยะ / ยังไม่มติอนุมัติ Deferral)

| ID | Type | Description | Formal Approval Status | Candidate Target / Decision |
|---|---|---|---|---|
| `ACD-D01` | Candidate Deferral | `FR-09.3b` (หน้าเกี่ยวกับผู้พัฒนา) และข้อกำหนดรองบางรายการใน Phase 3 (`FR-05.3` Auto-Scheduler, `FR-08.4` E-Cert, `FR-09.2` Social Card, `FR-10.1` Notifications) | **0 Formally Approved Deferrals — Pending Decision** | รอการยืนยัน Phase Scope & MoSCoW ใน `DEC-BIZ-013` และ `DEC-BIZ-015` |
| `ACD-D02` | Candidate Deferral | กีฬาประเภทบุคคลหลายตัวแทนต่อทีมและรูปแบบ `ranking` (หาก Business Owner เลือก Option A ใน `DEC-BIZ-001` ให้เลื่อนไป Phase 2/Future) | **0 Formally Approved Deferrals — Pending Decision** | รอการตัดสินใจของ Business Owner / Sports Director ใน `DEC-BIZ-001` |

---

## 15. OPEN ISSUES, PENDING DECISIONS AND RESIDUAL RISKS

> **Transparency Principle (ห้ามลบ Open Issues เพื่อทำให้เอกสารดูสมบูรณ์):** หมวดนี้บันทึกประเด็นค้างพิจารณาทั้งหมดตามสถานะจริงล่าสุด (`0 / 36 Decisions Approved`, `97 / 134 Audit Findings OPEN`, `23 / 134 RESOLVED Unverified`, `4 / 134 CONFIRMED Baseline Non-Defect`, `10 / 134 VERIFIED`, `20 Residual Risks` ที่ `Owner = TBD` และ `0 Accepted Risks`)

### 15.1 Critical Decisions (4 Hard Blockers — `0 / 4 APPROVED`)

> **Decision Sequencing:** อนุมัติ Group 1 พร้อมกัน (`DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-007`) → จากนั้นอนุมัติ Group 2 (`DEC-BIZ-009` ซึ่งต้องอ้างอิงสถานะผลจาก `DEC-BIZ-007`) ผ่านแบบฟอร์ม `remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md`

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `DEC-DB-001` (`BLK-01`) | Multi-Tenant DB Isolation สำหรับ 7 ตารางลูกขาด `event_id` (`DBA-03`, `RULE-01`): เลือกระหว่าง **Option A *(Proposed)*:** `event_id` + Composite FK + RLS · **Option B:** 3NF + Amend `RULE-01` + Join RLS · **Option C:** `event_id` + Composite FK (App Guard Only) | **CRITICAL** | Database Architect & Security Architect | `RISK-01` (Score 20): ข้อมูลรั่ว/ผูก FK ข้ามสถาบัน; บล็อก DDL Schema และ `DEC-SEC-006` | พิจารณา `01_DEC-DB-001_Tenant_Isolation.md` และลงนามใน `06_Decision_Approval_Template.md` §1 (Group 1) | Prior to SRS Baseline (Group 1) | **PENDING TECHNICAL DECISION (0/1 Approved)** |
| `DEC-SEC-001` (`BLK-02`) | Event Admin Permissions บนตารางกลาง `users` (`RBA-08`): เลือกระหว่าง **Option A *(Proposed)*:** Global `users` + Tenant Membership Boundary · **Option B:** แยก `users` รายงาน (ขัด `Database!F5`) · **Option C:** Super Admin สร้างบัญชีทั้งหมด | **CRITICAL** | Security Architect & Business Owner | `RISK-02` (Score 15): Event Admin ยึดบัญชีหรือระงับผู้ใช้ข้ามงานได้ | พิจารณา `02_DEC-SEC-001_Event_Admin_Permissions.md` และลงนามใน `06_Decision_Approval_Template.md` §2 (Group 1) | Prior to SRS Baseline (Group 1) | **PENDING BUSINESS DECISION (0/1 Approved)** |
| `DEC-BIZ-007` (`BLK-03`) | Result Approval Workflow & Provisional Display (`BRA-02`): เลือกระหว่าง **Option A *(Proposed)*:** 6-State Admin Verify · **Option B:** Fast-Track Auto-Verify · **Option C:** Per-Event Configurable Mode | **CRITICAL** | Business Owner / Sports Director | `RISK-03/04` (Score 20): Live Score, Auto-Advance และ E-Cert ขัดแย้งกัน; **เป็น Prerequisite ของ `DEC-BIZ-009`** | พิจารณา `04_DEC-BIZ-007_Result_Approval.md` และลงนามใน `06_Decision_Approval_Template.md` §3 (Group 1) | Prior to SRS Baseline (Group 1 — Before `DEC-BIZ-009`) | **PENDING BUSINESS DECISION (0/1 Approved)** |
| `DEC-BIZ-009` (`BLK-04`) | Unlock Cascade Policy หลังรอบถัดไปเริ่ม/จบ (`BRA-02`, `RULE-03`): เลือกระหว่าง **Option A *(Proposed)*:** Controlled Cascade Reset + Revoke E-Cert (ACID) · **Option B:** Strict Winner Freeze · **Option C:** Manual Override Only | **CRITICAL** | Business Owner / Sports Director | `RISK-03` (Score 20): สายการแข่งขัน ตารางเหรียญ และเกียรติบัตรขัดแย้งกันหลังแก้ผลย้อนหลัง | พิจารณา `03_DEC-BIZ-009_Unlock_Cascade.md` และลงนามใน `06_Decision_Approval_Template.md` §4 (Group 2 — หลัง `DEC-BIZ-007`) | Prior to SRS Baseline (Group 2) | **PENDING BUSINESS DECISION (0/1 Approved)** |

### 15.2 Remaining Decisions (32 Decisions — `0 / 32 APPROVED`)

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `DEC-BIZ-001` | Individual Sports, Multi-Entry per Team & Ranking Format Scope *(Findings: `BRA-08`, `FRA-14`, `FRA-15`, `DBA-12`)* | **HIGH** | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | กระทบข้อกำหนด `FR-03.2, FR-04.1, entries, placements, divisions, GAP-19, RISK-08` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-002` | Multi-Sport Score Types & Winner Determination Rules *(Findings: `BRA-12`, `FRA-22`, `DBA-02`)* | **HIGH** | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | กระทบข้อกำหนด `FR-03.2, FR-06.2, divisions.score_type, match_entries(score_numeric, score_detail)` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-003` | Round Robin Points, Tie-Breaker Rules & Group Qualification *(Findings: `BRA-04`, `BRA-11`, `FRA-27`)* | **HIGH** | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | กระทบข้อกำหนด `FR-08.2, FR-03.2, divisions.tie_breaker_rules, entries.group_name, GAP-18, GAP-20, RISK-14` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-004` | Competition Exceptions (Walkover, DQ, Cancellation), Knockout Draw, Seeding/Bye & Medal Tally Ordering *(Findings: `BRA-03`, `BRA-05`, `BRA-06`, `BRA-07`, `BRA-09`, `FRA-20`, `FRA-26`, `FRA-28`)* | **HIGH** | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | กระทบข้อกำหนด `FR-03.2, FR-05.3, FR-08.1, FR-08.3, T03, matches, match_entries, placements, GAP-12..16, GAP-21` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-005` | Registration Window, Eligibility Rules, Multi-Role/Multi-Team & Duplicate Athlete Rules *(Findings: `FRA-16`, `FRA-21`, `BRA-10`, `RBA-11`)* | **HIGH** | เจ้าของระบบ / คณะกรรมการทะเบียนนักกีฬา (Business Owner) | กระทบข้อกำหนด `FR-04.2, FR-06.1, RBAC!D7, athletes, entries, event_memberships, GAP-06, GAP-07, GAP-09, GAP-29` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-006` | Match 5-Status Lifecycle, Schedule Duration, Conflict Policy & Rescheduling Rules *(Findings: `FRA-19`, `BRA-13`, `DBA-10`)* | **HIGH** | ผู้อำนวยการฝ่ายจัดการแข่งขัน (Sports Director) | กระทบข้อกำหนด `FR-05.2, FR-05.3, FR-10.1, matches.status, GAP-10, GAP-14, RISK-04, RISK-07` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-008` | Segregation of Duties (Maker-Checker) for Result Verification *(Findings: `RBA-12`)* | **MEDIUM** | เจ้าของระบบ (Business Owner) | กระทบข้อกำหนด `RBAC!E9, matches(reported_by, verified_by), FR-06.2` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-010` | Event Onboarding Model, Event Lifecycle & Scorekeeper Scope Granularity *(Findings: `SRC-11`, `FRA-07`, `BRA-18`, `RBA-15`, `RBA-10`, `DBA-21`)* | **HIGH** | เจ้าของระบบ / Product Owner | กระทบข้อกำหนด `FR-01.1, T09, Overview!B9, RBAC!A4, RBAC!C12, RBAC!C17, events, scorekeeper_assignments, GAP-04, GAP-05` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-011` | Dispute Workflow, SLA Window, Freeze Policy & Official Report Template *(Findings: `FRA-35`, `BRA-14`, `DBA-07`, `FRA-37`)* | **HIGH** | เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director) | กระทบข้อกำหนด `FR-11.2, FR-12.2, disputes, audit_logs, GAP-23, RISK-15` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-012` | Undefined User Groups (PR, OBS Crew, Executives) & OBS/E-ID Issuing Authority *(Findings: `RBA-13`, `RBA-14`, `FRA-05`, `FRA-17`, `FRA-25`, `FRA-31`)* | **MEDIUM** | Product Owner / Business Owner | กระทบข้อกำหนด `FR-04.3, FR-07.2, FR-09.2, FR-12.2, Overview!E34:E35, RBAC!A2:G11` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-013` | Secondary Feature Scope: Theme Preview for Team Manager, News/Media/Sport Deletion, Venue QR & Developer Page *(Findings: `RBA-05`, `FRA-08`, `FRA-10`, `FRA-11`, `FRA-13`, `FRA-18`, `FRA-32`, `XDA-04`, `XDA-08`)* | **MEDIUM** | Product Owner | กระทบข้อกำหนด `FR-01.2, FR-02.1, FR-02.2, FR-03.1, FR-05.1, FR-09.1, FR-09.3, FR-10.1, RBAC!D5` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-014` | PDPA Privacy Policy, Data Retention, Public E-Certificate Access & Media Consent *(Findings: `RBA-07`, `RBA-16`, `DBA-25`, `FRA-29`, `NFRA-02`)* | **HIGH** | เจ้าของระบบ / เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (Business Owner / DPO) | กระทบข้อกำหนด `FR-04.2, FR-08.4, FR-02.2, athletes, certificates, media_assets, GAP-27, RISK-09` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-015` | Phase Re-Alignment, Roadmap Correction & MoSCoW Priority *(Findings: `XDA-01`, `SRC-05`, `SRC-06`, `FRA-03`, `FRA-34`)* | **HIGH** | Product Owner / Project Manager | กระทบข้อกำหนด `Overview!D33:F35, FR-02.2, FR-03.2, FR-05.1, FR-05.4, FR-08.1, FR-08.2, FR-11.1, T05, GAP-17, RISK-05` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-016` | Performance Workload Model, Capacity Targets & Maximum Team Limits *(Findings: `SRC-12`, `NFRA-04`, `NFRA-08`)* | **HIGH** | เจ้าของระบบ / Infrastructure Lead | กระทบข้อกำหนด `NFR-02, NFR-06, Overview!B7, FR-04.1, T03, GAP-39, RISK-11` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-017` | Availability SLA, Backup RPO/RTO & Disaster Recovery Policy *(Findings: `NFRA-06`, `NFRA-02`)* | **HIGH** | เจ้าของระบบ / Infrastructure Lead | กระทบข้อกำหนด `NFR-04, NFR-08(PROPOSED), NFR-09(PROPOSED), GAP-31, GAP-32, RISK-11, RISK-12` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-018` | Usability Acceptance Criteria, Accessibility WCAG Level, Browser Compatibility & Localization *(Findings: `NFRA-03`, `NFRA-07`)* | **MEDIUM** | Product Owner / UX Lead / QA Lead | กระทบข้อกำหนด `NFR-01, NFR-05, NFR-12(PROPOSED), NFR-14(PROPOSED), GAP-34, GAP-38` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/01_Business_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-BIZ-019` | External Source Documents Verification (`A-F*`, `B-F*`, `A-D*`, `C06`) — NEEDS EVIDENCE *(Findings: `SRC-09`, `SRC-10`)* | **HIGH** | Project Manager / Business Owner | กระทบข้อกำหนด `FR!D4:D35, NFR!E3:E9, FR-07.1, FR-10.1` (บล็อกค่า `TBD` และ SRS Baseline) | ส่งมอบเอกสารต้นทางภายนอกหรือลงนาม Waiver ประกาศ New Source of Truth | Prior to SRS Baseline | **NEEDS EVIDENCE** |
| `DEC-TECH-001` | Backend Runtime, ORM & Password Hashing Standardization *(Findings: `SRC-08`)* | **HIGH** | Solution Architect / Technical Lead | กระทบข้อกำหนด `Overview!C27:D27, NFR-03` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/02_Technical_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-002` | Real-Time Transport Protocol (WebSocket vs SSE) for Live Scoreboard & OBS Overlay *(Findings: `FRA-24`)* | **HIGH** | Backend Architect / Solution Architect | กระทบข้อกำหนด `FR-07.1, FR-07.2, NFR-02, NFR-06, Overview!D27` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/02_Technical_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-003` | Offline Sync Conflict Resolution, Re-Authentication & Online Optimistic Locking *(Findings: `FRA-23`, `DBA-09`, `BRA-16`)* | **HIGH** | Backend Architect / Frontend Lead / Database Architect | กระทบข้อกำหนด `FR-06.3, RULE-04, NFR-04, T10, matches, match_entries, RISK-06` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/02_Technical_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-004` | Notification Channel Architecture (LINE Messaging API & Web Push Keys/Outbox) *(Findings: `SRC-07`, `FRA-33`, `DBA-15`)* | **MEDIUM** | Backend Architect / Product Owner | กระทบข้อกำหนด `FR-10.1, Overview!D35, push_subscriptions, GAP-25, GAP-37, RISK-13` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/02_Technical_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-005` | JSONB Schema Versioning & API Validation Standard *(Findings: `DBA-20`)* | **MEDIUM** | Backend Architect / Database Architect | กระทบข้อกำหนด `events.theme_config, divisions.tie_breaker_rules, match_entries.score_detail, audit_logs(old_value, new_value)` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/02_Technical_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-006` | Monitoring, Alerting & Maintainability Engineering Standards *(Findings: `NFRA-02`)* | **MEDIUM** | DevOps Lead / Technical Lead | กระทบข้อกำหนด `NFR-11(PROPOSED), NFR-13(PROPOSED), GAP-33, GAP-35, RISK-11` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/02_Technical_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-002` | Super Admin Scope & Break-Glass Policy on Competition Results *(Findings: `RBA-06`)* | **HIGH** | Business Owner / Security Architect | กระทบข้อกำหนด `RBAC!F4:F11, RBAC!C18, audit_logs, RISK-19` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/03_Security_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-SEC-003` | Suspended Account Enforcement & Session / Refresh Token Policy *(Findings: `RBA-09`, `RBA-17`, `DBA-24`)* | **HIGH** | Security Architect / Backend Architect | กระทบข้อกำหนด `FR-12.1, NFR-03, RBAC!C16, users.is_active, refresh_tokens, GAP-40` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/03_Security_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-004` | Security Controls Baseline (Password Policy, Rate Limiting, Lockout, MFA, File Upload & Headers) *(Findings: `RBA-17`, `NFRA-05`)* | **HIGH** | Security Architect / Business Owner | กระทบข้อกำหนด `NFR-03, FR-01.2, FR-02.1, FR-03.1, FR-04.2, FR-12.1, GAP-02, GAP-28, GAP-36, RISK-10` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/03_Security_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-SEC-005` | Public Bearer Token Standard (`obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token`) *(Findings: `RBA-18`)* | **MEDIUM** | Security Architect | กระทบข้อกำหนด `venues, athletes, matches, certificates, FR-04.3, FR-05.1, FR-07.2, FR-08.4, RISK-18` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/03_Security_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-006` | Object-Level Tenant Guard Architecture (Layer 4.5) *(Findings: `XDA-06`)* | **HIGH** | Security Architect / Backend Architect | กระทบข้อกำหนด `RBAC!A16:D20, RULE-01, T06, RISK-01` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/03_Security_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-DB-002` | Primary Key Data Type Standard (`UUID v7` vs `BIGSERIAL`) *(Findings: `DBA-04`)* | **HIGH** | Database Architect / Backend Architect | กระทบข้อกำหนด `Database!C4:C23 (All 20 Tables)` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/04_Database_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |
| `DEC-DB-003` | Referential Actions (`ON DELETE`) & Soft Delete / Archive Policy *(Findings: `DBA-05`)* | **HIGH** | Database Architect / Business Owner | กระทบข้อกำหนด `Database!E4:E23 (All FKs), FR-02.1, FR-03.1` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/04_Database_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-DB-004` | Multi-Institution Athlete Identifier Uniqueness (`athletes` Table) *(Findings: `DBA-14`)* | **MEDIUM** | เจ้าของระบบ / Database Architect | กระทบข้อกำหนด `FR-04.2, athletes, Overview!B7:B8, RISK-17` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/04_Database_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING BUSINESS DECISION** |
| `DEC-DB-005` | Denormalization Controls (`match_rosters.entry_id`, `score_display`) & `institutions` Table *(Findings: `DBA-19`)* | **MEDIUM** | Database Architect / Product Owner | กระทบข้อกำหนด `events.institution_name, match_rosters.entry_id, match_entries.score_display` (บล็อกค่า `TBD` และ SRS Baseline) | พิจารณาทางเลือกใน `remediation/03_Decision_Register/04_Database_Decisions.md` และลงนามใน `05_Decision_Log.md` | Prior to SRS Baseline | **PENDING TECHNICAL DECISION** |

### 15.3 Open Audit Findings (Authoritative Phase 5.1 Partition: `10 VERIFIED / 23 RESOLVED / 4 CONFIRMED / 97 OPEN = 134 Total`)

> **Status Integrity Rule (`09_Finding_Status_Integrity_Audit.md`):**
> - **`VERIFIED` (10):** `SRC-01`, `SRC-02`, `SRC-03`, `SRC-04`, `FRA-01`, `FRA-12`, `NFRA-01`, `NFRA-10`, `XDA-02`, `XDA-07` — แก้ไขและตรวจยืนยันอิสระแล้ว
> - **`CONFIRMED` (4 — Baseline Non-Defect, ไม่ถือเป็น Closed Remediation):** `FRA-30`, `RBA-20`, `DBA-27`, `BRA-15`
> - **`RESOLVED` (23 — รอ Stakeholder Sign-Off / Independent Verification):** ดูตาราง 15.3.2
> - **`OPEN` (97 — 3 CRITICAL, 38 HIGH, 41 MEDIUM, 15 LOW):** ดูตาราง 15.3.1

#### 15.3.1 All 97 Open Audit Findings (`OPEN`)

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `BRA-02` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-007, DEC-BIZ-009). | **CRITICAL** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-007, DEC-BIZ-009). | อนุมัติ `DEC-BIZ-007`, `DEC-BIZ-009` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-03` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-DB-001). | **CRITICAL** | DB/Sec Architect | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-DB-001). | อนุมัติ `DEC-DB-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `RBA-08` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-001). | **CRITICAL** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-001). | อนุมัติ `DEC-SEC-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-03` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | อนุมัติ `DEC-BIZ-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-04` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-003). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-003). | อนุมัติ `DEC-BIZ-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-05` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | อนุมัติ `DEC-BIZ-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-06` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | อนุมัติ `DEC-BIZ-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-07` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | อนุมัติ `DEC-BIZ-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-08` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | อนุมัติ `DEC-BIZ-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-10` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | อนุมัติ `DEC-BIZ-005` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-02` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-002). | **HIGH** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-002). | อนุมัติ `DEC-BIZ-002` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-05` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-DB-003). | **HIGH** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-DB-003). | อนุมัติ `DEC-DB-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-07` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | **HIGH** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | อนุมัติ `DEC-BIZ-011` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-09` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-003). | **HIGH** | DB/Sec Architect | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-003). | อนุมัติ `DEC-TECH-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `DBA-10` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-006). | **HIGH** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-006). | อนุมัติ `DEC-BIZ-006` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-12` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | **HIGH** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | อนุมัติ `DEC-BIZ-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-14` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-DB-004). | **HIGH** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-DB-004). | อนุมัติ `DEC-DB-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-07` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | อนุมัติ `DEC-BIZ-010` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-14` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | อนุมัติ `DEC-BIZ-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-16` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | อนุมัติ `DEC-BIZ-005` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-19` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-006). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-006). | อนุมัติ `DEC-BIZ-006` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-22` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-002). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-002). | อนุมัติ `DEC-BIZ-002` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-23` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-003). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-003). | อนุมัติ `DEC-TECH-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `FRA-26` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004, DEC-BIZ-009). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004, DEC-BIZ-009). | อนุมัติ `DEC-BIZ-004`, `DEC-BIZ-009` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-27` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-003). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-003). | อนุมัติ `DEC-BIZ-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-28` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | อนุมัติ `DEC-BIZ-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-29` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | อนุมัติ `DEC-BIZ-014` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-34` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | อนุมัติ `DEC-BIZ-015` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-35` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | อนุมัติ `DEC-BIZ-011` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-36` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-001). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-001). | อนุมัติ `DEC-SEC-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `NFRA-02` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014, DEC-BIZ-017, DEC-TECH-006). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014, DEC-BIZ-017, DEC-TECH-006). | อนุมัติ `DEC-BIZ-014`, `DEC-BIZ-017`, `DEC-TECH-006` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `NFRA-04` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-016). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-016). | อนุมัติ `DEC-BIZ-016` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `NFRA-05` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-004). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-004). | อนุมัติ `DEC-SEC-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `NFRA-06` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-017). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-017). | อนุมัติ `DEC-BIZ-017` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `NFRA-08` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-016). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-016). | อนุมัติ `DEC-BIZ-016` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-06` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-002). | **HIGH** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-002). | อนุมัติ `DEC-SEC-002` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-07` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | **HIGH** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | อนุมัติ `DEC-BIZ-014` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-16` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | **HIGH** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | อนุมัติ `DEC-BIZ-014` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-17` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-003, DEC-SEC-004). | **HIGH** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-SEC-003, DEC-SEC-004). | อนุมัติ `DEC-SEC-003`, `DEC-SEC-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `XDA-01` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | อนุมัติ `DEC-BIZ-015` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `XDA-06` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-006). | **HIGH** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-006). | อนุมัติ `DEC-SEC-006` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `BRA-09` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | อนุมัติ `DEC-BIZ-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-11` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-003). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-003). | อนุมัติ `DEC-BIZ-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-12` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-002). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-002). | อนุมัติ `DEC-BIZ-002` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-13` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-006). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-006). | อนุมัติ `DEC-BIZ-006` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-14` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | อนุมัติ `DEC-BIZ-011` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-16` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-003). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-003). | อนุมัติ `DEC-TECH-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `BRA-17` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-007). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-007). | อนุมัติ `DEC-BIZ-007` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `BRA-18` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | อนุมัติ `DEC-BIZ-010` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-04` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-DB-002). | **MEDIUM** | DB/Sec Architect | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-DB-002). | อนุมัติ `DEC-DB-002` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `DBA-15` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-004). | **MEDIUM** | DB/Sec Architect | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-004). | อนุมัติ `DEC-TECH-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `DBA-16` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-009). | **MEDIUM** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-009). | อนุมัติ `DEC-BIZ-009` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-20` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-005). | **MEDIUM** | DB/Sec Architect | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-005). | อนุมัติ `DEC-TECH-005` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `DBA-21` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | **MEDIUM** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | อนุมัติ `DEC-BIZ-010` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-24` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-003). | **MEDIUM** | DB/Sec Architect | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-003). | อนุมัติ `DEC-SEC-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `DBA-25` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | **MEDIUM** | DB/Sec Architect | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-014). | อนุมัติ `DEC-BIZ-014` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-03` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | อนุมัติ `DEC-BIZ-015` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-05` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | อนุมัติ `DEC-BIZ-012` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-10` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-13` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-15` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-001). | อนุมัติ `DEC-BIZ-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-17` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | อนุมัติ `DEC-BIZ-012` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-20` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-004). | อนุมัติ `DEC-BIZ-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-21` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | อนุมัติ `DEC-BIZ-005` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-24` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-007, DEC-TECH-002). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-007, DEC-TECH-002). | อนุมัติ `DEC-BIZ-007`, `DEC-TECH-002` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-31` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | อนุมัติ `DEC-BIZ-012` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-33` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-004). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-004). | อนุมัติ `DEC-TECH-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `NFRA-03` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-018). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-018). | อนุมัติ `DEC-BIZ-018` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-09` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-003). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-003). | อนุมัติ `DEC-SEC-003` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `RBA-10` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | อนุมัติ `DEC-BIZ-010` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-11` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-005). | อนุมัติ `DEC-BIZ-005` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-12` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-008). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-008). | อนุมัติ `DEC-BIZ-008` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-13` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | อนุมัติ `DEC-BIZ-012` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-14` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | อนุมัติ `DEC-BIZ-012` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-15` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | อนุมัติ `DEC-BIZ-010` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `RBA-18` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-005). | **MEDIUM** | Security Architect / BO | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-SEC-005). | อนุมัติ `DEC-SEC-005` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `SRC-05` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | อนุมัติ `DEC-BIZ-015` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `SRC-07` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-004). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-004). | อนุมัติ `DEC-TECH-004` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `SRC-09` | Remains OPEN — blocked by `NEEDS EVIDENCE` (DEC-BIZ-019). | **MEDIUM** | PM / Business Owner | Remains OPEN — blocked by `NEEDS EVIDENCE` (DEC-BIZ-019). | อนุมัติ `DEC-BIZ-019` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (NEEDS EVIDENCE)** |
| `SRC-11` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-010). | อนุมัติ `DEC-BIZ-010` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `XDA-04` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `XDA-08` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **MEDIUM** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `DBA-19` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-DB-005). | **LOW** | DB/Sec Architect | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-DB-005). | อนุมัติ `DEC-DB-005` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `FRA-08` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-09` | Remains OPEN — blocked by `PROPOSED` (optional enhancement). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PROPOSED` (optional enhancement). | กำหนดค่า Baseline/Sign-off เพื่อปิด `FRA-09` | Prior to SRS Baseline | **OPEN (PROPOSED)** |
| `FRA-11` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-18` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-25` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-012). | อนุมัติ `DEC-BIZ-012` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-32` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `FRA-37` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-011). | อนุมัติ `DEC-BIZ-011` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `NFRA-07` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-018). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-018). | อนุมัติ `DEC-BIZ-018` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `NFRA-09` | Reclassified from Phase 5 'Closed' bucket → OPEN (CONFIRMED Core + Residual LOW Gap): `NFR-07` <=15 min target is confirmed, but baseline hardware/network environment spec remains `TBD` (`02_Updated_Non_Functional_Requirements.md`). | **LOW** | DevOps / Infra Lead | Reclassified from Phase 5 'Closed' bucket → OPEN (CONFIRMED Core + Residual LOW Gap): `NFR-07` <=15 min target is confirmed, but baseline hardware/network environment spec remains `TBD` (`02_Updated_Non_Functional_Requirements.md`). | กำหนดค่า Baseline/Sign-off เพื่อปิด `NFRA-09` | Prior to SRS Baseline | **OPEN (CONFIRMED Core + Residual Gap)** |
| `RBA-05` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | **LOW** | Security Architect / BO | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-013). | อนุมัติ `DEC-BIZ-013` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `SRC-06` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-015). | อนุมัติ `DEC-BIZ-015` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |
| `SRC-08` | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-001). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING TECHNICAL DECISION` (DEC-TECH-001). | อนุมัติ `DEC-TECH-001` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING TECHNICAL DECISION)** |
| `SRC-10` | Remains OPEN — blocked by `NEEDS EVIDENCE` (DEC-BIZ-019). | **LOW** | PM / Business Owner | Remains OPEN — blocked by `NEEDS EVIDENCE` (DEC-BIZ-019). | อนุมัติ `DEC-BIZ-019` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (NEEDS EVIDENCE)** |
| `SRC-12` | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-016). | **LOW** | Business Owner / Domain Lead | Remains OPEN — blocked by `PENDING BUSINESS DECISION` (DEC-BIZ-016). | อนุมัติ `DEC-BIZ-016` → อัปเดต SRS → ทำ Independent Re-Verification | Prior to SRS Baseline | **OPEN (PENDING BUSINESS DECISION)** |

#### 15.3.2 All 23 Resolved Findings Pending Verification & Sign-Off (`RESOLVED` — `BLK-13`)

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `BRA-01` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-01` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-08` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-11` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `FRA-02` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `RBA-01` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `RBA-02` | Downgraded VERIFIED → RESOLVED: Guard fix (`PERM-DSP-01`) lives inside the new Proposed RBAC Permission Matrix (`CHG-064`, `Approval Status = PENDING APPROVAL`) and depends on parent `RBA-01` sign-off. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `XDA-03` | Downgraded VERIFIED → RESOLVED: Expanded Test Catalogue (`T11..T30`) introduces new proposed Test IDs (`CHG-107`, `Approval Status = PENDING APPROVAL`). | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `XDA-05` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **HIGH** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-06` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-13` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-17` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-18` | Downgraded VERIFIED → RESOLVED: FK indexes drafted in Working Copy (`CHG-073..088`) require DB Architect sign-off alongside `DBA-17` (ensuring consistent verification threshold). | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-29` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `FRA-04` | Downgraded VERIFIED → RESOLVED: Sub-FR decomposition introduces new proposed Sub-IDs (`FR-*.a/b`) logged as `PENDING APPROVAL` in ID Change Log. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `FRA-06` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `RBA-03` | Downgraded VERIFIED → RESOLVED: Guard fix (`PERM-CRT-01`) lives inside the new Proposed RBAC Permission Matrix (`CHG-065`, `Approval Status = PENDING APPROVAL`) and depends on parent `RBA-01` sign-off. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `RBA-04` | Downgraded VERIFIED → RESOLVED: Guard fix (`PERM-ACC-01`) lives inside the new Proposed RBAC Permission Matrix (`CHG-066`, `Approval Status = PENDING APPROVAL`) and depends on parent `RBA-01` sign-off. | **MEDIUM** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-22` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **LOW** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-23` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **LOW** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-26` | No change — drafted in Working Copy with CHANGELOG entry, awaiting formal sign-off before VERIFIED. | **LOW** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `DBA-28` | Downgraded VERIFIED → RESOLVED: Relationship documentation update references proposed table `entry_athletes` (`DBA-08` is `RESOLVED`, pending sign-off). | **LOW** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |
| `RBA-19` | Downgraded VERIFIED → RESOLVED: Public vs back-office scope clarification relies on Proposed `PERM-PUB-01` (`CHG-059`, `Approval Status = PENDING APPROVAL`). | **LOW** | BA Lead / QA Lead / Product Owner | แก้ไขร่างใน Working Copy แล้วแต่ `CHANGELOG.md` ยัง `PENDING APPROVAL` | ลงนามรับรอง Working Copy + Independent Sign-off (`BLK-13`) | Prior to SRS Baseline | **RESOLVED (Unverified)** |

### 15.4 Unresolved Conflicts & Source-Corpus Discrepancies

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `CNF-01` | `RULE-01` vs 7 ตารางลูกขาด `event_id` (`DBA-03`) | **CRITICAL** | DB & Security Architect | ขัดแย้งระหว่างกฎ Tenant Isolation กับโครงสร้างตารางจริง | อนุมัติ `DEC-DB-001` | Group 1 | **OPEN** |
| `CNF-02` | Event Admin จัดการบัญชีบนตารางกลาง `users` (`RBA-08`) | **CRITICAL** | Security Architect & BO | เสี่ยง Cross-Tenant Account Takeover (`RISK-02`) | อนุมัติ `DEC-SEC-001` | Group 1 | **OPEN** |
| `CNF-03` | Super Admin `RBAC!F9` (ห้ามเขียน) vs Layer 3 Bypass (`RBA-06`) | **HIGH** | Security Architect & BO | สิทธิ์ Super Admin ใน Matrix ขัดกับคำอธิบาย Middleware | อนุมัติ `DEC-SEC-002` | Tier 2 | **OPEN** |
| `CNF-04` | `RULE-04` ระบุใช้ `client_request_id` & `match_entries.updated_at` แต่ DB ไม่มีคอลัมน์ (`DBA-09`) | **HIGH** | Backend & DB Architect | ทำ Offline Idempotency & Concurrency ไม่ได้ตามกฎ | อนุมัติ `DEC-TECH-003` | Tier 2 | **OPEN** |
| `CNF-05` | Phase 1 (`FR-03.2`, `08.1`, `12.1`) พึ่งพาฟีเจอร์ Phase 3 (`FR-05.3`, `08.2`, `11.1`) (`XDA-01`) | **HIGH** | Product Owner / PM | Phase 1 เปิดใช้งานจริงไม่ครบ (`RISK-05`) | อนุมัติ Phase Re-Alignment `DEC-BIZ-015` | Tier 2 | **OPEN** |
| `CNF-06` | Roadmap ขัดกับ FR Sheet: `FR-02.2`, `FR-05.4`, Campus Map (`SRC-05`, `SRC-06`) | **MEDIUM** | Product Owner / PM | ขอบเขต Phase 1/2/3 ไม่ตรงกันระหว่าง 2 ชีตใน Excel | อนุมัติ `DEC-BIZ-015` | Tier 2 | **OPEN** |
| `CNF-07` | `divisions.format` ใส่ `esports` (ชนิดกีฬา) ปนกับ Format แข่ง (`FRA-14`) | **HIGH** | Sports Director | อีสปอร์ตไม่สามารถเลือก Knockout/Round Robin ได้ | อนุมัติ `DEC-BIZ-001` | Tier 2 | **OPEN** |
| `CNF-08` | `FR-04.2` ห้ามนักกีฬาซ้ำข้ามรุ่น vs `Database!E12` ระบุ M:N (`FRA-16`) | **HIGH** | Business Owner | จำกัดการลงแข่งหลายรุ่นของนักกีฬาโดยไม่ชัด | อนุมัติ `DEC-BIZ-005` | Tier 2 | **OPEN** |
| `CNF-09` | Onboarding สถาบันใหม่เขียนไว้ 3 แบบขัดกัน (`SRC-11`) | **MEDIUM** | Product Owner | ไม่ชัดว่า Super Admin สร้าง, สมัครรออนุมัติ, หรือ Self-Serve | อนุมัติ `DEC-BIZ-010` | Tier 2 | **OPEN** |
| `CNF-10` | Team Manager Theme Preview `RBAC!D5` vs Guard `G5` (`RBA-05`) & Scorekeeper `RBAC!C12` Match vs Sport (`RBA-10`) | **MEDIUM** | Product Owner | รายละเอียดสิทธิ์ใน RBAC ขัดกับ DB/Guard | อนุมัติ `DEC-BIZ-013`, `DEC-BIZ-010` | Tier 2 | **OPEN** |
| `CNF-11` | LINE Notify (ยุติบริการแล้ว) vs LINE Messaging API (`SRC-07`) | **MEDIUM** | Backend Architect & PO | พึ่งพาบริการที่ปิดตัวแล้ว (`RISK-13`) | อนุมัติ `DEC-TECH-004` | Tier 2 | **OPEN** |
| `CNF-12` | 3 Guard Conflicts (`RBA-02` Dispute, `RBA-03` E-Cert, `RBA-04` Self-Password) | **HIGH** | QA Lead / Security Architect | แก้ร่างใน `03_Updated_RBAC_Permission_Matrix.md` แล้ว | Sign-off Working Copy (`BLK-13`) | Tier 3 | **RESOLVED (Unverified)** |
| `CNF-DOC-01` | Source-Corpus Discrepancy: `09_Risk_Register.md` (`6C/10H/4M`) vs `11_Final_Audit_Report.md` (`4C/7H/9M`) | **LOW** | BA Lead / QA Lead | คงความโปร่งใสโดยไม่แก้ไฟล์ Audit ต้นฉบับ — ยึด `09_Risk_Register.md` เป็น Authoritative | บันทึกไว้เป็น Baseline Clarification | Documented | **CONSOLIDATED (Authoritative Set)** |
| `CNF-DOC-02` | Source-Corpus Discrepancy: Phase 5 (`18V/15R/5C/96O`) vs Phase 5.1 `09_Finding_Status_Integrity_Audit.md` (`10V/23R/4C/97O`) | **LOW** | QA Lead | ยึด `09_Finding_Status_Integrity_Audit.md` เป็น Authoritative Status | ห้ามอ้างตัวเลข Phase 5 เดิม | Documented | **CONSOLIDATED (Authoritative Set)** |
| `CNF-DOC-03` | Source-Corpus Delta: `03_Decision_Register/` มี Option A/B ส่วน `06_Critical_Decision_Review/` เพิ่ม Option C สำหรับ 4 Critical Decisions | **LOW** | BA Lead | คงทั้ง 2 เอกสารไม่แก้ของเดิม และนำเสนอครบทั้ง Option A/B/C ใน SRS และ Handover Package | Decision Owners พิจารณาครบ A/B/C | Documented | **CONSOLIDATED (All Options Shown)** |

### 15.5 Missing Evidence (`NEEDS EVIDENCE` — `BLK-05`)

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `SRC-09` (`DEC-BIZ-019`) | เอกสารต้นทางภายนอกที่อ้างใน Excel (`A-F01`–`A-F08`, `B-F01`–`B-F10`, `A-D02`, `A-D04`, `A-D07`, `C06`, `B-Scope`) **จำนวน 23 รหัสเอกสาร `NOT FOUND`** ใน Workspace | **HIGH** | Project Manager / Business Owner | External Backward Traceability = `0/32 (0.0%)` และตรวจสอบคู่มือติดตั้ง `A-D04` ใน `T08` ไม่ได้ | นำเข้าเอกสารต้นทางเข้า Repository หรืออนุมัติ Waiver ประกาศให้ Remediated SRS เป็น New Source of Truth | Prior to SRS Baseline | **OPEN (NEEDS EVIDENCE)** |
| `SRC-10` (`DEC-BIZ-019`) | พบรหัสอ้างอิง `B-F09` ซ้ำกันใน 2 FRs ที่ต่างกัน (`FR-07.1` Live Scoreboard และ `FR-10.1` Notifications) | **MEDIUM** | Project Manager / Business Owner | ไม่สามารถชี้ขาดความถูกต้องของ Backward Reference ได้หากไม่มีเอกสารต้นทาง | ตรวจสอบกับเอกสาร `B-F*` ตัวจริงหรือยืนยันผ่าน Waiver ใน `DEC-BIZ-019` | Prior to SRS Baseline | **OPEN (NEEDS EVIDENCE)** |
| `NFRA-09` (`BLK-12`) | `NFR-07` (ติดตั้งเครื่องเปล่า `<= 15 นาที`) ยืนยันเกณฑ์หลักแล้วแต่ขาด Baseline Hardware/Network Environment Spec (CPU/RAM/Bandwidth/Pre-pull vs Cold pull) | **LOW** | DevOps Lead / Technical Lead | การทดสอบ `T08` ไม่มีเงื่อนไขสิ่งแวดล้อมมาตรฐานเปรียบเทียบ | ระบุ Baseline Environment Spec เป็นลายลักษณ์อักษรเพื่อปิด `NFRA-09` | Prior to SRS Baseline | **OPEN (Residual LOW Gap)** |

### 15.6 Residual Risks & Accepted Risks (`04_Updated_Risk_Register.md` — 20 Risks Total · `0` Formally Accepted)

> **Risk Acceptance Integrity:** ปัจจุบันมี **Accepted Risks = 0 รายการ** และ Risk Owner ทั้ง 20 รายการยังคงเป็น `TBD` (`BLK-14`) ห้ามลดระดับความเสี่ยงที่ผูกกับ Decision ที่ยังไม่ได้รับอนุมัติ (4 CRITICAL: `RISK-01`, `RISK-03`, `RISK-04`, `RISK-14` · 8 HIGH · 6 MEDIUM · 2 LOW)

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `RISK-01` | ข้อมูลรั่ว/ปนข้าม Tenant (7 ตารางลูกขาด `event_id` + ไม่มี Composite FK) *(Init: 4×5=20 CRITICAL → Resid: 4×5=20)* | **CRITICAL** | `TBD` | ออกแบบ Composite Tenant FK + RLS + Layer 4.5 แล้ว แต่ยังไม่ได้รับอนุมัติ (ความเสี่ยงยังคงเดิมจนกว่าจะอนุมัติ) | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-DB-001`, `DEC-SEC-006`** |
| `RISK-03` | ผลแข่ง/เหรียญ/เกียรติบัตรขัดแย้งกันหลังปลดล็อกหรือข้อพิพาท *(Init: 4×5=20 CRITICAL → Resid: 4×5=20)* | **CRITICAL** | `TBD` | ออกแบบ State Machine, Cascade Reset & Revoke Certificate แล้ว แต่รอ Business Owner อนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-007`, `DEC-BIZ-009`** |
| `RISK-04` | ทีมพัฒนาตีความสถานะ/Workflow ต่างกันเพราะไม่มี Enum *(Init: 5×4=20 CRITICAL → Resid: 4×4=16)* | **CRITICAL** | `TBD` | ร่าง State Machines ครบใน Working Copy แต่ยังต้องรออนุมัติค่า Enum จริง | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-010`** |
| `RISK-05` | Phase 1 ใช้งานไม่ได้ครบเพราะพึ่งฟีเจอร์ Phase 3 *(Init: 4×4=16 CRITICAL → Resid: 3×4=12)* | **HIGH** | `TBD` | จัดทำ Phase Re-alignment Plan และเพิ่มร่าง `FR-14.2` แล้ว รออนุมัติปรับ Phase | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **MITIGATING — Pending `DEC-BIZ-015`** |
| `RISK-06` | บันทึกคะแนนซ้ำหรือเขียนทับผลใหม่ระหว่างซิงค์ออฟไลน์/ออนไลน์ *(Init: 4×4=16 CRITICAL → Resid: 3×4=12)* | **HIGH** | `TBD` | ออกแบบ `idempotency_keys` + Optimistic Locking (`version`) แล้ว รอ Technical Approval | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-TECH-003`** |
| `RISK-14` | ตัดสินอันดับ Round Robin ผิดหรือถูกโต้แย้งเพราะไม่มีกฎแต้ม/Tie-breaker *(Init: 4×4=16 CRITICAL → Resid: 4×4=16)* | **CRITICAL** | `TBD` | ออกแบบ Configurable Points/Tie-breaker แล้ว รอ Sports Director อนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-003`** |
| `RISK-02` | Event Admin ยึดบัญชีข้าม Tenant ผ่านตารางบัญชีกลาง `users` *(Init: 3×5=15 HIGH → Resid: 3×5=15)* | **HIGH** | `TBD` | ออกแบบแยก Event Membership ออกจาก Global Credential แล้ว รออนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-SEC-001`** |
| `RISK-16` | Scope creep / ประเมินงานผิด เพราะ FR ไม่ Atomic และไม่มี AC *(Init: 5×3=15 HIGH → Resid: 2×3=6)* | **MEDIUM** | `TBD` | ขยาย 11 ฟิลด์ + แตก 15 Sub-FR + ร่าง AC ครบ ลดโอกาสตีความผิดได้มาก (เหลือส่วน Pending Decisions) | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **REDUCED — `FRA-01`, `FRA-04` VERIFIED** |
| `RISK-07` | ตรวจเวลาชน/Auto-Schedule ผิดเพราะไม่มีระยะเวลาแมตช์ *(Init: 4×3=12 HIGH → Resid: 3×3=9)* | **MEDIUM** | `TBD` | ออกแบบ `scheduled_end_at` + Buffer แล้ว รออนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-006`** |
| `RISK-08` | ไม่รองรับกีฬาบุคคล/`ranking` ในกีฬาสี/มหาลัย *(Init: 3×4=12 HIGH → Resid: 3×4=12)* | **HIGH** | `TBD` | เสนอ Option B/C รองรับกีฬาบุคคลแล้ว รอ Business Owner ยืนยัน Scope | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-001`** |
| `RISK-09` | ละเมิด PDPA จากการเปิดเผยรูป/รหัสนักศึกษา/เกียรติบัตร *(Init: 3×4=12 HIGH → Resid: 3×4=12)* | **HIGH** | `TBD` | ร่าง `NFR-10` และ Field Whitelist แล้ว รอ DPO/เจ้าของระบบอนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-014`** |
| `RISK-10` | Brute-force / Credential Stuffing เพราะขาด Rate Limit/Lockout *(Init: 3×4=12 HIGH → Resid: 3×4=12)* | **HIGH** | `TBD` | ร่าง OWASP Security Baseline + Lockout columns แล้ว รออนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-SEC-004`** |
| `RISK-11` | ระบบล่มวันแข่งเพราะขาด Capacity/Availability/Monitoring *(Init: 3×4=12 HIGH → Resid: 3×4=12)* | **HIGH** | `TBD` | เพิ่ม Draft `NFR-08`, `NFR-11` และ `T30` แล้ว รออนุมัติเป้าหมาย Peak/Uptime | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-016`, `DEC-BIZ-017`, `DEC-TECH-006`** |
| `RISK-15` | Team Manager ยื่นข้อพิพาทไม่ได้เพราะ Guard ขัด Matrix *(Init: 4×3=12 HIGH → Resid: 2×3=6)* | **MEDIUM** | `TBD` | แก้ Guard `PERM-DSP-01` เรียบร้อยแล้ว เหลือเพียงอนุมัติ Dispute SLA & ตาราง `disputes` | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **REDUCED — `RBA-02` VERIFIED; Pending `DEC-BIZ-011`** |
| `RISK-19` | Super Admin มีสิทธิ์กว้างเกินจำเป็นโดยไม่มีการควบคุม *(Init: 3×4=12 HIGH → Resid: 3×4=12)* | **HIGH** | `TBD` | เสนอโหมด Break-Glass + Audit Reason แล้ว รออนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-SEC-002`** |
| `RISK-20` | ผู้มีส่วนได้ส่วนเสียเชื่อว่าสเปก 'สมบูรณ์ 100%' จึงเริ่มพัฒนาก่อนแก้ช่องว่าง *(Init: 4×3=12 HIGH → Resid: 1×3=3)* | **LOW** | `TBD` | แทนที่ข้อความรับรองเกินจริงด้วย Working Copy Status และ Gate `NOT READY FOR SRS` อย่างชัดเจน | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **MITIGATED — `SRC-01` VERIFIED** |
| `RISK-12` | สูญเสียผลแข่งเพราะ Backup ไม่มี RPO/RTO และไม่ทดสอบ Restore *(Init: 2×5=10 MEDIUM → Resid: 2×5=10)* | **MEDIUM** | `TBD` | แยก `NFR-09` พร้อมเสนอ WAL/PITR แล้ว รออนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-BIZ-017`** |
| `RISK-17` | รหัสนักศึกษาชนกันในงานกีฬาสัมพันธ์ 4 มหาวิทยาลัย *(Init: 3×3=9 MEDIUM → Resid: 3×3=9)* | **MEDIUM** | `TBD` | เสนอ Multi-Institution Unique Scope แล้ว รออนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-DB-004`** |
| `RISK-18` | E-ID QR ถูกแคปหน้าจอไปสวมสิทธิ์หน้าสนาม *(Init: 3×3=9 MEDIUM → Resid: 2×3=6)* | **MEDIUM** | `TBD` | ออกแบบ CSPRNG Token + Rotate/Revoke + เทียบรูปถ่ายแล้ว รออนุมัติ | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **OPEN — Pending `DEC-SEC-005`, `DEC-BIZ-012`** |
| `RISK-13` | LINE Notify ยุติให้บริการ / โควตา LINE Messaging API *(Init: 4×2=8 MEDIUM → Resid: 2×2=4)* | **LOW** | `TBD` | ตัด LINE Notify ออกจาก Working Copy + ออกแบบ `notification_logs` Dedup แล้ว เหลือยืนยันงบโควตา OA | แต่งตั้ง Risk Owner จริงและปิด Decision/Mitigation ที่เกี่ยวข้อง (`BLK-14`) | Prior to SRS Baseline | **REDUCED — Pending `DEC-TECH-004`** |

### 15.7 Deferred Requirements (`0` Formally Approved Deferrals)

| ID | Description | Severity | Owner | Impact | Required Action | Target Resolution | Status |
|---|---|---|---|---|---|---|---|
| `DEF-CAND-01` | ข้อกำหนด Phase 3 ที่เสนอปรับ/จัดลำดับใหม่ในแผน Phase Re-Alignment (`FR-05.3` Auto-Scheduler, `FR-08.4` E-Cert, `FR-09.2` Social Card, `FR-10.1` Notifications) และ `FR-09.3b` (หน้าเกี่ยวกับผู้พัฒนา) | **MEDIUM** | Product Owner / Business Owner | หากไม่อนุมัติ Phase Re-Alignment จะเกิด `RISK-05` (Phase 1 ทำงานไม่ครบ) | พิจารณาและลงนามรับรองใน `DEC-BIZ-015` และ `DEC-BIZ-013` | Prior to SRS Baseline | **PENDING DECISION (0 Formally Deferred)** |
| `DEF-CAND-02` | การรองรับกีฬาประเภทบุคคลหลายตัวแทนต่อทีมและรูปแบบ `ranking` (Candidate Deferral เฉพาะกรณีเลือก Option A ใน `DEC-BIZ-001`) | **HIGH** | Business Owner / Sports Director | กระทบขอบเขตกรีฑา/ว่ายน้ำ/แบดมินตันเดี่ยว (`RISK-08`) | เลือก Option A (Defer) หรือ Option B/C (In-Scope) ใน `DEC-BIZ-001` | Prior to SRS Baseline | **PENDING DECISION (0 Formally Deferred)** |

---

## 16. GLOSSARY AND REFERENCES

### 16.1 Comprehensive Glossary

| Term / Abbreviation | Definition |
|---|---|
| **ACID Transaction** | คุณสมบัติของ Database Transaction (Atomicity, Consistency, Isolation, Durability) ที่บังคับใช้กับการยืนยันผล การเลื่อนสาย และ Unlock Cascade (`NFR-04`, `RULE-03`) |
| **Append-Only Audit Log** | ตาราง `audit_logs` ที่อนุญาตให้ Application เพิ่มแถวใหม่ (`INSERT`) เท่านั้น และเพิกถอนสิทธิ์ `UPDATE`/`DELETE` (`DBA-22`, `SRS-DATA-05`) |
| **Auto-Advance** | กลไกเลื่อนผู้ชนะไปยัง `matches.next_match_id` และผู้แพ้ไปยัง `matches.loser_next_match_id` (กรณี `third_place_rule='single'`) อัตโนมัติหลังรับรองผล (`FR-08.1`) |
| **Auto-Contrast** | การคำนวณ WCAG Luminance จากสีธีม/สีทีม เพื่อเลือกสีตัวอักษรขาวหรือดำที่มี Contrast Ratio `>= 4.5:1` อัตโนมัติ (`FR-01.3`, `NFR-05`) |
| **Bracket Lock (`RULE-03`)** | การล็อกไม่ให้ Scorekeeper แก้ผลแมตช์ที่รอบถัดไปเริ่มแข่งหรือจบแล้ว เพื่อป้องกันสายการแข่งขันผิดเพี้ยน |
| **Break-Glass Access** | โหมดการเข้าถึงฉุกเฉินของ Super Admin ที่มี Audit Reason และการแจ้งเตือน Event Admin (`DEC-SEC-002`) |
| **Bye (`is_bye`)** | การผ่านเข้ารอบอัตโนมัติในสาย Knockout เมื่อจำนวนทีมไม่เป็นกำลังของ 2 |
| **Composite Tenant FK** | Foreign Key แบบ 2 คอลัมน์ `(parent_id, event_id)` ที่บังคับให้แถวลูกอ้างอิงเฉพาะแถวแม่ใน `event_id` เดียวกัน (`DEC-DB-001`) |
| **Digital E-ID** | บัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์พร้อม QR Code (`e_id_qr_token`) สำหรับสแกนยืนยันตัวตนหน้าสนาม (`FR-04.3`, `FR-06.1`) |
| **Dispute Freeze (`BR-008`)** | การระงับ Auto-Advance และการออก E-Certificate ชั่วคราวระหว่างที่มีคำร้องทักท้วงผลสถานะ `open`/`under_review` (`DEC-BIZ-011`) |
| **Division (`divisions`)** | รุ่นการแข่งขันภายใต้ชนิดกีฬา เช่น ฟุตบอลชาย วอลเลย์บอลหญิง ที่มี Format, Score Type และ Tie-Breaker เฉพาะรุ่น |
| **Entry (`entries`)** | ระเบียนการลงทะเบียนทีม (หรือตัวแทนนักกีฬา) เข้าแข่งขันใน 1 รุ่น (`division`) |
| **Final Review Candidate** | สถานะเอกสาร SRS ฉบับรวมเล่มที่สมบูรณ์ด้านโครงสร้างและพร้อมส่งตรวจอนุมัติอย่างเป็นทางการ แต่ยังไม่ได้รับการลงนามเป็น `APPROVED SRS BASELINE` |
| **Idempotency (`RULE-04`)** | คุณสมบัติที่การส่ง Request เดิมซ้ำด้วย `client_request_id` เดียวกันให้ผลลัพธ์เดิมโดยไม่สร้างข้อมูลซ้ำ (`idempotency_keys`) |
| **OBS Overlay** | หน้าเว็บพื้นหลังโปร่งใส (`/obs/overlay/:token`) สำหรับโหลดเข้า OBS Studio Browser Source เพื่อแสดงสกอร์สด (`FR-07.2`) |
| **Optimistic Locking** | การควบคุมการแก้ไขพร้อมกันด้วยคอลัมน์ `version` บน `matches` และ `match_entries` หาก `version` ไม่ตรงให้คืน `409 Conflict` (`DEC-TECH-003`) |
| **Path-Based Multi-Tenancy** | การแยกงานแข่งขันของแต่ละสถาบันผ่าน URL `/e/:slug` และแปลงเป็น `resolved_event_id` ใน Middleware Layer 2 (`RULE-01`) |
| **PDPA** | พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (`NFR-10`, `DEC-BIZ-014`) |
| **Provisional vs Official** | สถานะผลคะแนนชั่วคราวที่แสดงระหว่างแข่ง/รอตรวจ เทียบกับผลทางการที่ผ่านการรับรองแล้ว (`DEC-BIZ-007`) |
| **Shared 3rd Place** | อันดับ 3 ร่วม (`third_place_rule='shared'`) — ผู้แพ้รอบรองชนะเลิศทั้ง 2 ทีมได้เหรียญทองแดงร่วมกัน (`placements.rank` ไม่ตั้ง UNIQUE) |
| **Unlock Cascade (`DEC-BIZ-009`)** | กระบวนการรีเซ็ตแมตช์ปลายทาง คำนวณเหรียญใหม่ และเพิกถอน E-Certificate เดิมใน ACID Transaction เมื่อ Event Admin ปลดล็อกเปลี่ยนผู้ชนะ |

### 16.2 Module, Role & Identifier Code Reference

| Code Prefix | Meaning | Count in Consolidated SRS | Source Authority |
|---|---|---:|---|
| `FR-01.1` – `FR-12.2` | Original Functional Requirements (12 Modules) | 32 | Original Excel (`FR` Sheet) |
| `FR-13.1` – `FR-16.1` | Proposed Remediation Functional Requirements (4 Modules) | 11 | `01_Updated_Functional_Requirements.md` |
| `NFR-01` – `NFR-07` | Original Non-Functional Requirements | 7 | Original Excel (`NFR` Sheet) |
| `NFR-08` – `NFR-14` | Proposed Remediation Non-Functional Requirements | 7 | `02_Updated_Non_Functional_Requirements.md` |
| `ROLE-01` – `ROLE-05` | Proposed Role IDs for 5 Original Roles | 5 | `03_Updated_RBAC_Permission_Matrix.md` |
| `PERM-*` | Proposed Granular Permissions (System / Event / Resource) | 23 | `03_Updated_RBAC_Permission_Matrix.md` |
| `RULE-01` – `RULE-04` | Original Data Integrity & Architectural Rules | 4 | Original Excel (`Database` Sheet) |
| `BR-001` – `BR-008` | Proposed Structured Sports Business Rules | 8 | `05_Updated_Sports_Business_Rules.md` |
| `SRS-IF-*` | SRS External Interface Requirements (`UI`, `SW`, `API`, `COM`, `INT`) | 21 | `04_External_Interface_Requirements.md` |
| `SRS-AUTH-*` / `SRS-AUTHZ-*` | SRS Authentication & Authorization Requirements | 9 | `06_User_Roles_and_Access_Control.md` |
| `SRS-DATA-*` | SRS Data Validation, Retention & Migration Requirements | 6 | `07_Data_Requirements.md` |
| `SRS-ERR-*` | SRS Error Handling & Recovery Requirements | 12 | `09_Error_Handling_and_Exceptions.md` |
| `AC-*` | Verifiable Acceptance Criteria (`FR`, `NFR`, `BR`, `SEC`, `DAT`, `IF`, `ERR`) | 97 | Section 12 of this Consolidated SRS |
| `T01` – `T10` / `T11` – `T30` | Original Core Test Cases (10) + Proposed Expanded Scenarios (20) | 30 | Excel `NFR` Sheet + `06_Updated_Cross_Domain_Traceability.md` |
| `DEC-*` | Decision Register Items (`BIZ` 19, `TECH` 6, `SEC` 6, `DB` 5 — `0 APPROVED`) | 36 | `remediation/03_Decision_Register/` & `06_Critical_Decision_Review/` |
| `CHG-001` – `CHG-108` | Remediation Change Log Entries | 108 | `remediation/04_Updated_Specification/CHANGELOG.md` |
| `SRC/FRA/NFRA/RBA/DBA/BRA/XDA-*` | Audit Findings (Phase 5.1: `10 VERIFIED`, `23 RESOLVED`, `4 CONFIRMED`, `97 OPEN`) | 134 | `audit/core-specification/` & `09_Finding_Status_Integrity_Audit.md` |
| `RISK-01` – `RISK-20` | Project & Specification Risk Register (`4C / 8H / 6M / 2L` Residual) | 20 | `09_Risk_Register.md` & `04_Updated_Risk_Register.md` |
| `BLK-01` – `BLK-14` | Formal SRS Baseline Gate Blockers (Gates 0–6: `0/7 PASS`) | 14 | `documentation/srs/baseline/SRS_BASELINE_BLOCKER_REPORT.md` |

### 16.3 Complete Source Document Inventory (79 Verified Workspace Files + Missing External References)

#### 16.3.1 Verified Source Files in Workspace (79 Files — 100% Unmodified)

| # | Relative Path in Workspace | Source Category | Verification Status |
|---:|---|---|---|
| 1 | `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` | Original Specification | Verified on Disk (Immutable) |
| 2 | `audit/core-specification/00_Executive_Summary.md` | Original Audit | Verified on Disk (Immutable) |
| 3 | `audit/core-specification/01_Source_Inventory.md` | Original Audit | Verified on Disk (Immutable) |
| 4 | `audit/core-specification/02_FR_Audit.md` | Original Audit | Verified on Disk (Immutable) |
| 5 | `audit/core-specification/03_NFR_Audit.md` | Original Audit | Verified on Disk (Immutable) |
| 6 | `audit/core-specification/04_RBAC_Security_Audit.md` | Original Audit | Verified on Disk (Immutable) |
| 7 | `audit/core-specification/05_Database_Audit.md` | Original Audit | Verified on Disk (Immutable) |
| 8 | `audit/core-specification/06_Sports_Business_Rules_Audit.md` | Original Audit | Verified on Disk (Immutable) |
| 9 | `audit/core-specification/07_Cross_Domain_Consistency.md` | Original Audit | Verified on Disk (Immutable) |
| 10 | `audit/core-specification/08_Gap_Analysis.md` | Original Audit | Verified on Disk (Immutable) |
| 11 | `audit/core-specification/09_Risk_Register.md` | Original Audit | Verified on Disk (Immutable) |
| 12 | `audit/core-specification/10_Improvement_Proposal.md` | Original Audit | Verified on Disk (Immutable) |
| 13 | `audit/core-specification/11_Final_Audit_Report.md` | Original Audit | Verified on Disk (Immutable) |
| 14 | `audit/core-specification/12_Audit_Traceability_Matrix.md` | Original Audit | Verified on Disk (Immutable) |
| 15 | `documentation/srs/00_SRS_Overview.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 16 | `documentation/srs/01_Introduction.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 17 | `documentation/srs/02_Overall_Description.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 18 | `documentation/srs/03_Functional_Requirements.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 19 | `documentation/srs/04_External_Interface_Requirements.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 20 | `documentation/srs/05_Non_Functional_Requirements.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 21 | `documentation/srs/06_User_Roles_and_Access_Control.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 22 | `documentation/srs/07_Data_Requirements.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 23 | `documentation/srs/08_Sports_Business_Rules.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 24 | `documentation/srs/09_Error_Handling_and_Exceptions.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 25 | `documentation/srs/10_Acceptance_Criteria.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 26 | `documentation/srs/11_Requirements_Traceability_Matrix.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 27 | `documentation/srs/12_Open_Issues_and_Pending_Decisions.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 28 | `documentation/srs/SRS_CHANGELOG.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 29 | `documentation/srs/SRS_DRAFT_COMPLETION_REPORT.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 30 | `documentation/srs/baseline/SRS_BASELINE_BLOCKER_REPORT.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 31 | `documentation/srs/baseline/SRS_BASELINE_READINESS_REPORT.md` | Existing SRS Draft / Baseline Gate | Verified on Disk (Immutable) |
| 32 | `remediation/00_Baseline/00_Baseline_Verification.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 33 | `remediation/00_Baseline/01_Audit_File_Inventory.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 34 | `remediation/00_Baseline/02_Original_ID_Registry.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 35 | `remediation/00_Baseline/03_Initial_Findings_Registry.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 36 | `remediation/00_Baseline/04_Baseline_Checksum.txt` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 37 | `remediation/01_Master_Remediation_Tracker.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 38 | `remediation/02_Remediation_Design/01_FR_Remediation.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 39 | `remediation/02_Remediation_Design/02_NFR_Remediation.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 40 | `remediation/02_Remediation_Design/03_RBAC_Security_Remediation.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 41 | `remediation/02_Remediation_Design/04_Database_Remediation.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 42 | `remediation/02_Remediation_Design/05_Sports_Business_Rules_Remediation.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 43 | `remediation/02_Remediation_Design/06_Cross_Domain_Remediation.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 44 | `remediation/03_Decision_Register/01_Business_Decisions.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 45 | `remediation/03_Decision_Register/02_Technical_Decisions.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 46 | `remediation/03_Decision_Register/03_Security_Decisions.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 47 | `remediation/03_Decision_Register/04_Database_Decisions.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 48 | `remediation/03_Decision_Register/05_Decision_Log.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 49 | `remediation/04_Updated_Specification/01_Updated_Functional_Requirements.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 50 | `remediation/04_Updated_Specification/02_Updated_Non_Functional_Requirements.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 51 | `remediation/04_Updated_Specification/03_Updated_RBAC_Permission_Matrix.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 52 | `remediation/04_Updated_Specification/04_Updated_Database_Specification.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 53 | `remediation/04_Updated_Specification/05_Updated_Sports_Business_Rules.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 54 | `remediation/04_Updated_Specification/06_Updated_Cross_Domain_Traceability.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 55 | `remediation/04_Updated_Specification/07_Updated_Core_Specification.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 56 | `remediation/04_Updated_Specification/CHANGELOG.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 57 | `remediation/05_Re_Audit/00_Re_Audit_Executive_Summary.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 58 | `remediation/05_Re_Audit/01_Updated_Findings_Status.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 59 | `remediation/05_Re_Audit/02_Resolved_Findings_Evidence.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 60 | `remediation/05_Re_Audit/03_Unresolved_Findings.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 61 | `remediation/05_Re_Audit/04_Updated_Risk_Register.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 62 | `remediation/05_Re_Audit/05_Updated_Traceability_Matrix.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 63 | `remediation/05_Re_Audit/06_Specification_Quality_Score.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 64 | `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 65 | `remediation/05_Re_Audit/08_Final_Validation_Checklist.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 66 | `remediation/05_Re_Audit/09_Finding_Status_Integrity_Audit.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 67 | `remediation/06_Critical_Decision_Review/01_DEC-DB-001_Tenant_Isolation.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 68 | `remediation/06_Critical_Decision_Review/02_DEC-SEC-001_Event_Admin_Permissions.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 69 | `remediation/06_Critical_Decision_Review/03_DEC-BIZ-009_Unlock_Cascade.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 70 | `remediation/06_Critical_Decision_Review/04_DEC-BIZ-007_Result_Approval.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 71 | `remediation/06_Critical_Decision_Review/05_Critical_Decision_Summary.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 72 | `remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 73 | `remediation/06_Critical_Decision_Review/07_SRS_Readiness_Impact.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 74 | `remediation/06_Critical_Decision_Review/08_Decision_Owner_Handover.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 75 | `remediation/06_Critical_Decision_Review/CRITICAL_DECISION_RE_VERIFICATION_REPORT.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 76 | `remediation/06_Critical_Decision_Review/DECISION_APPROVAL_EVIDENCE_VERIFICATION.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 77 | `remediation/06_Critical_Decision_Review/SRS_BASELINE_GATE_REASSESSMENT.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 78 | `remediation/06_Critical_Decision_Review/UPDATED_DECISION_STATUS_MATRIX.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |
| 79 | `remediation/PROGRESS.md` | Remediation & Re-Audit | Verified on Disk (Immutable) |

#### 16.3.2 External Source References Declared `NOT FOUND` (`SRC-09`, `SRC-10`, `DEC-BIZ-019`)

| External Reference IDs Cited in Original Excel | Status in Workspace | Impact & Action |
|---|---|---|
| `A-F01`, `A-F02`, `A-F03`, `A-F04`, `A-F05`, `A-F06`, `A-F07`, `A-F08` | **`NOT FOUND`** | External Upstream Traceability unavailable; pending `DEC-BIZ-019` |
| `B-F01`, `B-F02`, `B-F03`, `B-F04`, `B-F05`, `B-F06`, `B-F07`, `B-F08`, `B-F09` *(Duplicate in `FR-07.1` & `FR-10.1`)*, `B-F10` | **`NOT FOUND`** | Duplicate `B-F09` cannot be resolved without source doc (`SRC-10`) |
| `A-D02`, `A-D04` *(Deployment Manual cited in `NFR-07` & `T08`)*, `A-D07`, `C06`, `B-Scope` | **`NOT FOUND`** | Deployment manual `A-D04` unavailable for `T08` verification (`SRC-09`) |

---

*End of Consolidated Software Requirements Specification (`SRS-CSCMS-001` — `v0.9-FRC` · Status: `FINAL REVIEW CANDIDATE — APPROVAL PENDING`)*
