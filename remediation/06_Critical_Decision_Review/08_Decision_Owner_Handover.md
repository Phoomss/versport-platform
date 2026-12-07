# 08 — Critical Decision Owner Handover Guide

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **แพ็กเกจส่งมอบ:** Critical Decision Approval Handover Package (`remediation/06_Critical_Decision_Review/`)
> **วันที่จัดทำ:** 2026-12-07
> **สถานะปัจจุบัน:** **PENDING ACTUAL DECISION OWNER APPROVAL (0 / 4 APPROVED · SRS Gate: `NOT READY FOR SRS`)**

---

## 1. Purpose of the Approval Package (วัตถุประสงค์ของเอกสารชุดนี้)

เอกสารชุดนี้จัดทำขึ้นเพื่อส่งมอบให้ **ผู้มีอำนาจตัดสินใจตัวจริง (Actual Project Decision Owners)** ใช้ทบทวนและลงนามอนุมัติ **4 Critical Decisions** ซึ่งเป็นเงื่อนไขบังคับ (Hard Blockers) ของ **3 CRITICAL Findings (`DBA-03`, `RBA-08`, `BRA-02`)** ที่ตรวจพบจาก Core Specification Audit

- **ขอบเขต:** ครอบคลุมการตัดสินใจเชิงสถาปัตยกรรม ความปลอดภัย และตรรกะการแข่งขันกีฬาที่ทีมวิเคราะห์/AI ไม่มีอำนาจตัดสินใจแทนเจ้าของระบบ
- **เป้าหมายทันที:** ปลดล็อกสถานะปัจจุบัน (`NOT READY FOR SRS`) เพื่อเข้าสู่กระบวนการอัปเดต Working Copy, Re-Verification และพิจารณาเลื่อนสถานะสู่ `READY FOR SRS DRAFT WITH OPEN ITEMS` (หมายเหตุ: การอนุมัติ 4 ข้อนี้ยังไม่ทำให้เข้าสู่ `READY FOR SRS BASELINE` ทันที เนื่องจากยังมี Non-Critical Decisions อีก 32 รายการที่ต้องพิจารณาต่อไป)
- **การเชื่อมโยงกับ Decision Register เดิม:** เอกสารทบทวน `01`–`04` ขยายรายละเอียดจาก `remediation/03_Decision_Register/` (ซึ่งเดิมเสนอ Option A และ B) โดยเพิ่ม **Option C** ที่รองรับด้วยหลักฐานการวิเคราะห์ใน Phase 5.1 เพื่อให้ผู้ตัดสินใจมีทางเลือกครบถ้วนโดยไม่ได้แก้ไขทับ `03_Decision_Register/`

---

## 2. Four Critical Decisions & Their Business Impact

| # | Decision ID | Related Findings | สรุปปัญหา (Problem) | ผลกระทบทางธุรกิจหากไม่ตัดสินใจ (Business Impact) | สถานะปัจจุบัน |
|---:|---|---|---|---|---|
| 1 | **`DEC-DB-001`** | `DBA-03` (**CRITICAL**), `XDA-06`, `DBA-04`, `DBA-18`, `DBA-29`, `XDA-07`, `RISK-01` | 7 ตารางลูกระดับ Tenant ไม่มี `event_id` ขัดกับ `RULE-01` และขาด Composite Tenant FK ป้องกันข้อมูลข้ามงานในระดับ DB | ข้อมูลนักกีฬา ตารางแข่ง หรือผลคะแนนอาจรั่วไหลหรือปนข้ามสถาบัน (มรน. / พ.จ.น.ก. / โรงเรียน) ทำลายความน่าเชื่อถือของแพลตฟอร์ม Multi-Tenant และเสี่ยงละเมิด PDPA | **PENDING TECHNICAL DECISION** |
| 2 | **`DEC-SEC-001`** | `RBA-08` (**CRITICAL**), `FRA-36`, `RBA-01`, `RBA-09`, `RBA-11`, `XDA-04`, `RISK-02` | ตาราง `users` ใช้ร่วมกันข้ามงาน แต่ `RBAC!E11` ให้ Event Admin สร้าง/จัดการบัญชีได้โดยไม่มีขอบเขตห้ามแก้ Credential ของบัญชีที่ใช้ในงานอื่น | Event Admin ของงาน A อาจรีเซ็ตรหัสหรือยึดบัญชีกลางของบุคคลที่เป็น Event Admin ในงาน B (Cross-Tenant Account Takeover) ส่งผลกระทบความปลอดภัยระดับแพลตฟอร์ม | **PENDING BUSINESS DECISION** |
| 3 | **`DEC-BIZ-007`** | `BRA-02` (**CRITICAL**), `FRA-22`, `DBA-02`, `FRA-24`, `BRA-17`, `RBA-12`, `RISK-03`, `RISK-04` | DB มี `result_status`/`reported_by`/`verified_by` และ RBAC มีสิทธิ์ 'ยืนยัน' แต่ไม่มี State Machine นิยามว่า Live Score, Auto-Advance, Notification และ E-Cert ใช้ผลชั่วคราวหรือผลยืนยันแล้ว | หากเลื่อนสายหรือแจ้งเตือนจากผลที่ยังไม่ตรวจ อาจเกิดความโกลาหลหน้าสนาม; แต่หากรอ Admin ยืนยันทุกแต้ม Live Score จะไม่ทันเกณฑ์ `<= 1 วินาที` (`NFR-02`) | **PENDING BUSINESS DECISION** |
| 4 | **`DEC-BIZ-009`** | `BRA-02` (**CRITICAL**), `FRA-26`, `FRA-29`, `DBA-13`, `DBA-16`, `RISK-03` | `FR-08.1` และ `RULE-03` อนุญาตให้ Event Admin ปลดล็อกแก้ผลย้อนหลังได้ แต่ไม่มีนโยบายจัดการเมื่อผู้ชนะเปลี่ยนหลังรอบถัดไปเริ่ม/จบ หรือออกเกียรติบัตรไปแล้ว | สายการแข่งขัน ตารางเหรียญ และ QR E-Certificate แสดงผู้ชนะคนละทีมต่อหน้าสาธารณชน เกิดข้อพิพาทระหว่างคณะ/สถาบัน | **PENDING BUSINESS DECISION** |

---

## 3. Recommended Review Sequence & Documented Dependencies

### Group 1 (พิจารณาและอนุมัติเป็นชุดแรก — ดำเนินการควบคู่กันได้)
1. **`DEC-DB-001`** — Tenant Isolation Strategy
2. **`DEC-SEC-001`** — Event Admin Permissions & Account Boundary
3. **`DEC-BIZ-007`** — Result Approval Workflow & Provisional Display

### Group 2 (พิจารณาหลัง Group 1 โดยเฉพาะหลัง `DEC-BIZ-007` ได้ข้อสรุป)
4. **`DEC-BIZ-009`** — Unlock Cascade Policy

### ความสัมพันธ์และความพึ่งพาที่มีหลักฐานรองรับในเอกสาร (Evidence-Backed Dependencies Only)

| ความพึ่งพา (Dependency) | หลักฐานอ้างอิงในเอกสาร | คำอธิบาย |
|---|---|---|
| **`DEC-BIZ-007` → `DEC-BIZ-009`** *(Direct Sequence Dependency)* | `03_DEC-BIZ-009_Unlock_Cascade.md` §7 และ `04_DEC-BIZ-007_Result_Approval.md` §7 | กฎ Unlock Cascade และการเพิกถอน E-Certificate (`DEC-BIZ-009`) ต้องอ้างอิงสถานะ `result_status` ที่ทำให้เกิด Auto-Advance (`verified`/`official`) และเงื่อนไขการออกเกียรติบัตรที่ตัดสินใจใน `DEC-BIZ-007` |
| **`DEC-SEC-001` ↔ `DEC-DB-001`** *(Conditional Schema Interaction)* | `02_DEC-SEC-001_Event_Admin_Permissions.md` §5 และ `01_DEC-DB-001_Tenant_Isolation.md` §4 | หาก `DEC-SEC-001` เลือก **Option A** (คง Global `users`) ตาราง `users` ยังคงเป็น Platform Table ที่ยกเว้นจาก `RULE-01`; แต่หากเลือก **Option B** (Tenant-Scoped `users`) ตาราง `users` จะถูกเพิ่ม `event_id` และเข้าสู่ขอบเขต Tenant Isolation ของ `DEC-DB-001` |
| **External Non-Critical Upstream Dependencies** *(บันทึกไว้ในเอกสารทบทวน)* | `01`–`04` §7 | `DEC-DB-001` เชื่อมโยงกับ `DEC-DB-002` (ชนิด PK) และ `DEC-TECH-001` (ORM); `DEC-SEC-001` เชื่อมโยงกับ `DEC-SEC-003` (`is_active`) และ `DEC-SEC-004` (Password Reset); `DEC-BIZ-007` เชื่อมโยงกับ `DEC-BIZ-006` (5 สถานะแมตช์) และ `DEC-BIZ-002` (Score Validation); `DEC-BIZ-009` เชื่อมโยงกับ `DEC-BIZ-011` (Dispute Freeze) |

*(หมายเหตุ: ไม่มีการเชื่อมโยงหรือสมมติความพึ่งพาระหว่าง `DEC-DB-001` กับ `DEC-BIZ-007`/`DEC-BIZ-009` เนื่องจากไม่มีหลักฐานการพึ่งพาโดยตรงระหว่างโมเดล Tenant DB กับตรรกะ Result Approval)*

---

## 4. Required Approver Responsibilities

| Decision Owner Role | Decisions ที่รับผิดชอบ | หน้าที่ความรับผิดชอบในการพิจารณาอนุมัติ |
|---|---|---|
| **Database Architect** | `DEC-DB-001` *(Primary)* · `DEC-BIZ-009` *(Consulted)* | พิจารณาผลกระทบต่อ Schema, Composite FK, PostgreSQL RLS, Index Size, Query Latency (`NFR-02`) และ ACID Transaction |
| **Security Architect** | `DEC-DB-001` *(Primary)* · `DEC-SEC-001` *(Primary)* | ยืนยันความเพียงพอของการป้องกัน Cross-Tenant IDOR (`RISK-01`), Cross-Tenant Account Takeover (`RISK-02`) และหลัก Least Privilege |
| **Business Owner / Product Owner** | `DEC-SEC-001` *(Primary)* · `DEC-BIZ-007` *(Primary)* · `DEC-BIZ-009` *(Primary)* | ตัดสินใจสมดุลระหว่างความสะดวกหน้าสนาม (กีฬาสี/กีฬาภายใน) กับความเข้มงวดของงานระดับหลายสถาบัน (กีฬาสัมพันธ์) และรับรองนโยบายบัญชีผู้ใช้/เกียรติบัตร |
| **Sports Director (ผู้อำนวยการฝ่ายจัดการแข่งขัน)** | `DEC-BIZ-007` *(Primary)* · `DEC-BIZ-009` *(Primary)* | ยืนยันขั้นตอนรับรองผลการแข่งขันหน้าสนาม ผลกระทบต่อตารางสายแข่งเมื่อปลดล็อกแก้ผู้ชนะ และเงื่อนไขเพิกถอนเกียรติบัตร |
| **Backend / Solution Architect** | `DEC-DB-001`, `DEC-SEC-001`, `DEC-BIZ-007`, `DEC-BIZ-009` *(Consulted)* | ให้ความเห็นด้านความเป็นไปได้ในการพัฒนา ORM, Connection Pooling, WebSocket/SSE Payload และ API Contract |

---

## 5. Documents to Review (รายการเอกสารสำหรับทบทวน)

### 5.1 เอกสารหลักในแพ็กเกจส่งมอบ (`remediation/06_Critical_Decision_Review/`)
1. [05_Critical_Decision_Summary.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/05_Critical_Decision_Summary.md) — ตารางเปรียบเทียบภาพรวมและลำดับการตัดสินใจ *(แนะนำให้อ่านเป็นฉบับแรก)*
2. [01_DEC-DB-001_Tenant_Isolation.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/01_DEC-DB-001_Tenant_Isolation.md) — รายละเอียด `DEC-DB-001` (สำหรับ DB Architect & Security Architect)
3. [02_DEC-SEC-001_Event_Admin_Permissions.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/02_DEC-SEC-001_Event_Admin_Permissions.md) — รายละเอียด `DEC-SEC-001` (สำหรับ Security Architect & Business Owner)
4. [04_DEC-BIZ-007_Result_Approval.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/04_DEC-BIZ-007_Result_Approval.md) — รายละเอียด `DEC-BIZ-007` (สำหรับ Business Owner & Sports Director)
5. [03_DEC-BIZ-009_Unlock_Cascade.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/03_DEC-BIZ-009_Unlock_Cascade.md) — รายละเอียด `DEC-BIZ-009` (สำหรับ Business Owner & Sports Director)
6. [07_SRS_Readiness_Impact.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/07_SRS_Readiness_Impact.md) — ตารางผลกระทบต่อทั้ง 9 ด้านวิศวกรรมและ SRS Baseline
7. [06_Decision_Approval_Template.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md) — **แบบฟอร์มเปล่าสำหรับกรอกและลงนามบันทึกผลอนุมัติ**

### 5.2 เอกสารอ้างอิงต้นทาง (สำหรับตรวจสอบหลักฐานเพิ่มเติม)
- Original Decision Register: [01_Business_Decisions.md](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/01_Business_Decisions.md), [03_Security_Decisions.md](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/03_Security_Decisions.md), [04_Database_Decisions.md](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/04_Database_Decisions.md), [05_Decision_Log.md](file:///Users/mac/Desktop/versport-platform/remediation/03_Decision_Register/05_Decision_Log.md)
- Status Integrity Audit: [09_Finding_Status_Integrity_Audit.md](file:///Users/mac/Desktop/versport-platform/remediation/05_Re_Audit/09_Finding_Status_Integrity_Audit.md)

---

## 6. How to Record Decisions (ขั้นตอนการบันทึกผลและเกณฑ์ความถูกต้อง)

1. เปิดแบบฟอร์ม [06_Decision_Approval_Template.md](file:///Users/mac/Desktop/versport-platform/remediation/06_Critical_Decision_Review/06_Decision_Approval_Template.md)
2. สำหรับแต่ละหัวข้อ ให้ Decision Owner กรอกข้อมูลจริงให้ครบทุกช่อง:
   - ทำเครื่องหมายที่ตัวเลือกใน `Available Options` และพิมพ์ซ้ำใน `Selected Option`
   - ระบุเหตุผลใน `Decision Rationale` และเงื่อนไขเพิ่มเติม (ถ้ามี) ใน `Conditions or Limitations`
   - ระบุชื่อจริง ตำแหน่ง/บทบาท วันที่อนุมัติจริง (`YYYY-MM-DD`) และหลักฐานอ้างอิงใน `Approval Evidence / Reference`
3. ระบุ **`Approval Status`** ตามผลจริงอย่างเคร่งครัด:
   - **`Approved`:** บันทึกตัวเลือกที่อนุมัติพร้อมหลักฐานอ้างอิงที่ยืนยันตัวตนและอำนาจของผู้ลงนามได้ (เช่น อีเมลยืนยัน, เอกสารลงนาม, บันทึกการประชุมที่รับรอง, หรือ Ticket/บันทึกการอนุมัติอย่างเป็นทางการ)
   - **`Rejected`:** บันทึกการปฏิเสธพร้อมเหตุผลและข้อกำหนดที่ต้องการให้ทีมวิเคราะห์เสนอใหม่
   - **`Deferred`:** คงสถานะ Readiness Blocker ไว้และบันทึกขั้นตอนถัดไปพร้อมผู้รับผิดชอบและกรอบเวลา
   - **`Pending`:** คงสถานะรอพิจารณา (ไม่ถือว่าได้รับอนุมัติ)
4. ส่งมอบแบบฟอร์มที่กรอกแล้วพร้อมสำเนา/อ้างอิงหลักฐานกลับมาให้ทีม Business Analyst / Project Manager เพื่อดำเนินการตาม Change Control

---

## 7. What Happens After Approval (ขั้นตอนหลังได้รับหลักฐานการอนุมัติ)

> **หมายเหตุ:** ขั้นตอนด้านล่างจะเริ่มดำเนินการ **เฉพาะเมื่อมีหลักฐานการอนุมัติจริงแล้วเท่านั้น** (ยังไม่ดำเนินการในขั้นตอน Handover นี้)

1. **บันทึกใน Master Decision Log:** อัปเดต `remediation/03_Decision_Register/05_Decision_Log.md` และไฟล์ Decision Register ที่เกี่ยวข้องด้วย `Approved Decision`, `Approval Date` และ `Approval Evidence`
2. **ปรับปรุง Working Copy & Change Log:** นำมติที่อนุมัติไปอัปเดตเอกสารใน `remediation/04_Updated_Specification/` (`01`–`07`) พร้อมบันทึก Change Control ใน `CHANGELOG.md` (เปลี่ยนสถานะเฉพาะรายการที่ได้รับการอนุมัติจริง)
3. **ทำ Re-Verification:** ตรวจสอบซ้ำความสอดคล้องของ 3 CRITICAL Findings (`DBA-03`, `RBA-08`, `BRA-02`) และข้อกำหนดที่เกี่ยวข้องใน `remediation/05_Re_Audit/`
4. **ประเมิน SRS Readiness Gate ใหม่:**
   - หาก **ทั้ง 4 Critical Decisions ได้รับอนุมัติ (`Approved`)** และผ่านการ Re-Verification → พิจารณาเลื่อน Gate จาก `NOT READY FOR SRS` เป็น **`READY FOR SRS DRAFT WITH OPEN ITEMS`**
   - หากมีข้อใดเป็น **`Rejected` / `Deferred` / `Pending`** → คง Gate ไว้ที่ **`NOT READY FOR SRS`** จนกว่า Blocker จะได้รับการแก้ไข
   - การเข้าสู่ **`READY FOR SRS BASELINE`** ยังคงต้องรอการอนุมัติ Non-Critical Decisions อีก 32 รายการและปิด `DEC-BIZ-019`

---

## 8. Outstanding Questions for Decision Owners (คำถามประกอบการพิจารณา)

| Decision ID | คำถามสำคัญที่ควรตอบประกอบการลงนาม |
|---|---|
| **`DEC-DB-001`** | 1. ทีม Infrastructure/Backend มีแผนใช้ PgBouncer Transaction Pooling หรือไม่ (ซึ่งมีผลต่อการเลือก Option A [PostgreSQL RLS] เทียบกับ Option C [Composite FK + App ORM Middleware])?<br>2. ตกลงยืนยันให้ `users`, `refresh_tokens` และ Platform rows ใน `audit_logs`/`idempotency_keys` เป็นข้อยกเว้นของ `RULE-01` หรือไม่? |
| **`DEC-SEC-001`** | 1. ผู้ใช้งานระดับ Scorekeeper/Team Manager ในงานกีฬาสีโรงเรียนมีอีเมลที่ใช้งานได้จริงสำหรับรับ One-Time Activation Link (Option A) หรือจำเป็นต้องใช้บัญชีชั่วคราวแบบ Tenant-Scoped ที่ Event Admin รีเซ็ตรหัสหน้างานได้เอง (Option B)?<br>2. หากเลือก Option A ยืนยันการเพิ่มคอลัมน์ `event_memberships.is_active` เพื่อปิดสิทธิ์เฉพาะในงานตนเองหรือไม่? |
| **`DEC-BIZ-007`** | 1. ในงานกีฬาสีที่มีหลายสนามแข่งพร้อมกัน Event Admin มีกำลังคนเพียงพอที่จะกด `verified` ทุกแมตช์ก่อนเลื่อนสายหรือไม่ หรือควรเลือก **Option C** (ตั้งค่าเปิด/ปิดโหมด Admin Verification ต่อ Event ได้)?<br>2. ยืนยันให้ Live Scoreboard และ OBS Overlay แสดงสกอร์ตั้งแต่สถานะ `live_provisional` พร้อมป้าย "ผลไม่เป็นทางการ" ใช่หรือไม่? |
| **`DEC-BIZ-009`** | 1. หากมีการเปลี่ยนผู้ชนะย้อนหลังในแมตช์รอบรองชนะเลิศหลังรอบชิงจบและออก E-Certificate ไปแล้ว ยืนยันให้ระบบทำ **Controlled Cascade Reset + เปลี่ยนสถานะเกียรติบัตรเดิมเป็น `revoked`** (Option A) หรือให้ล็อกห้ามเปลี่ยนผู้ชนะ (Option B)?<br>2. หน้า QR Verify ของเกียรติบัตรที่ถูก `revoked` ควรแสดงเหตุผลการเพิกถอนต่อสาธารณะ หรือแสดงเพียงสถานะ "ถูกเพิกถอน" และวันที่เพิกถอน? |
