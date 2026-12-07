# 04 — Critical Decision Review: DEC-BIZ-007 (Result Approval Workflow & Provisional Display)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5.1 — Critical Decision Review & Status Integrity Audit
> **Decision ID:** `DEC-BIZ-007` · **Related CRITICAL Finding:** `BRA-02`
> **วันที่จัดทำเอกสารทบทวน:** 2026-12-07
> **Decision Status:** **PENDING (NOT APPROVED)** — เอกสารนี้จัดทำเพื่อประกอบการตัดสินใจของผู้มีอำนาจจริง ห้ามถือว่าได้รับอนุมัติแล้ว

---

## 1. Original Problem (หลักฐานจากไฟล์ต้นฉบับและ Audit)

- **Source Evidence:** `Database!C14` (`matches`: มีคอลัมน์ `result_status`, `reported_by`, `verified_by`), `RBAC!E9` (Event Admin: *"กรอก/ยืนยัน/ปลดล็อกผลย้อนหลัง"*), `FR!E20` (`FR-06.2`), `FR!E22` (`FR-07.1`), `FR!E24` (`FR-08.1`), `FR!E33` (`FR-11.2`: *"ก่อนปิดรับรองผล"*)
- **ช่องว่างวิกฤตที่พบ:** Database และ RBAC ชี้ชัดว่ามีขั้นตอนการส่งผลและยืนยันผล แต่ **ไม่มี FR หรือ Business Rule ใดนิยาม State Machine ของ `result_status`**, ไม่ระบุว่า Live Scoreboard (`FR-07.1`), Auto-Advance (`FR-08.1`), Notification (`FR-10.1`) และ E-Certificate (`FR-08.4`) อ่านผลจากสถานะใด (ชั่วคราว vs ยืนยันแล้ว)

## 2. Related Findings

| Finding ID | Severity | Status | ความเกี่ยวข้อง |
|---|---|---|---|
| `BRA-02` | **CRITICAL** | `OPEN (PENDING BUSINESS DECISION)` | Finding หลัก — ไม่มี Result State Machine & Approval Workflow |
| `FRA-22` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | `FR-06.2` ไม่มี Workflow ส่งผล→ยืนยันผล |
| `DBA-02` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | `matches.result_status` ไม่มีรายการ Enum/CHECK |
| `FRA-24` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | `FR-07.1` ไม่ระบุว่า Live Score แสดงผลชั่วคราวหรือผลยืนยันแล้ว |
| `BRA-17` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | ไม่นิยาม Provisional vs Official Consumer Matrix |
| `RBA-12` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | ไม่ระบุกฎ Maker-Checker (`DEC-BIZ-008`) |
| `RISK-03`, `RISK-04` | **CRITICAL (Score 20)** | `OPEN` | ตีความสถานะไม่ตรงกันและผล/สายแข่งขัดแย้งกัน |

## 3. Technical and Business Impact

- **Technical Impact:** Backend ไม่สามารถสร้าง State Transition Guard, API Contracts (`/score`, `/submit`, `/verify`, `/certify`) และ Event Triggers (WebSocket Broadcast vs Bracket Advance vs LINE Notify) ได้อย่างถูกต้อง
- **Business Impact:** หากเลื่อนสายแข่งหรือส่งแจ้งเตือนผลออกทันทีที่ Scorekeeper กดผิด (ก่อนตรวจสอบ) จะเกิดความสับสนทั่วทั้งสนาม แต่หากรอ Event Admin กดยืนยันทุกแต้มสด Live Scoreboard ก็จะล่าช้ากว่า `<= 1 วินาที` (`NFR-02`)

## 4. Proposed Option A (Recommended — `PROPOSED`)

**Option A: 6-State Result Lifecycle (`pending → live_provisional → submitted → verified → official` + `disputed`) with Separated Consumers**
- **การเปลี่ยนสถานะ:**
  1. `pending`: แมตช์ยังไม่เริ่ม
  2. `live_provisional`: Scorekeeper อัปเดตคะแนนระหว่างแข่ง (`+/-`) — บันทึก `reported_by`
  3. `submitted`: Scorekeeper กดส่งผลจบแมตช์ (ผ่าน Score Validation)
  4. `verified`: Event Admin ตรวจสอบและกดยืนยันผล — บันทึก `verified_by` (รองรับ Auto-Advance Bracket)
  5. `disputed`: Team Manager ยื่นทักท้วงภายในช่วง Dispute Window — ระงับการเลื่อนสาย/เกียรติบัตรจนกว่า Event Admin ตัดสิน
  6. `official`: รับรองผลเป็นทางการ (หลังพ้น Dispute Window หรือ Event Admin กดปิดรับรองผล) — ปลดล็อกการออก E-Certificate & Official Export
- **Consumer Policy (แยกชัดเจน):**
  - Live Scoreboard (`FR-07.1`) & OBS (`FR-07.2`): อัปเดต Real-time ตั้งแต่ `live_provisional` พร้อมแสดงป้าย **"ผลไม่เป็นทางการ"** จนกว่าจะเป็น `official`
  - Auto-Advance Bracket (`FR-08.1`) & Match Result Notification (`FR-10.1`): ทำงานเมื่อ `verified` หรือ `official`
  - E-Certificate (`FR-08.4`) & Official Export (`FR-12.2`): ออกเมื่อ `official` เท่านั้น

## 5. Alternative Options Supported by Evidence

- **Option B: Fast-Track Auto-Verify (Scorekeeper Submit Immediately Advances Bracket)**
  - ลดสถานะเหลือ `pending → live_provisional → official` (+ `disputed`) โดยเมื่อ Scorekeeper กดจบแมตช์ถือเป็น `official` และเลื่อนสายทันที (Event Admin เข้าแทรกเฉพาะเมื่อมีข้อพิพาทหรือปลดล็อกย้อนหลัง)
  - *หมายเหตุ:* ลดบทบาทของ `matches.verified_by` และสิทธิ์ 'ยืนยัน' ใน `RBAC!E9`
- **Option C: Configurable Approval Mode Per Event (Fast-Track vs Admin-Verified)**
  - ใช้ 6 สถานะแบบ Option A เป็นโครงสร้างหลัก แต่ให้ตั้งค่าต่อ Event (`require_admin_verification BOOLEAN`) ได้ — กีฬาสีโรงเรียนสามารถเปิด Fast-Track ได้ ส่วนกีฬาสัมพันธ์ 4 มหาวิทยาลัยเปิดโหมด Admin-Verified เข้มงวด

## 6. Advantages and Disadvantages

| Option | Advantages (ข้อดี) | Disadvantages (ข้อเสีย) |
|---|---|---|
| **Option A** *(Proposed)* | ตรงกับคอลัมน์ `reported_by`/`verified_by`/`result_status` และ `RBAC!E9`/`FR-11.2` ในต้นฉบับ 100%; Live Score เร็ว `<= 1s` พร้อมกันความผิดพลาดก่อนเลื่อนสาย | เพิ่มภาระให้ Event Admin ต้องกดยืนยันผลทุกแมตช์ก่อนสายแข่งจะเลื่อน |
| **Option B** | รวดเร็วหน้าสนาม ไม่เกิดคอขวดที่ Event Admin เมื่อมีหลายสนามแข่งพร้อมกัน | ความผิดพลาดของ Scorekeeper เลื่อนสายแข่งและแจ้งเตือนทันที; ขัดกับเจตนารมณ์ของ `verified_by` และ `RBAC!E9` |
| **Option C** | ยืดหยุ่นรองรับครบทั้ง 3 บริบทงานจริง (กีฬาสีเร็ว vs กีฬาสัมพันธ์เข้มงวด) โดยใช้ State Machine เดียว | ต้องทดสอบและรองรับ 2 โหมดการทำงานใน UI และ Test Suite |

## 7. Dependencies

- **Upstream Prerequisites:** `DEC-BIZ-006` (5 สถานะแมตช์), `DEC-BIZ-002` (Score Validation ตาม `score_type`)
- **Downstream Dependents:** `DEC-BIZ-008` (Maker-Checker), `DEC-BIZ-009` (Unlock Cascade), `DEC-BIZ-011` (Dispute Window), `FR-06.2`, `FR-07.1`, `FR-08.1`, `FR-08.3`, `FR-08.4`, `FR-10.1`, `FR-15.1`, `T04`, `T07`

## 8. Security and Data-Integrity Implications

- **Authorization Integrity:** แยกสิทธิ์ชัดเจนระหว่าง `PERM-MAT-02` (Scorekeeper: `live_provisional`/`submitted`) กับ `PERM-MAT-03` (Event Admin: `verified`/`official`/`unlock`)
- **Data Integrity:** ป้องกันการออกเกียรติบัตรหรือส่งแจ้งเตือนสาธารณะจากผลที่ยังไม่ได้ตรวจสอบ

## 9. Recommended Decision

- **Recommended Option:** **Option C** (ใช้ State Machine 6 สถานะแบบ Option A และมีสวิตช์ `require_admin_verification` ตั้งค่าต่อ Event) หรือ **Option A** หากต้องการมาตรฐานเดียวทุกงาน — **Status: `PROPOSED` (NOT APPROVED)**

## 10. Required Decision Owner

- **Primary Owner:** เจ้าของระบบ / ผู้อำนวยการฝ่ายจัดการแข่งขัน (Business Owner / Sports Director)
- **Consulted:** Product Owner / Backend Architect

## 11. Approval Evidence Required

1. บันทึกเลือก Option A / B / C ใน `06_Decision_Approval_Template.md` และ `05_Decision_Log.md`
2. ยืนยัน Consumer Policy สำหรับ Live Scoreboard, Auto-Advance, Notification และ E-Certificate
