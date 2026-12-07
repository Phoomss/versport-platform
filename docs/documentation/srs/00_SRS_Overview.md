# 00 — SRS Overview & Document Control

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** Document Map & Governance Control · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 1. สถานะเอกสารและขอบเขตการควบคุม (Controlled Baseline Governance)

- **Version:** `0.1-DRAFT` (Controlled Working Draft — **NOT APPROVED BASELINE**)
- **Current SRS Gate (Unchanged):** **`NOT READY FOR SRS`** (อ้างอิง `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md`)
- **4 Critical Decisions ที่ยังคงสถานะ `PENDING` (0 / 4 Approved):**
  1. `DEC-DB-001` (`DBA-03` — CRITICAL): Database-level Tenant Isolation (`PENDING TECHNICAL DECISION`)
  2. `DEC-SEC-001` (`RBA-08` — CRITICAL): Event Admin Permissions on Shared `users` (`PENDING BUSINESS DECISION`)
  3. `DEC-BIZ-007` (`BRA-02` — CRITICAL): Result Approval Workflow & Provisional Display (`PENDING BUSINESS DECISION`)
  4. `DEC-BIZ-009` (`BRA-02` — CRITICAL): Unlock Cascade After Downstream Match Starts/Finishes (`PENDING BUSINESS DECISION`)
- **Source Corpus Integrity:** สร้างจากการสังเคราะห์หลักฐานจริง 58 ไฟล์ (Original Excel + 13 Audit Reports + 44 Remediation Artifacts) โดย **ไม่แก้ไขไฟล์ Immutable Sources ใดๆ**

## 2. Requirement Status Model (§5 — มาตรฐานสถานะที่ใช้ทั้งชุดเอกสาร)

| Status | ความหมายและการควบคุม |
|---|---|
| **`CONFIRMED`** | มีหลักฐานยืนยันชัดเจนในไฟล์ต้นฉบับ (หมายเหตุ: `CONFIRMED` **ไม่ได้แปลว่า** `RESOLVED` ของข้อบกพร่องโดยอัตโนมัติ) |
| **`PROPOSED`** | ข้อเสนอเชิงโครงสร้าง/เทคนิคจากทีมวิเคราะห์ — **ยังไม่ได้รับการอนุมัติ** |
| **`PENDING BUSINESS DECISION`** | รอเจ้าของระบบ/ฝ่ายจัดการแข่งขัน/DPO ตัดสินใจ (อ้างอิง `DEC-BIZ-*` / `DEC-SEC-*` / `DEC-DB-*`) |
| **`PENDING TECHNICAL DECISION`** | รอ Solution/Backend/Security/Database Architect ตัดสินใจ (อ้างอิง `DEC-TECH-*` / `DEC-SEC-*` / `DEC-DB-*`) |
| **`NEEDS EVIDENCE`** | ขาดเอกสารหรือหลักฐานต้นทาง (เช่น เอกสารภายนอก `A-F*`/`B-F*`/`A-D*`/`C06` ใน `SRC-09`/`SRC-10`) |
| **`TBD`** | ข้อมูลหรือตัวเลขเป้าหมายยังไม่สามารถกำหนดได้จนกว่าจะได้รับการยืนยัน (ไม่แต่งค่าแทนเจ้าของระบบ) |
| **`DEFERRED`** | เลื่อนการดำเนินการออกไปอย่างมีเหตุผลพร้อมบันทึก |

## 3. สารบัญเอกสาร SRS Working Draft (15 ไฟล์ใน `documentation/srs/`)

| # | ไฟล์ | หมวดหมู่ IEEE-Style SRS |
|---:|---|---|
| 1 | [00_SRS_Overview.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/00_SRS_Overview.md) | ภาพรวมการควบคุมเอกสาร, Status Model และสารบัญ |
| 2 | [01_Introduction.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/01_Introduction.md) | วัตถุประสงค์, ขอบเขต, กลุ่มผู้อ่าน, คำจำกัดความ, เอกสารอ้างอิง และมาตรฐานรหัส |
| 3 | [02_Overall_Description.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/02_Overall_Description.md) | มุมมองผลิตภัณฑ์, ฟังก์ชันหลัก, กลุ่มผู้ใช้, สภาพแวดล้อม, ข้อจำกัด และสมมติฐาน |
| 4 | [03_Functional_Requirements.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/03_Functional_Requirements.md) | ข้อกำหนดเชิงหน้าที่ครบทั้ง **43 FRs** (32 Original + 11 Proposed) พร้อม Flows & AC |
| 5 | [04_External_Interface_Requirements.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/04_External_Interface_Requirements.md) | ข้อกำหนดส่วนต่อประสาน UI, Software, API, Communication และ Integration (**21 `SRS-IF-*`**) |
| 6 | [05_Non_Functional_Requirements.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/05_Non_Functional_Requirements.md) | ข้อกำหนดเชิงคุณภาพครบ **14 NFRs** (7 Original + 7 Proposed; คงเฉพาะค่าจาก Excel + `TBD`) |
| 7 | [06_User_Roles_and_Access_Control.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/06_User_Roles_and_Access_Control.md) | บทบาท (`ROLE-01..05`), **23 `PERM-*`**, Auth/AuthZ (**9 `SRS-AUTH*`**) และ 4.5-Layer Guard |
| 8 | [07_Data_Requirements.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/07_Data_Requirements.md) | แบบจำลองข้อมูลเชิงตรรกะ (**20 Original + 5 Proposed Tables**), Validation, Retention & Migration (**6 `SRS-DATA-*`**) |
| 9 | [08_Sports_Business_Rules.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/08_Sports_Business_Rules.md) | กฎตรรกะการแข่งขันกีฬา (**4 `RULE-*` + 8 `BR-*`**) ครบ 10 หัวข้อย่อย |
| 10 | [09_Error_Handling_and_Exceptions.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/09_Error_Handling_and_Exceptions.md) | ข้อกำหนดการจัดการข้อผิดพลาดและข้อยกเว้น (**12 `SRS-ERR-*`**) ครบ 6 หมวด |
| 11 | [10_Acceptance_Criteria.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/10_Acceptance_Criteria.md) | เกณฑ์การตรวจรับครบ 5 หมวด (Functional, Security, Data Integrity, Business Rules, NFR) |
| 12 | [11_Requirements_Traceability_Matrix.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/11_Requirements_Traceability_Matrix.md) | เมทริกซ์ความเชื่อมโยงครบทุกชั้น (Original → Updated → BR → RBAC → DB → Decision → Finding → Test → AC) |
| 13 | [12_Open_Issues_and_Pending_Decisions.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/12_Open_Issues_and_Pending_Decisions.md) | ทะเบียนประเด็นค้าง, 97 Open Findings, 36 Decisions, Conflicts, Missing Evidence และ Risks |
| 14 | [SRS_CHANGELOG.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/SRS_CHANGELOG.md) | ประวัติการเปลี่ยนแปลง SRS Draft และ Registry รหัส `SRS-*` ที่ไม่ซ้ำกับ Source IDs |
| 15 | [SRS_DRAFT_COMPLETION_REPORT.md](file:///Users/mac/Desktop/versport-platform/documentation/srs/SRS_DRAFT_COMPLETION_REPORT.md) | รายงานสรุปการจัดทำ SRS Draft ครบ 11 หัวข้อตาม §9 พร้อมยืนยันสถานะ `DRAFT` |
