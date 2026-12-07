# 02 — Updated Non-Functional Requirements (Working Copy)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 4 — Updated Specification Working Copy (7 Original NFRs Preserved + 7 Proposed New NFRs (14 Categories))
> **วันที่จัดทำ:** 2026-12-07
> **Document Classification:** **WORKING COPY (DRAFT — NOT APPROVED BASELINE)**
> **Governance Notice (§4.4 & §5 Phase 4):** เอกสารนี้แยกส่วนที่ยืนยันจากต้นฉบับ (`CONFIRMED`) ออกจากข้อเสนอปรับปรุง (`PROPOSED`) และรายการที่รอการตัดสินใจ (`PENDING BUSINESS DECISION` / `PENDING TECHNICAL DECISION` / `NEEDS EVIDENCE`) อย่างชัดเจน · **ไม่มีข้อเสนอใดที่ถูกถือว่าอนุมัติแล้ว** · ไฟล์ Excel ต้นฉบับไม่ถูกแก้ไข

---

## 1. นโยบาย Target Value (§4.2 & §5 Phase 2B/4)

- ตัวเลขที่ปรากฏใน Working Copy นี้มีเฉพาะ **ค่าที่ยืนยันจากไฟล์ Excel ต้นฉบับ (`NFR!C3:C9`)** เท่านั้น
- เกณฑ์ที่ไม่มีในต้นฉบับ (เช่น Percentile, Peak Workload, RPO/RTO, Availability %, WCAG Level, Retention Days) ระบุเป็น **`TBD (PENDING DEC-*)`** ห้ามสมมติเป็นค่าอนุมัติ

## 2. รายละเอียด 7 Original NFRs (Preserved IDs) + 7 Proposed New NFRs

### NFR-01 — Mobile-First Usability & PWA Installability

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-01` *(Original ID Preserved — Category: Usability & PWA)* |
| **Requirement Name** | Mobile-First Usability & PWA Installability |
| **Description** | **Original (`NFR!C3`):** “Mobile-first (360px–430px), ปุ่มกด >= 44px, Scorekeeper กรอกผลใน <= 3 ขั้นตอน, ติดตั้งเป็น PWA บนหน้าจอมือถือได้” |
| **Rationale** | รองรับเจ้าหน้าที่สนามและผู้ชมที่ใช้งานบนมือถือกลางแจ้งเป็นหลัก |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | `NFR!A3:E3` · Original Trace: `A-D02, T03, T04` |
| **Related Requirements** | FR-01.2, FR-02.3, FR-05.4, FR-06.1, FR-06.2, FR-09.1, T04 |
| **Acceptance Criteria** | Given ผู้ใช้ใช้งานบนมือถือ (360–430px) When Scorekeeper บันทึกผล Then ปุ่มกดมีขนาด `>= 44px`, ทำเสร็จใน `<= 3 ขั้นตอน`, ติดตั้ง PWA ได้ [PENDING DEC-BIZ-018: นิยามการนับขั้นตอน, อัตราความสำเร็จผู้ทดสอบ และ Desktop Admin Breakpoint] *(ตัด T03 ที่อ้างผิดออกตาม `XDA-02`)* |
| **Verification Method** | ทดสอบบนมือถือ iOS/Android กลางแจ้งจริง *(ปรับเงื่อนไข Load/Pass Criteria ตาม `NFRA-01`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-044` |

### NFR-02 — Page Load, API & Real-Time Performance

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-02` *(Original ID Preserved — Category: Performance & Real-Time)* |
| **Requirement Name** | Page Load, API & Real-Time Performance |
| **Description** | **Original (`NFR!C4`):** “โหลดหน้าหลักผ่าน 4G <= 2 วินาที, REST API <= 500ms, WebSocket Latency <= 1 วินาที, บีบอัดรูป WebP <= 2MB” |
| **Rationale** | รับประกันความรวดเร็วในการรับชมสกอร์สดและใช้งานผ่านเครือข่ายมือถือ 4G |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | `NFR!A4:E4` · Original Trace: `T04, WebSocket` |
| **Related Requirements** | FR-01.2, FR-02.2, FR-02.3, FR-05.4, FR-07.1, FR-07.2, T04 |
| **Acceptance Criteria** | Given ทดสอบภายใต้ Workload และ Percentile ที่อนุมัติ When โหลดหน้าหลักบน 4G `<= 2 วินาที`, REST API `<= 500ms`, Real-time Score `<= 1 วินาที`, บีบอัดภาพ WebP `<= 2MB` Then ผ่านเกณฑ์ครบ [PENDING DEC-BIZ-016: Percentile (`p95`), Concurrent Load, จุดวัด Latency และขนาดภาพแสดงผลหน้าหลัก] |
| **Verification Method** | Chrome DevTools (4G Throttling) + Load Test *(ปรับเงื่อนไข Load/Pass Criteria ตาม `NFRA-01`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-045` |

### NFR-03 — Security, Authentication & Multi-Tenant Isolation

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-03` *(Original ID Preserved — Category: Security & Tenant Isolation)* |
| **Requirement Name** | Security, Authentication & Multi-Tenant Isolation |
| **Description** | **Original (`NFR!C5`):** “HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS” |
| **Rationale** | ป้องกันการเข้าถึงโดยมิชอบและการรั่วไหลข้อมูลข้ามสถาบัน |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | `NFR!A5:E5` · Original Trace: `T06, T09, A-D07` |
| **Related Requirements** | FR-01.1, FR-02.1, FR-04.2, FR-12.1, FR-13.1, FR-13.2, RULE-01, T06 |
| **Acceptance Criteria** | Given ระบบเปิดใช้งาน HTTPS, Password Hash (Argon2id/bcrypt รอ `DEC-TECH-001`), JWT (15–30 นาที) + Refresh HttpOnly Cookie, 4.5-Layer Guard, XSS Sanitization When ทดสอบยิง API ข้าม Tenant/ข้ามกีฬา/ไม่มี Token/Object IDOR (`T06`) Then ปฏิเสธ 100% [PENDING DEC-SEC-001..006: Rate Limit, Lockout, MFA, Password Policy, Upload Validation] *(ตัด T09 ที่อ้างผิดออกตาม `XDA-02`)* |
| **Verification Method** | ยิง API ข้าม Tenant / ข้ามกีฬา / ไม่มี Token *(ปรับเงื่อนไข Load/Pass Criteria ตาม `NFRA-01`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-046` |

### NFR-04 — Offline Reliability, Transaction Integrity & Auditability

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-04` *(Original ID Preserved — Category: Offline Reliability & Integrity)* |
| **Requirement Name** | Offline Reliability, Transaction Integrity & Auditability |
| **Description** | **Original (`NFR!C6`):** “Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน” |
| **Rationale** | ป้องกันข้อมูลผลคะแนนสูญหายหรือขัดแย้งกันเมื่อเครือข่ายสนามหลุดหรือฐานข้อมูลขัดข้อง |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | `NFR!A6:E6` · Original Trace: `T05, T07, T10` |
| **Related Requirements** | FR-06.3, FR-08.1, FR-08.3, FR-11.1, RULE-02, RULE-03, RULE-04, T05a, T07, T10 |
| **Acceptance Criteria** | Given ปิดเน็ตระหว่างส่งผล (`T10`) หรือจำลอง DB Error กลาง Transaction When ซิงค์หรือ Rollback Then ไม่มีคะแนนซ้ำ/สูญหาย, Bracket+Result ทำงานเป็น ACID Transaction และบันทึก Audit Log ครบ [PENDING DEC-TECH-003, DEC-BIZ-017: Conflict Policy และแยก Backup RPO/RTO ไป `NFR-09`] |
| **Verification Method** | จำลองปิดเน็ตขณะส่งผล + จำลอง DB Error *(ปรับเงื่อนไข Load/Pass Criteria ตาม `NFRA-01`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-047` |

### NFR-05 — Accessibility & Auto-Contrast Compliance

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-05` *(Original ID Preserved — Category: Accessibility)* |
| **Requirement Name** | Accessibility & Auto-Contrast Compliance |
| **Description** | **Original (`NFR!C7`):** “Contrast Ratio >= 4.5:1 อัตโนมัติ (Auto-Contrast) แม้เปลี่ยนสีธีม, สถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ” |
| **Rationale** | ให้ผู้ชมทุกกลุ่มอ่านข้อมูลและสถานะแมตช์ได้ชัดเจนแม้เปลี่ยนสีธีมหรือมีภาวะตาบอดสี |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | `NFR!A7:E7` · Original Trace: `FR-01.3, B-F02` |
| **Related Requirements** | FR-01.3, T09 |
| **Acceptance Criteria** | Given เปลี่ยนสีธีมใดๆ When ตรวจด้วย Lighthouse/WAVE (`T09`) Then Contrast Ratio `>= 4.5:1` และทุกสถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ [PENDING DEC-BIZ-018: ระดับ WCAG 2.1 AA] *(เชื่อม T09 สองทางตาม `XDA-02`)* |
| **Verification Method** | ตรวจด้วย Lighthouse / WAVE *(ปรับเงื่อนไข Load/Pass Criteria ตาม `NFRA-01`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-048` |

### NFR-06 — Multi-Tenant Scalability & Concurrent Connections

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-06` *(Original ID Preserved — Category: Scalability & Multi-Tenancy)* |
| **Requirement Name** | Multi-Tenant Scalability & Concurrent Connections |
| **Description** | **Original (`NFR!C8`):** “รองรับหลายสถาบันพร้อมกันบนฐานข้อมูลเดียว (Scoped by event_id) และรองรับ 100+ concurrent WebSocket connections ต่อแมตช์” |
| **Rationale** | รองรับหลายสถาบันและผู้ชมสดพร้อมกันในช่วงวันแข่งขันจริง |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | `NFR!A8:E8` · Original Trace: `Multi-Tenant` |
| **Related Requirements** | FR-01.1, FR-07.1, FR-07.2, T30(PROPOSED) |
| **Acceptance Criteria** | Given รัน Stress Test ตาม Capacity Model When เปิดหลายงานพร้อมกันบน DB เดียว Then รองรับ `>= 100` concurrent WebSocket/SSE connections ต่อแมตช์ [PENDING DEC-BIZ-016: จำนวนสถาบันพร้อมกัน, จำนวนแมตช์สดพร้อมกัน, ยอด Connections รวมทั้งระบบ = `TBD`] |
| **Verification Method** | Stress Test WebSocket & DB Query Plan *(ปรับเงื่อนไข Load/Pass Criteria ตาม `NFRA-01`)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-049` |

### NFR-07 — Portability & Clean-Machine Deployability

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-07` *(Original ID Preserved — Category: Deployability (A-D04))* |
| **Requirement Name** | Portability & Clean-Machine Deployability |
| **Description** | **Original (`NFR!C9`):** “แยก Config ใน .env, มี Docker Compose / Migration + Seed Script ติดตั้งเครื่องใหม่เสร็จใน <= 15 นาที” |
| **Rationale** | รองรับทั้งการติดตั้งบนเซิร์ฟเวอร์กลางและ Self-host ของแต่ละสถาบันได้อย่างรวดเร็ว |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | `NFR!A9:E9` · Original Trace: `T08, A-D04` |
| **Related Requirements** | T08, A-D04(NEEDS EVIDENCE) |
| **Acceptance Criteria** | Given เครื่องเปล่าตาม Baseline Hardware/Network Spec (`TBD` รอยืนยัน) When ติดตั้งด้วย `.env` + Docker Compose + Migration + Seed ตามคู่มือ (`T08`) Then ระบบพร้อมใช้งานภายใน `<= 15 นาที` |
| **Verification Method** | ทดลองติดตั้งบนเครื่องเปล่าตามคู่มือ *(ปรับเงื่อนไข Load/Pass Criteria ตาม `NFRA-01`)* |
| **Status** | **CONFIRMED** |
| **Change Reference** | `CHG-050` |

---

## 3. รายละเอียด 7 Proposed New NFRs (ปิด 5+ หมวดที่ขาด)

### NFR-08 — Availability & Maintenance Window *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-08` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Availability & Maintenance Window |
| **Description** | ระบบต้องพร้อมให้บริการตามเป้าหมาย Uptime ช่วงวันแข่งขัน (`Target = TBD` รอ `DEC-BIZ-017`) และห้ามทำ Maintenance ที่ทำให้ระบบหยุดทำงานระหว่างตารางแข่งขัน |
| **Rationale** | รับประกันความพร้อมใช้งานของระบบในช่วงวันแข่งขันจริง |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | GAP-31, NFRA-02, RISK-11 |
| **Related Requirements** | FR-07.1, FR-06.2 |
| **Acceptance Criteria** | Given ช่วงเวลาจัดแข่งขันที่ประกาศ When ตรวจรายงาน Uptime Monitoring Then อัตราพร้อมใช้งานผ่านค่าเป้าหมายที่อนุมัติ (`TBD`) |
| **Verification Method** | Synthetic Health Probes + Uptime Monitoring Report |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-051` |

### NFR-09 — Backup, Recovery (RPO/RTO) & Restore Drill *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-09` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Backup, Recovery (RPO/RTO) & Restore Drill |
| **Description** | สำรองฐานข้อมูลอย่างน้อยรายวัน (Confirmed จาก `NFR-04`) พร้อมเป้าหมาย RPO, RTO, Off-site, Encryption, Retention และรอบทดสอบ Restore Drill (`Target = TBD` รอ `DEC-BIZ-017`) |
| **Rationale** | แยกข้อกำหนดการสำรองและกู้คืนข้อมูลออกจาก NFR-04 เพื่อให้มีเป้าหมาย RPO/RTO ชัดเจน |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | NFR-04, GAP-32, NFRA-06, RISK-12 |
| **Related Requirements** | NFR-04, Database |
| **Acceptance Criteria** | Given ทดสอบกู้คืนข้อมูลบน Staging Environment When จับเวลาตั้งแต่เริ่มกู้คืนจนใช้งานได้ Then RPO และ RTO ผ่านเกณฑ์ที่อนุมัติ (`TBD`) และข้อมูลผลแข่งครบ 100% |
| **Verification Method** | Scheduled Restore Drill + Checksum Verification |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-052` |

### NFR-10 — Privacy & PDPA Personal Data Protection *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-10` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Privacy & PDPA Personal Data Protection |
| **Description** | บังคับบันทึก Consent, ใช้ Public API Field Whitelist ไม่เปิดเผย `student_code` ต่อสาธารณะ และลบ/Anonymize PII หลังจบงานตามระยะ Retention (`Target = TBD` รอ `DEC-BIZ-014`) |
| **Rationale** | คุ้มครองข้อมูลส่วนบุคคลของนักศึกษา/นักกีฬาให้สอดคล้อง พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA) |
| **Priority** | `TBD (PROPOSED: Must Have)` |
| **Source** | GAP-27, RBA-16, DBA-25, RISK-09 |
| **Related Requirements** | FR-04.2, FR-08.4, FR-02.2, athletes, certificates |
| **Acceptance Criteria** | Given เรียก Public API รายชื่อทีม/ผลแข่ง/Verify E-Cert When ตรวจ Response Payload Then ไม่มีฟิลด์ PII นอก Whitelist และ Job ล้าง PII ทำงานครบตามกำหนด Retention (`TBD`) |
| **Verification Method** | Public API Payload Audit + Privacy/Purge Job Verification |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-053` |

### NFR-11 — Monitoring, Error Tracking & Alerting *(NEW — PENDING TECHNICAL DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-11` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Monitoring, Error Tracking & Alerting |
| **Description** | มี `/healthz`, `/readyz`, Structured JSON Logs, Error Tracking และ Alert เมื่อ Error Rate หรือ Latency เกินเกณฑ์ (`Target = TBD` รอ `DEC-TECH-006`) |
| **Rationale** | ตรวจจับความผิดปกติของระบบในวันแข่งขันได้ทันทีก่อนกระทบผู้ใช้เป็นวงกว้าง |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | GAP-33, NFRA-02, RISK-11 |
| **Related Requirements** | NFR-08, Backend |
| **Acceptance Criteria** | Given จำลองความผิดปกติ (เช่น DB connection fail หรือ 5xx spike) When เกินเกณฑ์ที่กำหนด Then ระบบส่ง Alert ภายในเวลาที่อนุมัติ (`TBD`) |
| **Verification Method** | Alert Simulation Drill + Log/Metrics Inspection |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Change Reference** | `CHG-054` |

### NFR-12 — Browser, OS & Physical Device Compatibility *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-12` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Browser, OS & Physical Device Compatibility |
| **Description** | รองรับ iOS Safari, Android Chrome, Desktop Browsers และ OBS Browser Source ตาม Version Matrix ที่อนุมัติ พร้อมเอกสารรองรับข้อจำกัด iOS PWA Web Push (`Target = TBD` รอ `DEC-BIZ-018`, `DEC-TECH-004`) |
| **Rationale** | ยืนยันว่า PWA, กล้องสแกน QR, Web Push และ OBS ทำงานได้บนอุปกรณ์จริงหน้าสนาม |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | GAP-34, NFR!D3 |
| **Related Requirements** | FR-06.1, FR-06.3, FR-07.2, FR-10.1 |
| **Acceptance Criteria** | Given ทดสอบฟังก์ชันหลักบนอุปกรณ์จริงตาม Device Matrix When สแกน QR, กรอกผลออฟไลน์ และเปิด OBS Then ทำงานสำเร็จทุกเครื่องใน Matrix |
| **Verification Method** | Physical Device & Cross-Browser Compatibility Matrix Testing |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-055` |

### NFR-13 — Maintainability, API Contracts & Automated Quality Gates *(NEW — PENDING TECHNICAL DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-13` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Maintainability, API Contracts & Automated Quality Gates |
| **Description** | มี OpenAPI/AsyncAPI Spec, Coding Standards, CI Pipeline (Lint/Typecheck/Test) และเกณฑ์ Automated Test Coverage (`Target = TBD` รอ `DEC-TECH-006`) |
| **Rationale** | ให้ระบบสามารถส่งมอบและบำรุงรักษาต่อในระยะยาวโดยทีมพัฒนาอื่นได้ |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | GAP-35, NFRA-02 |
| **Related Requirements** | All Modules |
| **Acceptance Criteria** | Given Pull Request เข้าสู่ Main Branch When รัน CI Pipeline Then ผ่าน Lint/Typecheck 0 Error และ Test Coverage ผ่านเกณฑ์ที่อนุมัติ (`TBD`) |
| **Verification Method** | CI/CD Gate Report + OpenAPI Spec Review |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Change Reference** | `CHG-056` |

### NFR-14 — Interoperability (LINE/OBS/Web Push) & Thai Localization *(NEW — PENDING BUSINESS DECISION)*

| Field | Value |
|---|---|
| **Requirement ID** | `NFR-14` *(Proposed New ID — ดู ID Change Log ใน `CHANGELOG.md`)* |
| **Requirement Name** | Interoperability (LINE/OBS/Web Push) & Thai Localization |
| **Description** | รองรับข้อจำกัดโควตาและ Timeout/Retry ของ LINE Messaging API (ตัด LINE Notify), มาตรฐาน Web Push RFC 8291, Timezone `Asia/Bangkok` และรูปแบบวันที่บนเอกสาร (`Target = TBD` รอ `DEC-BIZ-018`, `DEC-TECH-004`) |
| **Rationale** | จัดการข้อจำกัดการเชื่อมต่อบริการภายนอกและมาตรฐานเขตเวลา/ปฏิทินของสถาบันไทย |
| **Priority** | `TBD (PROPOSED: Should Have)` |
| **Source** | GAP-37, GAP-38, SRC-07, FRA-33 |
| **Related Requirements** | FR-07.2, FR-08.4, FR-10.1 |
| **Acceptance Criteria** | Given ทดสอบ External API Timeout และสร้างตาราง/เกียรติบัตรข้ามเวลาเที่ยงคืน When ตรวจสอบ Then ระบบ Retry โดยไม่ส่งซ้ำและแสดงวันเวลาตรงเขตเวลาที่อนุมัติ |
| **Verification Method** | External Integration Fault Test + Timezone/Date Formatting Test |
| **Status** | **PENDING BUSINESS DECISION** |
| **Change Reference** | `CHG-057` |

