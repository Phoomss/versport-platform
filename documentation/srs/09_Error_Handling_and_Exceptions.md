# 09 — Error Handling & Exception Requirements

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 9: 12 Error & Recovery Requirements (`SRS-ERR-01..12`) · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 9.0 Error Handling Catalog (Traced to 15 Audit Edge Cases)

| ID | Category | Title | Status | Related Decisions |
|---|---|---|---|---|
| `SRS-ERR-01` | Validation Errors | Input Schema, Score Range & File Upload Validation Errors (`422`) | **PENDING BUSINESS DECISION** | DEC-BIZ-002, DEC-SEC-004, DEC-TECH-005 |
| `SRS-ERR-02` | Validation Errors | Duplicate Registration & Schedule Conflict Errors (`409`) | **PENDING BUSINESS DECISION** | DEC-BIZ-005, DEC-BIZ-006, DEC-DB-004 |
| `SRS-ERR-03` | Authorization Errors | Unauthenticated, Expired Token & Suspended Account Handling (`401`/`403`) | **PENDING TECHNICAL DECISION** | DEC-SEC-003, DEC-SEC-004 |
| `SRS-ERR-04` | Authorization Errors | Cross-Tenant & Object-Level IDOR Rejection (`403`/`404`) | **PENDING BUSINESS DECISION** | DEC-DB-001 (CRITICAL), DEC-SEC-001 (CRITICAL), DEC-SEC-006 |
| `SRS-ERR-05` | Concurrency Conflicts | Online & Offline Optimistic Locking Conflict (`409`) | **PENDING TECHNICAL DECISION** | DEC-TECH-003 |
| `SRS-ERR-06` | Concurrency Conflicts | Duplicate API Request & Quota/Bracket Race Conditions | **PENDING TECHNICAL DECISION** | DEC-TECH-003, DEC-DB-001 |
| `SRS-ERR-07` | Transaction Failures | ACID Transaction Rollback on Result, Bracket & Cascade Failures | **PENDING BUSINESS DECISION** | DEC-BIZ-009 (CRITICAL), DEC-BIZ-007 (CRITICAL) |
| `SRS-ERR-08` | Transaction Failures | Invalid State Transition & Referential Delete Protection (`409`) | **PENDING BUSINESS DECISION** | DEC-BIZ-006, DEC-BIZ-007, DEC-DB-003 |
| `SRS-ERR-09` | Integration Failures | External Notification Provider Failure (LINE Messaging API & Web Push) | **PENDING TECHNICAL DECISION** | DEC-TECH-004 |
| `SRS-ERR-10` | Integration Failures | Object Storage & PDF Generation Failure Handling | **PROPOSED** | DEC-BIZ-014 |
| `SRS-ERR-11` | Recovery Behavior | PWA Offline Network Loss & Expired Token Sync Recovery | **PENDING TECHNICAL DECISION** | DEC-TECH-003 |
| `SRS-ERR-12` | Recovery Behavior | Real-Time Stream Reconnect & Database Disaster Recovery | **PENDING BUSINESS DECISION** | DEC-TECH-002, DEC-BIZ-017 |

---

## 9.1 Validation Errors

### SRS-ERR-01: Input Schema, Score Range & File Upload Validation Errors (`422`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-01` |
| **Requirement Title** | Input Schema, Score Range & File Upload Validation Errors (`422`) |
| **Description** | เมื่อ Input ขาดฟิลด์บังคับ, รูปแบบไม่ถูกต้อง (`slug`, `color_hex`, `lat/lng`, JSONB Schema), คะแนนผิดกติกา `score_type`, หรือไฟล์อัปโหลดไม่ผ่าน MIME/Magic-Byte/Size ระบบต้องปฏิเสธด้วย `422 Unprocessable Entity` พร้อมระบุชื่อฟิลด์และรหัสข้อผิดพลาดใน Standard Error Envelope |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#4, #8), `RBA-17` |
| **Related Decision ID** | DEC-BIZ-002, DEC-SEC-004, DEC-TECH-005 |
| **Related Finding ID** | FRA-08, FRA-22, DBA-20, RBA-17 |
| **Acceptance Criteria** | ส่ง Input ผิดรูปแบบหรือไฟล์ปลอมนามสกุลต้องคืน `422` แบบ Standard Envelope โดยไม่บันทึกข้อมูลบางส่วนลง DB |
| **Verification Method** | API Negative Validation & File Upload Fuzz Test |

### SRS-ERR-02: Duplicate Registration & Schedule Conflict Errors (`409`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-02` |
| **Requirement Title** | Duplicate Registration & Schedule Conflict Errors (`409`) |
| **Description** | เมื่อตรวจพบนักกีฬาซ้ำข้ามทีม, เกินโควตา, ชื่อทีม/รุ่นซ้ำ, หรือเวลา/สนามชนกัน (`FR-05.2`) ระบบต้องคืน `409 Conflict` พร้อมรายละเอียดระเบียนที่ชนกัน (และรองรับ Override พร้อม Audit เฉพาะกรณี Soft Warning ใน `DEC-BIZ-006`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#1, #7), `FR-04.2`, `FR-05.2` |
| **Related Decision ID** | DEC-BIZ-005, DEC-BIZ-006, DEC-DB-004 |
| **Related Finding ID** | FRA-16, FRA-19, DBA-10, DBA-14 |
| **Acceptance Criteria** | ลงทะเบียนซ้ำหรือจัดเวลาชนกันคืน `409` พร้อมรายการที่ขัดแย้งชัดเจน (`T02`, `T03a`) |
| **Verification Method** | Duplicate & Schedule Overlap Negative Test (`T02`, `T03a`) |

## 9.2 Authorization Errors

### SRS-ERR-03: Unauthenticated, Expired Token & Suspended Account Handling (`401`/`403`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-03` |
| **Requirement Title** | Unauthenticated, Expired Token & Suspended Account Handling (`401`/`403`) |
| **Description** | ไม่มี Token หรือ Token หมดอายุ/ไม่ถูกต้องคืน `401 Unauthorized`; บัญชีถูกระงับ (`users.is_active=false` หรือ `event_memberships.is_active=false`) หรือไม่มี Permission คืน `403 Forbidden` โดยห้ามเปิดเผยเหตุผลเชิงลึกที่ช่วยผู้โจมตีเดาข้อมูล |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | RBAC!A16:D20, Audit `04_RBAC_Security_Audit.md` §5, `RBA-09` |
| **Related Decision ID** | DEC-SEC-003, DEC-SEC-004 |
| **Related Finding ID** | RBA-09, RBA-17 |
| **Acceptance Criteria** | ทุก Request ที่ไม่มี Token คืน `401`; บัญชีถูกระงับหรือผิด Role คืน `403` ทันที (`T06`) |
| **Verification Method** | Auth/AuthZ Negative Security Suite (`T06`) |

### SRS-ERR-04: Cross-Tenant & Object-Level IDOR Rejection (`403`/`404`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-04` |
| **Requirement Title** | Cross-Tenant & Object-Level IDOR Rejection (`403`/`404`) |
| **Description** | เมื่อผู้ใช้ส่ง Object ID ของ Tenant อื่นภายใต้ `/e/:slug`, พยายามแก้ไข Credential บัญชีข้ามงาน (`DEC-SEC-001`), หรือเรียกแมตช์นอก Sport/Team Scope ระบบต้องปฏิเสธ (`403` หรือ `404` เพื่อกัน Enumeration) และบันทึก Security Audit Event |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#3), `DBA-03`, `RBA-08`, `XDA-06` |
| **Related Decision ID** | DEC-DB-001 (CRITICAL), DEC-SEC-001 (CRITICAL), DEC-SEC-006 |
| **Related Finding ID** | DBA-03, RBA-08, XDA-06 |
| **Acceptance Criteria** | Cross-Tenant IDOR และ Cross-Tenant Account Escalation ถูกปฏิเสธ 100% พร้อมบันทึก Audit Log (`T06`) |
| **Verification Method** | Cross-Tenant IDOR & Account Escalation Suite (`T06`) |

## 9.3 Concurrency Conflicts

### SRS-ERR-05: Online & Offline Optimistic Locking Conflict (`409`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-05` |
| **Requirement Title** | Online & Offline Optimistic Locking Conflict (`409`) |
| **Description** | เมื่อ Scorekeeper 2 คนแก้ไขแมตช์เดียวกันพร้อมกัน หรือ Offline Queue ซิงค์ `version` ที่เก่ากว่าบน Server ระบบต้องปฏิเสธการเขียนทับด้วย `409 Conflict` พร้อมแนบ Server State ล่าสุดให้ Client ตัดสินใจ (ไม่ใช้ Blind Last-Write-Wins — `DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#9), `RULE-04`, `BRA-16` |
| **Related Decision ID** | DEC-TECH-003 |
| **Related Finding ID** | DBA-09, BRA-16, FRA-23 |
| **Acceptance Criteria** | Concurrent PATCH ด้วย `version` เดียวกันต้องสำเร็จเพียง 1 Request และอีก Request คืน `409` พร้อมข้อมูลล่าสุด (`T10`) |
| **Verification Method** | Concurrent Update & Stale Offline Sync Test (`T10`) |

### SRS-ERR-06: Duplicate API Request & Quota/Bracket Race Conditions

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-06` |
| **Requirement Title** | Duplicate API Request & Quota/Bracket Race Conditions |
| **Description** | ป้องกัน Duplicate Submission ด้วย `idempotency_keys` (`RULE-04`) และป้องกัน Race Condition (ลงทะเบียนเต็มโควตาพร้อมกัน, 2 รอบรองจบพร้อมกันอัปเดต `next_match_id`, กด Verify พร้อม Dispute) ด้วย DB Row-Level Lock (`SELECT ... FOR UPDATE`) + Unique Constraints |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#6, #14, #15), `NFR-04` |
| **Related Decision ID** | DEC-TECH-003, DEC-DB-001 |
| **Related Finding ID** | DBA-09, BRA-16 |
| **Acceptance Criteria** | ยิง 10 Concurrent Requests ลงทะเบียนที่โควตาเหลือ 1 ที่ ต้องผ่านเพียง 1 รายการและอีก 9 คืน `409` |
| **Verification Method** | Concurrency Stress & Idempotency Replay Test (`T10`, `T30`) |

## 9.4 Transaction Failures

### SRS-ERR-07: ACID Transaction Rollback on Result, Bracket & Cascade Failures

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-07` |
| **Requirement Title** | ACID Transaction Rollback on Result, Bracket & Cascade Failures |
| **Description** | Operation ที่เปลี่ยนหลายตารางพร้อมกัน (ยืนยันผล + เลื่อนสาย + บันทึกอันดับ + Unlock Cascade + เพิกถอนเกียรติบัตร + Audit Log) ต้องหุ้มด้วย PostgreSQL ACID Transaction; หากขั้นตอนใดล้มเหลวต้อง Rollback ทั้งหมดและคืน `500` (Standard Envelope) โดยไม่ทิ้งข้อมูลค้างครึ่งกลาง (`NFR-04`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | NFR!C6 (`NFR-04`), Audit `06_Sports_Business_Rules_Audit.md` §4 (#12) |
| **Related Decision ID** | DEC-BIZ-009 (CRITICAL), DEC-BIZ-007 (CRITICAL) |
| **Related Finding ID** | NFRA-06, BRA-02 |
| **Acceptance Criteria** | จำลอง DB Error กลางขั้นตอนเลื่อนสาย/Cascade ต้อง Rollback 100% ไม่มีแมตช์หรือเกียรติบัตรค้างสถานะผิด (`T05a`, `T07`) |
| **Verification Method** | DB Fault Injection & Atomicity Verification (`T05a`, `T07`) |

### SRS-ERR-08: Invalid State Transition & Referential Delete Protection (`409`)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-08` |
| **Requirement Title** | Invalid State Transition & Referential Delete Protection (`409`) |
| **Description** | การเปลี่ยนสถานะข้ามลำดับ (เช่น บันทึกผลให้แมตช์ `cancelled`, ตัดสิน Dispute ที่ปิดแล้ว) หรือพยายามลบระเบียนที่มีข้อมูลอ้างอิง (`ON DELETE RESTRICT`) ต้องคืน `409 Conflict` พร้อมสถานะปัจจุบันและเหตุผล |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#5, #11), `DBA-02`, `DBA-05` |
| **Related Decision ID** | DEC-BIZ-006, DEC-BIZ-007, DEC-DB-003 |
| **Related Finding ID** | DBA-02, DBA-05, FRA-19 |
| **Acceptance Criteria** | Transition ผิดลำดับหรือลบทีมที่มีแมตช์แล้วคืน `409` และข้อมูลใน DB ไม่เปลี่ยนแปลง |
| **Verification Method** | State Machine & FK Restrict Negative Test |

## 9.5 Integration Failures

### SRS-ERR-09: External Notification Provider Failure (LINE Messaging API & Web Push)

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-09` |
| **Requirement Title** | External Notification Provider Failure (LINE Messaging API & Web Push) |
| **Description** | ความล้มเหลวของ LINE Messaging API (Timeout, 429 Quota, 5xx) หรือ Web Push (`410 Gone`) ต้องถูกแยกเป็น Asynchronous Worker โดย **ห้ามทำให้ Transaction บันทึกผลแข่งล้มเหลว**; บันทึก Error ใน `notification_logs`, ใช้ Bounded Exponential Backoff Retry และปิด `is_active=false` เมื่อ `410` |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | FR-10.1, DBA-15, GAP-37 |
| **Related Decision ID** | DEC-TECH-004 |
| **Related Finding ID** | FRA-33, DBA-15 |
| **Acceptance Criteria** | จำลอง LINE API Timeout ขณะบันทึกผลแข่ง: ผลแข่งบันทึกสำเร็จปกติและ `notification_logs` บันทึกสถานะ Retry/Failed ไม่ส่งซ้ำ (`T25`) |
| **Verification Method** | External Provider Outage Fault Isolation Test (`T25`) |

### SRS-ERR-10: Object Storage & PDF Generation Failure Handling

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-10` |
| **Requirement Title** | Object Storage & PDF Generation Failure Handling |
| **Description** | หาก R2/S3 หรือ PDFKit/Puppeteer ล้มเหลวระหว่างอัปโหลดสื่อหรือสร้าง E-Certificate ระบบต้องไม่สร้างระเบียนที่ชี้ไปยัง URL เสีย (ใช้ Transactional Outbox หรือ Upload-before-Commit + Cleanup) และรองรับการสั่งสร้างซ้ำแบบ Idempotent |
| **Priority** | `TBD` *(PROPOSED: Should Have)* |
| **Status** | **PROPOSED** |
| **Source Reference** | FR-02.2, FR-08.4, Overview!C29 |
| **Related Decision ID** | DEC-BIZ-014 |
| **Related Finding ID** | FRA-11, FRA-29, DBA-16 |
| **Acceptance Criteria** | จำลอง Storage Error ตอนออก E-Certificate ต้องไม่มีระเบียน `certificates` ที่มี `pdf_url` ว่างหรือเสียค้างอยู่ใน DB |
| **Verification Method** | Storage Failure Rollback & Retry Test |

## 9.6 Recovery Behavior

### SRS-ERR-11: PWA Offline Network Loss & Expired Token Sync Recovery

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-11` |
| **Requirement Title** | PWA Offline Network Loss & Expired Token Sync Recovery |
| **Description** | เมื่อเน็ตหลุดระหว่าง Scorekeeper ส่งผล (`FR-06.3`) ข้อมูลต้องถูกเก็บใน IndexedDB อย่างถาวรจนกว่า Server ตอบรับสำเร็จ; หาก Access Token หมดอายุระหว่างออฟไลน์ (`401`) ห้ามลบคิว ให้แสดงหน้า Re-Login แล้วซิงค์ต่อตามลำดับ FIFO (`DEC-TECH-003`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING TECHNICAL DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#13), `FR-06.3`, `T10` |
| **Related Decision ID** | DEC-TECH-003 |
| **Related Finding ID** | FRA-23, NFRA-10 |
| **Acceptance Criteria** | จำลองปิดเน็ต + Token หมดอายุ → เปิดเน็ตและ Re-Login → คิวใน IndexedDB ซิงค์ครบ 100% (`T10`) |
| **Verification Method** | Offline + Expired JWT Recovery Test (`T10`) |

### SRS-ERR-12: Real-Time Stream Reconnect & Database Disaster Recovery

| Field | Specification |
|---|---|
| **Requirement ID** | `SRS-ERR-12` |
| **Requirement Title** | Real-Time Stream Reconnect & Database Disaster Recovery |
| **Description** | เมื่อ WebSocket/SSE ขาดการเชื่อมต่อ Client ต้อง Reconnect อัตโนมัติพร้อมดึง Full State Resync เพื่อไม่ให้สกอร์/OBS ค้างค่าเก่า; และระดับระบบต้องกู้คืนฐานข้อมูลได้ตาม RPO/RTO ที่อนุมัติใน `NFR-09` (`DEC-BIZ-017`) |
| **Priority** | `TBD` *(PROPOSED: Must Have)* |
| **Status** | **PENDING BUSINESS DECISION** |
| **Source Reference** | Audit `06_Sports_Business_Rules_Audit.md` §4 (#13), `NFR-04`, `NFR-09` |
| **Related Decision ID** | DEC-TECH-002, DEC-BIZ-017 |
| **Related Finding ID** | FRA-24, NFRA-06 |
| **Acceptance Criteria** | ตัดการเชื่อมต่อเครือข่าย Client 30 วินาทีขณะมีการเปลี่ยนสกอร์ 3 ครั้ง → เมื่อต่อใหม่หน้าผู้ชมและ OBS แสดงสกอร์ล่าสุดตรง DB ภายใน `<= 1s` หลัง Reconnect |
| **Verification Method** | Stream Reconnect Resync Test (`T04`) + DB Restore Drill (`T30`) |

