# 05 — Non-Functional Requirements

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 5: 7 Original NFRs + 7 Proposed NFRs = 14 NFRs · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 5.0 Strict Evidence Policy for NFR Targets

> **ห้ามกำหนดตัวเลขหรือ SLA ที่ไม่มีหลักฐานรองรับ (§4.05):** ตัวเลขทั้งหมดในเอกสารนี้มาจาก `NFR!C3:C9` ของ Excel ต้นฉบับเท่านั้น เกณฑ์ที่ยังไม่ได้รับการยืนยัน (Percentile, Peak Load, Uptime %, RPO/RTO, WCAG Level, Retention Days, Baseline Hardware/Network) ระบุเป็น **`TBD`** และผูกกับ `DEC-*` ที่เกี่ยวข้อง

### สรุปครอบคลุมทั้ง 11+ หมวดตาม §4.05

| NFR ID | หมวด (Category) | Origin | Confirmed Values (จาก Excel) | Pending Targets (`TBD`) | Status |
|---|---|---|---|---|---|
| `NFR-01` | Usability | Original | Mobile `360px–430px`, ปุ่ม `>= 44px`, `<= 3 ขั้นตอน`, PWA | นิยามขั้นตอน, อัตราสำเร็จ, Desktop breakpoint | **PENDING BUSINESS DECISION** |
| `NFR-02` | Performance | Original | หน้าหลัก 4G `<= 2s`, API `<= 500ms`, WS `<= 1s`, WebP `<= 2MB` | Percentile (`p95`), Concurrent Load, Display Image Size | **PENDING BUSINESS DECISION** |
| `NFR-03` | Security | Original | HTTPS, Argon2/bcrypt, JWT 15–30m + Refresh Cookie, 4-Layer, XSS | Rate limit, Lockout, Password Policy, MFA, Upload Check | **PENDING BUSINESS DECISION** |
| `NFR-04` | Reliability | Original | Offline Queue (IndexedDB), ACID Transaction, Audit Log | Conflict Policy, Queue TTL, Max Retry | **PENDING BUSINESS DECISION** |
| `NFR-05` | Accessibility | Original | Contrast `>= 4.5:1` (Auto-Contrast), ข้อความ/ไอคอนคู่สี | ระดับ WCAG (เช่น 2.1 AA), Keyboard/SR | **PENDING BUSINESS DECISION** |
| `NFR-06` | Scalability | Original | `100+` concurrent WS/แมตช์, Multi-Tenant DB เดียว | จำนวนสถาบัน/แมตช์สด/ผู้ชมรวม Peak | **PENDING BUSINESS DECISION** |
| `NFR-07` | Portability / Deployability | Original | `.env` + Docker Compose/Migration/Seed ติดตั้ง `<= 15 นาที` | Baseline Hardware/Network Spec *(Residual LOW Gap `NFRA-09`)* | **CONFIRMED** *(Residual Gap = `TBD`)* |
| `NFR-08` | Availability | **Proposed** | — | Uptime % วันแข่ง, Maintenance Window | **PENDING BUSINESS DECISION** |
| `NFR-09` | Backup and Recovery | **Proposed** | Backup รายวัน *(แยกจาก `NFR-04`)* | RPO, RTO, Off-site, Retention, Restore Drill | **PENDING BUSINESS DECISION** |
| `NFR-10` | Privacy (PDPA) | **Proposed** | — | Consent, Public PII Whitelist, Retention/Purge Days | **PENDING BUSINESS DECISION** |
| `NFR-11` | Observability (Monitoring & Logging) | **Proposed** | — | Health checks, Error Rate/Latency Alert Thresholds | **PENDING TECHNICAL DECISION** |
| `NFR-12` | Compatibility | **Proposed** | iOS/Android *(กล่าวถึงใน `NFR!D3`)* | Supported OS/Browser Version Matrix | **PENDING BUSINESS DECISION** |
| `NFR-13` | Maintainability | **Proposed** | — | Test Coverage %, OpenAPI 3.1, CI Quality Gates | **PENDING TECHNICAL DECISION** |
| `NFR-14` | Interoperability & Localization | **Proposed** | — | LINE OA Quota/Retry, Timezone, พ.ศ./ค.ศ. | **PENDING BUSINESS DECISION** |

---

## 5.1 Performance

### NFR-02: Page Load, API & Real-Time Performance

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-02` |
| **Requirement Title** | Page Load, API & Real-Time Performance |
| **Description** | Original (`NFR!C4`): “โหลดหน้าหลักผ่าน 4G <= 2 วินาที, REST API <= 500ms, WebSocket Latency <= 1 วินาที, บีบอัดรูป WebP <= 2MB” · แยกขนาดไฟล์แสดงผลหน้าหลักออกจากไฟล์อัปโหลดและกำหนด Percentile/Workload ก่อนทดสอบ (`DEC-BIZ-016`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!A4:E4, Working Copy `02_Updated_Non_Functional_Requirements.md` (`CHG-045`) |
| **Related Decision ID** | DEC-BIZ-016, DEC-TECH-002 |
| **Related Finding ID** | NFRA-01, NFRA-04 |
| **Acceptance Criteria** | ผ่านเกณฑ์ `<= 2s` (4G), REST `<= 500ms`, Real-Time `<= 1s`, WebP `<= 2MB` ภายใต้ Workload และ Percentile (`TBD` รอ `DEC-BIZ-016`) |
| **Verification Method** | Chrome DevTools / Lighthouse (4G Profile) + Automated Load Test (`T04`, `T30`) |

## 5.2 Scalability

### NFR-06: Multi-Tenant Scalability & Concurrent Connections

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-06` |
| **Requirement Title** | Multi-Tenant Scalability & Concurrent Connections |
| **Description** | Original (`NFR!C8`): “รองรับหลายสถาบันพร้อมกันบนฐานข้อมูลเดียว (Scoped by event_id) และรองรับ 100+ concurrent WebSocket connections ต่อแมตช์” · ต้องระบุจำนวนงานพร้อมกัน, จำนวนแมตช์สดพร้อมกัน และยอด Connections รวมทั้งระบบ (`TBD`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!A8:E8 (`CHG-049`) |
| **Related Decision ID** | DEC-BIZ-016 |
| **Related Finding ID** | NFRA-01, NFRA-08 |
| **Acceptance Criteria** | รองรับ `>= 100` concurrent connections ต่อแมตช์ และรองรับยอด Peak รวมทั้งระบบตาม Capacity Model (`TBD`) โดยไม่เกิน Latency ของ `NFR-02` |
| **Verification Method** | WebSocket/SSE Stress Test + PostgreSQL `EXPLAIN ANALYZE` (`T30`) |

## 5.3 Availability

### NFR-08: Competition-Day Availability & Maintenance Window *(Proposed New)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-08` |
| **Requirement Title** | Competition-Day Availability & Maintenance Window *(Proposed New)* |
| **Description** | ระบบต้องพร้อมให้บริการอย่างต่อเนื่องในช่วงวันแข่งขันที่ประกาศ และห้ามทำ Scheduled Maintenance ที่กระทบการให้บริการระหว่างตารางแข่งขัน (`Target Uptime = TBD`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | GAP-31, NFRA-02, RISK-11 (`CHG-051`) |
| **Related Decision ID** | DEC-BIZ-017 |
| **Related Finding ID** | NFRA-02 |
| **Acceptance Criteria** | Uptime ในช่วงวันแข่งขันผ่านค่าเป้าหมายที่อนุมัติ (`TBD`) และมี Health Probe ทำงานต่อเนื่อง |
| **Verification Method** | Uptime Monitoring Report + Synthetic Health Checks (`T30`) |

## 5.4 Reliability

### NFR-04: Offline Reliability, Transaction Integrity & Auditability

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-04` |
| **Requirement Title** | Offline Reliability, Transaction Integrity & Auditability |
| **Description** | Original (`NFR!C6`): “Offline Queue (IndexedDB) เมื่อเน็ตหลุด, ACID Transaction เมื่อยืนยันผลและเลื่อนสาย, Audit Log ทุกการแก้คะแนน, Backup รายวัน” *(แยก Backup ออกไปที่ `NFR-09`)* · รับประกัน Atomicity ของการยืนยันผล/เลื่อนสายและ Idempotency ของคิวออฟไลน์ (`RULE-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!A6:E6 (`CHG-047`) |
| **Related Decision ID** | DEC-TECH-003, DEC-BIZ-009 |
| **Related Finding ID** | NFRA-01, NFRA-06, DBA-09 |
| **Acceptance Criteria** | 0 Duplicate/Lost score เมื่อปิดเน็ตขณะส่งผล (`T10`), DB Rollback สมบูรณ์เมื่อจำลอง Error กลาง Transaction (`T05a`, `T07`) |
| **Verification Method** | Offline Fault Injection (`T10`) + DB Transaction Rollback Drill |

## 5.5 Security

### NFR-03: Security, Authentication & Multi-Tenant Isolation

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-03` |
| **Requirement Title** | Security, Authentication & Multi-Tenant Isolation |
| **Description** | Original (`NFR!C5`): “HTTPS, Argon2/bcrypt, JWT + Refresh Token, บังคับ Tenant Isolation (event_id) + 4-Layer Middleware, Sanitize CMS กัน XSS” *(ตัด T09 ที่อ้างผิดออกตาม `XDA-02`)* · เสริม Rate Limiting, Lockout, MFA (Super Admin), Password Policy, CSRF, CORS, Upload Validation, Secure Error Handling (`TBD`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!A5:E5 (`CHG-046`) |
| **Related Decision ID** | DEC-SEC-001..006, DEC-TECH-001 |
| **Related Finding ID** | NFRA-05, RBA-17, XDA-02 |
| **Acceptance Criteria** | ปฏิเสธ 100% ของการโจมตี Cross-Tenant, Cross-Sport, Object-Level IDOR, Account Escalation, Unauthenticated และ XSS/Upload (`T06`) |
| **Verification Method** | Automated Security Suite (`T06`) + OWASP ASVS Verification |

## 5.6 Privacy

### NFR-10: PDPA Personal Data Protection & Retention *(Proposed New)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-10` |
| **Requirement Title** | PDPA Personal Data Protection & Retention *(Proposed New)* |
| **Description** | คุ้มครองข้อมูลส่วนบุคคล (`athletes`: ชื่อ, รหัสนักศึกษา, รูปถ่าย; `users`: อีเมล; `audit_logs`: IP) ด้วยการบันทึก Consent, Public API Field Whitelist และ Job ลบ/Anonymize ตามระยะ Retention (`TBD`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | GAP-27, RBA-16, DBA-25, RISK-09 (`CHG-053`) |
| **Related Decision ID** | DEC-BIZ-014 |
| **Related Finding ID** | NFRA-02, RBA-16, DBA-25 |
| **Acceptance Criteria** | Public API ห้ามคืน `student_code`, หน้า Verify E-Cert ปฏิบัติตาม PDPA Whitelist และ Purge/Anonymize ทำงานครบตามกำหนด (`TBD`) |
| **Verification Method** | Public API Payload Audit + Privacy/Retention Job Test (`T05b`, `T30`) |

## 5.7 Usability

### NFR-01: Mobile-First Usability & PWA Installability

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-01` |
| **Requirement Title** | Mobile-First Usability & PWA Installability |
| **Description** | Original (`NFR!C3`): “Mobile-first (360px–430px), ปุ่มกด >= 44px, Scorekeeper กรอกผลใน <= 3 ขั้นตอน, ติดตั้งเป็น PWA บนหน้าจอมือถือได้” *(ตัด T03 ที่อ้างผิดออกตาม `XDA-02`)* · เพิ่มการรองรับหน้า Admin บน Desktop (`TBD`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!A3:E3 (`CHG-044`) |
| **Related Decision ID** | DEC-BIZ-018 |
| **Related Finding ID** | NFRA-01, NFRA-03, XDA-02 |
| **Acceptance Criteria** | Mobile `360px–430px`, ปุ่ม `>= 44px`, กรอกผล `<= 3 ขั้นตอน` (ตามนิยาม `DEC-BIZ-018`), ติดตั้ง PWA ได้, อัตราทำสำเร็จ `TBD` |
| **Verification Method** | Field Usability Test on iOS/Android + Lighthouse PWA Audit (`T04`) |

## 5.8 Accessibility

### NFR-05: Auto-Contrast & Color-Independent Status Accessibility

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-05` |
| **Requirement Title** | Auto-Contrast & Color-Independent Status Accessibility |
| **Description** | Original (`NFR!C7`): “Contrast Ratio >= 4.5:1 อัตโนมัติ (Auto-Contrast) แม้เปลี่ยนสีธีม, สถานะแมตช์มีข้อความ/ไอคอนคู่สีเสมอ” *(เชื่อมสองทาง `NFR-05 ↔ T09` ตาม `XDA-02`)* · ระดับ WCAG เป้าหมาย = `TBD` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!A7:E7 (`CHG-048`) |
| **Related Decision ID** | DEC-BIZ-018 |
| **Related Finding ID** | NFRA-07, XDA-02 |
| **Acceptance Criteria** | Contrast Ratio `>= 4.5:1` ทุกสีธีม, ทุกสถานะมีข้อความ/ไอคอนคู่สีเสมอ และผ่านระดับ WCAG ที่อนุมัติ (`TBD`) |
| **Verification Method** | Lighthouse Accessibility Audit + WAVE (`T09`) |

## 5.9 Maintainability

### NFR-13: Maintainability, API Documentation & CI Quality Gates *(Proposed New)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-13` |
| **Requirement Title** | Maintainability, API Documentation & CI Quality Gates *(Proposed New)* |
| **Description** | จัดทำ OpenAPI 3.1/AsyncAPI, มาตรฐาน Coding/Lint/Typecheck, ADR และ Automated Test Coverage ขั้นต่ำ (`Target = TBD`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | GAP-35, NFRA-02 (`CHG-056`) |
| **Related Decision ID** | DEC-TECH-006 |
| **Related Finding ID** | NFRA-02 |
| **Acceptance Criteria** | CI Pipeline ผ่าน Lint/Typecheck 0 Errors และ Coverage ผ่านเกณฑ์ที่อนุมัติ (`TBD`) |
| **Verification Method** | CI/CD Pipeline Gate & Code/Spec Review |

## 5.10 Observability

### NFR-11: Monitoring, Structured Logging & Alerting *(Proposed New)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-11` |
| **Requirement Title** | Monitoring, Structured Logging & Alerting *(Proposed New)* |
| **Description** | มี `/healthz`, `/readyz`, Structured JSON Application/Error Logs, Metrics และ Alert เมื่อ Error Rate/Latency เกินเกณฑ์ (`Target = TBD`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | GAP-33, NFRA-02, RISK-11 (`CHG-054`) |
| **Related Decision ID** | DEC-TECH-006 |
| **Related Finding ID** | NFRA-02 |
| **Acceptance Criteria** | เมื่อจำลอง DB Fail หรือ 5xx Spike ระบบส่ง Alert ภายในเวลาที่อนุมัติ (`TBD`) โดยไม่รั่ว Secret/PII ใน Log |
| **Verification Method** | Alert Simulation Drill & Log Inspection |

## 5.11 Backup and Recovery

### NFR-09: Backup, RPO/RTO & Scheduled Restore Drill *(Proposed New — Split from NFR-04)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-09` |
| **Requirement Title** | Backup, RPO/RTO & Scheduled Restore Drill *(Proposed New — Split from NFR-04)* |
| **Description** | สำรองข้อมูลอย่างน้อยรายวัน (`Confirmed` จาก `NFR-04`) พร้อมกำหนดเป้าหมาย RPO, RTO, Off-site, Encryption, Retention และรอบทดสอบ Restore Drill (`Target = TBD`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!C6, GAP-32, NFRA-06, RISK-12 (`CHG-052`) |
| **Related Decision ID** | DEC-BIZ-017 |
| **Related Finding ID** | NFRA-06 |
| **Acceptance Criteria** | ทดสอบกู้คืนฐานข้อมูลบน Staging ผ่าน RPO และ RTO ที่อนุมัติ (`TBD`) โดยผลแข่งและ Audit Log ครบ 100% |
| **Verification Method** | Scheduled Restore Drill + Integrity Check (`T30`) |

## 5.12 Portability & Deployability

### NFR-07: Clean-Machine Deployment (`<= 15 Minutes`) *(Confirmed Core + Residual TBD Gap)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-07` |
| **Requirement Title** | Clean-Machine Deployment (`<= 15 Minutes`) *(Confirmed Core + Residual TBD Gap)* |
| **Description** | Original (`NFR!C9`): “แยก Config ใน .env, มี Docker Compose / Migration + Seed Script ติดตั้งเครื่องใหม่เสร็จใน <= 15 นาที” · **หมายเหตุ Phase 5.1 (`NFRA-09` = OPEN Residual Gap):** เงื่อนไข Baseline Hardware/Network (เช่น แยก/รวมเวลา Pull Docker Image) ยังเป็น `TBD` และคู่มือ `A-D04` เป็น `NEEDS EVIDENCE` (`SRC-09`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **CONFIRMED** |
| **Source Reference** | NFR!A9:E9 (`CHG-050`) · Residual Gap `NFRA-09` |
| **Related Decision ID** | DEC-BIZ-019 (สำหรับ A-D04) |
| **Related Finding ID** | NFRA-09, SRC-09 |
| **Acceptance Criteria** | ติดตั้งบนเครื่องเปล่าตาม Baseline Spec (`TBD`) เสร็จพร้อมใช้งานใน `<= 15 นาที` (`T08`) |
| **Verification Method** | Clean-Machine Deployment Drill (`T08`) |

## 5.13 Compatibility

### NFR-12: Browser, OS & Physical Field Device Compatibility *(Proposed New)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-12` |
| **Requirement Title** | Browser, OS & Physical Field Device Compatibility *(Proposed New)* |
| **Description** | รองรับเบราว์เซอร์และระบบปฏิบัติการมือถือ/เดสก์ท็อปและ OBS Browser Source ตาม Device Matrix (`TBD`) รวมข้อจำกัดกล้อง QR และ iOS PWA Web Push |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!D3, GAP-34 (`CHG-055`) |
| **Related Decision ID** | DEC-BIZ-018, DEC-TECH-004 |
| **Related Finding ID** | NFRA-02 |
| **Acceptance Criteria** | ฟังก์ชันหลัก (QR Scan, Offline Queue, Live Score, OBS) ทำงานผ่านทุกเครื่องใน Device Matrix ที่อนุมัติ |
| **Verification Method** | Physical Device & Cross-Browser Matrix Testing |

## 5.14 Interoperability & Localization

### NFR-14: External APIs (LINE/Web Push/OBS) & Thai Localization *(Proposed New)*

| Field | Specification |
|---|---|
| **Requirement ID** | `NFR-14` |
| **Requirement Title** | External APIs (LINE/Web Push/OBS) & Thai Localization *(Proposed New)* |
| **Description** | รองรับ LINE Messaging API (ตัด LINE Notify), Web Push RFC 8291, Timeout/Retry/Dedup, Timezone `Asia/Bangkok` และปฏิทิน พ.ศ./ค.ศ. (`TBD`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | GAP-37, GAP-38, SRC-07 (`CHG-057`) |
| **Related Decision ID** | DEC-TECH-004, DEC-BIZ-018 |
| **Related Finding ID** | SRC-07, FRA-33 |
| **Acceptance Criteria** | จัดการ API Timeout/Quota ได้ไม่ส่งซ้ำ และแสดงวันเวลาบนตาราง/เกียรติบัตรตรงเขตเวลาที่อนุมัติ |
| **Verification Method** | External Integration Fault Test & Localization Check (`T25`) |

