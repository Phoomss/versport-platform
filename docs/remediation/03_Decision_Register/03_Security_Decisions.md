# 03 — Security Decisions Register

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 3 — Business & Technical Decision Register (การตัดสินใจด้าน RBAC ความปลอดภัยบัญชี การควบคุมการเข้าถึง และ Token)
> **วันที่จัดทำ:** 2026-12-07
> **จำนวนรายการตัดสินใจในไฟล์นี้:** **6 รายการ**
> **Decision Gate Policy (§5 Phase 3):** ทุกรายการในเอกสารนี้มีสถานะ **`PENDING`** หรือ **`NEEDS EVIDENCE`** · **ห้าม AI เปลี่ยนสถานะเป็น `APPROVED` หรือกรอกชื่อผู้อนุมัติ/ผลการตัดสินใจแทนผู้มีอำนาจจริง**

## สรุปรายการตัดสินใจ

| Decision ID | หัวข้อ (Topic) | Related Findings | Decision Owner | Status |
|---|---|---|---|---|
| `DEC-SEC-001` | CRITICAL: Cross-Tenant Account Provisioning & Credential Management Boundary | `RBA-08`, `FRA-36` | Security Architect / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-SEC-002` | Super Admin Scope & Break-Glass Policy on Competition Results | `RBA-06` | Business Owner / Security Architect | **PENDING BUSINESS DECISION** |
| `DEC-SEC-003` | Suspended Account Enforcement & Session / Refresh Token Policy | `RBA-09`, `RBA-17`, `DBA-24` | Security Architect / Backend Architect | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-004` | Security Controls Baseline (Password Policy, Rate Limiting, Lockout, MFA, File Upload & Headers) | `RBA-17`, `NFRA-05` | Security Architect / Business Owner | **PENDING BUSINESS DECISION** |
| `DEC-SEC-005` | Public Bearer Token Standard (`obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token`) | `RBA-18` | Security Architect | **PENDING TECHNICAL DECISION** |
| `DEC-SEC-006` | Object-Level Tenant Guard Architecture (Layer 4.5) | `XDA-06` | Security Architect / Backend Architect | **PENDING TECHNICAL DECISION** |

---

### DEC-SEC-001: CRITICAL: Cross-Tenant Account Provisioning & Credential Management Boundary

- **Decision ID:** `DEC-SEC-001`
- **Related Finding ID:** `RBA-08`, `FRA-36`
- **Related Requirement ID:** RBAC!E11, RBAC!F11, users, event_memberships, GAP-01, RISK-02
- **Context:** ตาราง `users` เป็นบัญชีกลางที่ 1 คนถือสิทธิ์ได้หลายงาน (`Database!F5`) ขณะที่ RBAC!E11 อนุญาตให้ Event Admin สร้าง/จัดการบัญชี Scorekeeper และ Team Manager
- **Problem:** หากไม่จำกัดขอบเขต Event Admin งาน A จะสามารถรีเซ็ตรหัสผ่านหรือระงับบัญชีกลางของบุคคลที่เป็น Event Admin ในงาน B ได้ (**CRITICAL `RBA-08`**)
- **Impact if Unresolved:** **CRITICAL (RISK-02):** เกิด Cross-Tenant Account Takeover ยึดสิทธิ์ข้ามสถาบัน
- **Available Options:**
- Option A: Event Admin จัดการได้เฉพาะ `event_memberships` ในงานตนเอง (เชิญบัญชีที่มีอยู่แล้วด้วย email/username หรือสร้างบัญชีใหม่พร้อมส่ง Activation Link ให้เจ้าตัวตั้งรหัสเอง, ปิดสิทธิ์ผ่าน `event_memberships.is_active`); **ห้าม** Event Admin แก้ไข `password_hash`, `email` หรือ `users.is_active` ของบัญชีที่มี Membership ในงานอื่น หรือบัญชี Super Admin
- Option B: แยกตาราง `users` เป็น Tenant-scoped (1 งาน = 1 บัญชี แยก username/email ซ้ำข้ามงานได้) เพื่อตัดบัญชีกลางออกทั้งหมด
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รักษาสถาปัตยกรรมบัญชีกลางตาม `Database!F5` ไว้ได้ครบถ้วนพร้อมปิดช่องโหว่ Cross-Tenant Escalation 100%
- **Decision Owner:** Security Architect / Business Owner
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-SEC-002: Super Admin Scope & Break-Glass Policy on Competition Results

- **Decision ID:** `DEC-SEC-002`
- **Related Finding ID:** `RBA-06`
- **Related Requirement ID:** RBAC!F4:F11, RBAC!C18, audit_logs, RISK-19
- **Context:** RBAC!F9 ระบุสิทธิ์ Super Admin ในแถวผลการแข่งขันเพียง 'ดู Audit Log ทั้งระบบ' แต่ Layer 3 (`RBAC!C18`) อนุญาต `is_super_admin` ผ่านทุก `authorizeEventRole`
- **Problem:** Super Admin สามารถเข้าแก้/ปลดล็อกผลแข่งของทุกสถาบันโดยไม่มีข้อจำกัด ขัดหลัก Least Privilege
- **Impact if Unresolved:** ความเสี่ยงด้านธรรมาภิบาลและอาจเกิดการแก้ไขผลแข่งโดยไม่ผ่านการควบคุม (RISK-19)
- **Available Options:**
- Option A: Strict Least Privilege — Super Admin มีสิทธิ์จัดการระดับแพลตฟอร์มและอ่าน/ตรวจสอบเท่านั้น **ไม่มีสิทธิ์** เขียนข้อมูลการแข่งขัน (หากต้องช่วยเหลือสถาบันให้แต่งตั้ง Event Admin ชั่วคราว)
- Option B: Audited Break-Glass — Super Admin เข้าจัดการข้อมูลระดับงานได้เฉพาะกรณีเปิดโหมด Break-Glass พร้อมบังคับระบุ `reason` และบันทึก `audit_logs` + แจ้งเตือน Event Admin ของงานนั้น
- **Recommended Option:** Option B (หรือ Option A หากต้องการแยกอำนาจเด็ดขาด) — PROPOSED
- **Recommendation Rationale:** แก้ความขัดแย้งระหว่าง Matrix กับ Layer 3 โดยยังคงความสามารถช่วยเหลือฉุกเฉินอย่างโปร่งใส
- **Decision Owner:** Business Owner / Security Architect
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-SEC-003: Suspended Account Enforcement & Session / Refresh Token Policy

- **Decision ID:** `DEC-SEC-003`
- **Related Finding ID:** `RBA-09`, `RBA-17`, `DBA-24`
- **Related Requirement ID:** FR-12.1, NFR-03, RBAC!C16, users.is_active, refresh_tokens, GAP-40
- **Context:** Layer 1 ไม่ตรวจ `users.is_active`; ยังไม่ระบุอายุ Refresh Token, Refresh Rotation & Reuse Detection, Logout All Devices และ Cookie Flags (`Secure`, `SameSite`, CSRF)
- **Problem:** บัญชีที่ถูกระงับยังใช้งานต่อได้ 15–30 นาที และ Refresh Cookie เสี่ยง CSRF หรือ Session Hijacking
- **Impact if Unresolved:** ผู้ใช้ที่ถูกถอนสิทธิ์ยังแก้ไขข้อมูลได้ชั่วคราว และเสี่ยงถูกขโมย Session
- **Available Options:**
- Option A: Layer 1 ตรวจ `users.is_active` + `event_memberships.is_active` (ผ่าน Redis cache/token version ที่ Invalidate ทันทีเมื่อระงับ), Refresh Token TTL 7–14 วัน + Rotation + Reuse Detection (Revoke Token Family), Cookie `HttpOnly; Secure; SameSite=Lax` + CSRF Token สำหรับ `/auth/refresh` และปุ่ม Logout All Devices
- Option B: ลด Access Token TTL เหลือ 5 นาทีโดยไม่ตรวจ `is_active` ใน Layer 1 และไม่ทำ Rotation
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ปิดช่องว่างบัญชีถูกระงับได้ทันทีโดยมี Overhead ต่ำมากด้วย Redis
- **Decision Owner:** Security Architect / Backend Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-SEC-004: Security Controls Baseline (Password Policy, Rate Limiting, Lockout, MFA, File Upload & Headers)

- **Decision ID:** `DEC-SEC-004`
- **Related Finding ID:** `RBA-17`, `NFRA-05`
- **Related Requirement ID:** NFR-03, FR-01.2, FR-02.1, FR-03.1, FR-04.2, FR-12.1, GAP-02, GAP-28, GAP-36, RISK-10
- **Context:** NFR-03 ขาดเกณฑ์ Password Policy, Brute-force Rate Limiting, Account Lockout, MFA สำหรับ Super Admin, File Upload Validation (SVG/PDF), CORS, Security Headers และ Secure Error Handling
- **Problem:** ระบบขาดแนวป้องกันพื้นฐานตามมาตรฐาน OWASP ASVS
- **Impact if Unresolved:** เสี่ยง Brute-force, Stored XSS ผ่านไฟล์อัปโหลด และการรั่วข้อมูลระบบผ่าน Error Message (RISK-10)
- **Available Options:**
- Option A: นำ Security Baseline ตาม OWASP ASVS Level 2 (บางส่วน) มาใช้ — Password ≥ 10–12 ตัวอักษร, Login Rate Limit 5 ครั้ง/15 นาที + Lockout ชั่วคราว, บังคับ MFA (TOTP) สำหรับ Super Admin, Upload Whitelist + Magic Bytes + Re-encode ผ่าน Sharp + ปฏิเสธ SVG, CORS Allowlist + HSTS + CSP (ยกเว้น Frame เฉพาะ OBS), Standard Error Envelope ไม่คืน Stack Trace
- Option B: ใช้เฉพาะ Rate Limit พื้นฐานและ Upload MIME check โดยไม่บังคับ MFA
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ป้องกันภัยคุกคามหลักบนเว็บแอปพลิเคชันและคุ้มครองบัญชี Super Admin ที่คุมทุกสถาบัน
- **Decision Owner:** Security Architect / Business Owner
- **Decision Status:** **PENDING BUSINESS DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-SEC-005: Public Bearer Token Standard (`obs_overlay_token`, `e_id_qr_token`, `verify_code`, `qr_code_token`)

- **Decision ID:** `DEC-SEC-005`
- **Related Finding ID:** `RBA-18`
- **Related Requirement ID:** venues, athletes, matches, certificates, FR-04.3, FR-05.1, FR-07.2, FR-08.4, RISK-18
- **Context:** Token สาธารณะ 4 ประเภทไม่มีข้อกำหนด Entropy/ความยาว, อายุ, กลไกหมุนเวียน/เพิกถอน และ Rate Limit
- **Problem:** Token ที่สั้นหรือคาดเดาได้อาจถูก Brute-force/Enumeration และ Token ที่รั่วไหลไม่สามารถยกเลิกได้ (RISK-18)
- **Impact if Unresolved:** บุคคลภายนอกเข้าถึง OBS Feed, หน้า Verify หรือสวมรอย E-ID QR ได้
- **Available Options:**
- Option A: ใช้ CSPRNG ≥ 128-bit (URL-safe Base64/UUIDv4 หรือรหัส Verify ที่มี Entropy สูง + Rate Limit Endpoint 30 req/min/IP) + เพิ่มฟังก์ชัน Rotate/Revoke สำหรับ `obs_overlay_token` และ `e_id_qr_token` + UNIQUE ทุก Token
- Option B: ใช้รหัสสั้นอ่านง่าย (เช่น 6–8 หลัก) โดยพึ่งเฉพาะ Rate Limit
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ป้องกันการสุ่มเดาทางคณิตศาสตร์และสามารถระงับ Token ที่รั่วไหลได้ทันที
- **Decision Owner:** Security Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-SEC-006: Object-Level Tenant Guard Architecture (Layer 4.5)

- **Decision ID:** `DEC-SEC-006`
- **Related Finding ID:** `XDA-06`
- **Related Requirement ID:** RBAC!A16:D20, RULE-01, T06, RISK-01
- **Context:** Middleware 4 ชั้นตรวจสิทธิ์ระดับ Route/Role แต่หาก API รับ Object ID (เช่น `match_id`, `entry_id`, `placement_id`) ของงาน B ภายใต้ URL งาน A และ Handler ลืม Join ตรวจ `event_id` จะเกิด IDOR
- **Problem:** การพึ่งวินัยของนักพัฒนาในทุก Handler เสี่ยงหลุดช่องโหว่ Cross-Tenant IDOR
- **Impact if Unresolved:** ข้อมูลข้ามสถาบันรั่วไหลหรือถูกแก้ไข (RISK-01)
- **Available Options:**
- Option A: บังคับใช้ Tenant-Scoped Repository Wrapper + Prisma/ORM Middleware (Inject `event_id = resolved_event_id` อัตโนมัติ) ควบคู่กับ Composite Tenant FK/RLS ใน DB + Object-level IDOR Automated Tests ใน `T06`
- Option B: ตรวจ `event_id` ด้วยมือในแต่ละ Service/Controller โดยไม่มี Wrapper หรือ DB RLS
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** สร้าง Defense-in-Depth ที่ป้องกันความผิดพลาดของมนุษย์ทั้งใน Application Layer และ Database Layer
- **Decision Owner:** Security Architect / Backend Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

