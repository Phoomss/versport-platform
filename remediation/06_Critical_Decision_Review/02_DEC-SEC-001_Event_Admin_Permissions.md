# 02 — Critical Decision Review: DEC-SEC-001 (Event Admin Account & Permission Boundary)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5.1 — Critical Decision Review & Status Integrity Audit
> **Decision ID:** `DEC-SEC-001` · **Related CRITICAL Finding:** `RBA-08`
> **วันที่จัดทำเอกสารทบทวน:** 2026-12-07
> **Decision Status:** **PENDING (NOT APPROVED)** — เอกสารนี้จัดทำเพื่อประกอบการตัดสินใจของผู้มีอำนาจจริง ห้ามถือว่าได้รับอนุมัติแล้ว

---

## 1. Original Problem (หลักฐานจากไฟล์ต้นฉบับและ Audit)

- **Source Evidence:** `RBAC!E11` (*"สร้างบัญชี Scorekeeper/Manager + ดู Audit Log งานตน"*), `RBAC!F11` (*"สร้าง Event Admin + ดู Audit Log ทั้งระบบ"*), `Database!C5`, `Database!F5` (`users`: *"บัญชีผู้ใช้กลาง สามารถถือสิทธิ์ต่างกันในหลายงานได้"*), `Database!C6` (`event_memberships`)
- **ช่องโหว่ที่พบ:** ตาราง `users` เป็น **Global Shared User Table** (ผู้ใช้ 1 คนสามารถเป็น Scorekeeper ในงาน A และเป็น Event Admin ในงาน B หรือเป็น Super Admin ได้พร้อมกัน) แต่สเปกอนุญาตให้ Event Admin สร้าง/จัดการบัญชีได้โดย **ไม่กำหนดขอบเขตห้ามแก้ไข Credential (`password_hash`, `email`) หรือ `users.is_active` ของบัญชีที่มี Membership ในงานอื่น** ส่งผลให้เกิดความเสี่ยง **Cross-Tenant Account Takeover (Privilege Escalation)**

## 2. Related Findings

| Finding ID | Severity | Status | ความเกี่ยวข้อง |
|---|---|---|---|
| `RBA-08` | **CRITICAL** | `OPEN (PENDING BUSINESS DECISION)` | Finding หลัก — ความเสี่ยงยึดบัญชีข้ามสถาบัน |
| `FRA-36` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | ขาด FR จัดการบัญชีผู้ใช้, รหัสผ่าน และ Account Lifecycle |
| `RBA-01` | **HIGH** | `RESOLVED (Pending Sign-off)` | ขาด Permission Catalogue แยกสิทธิ์ระดับ Global vs Tenant |
| `RBA-09` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | Layer 1 ไม่ตรวจ `users.is_active` เมื่อบัญชีถูกระงับ |
| `RBA-11` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | นโยบาย Multi-Role / Multi-Team ของ 1 ผู้ใช้ใน 1 งาน |
| `XDA-04` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | Orphan Permission `RBAC!E11`/`F11` ไม่มี FR รองรับ (`GAP-01`) |
| `RISK-02` | **HIGH (Score 15)** | `OPEN` | Event Admin ยึดบัญชีข้าม Tenant |

## 3. Technical and Business Impact

- **Technical Impact:** หาก Event Admin งาน A เรียก Endpoint รีเซ็ตรหัสผ่านหรือระงับ `user_id` ที่ใช้งานร่วมกับงาน B ได้ ระบบแยกสิทธิ์ 4 ชั้นจะถูกทำลายลงทั้งหมด (Event Admin งาน A สามารถล็อกอินเข้างาน B ในฐานะ Event Admin งาน B หรือล็อกเอาต์แอดมินงานอื่นได้)
- **Business Impact:** ในบริบทกีฬาสัมพันธ์หลายสถาบัน (`Overview!B8`) หรือการใช้แพลตฟอร์มกลางร่วมกันระหว่างโรงเรียน/มหาวิทยาลัย บุคลากรด้านกีฬาและกรรมการมักทำงานข้ามหลายงาน การถูกยึดบัญชีข้ามสถาบันเป็นเหตุละเมิดความปลอดภัยระดับร้ายแรง

## 4. Proposed Option A (Recommended — `PROPOSED`)

**Option A: Keep Global `users` Table + Strict Tenant Membership Boundary + Self-Activation**
- **Event Admin มีสิทธิ์เฉพาะ `event_memberships` ของ `event_id` ตนเองเท่านั้น:**
  1. สามารถ **เชิญ/ผูก** บัญชีที่มีอยู่แล้ว (ค้นหาด้วย exact email/username — ไม่เปิดเผยรายชื่อผู้ใช้ทั้งระบบเพื่อกัน Enumeration) เข้าสู่ `event_memberships` ของงานตนเองในบทบาท `scorekeeper` หรือ `team_manager`
  2. หากยังไม่มีบัญชีในระบบ: สร้างบัญชีใหม่แบบ Inactive และส่ง **One-Time Activation / Set-Password Link** (อายุจำกัด) ให้เจ้าตัวตั้งรหัสผ่านเอง (หรือสร้างรหัสชั่วคราวเฉพาะกรณีบัญชีใหม่ที่ยังไม่มี Membership อื่น และบังคับ `must_change_password = true`)
  3. การถอนสิทธิ์ในงานตนเองทำผ่าน **`event_memberships.is_active = false`** (คอลัมน์ใหม่ที่เสนอใน `CHG-073`) เท่านั้น — **ห้าม** Event Admin แก้ไข `users.password_hash`, `users.email`, `users.is_super_admin` หรือ `users.is_active` ของบัญชีที่มี Membership ในงานอื่น หรือบัญชี Super Admin โดยเด็ดขาด
- **Super Admin เท่านั้น** ที่มีสิทธิ์จัดการ `users.is_active` ระดับแพลตฟอร์มและแต่งตั้ง `event_admin`

## 5. Alternative Options Supported by Evidence

- **Option B: Convert `users` to Strictly Tenant-Scoped Accounts (1 Event = 1 Isolated Account)**
  - เพิ่ม `event_id` ใน `users` และเปลี่ยน `UNIQUE(username)` → `UNIQUE(event_id, username)` (ยกเว้น Super Admin ระดับแพลตฟอร์ม)
  - Event Admin จัดการรหัสผ่านและสถานะบัญชีในงานตนเองได้เต็มที่เพราะบัญชีไม่แชร์ข้ามงาน
- **Option C: Centralized Provisioning Only (Super Admin Creates All User Accounts)**
  - ตัดสิทธิ์สร้างบัญชีของ Event Admin ออก ให้ Super Admin สร้างบัญชีให้ทั้งหมดแล้ว Event Admin ทำเพียงมอบหมายกีฬา/ทีม

## 6. Advantages and Disadvantages

| Option | Advantages (ข้อดี) | Disadvantages (ข้อเสีย) |
|---|---|---|
| **Option A** *(Proposed)* | รักษาสถาปัตยกรรม `Database!F5` ("บัญชีผู้ใช้กลาง ถือสิทธิ์หลายงานได้") ไว้ได้ 100%; ปิดช่องโหว่ Cross-Tenant Escalation เด็ดขาด; ผู้ใช้จำบัญชีเดียวเข้าได้หลายงาน | ต้องมีระบบส่ง Activation / Reset Password Link (Email/One-Time Link) และต้องเพิ่ม `event_memberships.is_active` |
| **Option B** | Event Admin รีเซ็ตรหัสผ่านให้ Scorekeeper หน้าสนามได้ทันทีโดยไม่เสี่ยงข้ามงาน; ไม่ต้องพึ่งระบบส่งอีเมล | **ขัดกับ `Database!F5` เดิม**; ผู้ใช้ที่ทำงานหลายงานต้องจำหลาย Username/Password; ต้องแก้ Schema `users` และ Login Flow ให้ระบุ `:slug` ตอนล็อกอิน |
| **Option C** | ควบคุมความปลอดภัยสูงสุดที่ศูนย์กลาง | สร้างคอขวดที่ Super Admin ในวันเปิดรับสมัคร/วันแข่งขัน (ไม่รองรับแนวคิด Self-Managed Event Admin) |

## 7. Dependencies

- **Upstream Prerequisites:** `DEC-SEC-003` (`RBA-09`: ตรวจ `is_active` ใน Layer 1), `DEC-SEC-004` (Password Policy & Reset Flow)
- **Downstream Dependents:** `FR-13.1`, `FR-13.2`, `PERM-ACC-02`, `PERM-ACC-03`, `event_memberships.is_active`, `T06`

## 8. Security and Data-Integrity Implications

- **Security:** ปิดช่องโหว่ Cross-Tenant Privilege Escalation (OWASP A01/A07) และป้องกัน Account Enumeration ผ่านการค้นหาแบบ Exact Match + Rate Limit
- **Audit Integrity:** ทุกการเชิญ/ระงับ Membership ต้องบันทึก `audit_logs` พร้อม `event_id` และผู้ดำเนินการ

## 9. Recommended Decision

- **Recommended Option:** **Option A** (หากสถาบันส่วนใหญ่มีอีเมลพร้อมใช้งาน) หรือ **Option B** (หากงานกีฬาสีหน้าสนามต้องการบัญชีชั่วคราวที่ไม่ผูกอีเมลและต้องการให้ Event Admin รีเซ็ตรหัสหน้างานได้เอง) — **Status: `PROPOSED` (NOT APPROVED)**

## 10. Required Decision Owner

- **Primary Owner:** Security Architect & Business Owner (Product Owner)
- **Consulted:** Backend Architect

## 11. Approval Evidence Required

1. บันทึกเลือก Option A / B / C ใน `06_Decision_Approval_Template.md` และ `05_Decision_Log.md`
2. ยืนยันนโยบายการรีเซ็ตรหัสผ่านหน้าสนาม (Self-Service Email Reset vs One-Time Invite Code vs Tenant-Scoped Account)
