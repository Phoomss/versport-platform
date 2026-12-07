# 03 — Critical Decision Review: DEC-BIZ-009 (Unlock Cascade Policy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5.1 — Critical Decision Review & Status Integrity Audit
> **Decision ID:** `DEC-BIZ-009` · **Related CRITICAL Finding:** `BRA-02`
> **วันที่จัดทำเอกสารทบทวน:** 2026-12-07
> **Decision Status:** **PENDING (NOT APPROVED)** — เอกสารนี้จัดทำเพื่อประกอบการตัดสินใจของผู้มีอำนาจจริง ห้ามถือว่าได้รับอนุมัติแล้ว

---

## 1. Original Problem (หลักฐานจากไฟล์ต้นฉบับและ Audit)

- **Source Evidence:** `FR!E24` (`FR-08.1`: *"ล็อกผลเมื่อรอบถัดไปเริ่มแข่ง (Event Admin ปลดล็อกได้)"*), `Database!C29` (`RULE-03`: *"ห้าม Scorekeeper แก้ผลแมตช์ที่ next_match_id เริ่มแข่งหรือจบแล้ว (ต้องให้ Event Admin ทำการปลดล็อกและบันทึกลง audit_logs พร้อมระบุเหตุผลเสมอ)"*), `NFR!B20` (`T07`), `Database!C18` (`certificates`)
- **ช่องว่างวิกฤตที่พบ:** สเปกอนุญาตให้ Event Admin ปลดล็อกแก้ผลย้อนหลังได้ **แต่ไม่มีกฎรองรับกรณีที่ผู้ชนะเปลี่ยนไปหลังจากแมตช์รอบถัดไป (`next_match_id`) เริ่มแข่งหรือจบแล้ว** (หรือหลังจากประกาศอันดับ `placements` และออกเกียรติบัตร `certificates` ไปแล้ว) ทำให้เกิดความเสี่ยงที่ข้อมูลสายแข่ง, ตารางเหรียญ และ QR E-Certificate ขัดแย้งกันเอง

## 2. Related Findings

| Finding ID | Severity | Status | ความเกี่ยวข้อง |
|---|---|---|---|
| `BRA-02` | **CRITICAL** | `OPEN (PENDING BUSINESS DECISION)` | Finding หลัก — ขาด State Machine และ Unlock Cascade Policy |
| `FRA-26` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | `FR-08.1` ไม่ระบุผลกระทบต่อรอบถัดไป/อันดับ/เกียรติบัตรหลังปลดล็อก |
| `FRA-29` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | `FR-08.4` ไม่มีกลไกเพิกถอน E-Certificate เมื่อผลเปลี่ยน |
| `DBA-13` | **MEDIUM** | `RESOLVED (Pending Sign-off)` | ขาดฟิลด์สถานะปลดล็อกใน `matches` และ `audit_logs.reason` |
| `DBA-16` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | ตาราง `certificates` ขาด `status`/`revoked_at`/`revoked_reason` |
| `RISK-03` | **CRITICAL (Score 20)** | `OPEN` | ผลแข่ง/เหรียญ/เกียรติบัตรไม่สอดคล้องกันต่อหน้าสาธารณชน |

## 3. Technical and Business Impact

- **Technical Impact:** หากไม่มี Cascade Policy ที่ชัดเจน การแก้ผลแมตช์รอบรองชนะเลิศ (`M1`) จะทิ้งคู่แข่งเดิมค้างไว้ในรอบชิง (`M2`), `placements` แสดงผู้ชนะเก่า และ QR Code บน PDF เกียรติบัตรที่ดาวน์โหลดไปแล้วจะยังคงแสดงสถานะถูกต้อง
- **Business Impact:** ในการแข่งขันกีฬาจริงมักเกิดกรณีทักท้วงผลสำเร็จหรือตรวจพบการสวมสิทธิ์ภายหลัง (Disqualification) หากระบบไม่สามารถปรับสายแข่งและเพิกถอนเกียรติบัตรอย่างเป็นระบบและโปร่งใส จะเกิดข้อพิพาทระหว่างคณะ/สถาบัน

## 4. Proposed Option A (Recommended — `PROPOSED`)

**Option A: Two-Tier Controlled Cascade Reset + Certificate Revocation in ACID Transaction**
- **Tier 1 (`next_match` ยัง `scheduled` และยังไม่มีคะแนน):** เมื่อ Event Admin ปลดล็อกและเปลี่ยนผู้ชนะ ระบบอัปเดตคู่แข่งใน `next_match` (และ `loser_next_match` หากมี) อัตโนมัติภายใน ACID Transaction เดียว พร้อมบันทึก `audit_logs.reason`
- **Tier 2 (`next_match` เป็น `in_progress` หรือ `completed` หรือออก `placements`/`certificates` แล้ว):**
  1. ระบบคำนวณและแสดง **Downstream Impact Preview** (รายชื่อแมตช์ปลายทาง, อันดับ, เหรียญ และจำนวนเกียรติบัตรที่จะได้รับผลกระทบ)
  2. บังคับ Event Admin กรอก `reason` และกดยืนยันแบบ 2 ขั้น (Two-Step Confirmation)
  3. ภายใน **ACID Transaction เดียว**: อัปเดตผลแมตช์ต้นทาง → รีเซ็ตแมตช์ปลายทางกลับเป็น `scheduled`/`pending` (เก็บค่าเดิมทั้งหมดไว้ใน `audit_logs.old_value`) → คำนวณ/ล้าง `placements` ที่เกี่ยวข้อง → เปลี่ยนสถานะ `certificates` ที่ได้รับผลกระทบเป็น **`revoked`** พร้อม `revoked_reason` และ Invalidate Redis Cache ของตารางเหรียญ (`RULE-02`)

## 5. Alternative Options Supported by Evidence

- **Option B: Strict Winner Freeze (Score-Only Edit After Downstream Start)**
  - หลัง `next_match` เริ่มแข่งแล้ว Event Admin ปลดล็อกแก้ไขได้เฉพาะตัวเลขรายละเอียดสกอร์ (เช่น แก้จาก 2-0 เป็น 2-1) **แต่ห้ามเปลี่ยนผู้ชนะ** หากจำเป็นต้องเปลี่ยนผู้ชนะ (เช่น DQ) ต้องให้ Event Admin ยกเลิก/จัดแข่งรุ่นใหม่ด้วยขั้นตอนพิเศษนอก Bracket Auto-Advance
- **Option C: Manual Override Without Automatic Cascade Reset**
  - อนุญาตให้ Event Admin เปลี่ยนผู้ชนะได้โดยระบบแจ้งเตือนเป็น Warning ให้แอดมินตามไปแก้แมตช์ปลายทาง, อันดับ และเกียรติบัตรด้วยมือเอง *(มีความเสี่ยงสูงที่จะหลงลืมจนเกิด Data Inconsistency — ไม่แนะนำ)*

## 6. Advantages and Disadvantages

| Option | Advantages (ข้อดี) | Disadvantages (ข้อเสีย) |
|---|---|---|
| **Option A** *(Proposed)* | รับประกัน Data Integrity 100% ระหว่าง Bracket, Medal Tally และ E-Certificate; รองรับเคส Dispute/DQ ย้อนหลังได้จริง; มี Audit Trail ครบทุกขั้น | การพัฒนา Transaction & Impact Preview ซับซ้อนกว่า และต้องออกแบบ UI เตือน Event Admin ให้ชัดเจนเพื่อป้องกันการกดพลาด |
| **Option B** | โค้ดเรียบง่าย ไม่มีทางรีเซ็ตแมตช์ที่แข่งจบแล้วโดยไม่ตั้งใจ | ไม่รองรับกรณีทักท้วงผลหรือจับสวมสิทธิ์ได้หลังรอบถัดไปเริ่มแข่ง (ต้องไปจัดการนอกระบบ) |
| **Option C** | ยืดหยุ่นสูงสุดในการแก้ข้อมูลเฉพาะจุด | **เสี่ยงสูงสุดต่อ `RISK-03`:** ข้อมูล Bracket, เหรียญ และเกียรติบัตรขัดแย้งกันได้ง่ายเมื่อแอดมินลืมแก้ข้อมูลปลายทาง |

## 7. Dependencies

- **Upstream Prerequisites:** `DEC-BIZ-007` (Result Approval Workflow), `DEC-BIZ-006` (5 สถานะแมตช์), `DEC-BIZ-011` (Dispute Freeze Policy)
- **Downstream Dependents:** `FR-08.1`, `FR-08.3`, `FR-08.4`, `FR-15.4`, `RULE-03`, `BR-007`, `DBA-13`, `DBA-16`, `T07`, `T05b`

## 8. Security and Data-Integrity Implications

- **Data Integrity:** ต้องหุ้มทั้งชุดด้วย PostgreSQL ACID Transaction (`NFR-04`) + Row-level Lock (`SELECT ... FOR UPDATE`) บนแมตช์ทั้งสาย เพื่อป้องกัน Race Condition กับ Scorekeeper ที่กำลังอัปเดตแมตช์ปลายทาง
- **Auditability:** ต้องบันทึก `old_value` ของทุกแมตช์/อันดับที่ถูกรีเซ็ต และ `reason NOT NULL` ลงใน `audit_logs` แบบ Append-only

## 9. Recommended Decision

- **Recommended Option:** **Option A** — **Status: `PROPOSED` (NOT APPROVED)**

## 10. Required Decision Owner

- **Primary Owner:** เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director)
- **Consulted:** Backend Architect / Database Architect

## 11. Approval Evidence Required

1. บันทึกเลือก Option A / B / C ใน `06_Decision_Approval_Template.md` และ `05_Decision_Log.md`
2. ยืนยันนโยบายการเพิกถอน E-Certificate (`certificates.status = 'revoked'`) และการแสดงผลบนหน้า QR Verify (`FR-15.4`)
