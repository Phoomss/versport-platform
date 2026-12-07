# 04 — External Interface Requirements

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 4: 21 External Interface Requirements (`SRS-IF-*`) · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 4.0 Interface Requirements Catalog (21 `SRS-IF-*` — Zero Collision with Source IDs)

| ID | Category | Title | Status | Related Decisions |
|---|---|---|---|---|
| `SRS-IF-UI-01` | User Interfaces | Mobile-First Spectator & Fan PWA Interface | **CONFIRMED** | DEC-BIZ-018 |
| `SRS-IF-UI-02` | User Interfaces | Scorekeeper Field PWA Interface (Thumb-Zone & High-Contrast) | **PENDING BUSINESS DECISION** | DEC-BIZ-018, DEC-TECH-003 |
| `SRS-IF-UI-03` | User Interfaces | Back-Office Web Interface (Event Admin, Team Manager, Super Admin) | **PENDING BUSINESS DECISION** | DEC-BIZ-018 |
| `SRS-IF-UI-04` | User Interfaces | OBS Transparent Broadcast Overlay Interface | **PENDING BUSINESS DECISION** | DEC-BIZ-012, DEC-SEC-005 |
| `SRS-IF-UI-05` | User Interfaces | Public QR Entry Points (Venue Map QR & E-Certificate Verify Page) | **PENDING BUSINESS DECISION** | DEC-BIZ-013, DEC-BIZ-014, DEC-SEC-005 |
| `SRS-IF-SW-01` | Software Interfaces | PostgreSQL 16 Relational Database Interface | **PENDING TECHNICAL DECISION** | DEC-TECH-001, DEC-DB-001, DEC-DB-002 |
| `SRS-IF-SW-02` | Software Interfaces | Redis 7+ Cache & Pub/Sub Interface | **PENDING TECHNICAL DECISION** | DEC-TECH-002, DEC-SEC-003, DEC-SEC-004 |
| `SRS-IF-SW-03` | Software Interfaces | Object Storage Interface (Cloudflare R2 / AWS S3) | **PENDING BUSINESS DECISION** | DEC-BIZ-014, DEC-SEC-004 |
| `SRS-IF-SW-04` | Software Interfaces | PDF & Excel Document Generation Interface | **PENDING BUSINESS DECISION** | DEC-BIZ-011, DEC-BIZ-018 |
| `SRS-IF-API-01` | API Interfaces | Path-Based Multi-Tenant REST API Convention (`/api/v1/e/:slug/*` & `/api/v1/admin/*`) | **PENDING TECHNICAL DECISION** | DEC-TECH-001, DEC-DB-001, DEC-SEC-006 |
| `SRS-IF-API-02` | API Interfaces | Authentication & Session API Interface (`/api/v1/auth/*`) | **PENDING TECHNICAL DECISION** | DEC-SEC-003, DEC-SEC-004 |
| `SRS-IF-API-03` | API Interfaces | Idempotent & Optimistically Locked Score Mutation API | **PENDING TECHNICAL DECISION** | DEC-TECH-003, DEC-BIZ-007, DEC-BIZ-009 |
| `SRS-IF-API-04` | API Interfaces | Standardized Error Response Envelope | **PENDING BUSINESS DECISION** | DEC-SEC-004 |
| `SRS-IF-API-05` | API Interfaces | Health Check & Observability API (`/healthz`, `/readyz`) | **PENDING TECHNICAL DECISION** | DEC-TECH-006 |
| `SRS-IF-COM-01` | Communication Interfaces | HTTPS / TLS Transport Encryption | **CONFIRMED** | DEC-SEC-004 |
| `SRS-IF-COM-02` | Communication Interfaces | Real-Time Live Score Channel (WebSocket vs SSE) | **PENDING TECHNICAL DECISION** | DEC-TECH-002, DEC-BIZ-016 |
| `SRS-IF-COM-03` | Communication Interfaces | PWA Offline Storage & Background Sync Protocol | **PENDING TECHNICAL DECISION** | DEC-TECH-003 |
| `SRS-IF-INT-01` | Integration Requirements | LINE Messaging API Integration (Replacing Deprecated LINE Notify) | **PENDING TECHNICAL DECISION** | DEC-TECH-004 |
| `SRS-IF-INT-02` | Integration Requirements | Web Push Notification Integration (RFC 8291 VAPID) | **PENDING TECHNICAL DECISION** | DEC-TECH-004, DEC-BIZ-018 |
| `SRS-IF-INT-03` | Integration Requirements | Interactive Campus / Venue Map Integration | **PENDING BUSINESS DECISION** | DEC-BIZ-015, DEC-BIZ-013 |
| `SRS-IF-INT-04` | Integration Requirements | Email / Notification Provider for Account Activation & Password Reset | **PENDING BUSINESS DECISION** | DEC-SEC-001, DEC-SEC-004 |

---

## 4.1 User Interfaces

### SRS-IF-UI-01: Mobile-First Spectator & Fan PWA Interface

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-UI-01` |
| **Requirement Title** | Mobile-First Spectator & Fan PWA Interface |
| **Description** | หน้าสาธารณะสำหรับผู้ชมและ Fan Mode ต้องออกแบบแบบ Mobile-First (Viewport `360px–430px` confirmed จาก `NFR-01`), รองรับ Dynamic CSS Theme Engine ตาม `events.theme_config`, Auto-Contrast `>= 4.5:1` (`NFR-05`), และติดตั้งเป็น PWA ได้ |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **CONFIRMED** |
| **Source Reference** | Overview!A2, NFR!C3, NFR!C7, FR-01.2, FR-01.3, FR-09.1 |
| **Related Decision ID** | DEC-BIZ-018 |
| **Related Finding ID** | NFRA-03, FRA-09 |
| **Acceptance Criteria** | หน้าหลักแสดงผลครบไม่ล้นจอที่ `360px–430px`, ผ่าน Lighthouse PWA Check และ Contrast `>= 4.5:1` ทุกองค์ประกอบ (`T01`, `T09`) |
| **Verification Method** | Responsive Browser Test + Lighthouse PWA & Accessibility Audit |

### SRS-IF-UI-02: Scorekeeper Field PWA Interface (Thumb-Zone & High-Contrast)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-UI-02` |
| **Requirement Title** | Scorekeeper Field PWA Interface (Thumb-Zone & High-Contrast) |
| **Description** | หน้าบันทึกคะแนนสำหรับ Scorekeeper ต้องมีปุ่มกด `+/-` ขนาด `>= 44px`, ออกแบบให้กรอกผลได้ใน `<= 3 ขั้นตอน`, มี High-Contrast ใช้งานกลางแจ้งได้, มีตัวบ่งชี้สถานะ Online/Offline Queue และรองรับกล้องสแกน QR Check-in (`FR-06.1..06.3`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR!E19:E21, NFR!C3 |
| **Related Decision ID** | DEC-BIZ-018, DEC-TECH-003 |
| **Related Finding ID** | NFRA-03, FRA-21, FRA-22, FRA-23 |
| **Acceptance Criteria** | ปุ่มกด `>= 44px`, นิยาม `<= 3 ขั้นตอน` ผ่านตาม `DEC-BIZ-018`, แสดงคิว Offline ชัดเจนและสแกน QR ได้บน iOS/Android |
| **Verification Method** | Field Usability Test on Physical iOS/Android Devices (`T04`, `T10`) |

### SRS-IF-UI-03: Back-Office Web Interface (Event Admin, Team Manager, Super Admin)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-UI-03` |
| **Requirement Title** | Back-Office Web Interface (Event Admin, Team Manager, Super Admin) |
| **Description** | หน้าหลังบ้านสำหรับตั้งค่างาน/Theme Studio (พร้อม Live Mobile Preview), CMS, จัดการนักกีฬา, จัดตาราง/Bracket, ยืนยัน/ปลดล็อกผล, จัดการข้อพิพาท และดู Audit Log ต้องรองรับ Desktop/Tablet Viewport *(Breakpoints ขั้นต่ำ = `TBD`)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-01.1..05.3, FR-11.1..16.1, NFRA-03 |
| **Related Decision ID** | DEC-BIZ-018 |
| **Related Finding ID** | NFRA-03, FRA-08 |
| **Acceptance Criteria** | Admin workflows ทุกหน้าทำงานได้ครบโดยไม่ถูกตัดทอน Layout บน Desktop Viewport ที่อนุมัติ (`TBD`) |
| **Verification Method** | Cross-Browser Desktop UI Functional Test |

### SRS-IF-UI-04: OBS Transparent Broadcast Overlay Interface

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-UI-04` |
| **Requirement Title** | OBS Transparent Broadcast Overlay Interface |
| **Description** | หน้าเว็บสำหรับ OBS Browser Source (`/obs/overlay/:token`) ต้องมีพื้นหลังโปร่งใส (Transparent Background), แสดงชื่อทีม โลโก้ สีประจำทีม เวลา และสกอร์สด, อนุญาต Framing เฉพาะ Route นี้ และอัปเดตคะแนน `<= 1 วินาที` (`FR-07.2`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR!E23, NFR!C4, RBA-17 |
| **Related Decision ID** | DEC-BIZ-012, DEC-SEC-005 |
| **Related Finding ID** | FRA-25, RBA-18 |
| **Acceptance Criteria** | เมื่อโหลดใน OBS Studio Browser Source พื้นหลังโปร่งใส สกอร์อัปเดต `<= 1s` และ Token ที่เพิกถอนคืน `403/404` (`T04`) |
| **Verification Method** | OBS Studio Browser Source Integration & Latency Test (`T04`) |

### SRS-IF-UI-05: Public QR Entry Points (Venue Map QR & E-Certificate Verify Page)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-UI-05` |
| **Requirement Title** | Public QR Entry Points (Venue Map QR & E-Certificate Verify Page) |
| **Description** | หน้า Landing สาธารณะจากการสแกน Venue QR (`FR-05.1`) และ QR ตรวจสอบ E-Certificate (`FR-08.4`, `FR-15.4`) ต้องเปิดใช้งานได้แบบ Zero-Login โดยแสดงเฉพาะข้อมูลที่ผ่าน PDPA Whitelist และระบุสถานะ `VALID` หรือ `REVOKED` ชัดเจน |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR!E15, FR!E27, RBA-07, RBA-16 |
| **Related Decision ID** | DEC-BIZ-013, DEC-BIZ-014, DEC-SEC-005 |
| **Related Finding ID** | FRA-18, FRA-29, RBA-07, RBA-16 |
| **Acceptance Criteria** | สแกน QR เกียรติบัตรที่ถูกเพิกถอนต้องแสดง `REVOKED` ทันทีและไม่เปิดเผย `student_code` ต่อสาธารณะ (`T05b`, `T18`) |
| **Verification Method** | Public QR Scan, Revocation & PII Redaction Audit (`T05b`, `T18`) |

## 4.2 Software Interfaces

### SRS-IF-SW-01: PostgreSQL 16 Relational Database Interface

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-SW-01` |
| **Requirement Title** | PostgreSQL 16 Relational Database Interface |
| **Description** | Backend เชื่อมต่อ PostgreSQL 16 (JSONB, ACID Transactions, Composite FKs และ PostgreSQL RLS หากอนุมัติ `DEC-DB-001`) ผ่าน ORM/Query Builder ที่เลือกใน `DEC-TECH-001` โดยบังคับ Parameterized Queries 100% |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Overview!C28:D28, Database!A2 |
| **Related Decision ID** | DEC-TECH-001, DEC-DB-001, DEC-DB-002 |
| **Related Finding ID** | SRC-08, DBA-03, DBA-04 |
| **Acceptance Criteria** | ทุก Query เป็น Parameterized Query, ACID Rollback ทำงานครบเมื่อจำลอง DB Error (`NFR-04`), และ Tenant Isolation ผ่าน `T06` |
| **Verification Method** | DB Integration Test + Fault Injection + SQL Injection Security Check |

### SRS-IF-SW-02: Redis 7+ Cache & Pub/Sub Interface

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-SW-02` |
| **Requirement Title** | Redis 7+ Cache & Pub/Sub Interface |
| **Description** | Backend ใช้ Redis 7+ สำหรับ Real-Time Score Pub/Sub (`FR-07.1`), Real-Time Medal/Standings Cache + Invalidation (`RULE-02`), Rate Limiting Counters (`DEC-SEC-004`) และ Token Version / Active User Cache (`DEC-SEC-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Overview!C28:D28, RULE-02, RBA-09 |
| **Related Decision ID** | DEC-TECH-002, DEC-SEC-003, DEC-SEC-004 |
| **Related Finding ID** | RBA-09, NFRA-05 |
| **Acceptance Criteria** | Cache ของตารางเหรียญถูก Invalidate ทันทีเมื่อแก้ผลแข่ง และ Pub/Sub กระจายผล `<= 1s` (`T04`, `T05a`) |
| **Verification Method** | Redis Pub/Sub Latency & Cache Invalidation Integration Test |

### SRS-IF-SW-03: Object Storage Interface (Cloudflare R2 / AWS S3)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-SW-03` |
| **Requirement Title** | Object Storage Interface (Cloudflare R2 / AWS S3) |
| **Description** | ระบบจัดเก็บโลโก้, Banner, รูปข่าว/แกลเลอรี (WebP `<= 2MB`), ระเบียบการ PDF, รูปนักกีฬา, ไฟล์หลักฐาน Dispute และ E-Certificate PDF บน S3-Compatible Storage พร้อมตั้งค่า CORS Allowlist รองรับ `html2canvas` (`FR-09.2`) และจำกัดสิทธิ์เข้าถึง PII (`athletes.photo_url`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Overview!C29:D29, FR-01.2, FR-04.2, FR-08.4, FR-09.2 |
| **Related Decision ID** | DEC-BIZ-014, DEC-SEC-004 |
| **Related Finding ID** | FRA-08, FRA-31, RBA-16 |
| **Acceptance Criteria** | ไฟล์อัปโหลดผ่าน Magic-Byte Check + Re-encode ผ่าน Sharp, `html2canvas` Export PNG ไม่ติด CORS และรูปนักกีฬาไม่รั่วสาธารณะ |
| **Verification Method** | Object Storage Upload Validation, CORS & Signed URL Security Test |

### SRS-IF-SW-04: PDF & Excel Document Generation Interface

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-SW-04` |
| **Requirement Title** | PDF & Excel Document Generation Interface |
| **Description** | ระบบใช้ PDFKit/Puppeteer สำหรับสร้าง Verified E-Certificate PDF (`FR-08.4`) และ Official Export PDF/Excel (`FR-12.2`) รองรับฟอนต์ภาษาไทยและรูปแบบวันที่/ปฏิทินตาม `DEC-BIZ-018` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Overview!D29, FR-08.4, FR-12.2 |
| **Related Decision ID** | DEC-BIZ-011, DEC-BIZ-018 |
| **Related Finding ID** | FRA-29, FRA-37 |
| **Acceptance Criteria** | เอกสาร PDF/Excel เรนเดอร์ภาษาไทยครบไม่เพี้ยนสระ/วรรณยุกต์ และตัวเลขตรงกับฐานข้อมูล 100% (`T05b`, `T27`) |
| **Verification Method** | Document Rendering & Data Reconciliation Test (`T05b`, `T27`) |

## 4.3 API Interfaces

### SRS-IF-API-01: Path-Based Multi-Tenant REST API Convention (`/api/v1/e/:slug/*` & `/api/v1/admin/*`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-API-01` |
| **Requirement Title** | Path-Based Multi-Tenant REST API Convention (`/api/v1/e/:slug/*` & `/api/v1/admin/*`) |
| **Description** | แยก Namespace ชัดเจนระหว่าง Public Tenant API (`/api/v1/public/e/:slug/*`), Authenticated Tenant API (`/api/v1/e/:slug/*`), Platform Admin API (`/api/v1/admin/*`) และ Auth API (`/api/v1/auth/*`); **ห้ามรับ `event_id` จาก Request Body** (`RULE-01`); OpenAPI 3.1 Contract ละเอียด = `TBD` หลังตัดสิน `DEC-TECH-001` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Overview!B5, RULE-01, 06_Updated_Traceability |
| **Related Decision ID** | DEC-TECH-001, DEC-DB-001, DEC-SEC-006 |
| **Related Finding ID** | DBA-03, XDA-06, XDA-07 |
| **Acceptance Criteria** | ทุก Tenant Route resolve `event_id` จาก `:slug` เท่านั้น และปฏิเสธ Request ที่พยายาม Inject `event_id` อื่น (`T06`) |
| **Verification Method** | API Contract & Cross-Tenant Parameter Tampering Test (`T06`) |

### SRS-IF-API-02: Authentication & Session API Interface (`/api/v1/auth/*`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-API-02` |
| **Requirement Title** | Authentication & Session API Interface (`/api/v1/auth/*`) |
| **Description** | รองรับ Login, Refresh (HttpOnly Cookie + CSRF Protection), Logout, Logout All Devices และ Change/Reset Password โดยออก Access Token (15–30 นาที) + Refresh Token Rotation (`DEC-SEC-003`, `DEC-SEC-004`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-12.1, FR-13.2, RBAC!C16 |
| **Related Decision ID** | DEC-SEC-003, DEC-SEC-004 |
| **Related Finding ID** | FRA-36, RBA-04, RBA-09, RBA-17 |
| **Acceptance Criteria** | Cookie มี `HttpOnly; Secure; SameSite`, Refresh Token เก่าที่ถูกนำกลับมาใช้ซ้ำทำให้ Revoke ทั้ง Family (`T06`) |
| **Verification Method** | Auth Session Security & CSRF Test (`T06`) |

### SRS-IF-API-03: Idempotent & Optimistically Locked Score Mutation API

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-API-03` |
| **Requirement Title** | Idempotent & Optimistically Locked Score Mutation API |
| **Description** | Endpoint บันทึก/ส่งคะแนน (`/api/v1/e/:slug/matches/:id/score`, `/submit`, `/verify`, `/unlock`) ต้องรองรับ `Idempotency-Key` / `client_request_id` (`RULE-04`) และ `version` / `If-Match` สำหรับ Optimistic Locking ทั้ง Online และ Offline (`DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-06.2, FR-06.3, RULE-04, BRA-16 |
| **Related Decision ID** | DEC-TECH-003, DEC-BIZ-007, DEC-BIZ-009 |
| **Related Finding ID** | FRA-23, DBA-09, BRA-16 |
| **Acceptance Criteria** | ส่ง `client_request_id` ซ้ำคืนผลเดิมไม่บันทึกเบิ้ล; ส่ง `version` เก่าคืน `409 Conflict` พร้อม Server State (`T10`) |
| **Verification Method** | Idempotency Replay & Concurrent 409 Conflict Test (`T10`) |

### SRS-IF-API-04: Standardized Error Response Envelope

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-API-04` |
| **Requirement Title** | Standardized Error Response Envelope |
| **Description** | API ทุก Endpoint ต้องคืน Error Response เป็น JSON รูปแบบมาตรฐาน (`code`, `message`, `details`, `request_id`) โดย **ห้ามเปิดเผย Stack Trace, SQL Error หรือข้อมูลภายใน** ใน Production (`RBA-17`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | RBA-17, 03_RBAC_Security_Remediation §5 |
| **Related Decision ID** | DEC-SEC-004 |
| **Related Finding ID** | RBA-17, NFRA-05 |
| **Acceptance Criteria** | เมื่อจำลอง 400/401/403/404/409/422/429/500 Response เป็น JSON Envelope มาตรฐาน ไม่มี Stack Trace รั่วไหล |
| **Verification Method** | Negative API Error Fuzzing & Security Review |

### SRS-IF-API-05: Health Check & Observability API (`/healthz`, `/readyz`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-API-05` |
| **Requirement Title** | Health Check & Observability API (`/healthz`, `/readyz`) |
| **Description** | จัดเตรียม Endpoint ตรวจสอบสถานะแอปพลิเคชันและการเชื่อมต่อ PostgreSQL/Redis สำหรับ Container Orchestration และ Monitoring (`NFR-11`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | GAP-33, NFR-11(PROPOSED) |
| **Related Decision ID** | DEC-TECH-006 |
| **Related Finding ID** | NFRA-02 |
| **Acceptance Criteria** | `/readyz` คืน `503` เมื่อ DB หรือ Redis ไม่พร้อมใช้งาน และไม่เปิดเผยข้อมูล Secret/Config |
| **Verification Method** | Health Probe & Fault Simulation Test |

## 4.4 Communication Interfaces

### SRS-IF-COM-01: HTTPS / TLS Transport Encryption

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-COM-01` |
| **Requirement Title** | HTTPS / TLS Transport Encryption |
| **Description** | การสื่อสารทุกช่องทางระหว่าง Client, OBS, Webhook และ Backend ต้องเข้ารหัสผ่าน HTTPS/TLS (`NFR-03`) พร้อม HSTS Header (`DEC-SEC-004`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **CONFIRMED** |
| **Source Reference** | NFR!C5 (`NFR-03`) |
| **Related Decision ID** | DEC-SEC-004 |
| **Related Finding ID** | NFRA-05, RBA-17 |
| **Acceptance Criteria** | ปฏิเสธหรือ Redirect HTTP → HTTPS 100% และผ่าน TLS Configuration Check |
| **Verification Method** | TLS/SSL Security Scan |

### SRS-IF-COM-02: Real-Time Live Score Channel (WebSocket vs SSE)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-COM-02` |
| **Requirement Title** | Real-Time Live Score Channel (WebSocket vs SSE) |
| **Description** | ช่องทางส่งคะแนนสดไปยัง Spectator PWA และ OBS Overlay ผ่าน WebSocket (Socket.io) หรือ Server-Sent Events (SSE) *(รอเลือกโปรโตคอลเดียวใน `DEC-TECH-002`)* พร้อม Auto-Reconnect + Full State Resync และรองรับ `100+` concurrent connections ต่อแมตช์ (`NFR-06`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-07.1, FR-07.2, NFR-02, NFR-06 |
| **Related Decision ID** | DEC-TECH-002, DEC-BIZ-016 |
| **Related Finding ID** | FRA-24, NFRA-04, NFRA-08 |
| **Acceptance Criteria** | อัปเดตคะแนนถึง Client `<= 1 วินาที` และซิงค์สถานะล่าสุดครบเมื่อ Reconnect (`T04`, `T30`) |
| **Verification Method** | Real-Time Latency & Reconnect Stress Test (`T04`, `T30`) |

### SRS-IF-COM-03: PWA Offline Storage & Background Sync Protocol

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-COM-03` |
| **Requirement Title** | PWA Offline Storage & Background Sync Protocol |
| **Description** | สื่อสารระหว่าง UI, Service Worker และ IndexedDB สำหรับคิวส่งคะแนนออฟไลน์ (`FR-06.3`) พร้อมตรวจจับสถานะเครือข่าย (`online`/`offline`) และจัดการ Re-Auth เมื่อ `401` (`DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-06.3, NFR-04, RULE-04 |
| **Related Decision ID** | DEC-TECH-003 |
| **Related Finding ID** | FRA-23, DBA-09 |
| **Acceptance Criteria** | ปิดเน็ตระหว่างส่งผล ข้อมูลคงอยู่ใน IndexedDB แม้ปิด-เปิดเบราว์เซอร์ใหม่ และซิงค์สำเร็จเมื่อออนไลน์ (`T10`) |
| **Verification Method** | Offline Fault Injection & Browser Restart Persistence Test (`T10`) |

## 4.5 Integration Requirements

### SRS-IF-INT-01: LINE Messaging API Integration (Replacing Deprecated LINE Notify)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-INT-01` |
| **Requirement Title** | LINE Messaging API Integration (Replacing Deprecated LINE Notify) |
| **Description** | เชื่อมต่อ **LINE Messaging API** (LINE Official Account) สำหรับส่งแจ้งเตือนก่อนแข่ง 15 นาที เลื่อนสนาม และผลแข่งออก (`FR-10.1`) — **ห้ามใช้ LINE Notify** (`SRC-07`); รองรับ Feature Flag เปิด/ปิดต่อ Event ตามโควตาข้อความและควบคุมการส่งซ้ำผ่าน `notification_logs.dedup_key` (`DEC-TECH-004`) |
| **Priority** | `TBD` *(PROPOSED: Could Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR!E31, Overview!D35, SRC-07, GAP-37 |
| **Related Decision ID** | DEC-TECH-004 |
| **Related Finding ID** | SRC-07, FRA-33, DBA-15 |
| **Acceptance Criteria** | ส่งข้อความผ่าน LINE Messaging API สำเร็จไม่ซ้ำ และจัดการ Quota Exceeded / API Timeout ได้โดยไม่กระทบระบบหลัก (`T25`) |
| **Verification Method** | LINE Messaging API Sandbox & Timeout/Dedup Integration Test (`T25`) |

### SRS-IF-INT-02: Web Push Notification Integration (RFC 8291 VAPID)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-INT-02` |
| **Requirement Title** | Web Push Notification Integration (RFC 8291 VAPID) |
| **Description** | ส่ง Web Push ผ่าน VAPID โดยจัดเก็บ `web_push_endpoint`, `p256dh`, `auth` แยกคอลัมน์ใน `push_subscriptions` (`DBA-15`), จัดการ `410 Gone` อัตโนมัติ และระบุข้อจำกัด iOS Safari (ต้องติดตั้ง PWA ลง Home Screen ก่อน) |
| **Priority** | `TBD` *(PROPOSED: Could Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-10.1, push_subscriptions, DBA-15 |
| **Related Decision ID** | DEC-TECH-004, DEC-BIZ-018 |
| **Related Finding ID** | FRA-33, DBA-15, DBA-23 |
| **Acceptance Criteria** | สมัคร/ส่ง/ยกเลิก Web Push สำเร็จ และปิด Subscription อัตโนมัติเมื่อ Push Service คืน `410` (`T25`) |
| **Verification Method** | Web Push End-to-End & Subscription Expiry Test (`T25`) |

### SRS-IF-INT-03: Interactive Campus / Venue Map Integration

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-INT-03` |
| **Requirement Title** | Interactive Campus / Venue Map Integration |
| **Description** | แสดงตำแหน่งสนามจากพิกัด `map_lat`/`map_lng` หรือภาพแผนที่สถาบัน (`venues.map_image_url`) พร้อมลิงก์นำทางภายนอก (เช่น Google Maps Deep Link) — การระบุ Phase ระหว่าง Venue Map P1 กับ Campus Map P2 รอ `DEC-BIZ-015` |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-05.1, FR-09.1, Overview!D34 |
| **Related Decision ID** | DEC-BIZ-015, DEC-BIZ-013 |
| **Related Finding ID** | SRC-06, FRA-18 |
| **Acceptance Criteria** | แสดงหมุดสนามถูกต้องตามพิกัดหรือภาพแผนที่และเปิดนำทางได้จากมือถือ (`T18`) |
| **Verification Method** | Mobile Map Rendering & Deep-Link Test (`T18`) |

### SRS-IF-INT-04: Email / Notification Provider for Account Activation & Password Reset

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-IF-INT-04` |
| **Requirement Title** | Email / Notification Provider for Account Activation & Password Reset |
| **Description** | หาก `DEC-SEC-001` เลือก Option A (Global `users` + Self-Activation) และ `FR-13.2` (Password Reset) ระบบต้องเชื่อมต่อ SMTP / Transactional Email Service สำหรับส่ง One-Time Token อายุจำกัด *(Provider = `TBD`)* |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | FR-13.1, FR-13.2, DEC-SEC-001, DEC-SEC-004 |
| **Related Decision ID** | DEC-SEC-001, DEC-SEC-004 |
| **Related Finding ID** | RBA-08, FRA-36 |
| **Acceptance Criteria** | ส่งลิงก์ Activation/Reset ที่มีอายุจำกัดและใช้ได้ครั้งเดียว (One-Time Use) สำเร็จ และไม่เปิดเผยใน Log |
| **Verification Method** | Email Delivery & One-Time Token Expiry Security Test (`T06`) |

