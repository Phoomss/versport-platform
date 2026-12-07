# 09 — Risk Register

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. เกณฑ์การประเมินความเสี่ยง (Risk Matrix)

- **Likelihood (โอกาสเกิด):** 1 = ต่ำมาก, 2 = ต่ำ, 3 = ปานกลาง, 4 = สูง, 5 = สูงมาก
- **Impact (ผลกระทบ):** 1 = น้อยมาก, 2 = น้อย, 3 = ปานกลาง, 4 = สูง, 5 = ร้ายแรง
- **Risk Score = Likelihood × Impact:**
  - `16–25`: **CRITICAL** (6 รายการ)
  - `12–15`: **HIGH** (10 รายการ)
  - `6–11`: **MEDIUM** (4 รายการ)
  - `1–5`: **LOW** (0 รายการ)
- **Owner:** ระบุเป็น `TBD` ตามข้อกำหนด เนื่องจากไฟล์ต้นฉบับไม่ระบุผู้รับผิดชอบโครงการ

## 2. Risk Register (20 ความเสี่ยงหลัก)

| Risk ID | รายละเอียดความเสี่ยง (Description) | L | I | Score | Severity | Findings / Gaps ที่เกี่ยวข้อง | แนวทางลดความเสี่ยง (Mitigation) | Owner |
|---|---|---:|---:|---:|---|---|---|---|
| **RISK-01** | ข้อมูลรั่ว/ปนข้าม Tenant เนื่องจากตารางลูกไม่มี event_id และไม่มี Composite FK | 4 | 5 | 20 | **CRITICAL** | DBA-03, XDA-06 | เพิ่ม event_id + Composite FK หรือ RLS; Test IDOR ระดับ Object | TBD |
| **RISK-03** | ผลแข่ง/เหรียญ/เกียรติบัตรไม่สอดคล้องกันหลังปลดล็อกหรือหลังข้อพิพาท | 4 | 5 | 20 | **CRITICAL** | BRA-02, FRA-26, DBA-16 | Result state machine + Cascade policy + Revocation | TBD |
| **RISK-04** | ทีมพัฒนาตีความสถานะ/Workflow ต่างกันเพราะไม่มี Enum | 5 | 4 | 20 | **CRITICAL** | DBA-02, FRA-19 | กำหนด Enum และ State transition ก่อนออกแบบ API | TBD |
| **RISK-05** | ฟีเจอร์ Phase 1 ใช้งานไม่ได้ครบเพราะพึ่งพาฟีเจอร์ Phase 3 | 4 | 4 | 16 | **CRITICAL** | XDA-01 | ปรับ Phase/Dependency | TBD |
| **RISK-06** | บันทึกคะแนนซ้ำหรือเขียนทับผลใหม่ระหว่างซิงค์ออฟไลน์ หรือแก้ไขพร้อมกัน | 4 | 4 | 16 | **CRITICAL** | DBA-09, BRA-16, FRA-23 | Idempotency key + Optimistic locking | TBD |
| **RISK-14** | ตัดสินอันดับ Round Robin ผิดหรือถูกโต้แย้งเพราะไม่มีกฎแต้ม/Tie-breaker | 4 | 4 | 16 | **CRITICAL** | BRA-04, FRA-27 | กำหนดกฎต่อรุ่น | TBD |
| **RISK-02** | Event Admin ยึดบัญชีข้าม Tenant ผ่านการจัดการบัญชีกลาง | 3 | 5 | 15 | **HIGH** | RBA-08 | จำกัดสิทธิ์จัดการบัญชีเฉพาะ Membership ในงานตน | TBD |
| **RISK-16** | Scope creep / ประเมินงานผิด เพราะ FR ไม่ Atomic และไม่มี Acceptance Criteria | 5 | 3 | 15 | **HIGH** | FRA-01, FRA-02, FRA-04 | ทำ SRS/Use case + AC | TBD |
| **RISK-07** | ตรวจเวลาชน/Auto-schedule ผิดเพราะไม่มีระยะเวลาแมตช์ | 4 | 3 | 12 | **HIGH** | DBA-10 | เพิ่ม Duration/End time | TBD |
| **RISK-08** | ไม่รองรับกีฬาประเภทบุคคล/ranking ทำให้ใช้งานจริงในกีฬาสีไม่ได้ | 3 | 4 | 12 | **HIGH** | BRA-08, DBA-12 | ยืนยัน Scope และขยาย Model | TBD |
| **RISK-09** | ละเมิด PDPA จากการเปิดเผยรูป/รหัสนักศึกษา/เกียรติบัตร | 3 | 4 | 12 | **HIGH** | RBA-16, RBA-07, GAP-27 | Data classification, Consent, Retention | TBD |
| **RISK-10** | Brute-force/Credential stuffing เพราะไม่มี Rate limit/Lockout | 3 | 4 | 12 | **HIGH** | RBA-17 | Rate limit, Lockout, MFA สำหรับ Super Admin | TBD |
| **RISK-11** | ระบบล่มช่วงแข่งเพราะไม่มีเป้า Capacity/Availability และไม่มีการตรวจ Monitoring | 3 | 4 | 12 | **HIGH** | NFRA-08, GAP-31, GAP-33 | Load test ตาม Workload จริงและวาง Monitoring | TBD |
| **RISK-15** | Team Manager ยื่นข้อพิพาทไม่ได้เพราะ Guard ขัดกับ Matrix | 4 | 3 | 12 | **HIGH** | RBA-02 | แก้ Guard | TBD |
| **RISK-19** | Super Admin มีสิทธิ์กว้างเกินจำเป็นและไม่มีการควบคุมเพิ่มเติม | 3 | 4 | 12 | **HIGH** | RBA-06 | Break-glass + Audit + MFA | TBD |
| **RISK-20** | ผู้มีส่วนได้ส่วนเสียเชื่อว่าสเปก 'สมบูรณ์' จากข้อความใน Overview จึงเริ่มพัฒนาก่อนแก้ช่องว่าง | 4 | 3 | 12 | **HIGH** | SRC-01 | แก้ข้อความสถานะและใช้ Gate ก่อนพัฒนา | TBD |
| **RISK-12** | สูญเสียข้อมูลผลแข่งเพราะ Backup ไม่มี RPO/RTO และไม่ทดสอบ Restore | 2 | 5 | 10 | **MEDIUM** | NFRA-06 | RPO/RTO + Restore drill | TBD |
| **RISK-17** | นักกีฬาซ้ำผิดพลาดในงานหลายสถาบัน (student_code ชนกัน) | 3 | 3 | 9 | **MEDIUM** | DBA-14 | ปรับ Unique scope | TBD |
| **RISK-18** | E-ID QR ถูกแคปหน้าจอไปสวมสิทธิ์ | 3 | 3 | 9 | **MEDIUM** | FRA-17, RBA-18 | ตรวจรูปถ่าย + Token rotation | TBD |
| **RISK-13** | การแจ้งเตือน LINE ใช้งานไม่ได้ (LINE Notify ยุติแล้ว) / ค่าใช้จ่าย Messaging API | 4 | 2 | 8 | **MEDIUM** | SRC-07, FRA-33 | ใช้ Messaging API พร้อมงบโควตา | TBD |

## 3. สรุปกลุ่มความเสี่ยงวิกฤตที่ต้องบริหารก่อนเริ่มพัฒนา

1. **กลุ่มความปลอดภัยและการแยกข้อมูลข้ามสถาบัน (`RISK-01`, `RISK-02`, `RISK-10`, `RISK-19`):** การขาด `event_id` และ Composite FK ใน 7 ตารางลูก ประกอบกับการที่ Event Admin จัดการบัญชีในตารางกลาง `users` ทำให้เกิดความเสี่ยง Cross-Tenant IDOR และ Account Takeover ซึ่งเป็นหัวใจของระบบ Multi-Tenant
2. **กลุ่มความถูกต้องของผลการแข่งขัน (`RISK-03`, `RISK-04`, `RISK-06`, `RISK-14`):** การไม่มี State Machine, ไม่มี Cascade Policy หลังปลดล็อก, ไม่มี Idempotency Storage และไม่มีกฎแต้ม/Tie-breaker อาจทำให้ผลการแข่งขัน เหรียญรางวัล และเกียรติบัตรผิดพลาดต่อหน้าสาธารณชนในวันงานจริง
3. **กลุ่มการส่งมอบและขอบเขตงาน (`RISK-05`, `RISK-08`, `RISK-16`, `RISK-20`):** ความเข้าใจผิดจากข้อความในไฟล์ว่า "สเปกสมบูรณ์พร้อมส่งมอบ" และ Dependency ข้าม Phase อาจทำให้ทีมพัฒนาต้องรื้อ Schema และ Logic กลางคัน
