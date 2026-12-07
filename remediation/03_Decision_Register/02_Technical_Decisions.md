# 02 — Technical Decisions Register

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 3 — Business & Technical Decision Register (การตัดสินใจด้านสถาปัตยกรรม เทคโนโลยี โปรโตคอล และมาตรฐานวิศวกรรม)
> **วันที่จัดทำ:** 2026-12-07
> **จำนวนรายการตัดสินใจในไฟล์นี้:** **6 รายการ**
> **Decision Gate Policy (§5 Phase 3):** ทุกรายการในเอกสารนี้มีสถานะ **`PENDING`** หรือ **`NEEDS EVIDENCE`** · **ห้าม AI เปลี่ยนสถานะเป็น `APPROVED` หรือกรอกชื่อผู้อนุมัติ/ผลการตัดสินใจแทนผู้มีอำนาจจริง**

## สรุปรายการตัดสินใจ

| Decision ID | หัวข้อ (Topic) | Related Findings | Decision Owner | Status |
|---|---|---|---|---|
| `DEC-TECH-001` | Backend Runtime, ORM & Password Hashing Standardization | `SRC-08` | Solution Architect / Technical Lead | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-002` | Real-Time Transport Protocol (WebSocket vs SSE) for Live Scoreboard & OBS Overlay | `FRA-24` | Backend Architect / Solution Architect | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-003` | Offline Sync Conflict Resolution, Re-Authentication & Online Optimistic Locking | `FRA-23`, `DBA-09`, `BRA-16` | Backend Architect / Frontend Lead / Database Architect | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-004` | Notification Channel Architecture (LINE Messaging API & Web Push Keys/Outbox) | `SRC-07`, `FRA-33`, `DBA-15` | Backend Architect / Product Owner | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-005` | JSONB Schema Versioning & API Validation Standard | `DBA-20` | Backend Architect / Database Architect | **PENDING TECHNICAL DECISION** |
| `DEC-TECH-006` | Monitoring, Alerting & Maintainability Engineering Standards | `NFRA-02` | DevOps Lead / Technical Lead | **PENDING TECHNICAL DECISION** |

---

### DEC-TECH-001: Backend Runtime, ORM & Password Hashing Standardization

- **Decision ID:** `DEC-TECH-001`
- **Related Finding ID:** `SRC-08`
- **Related Requirement ID:** Overview!C27:D27, NFR-03
- **Context:** Overview ระบุ Backend เป็น 'Node.js (NestJS / Express) หรือ Go' แต่ระบุไลบรารี Prisma/TypeORM (เฉพาะ Node.js) และ NFR-03 ระบุ 'Argon2/bcrypt' ยังไม่เลือกตัวเดียว
- **Problem:** ไม่สามารถกำหนด Architecture Stack, Project Boilerplate และมาตรฐาน Password Hashing เป็นค่าเดียวได้
- **Impact if Unresolved:** เกิดความล่าช้าและออกแบบไม่สอดคล้องกันใน SDD
- **Available Options:**
- Option A: TypeScript Fullstack — Next.js (Frontend) + NestJS + Prisma (Backend) + Argon2id (Password Hashing) + JWT (RS256/HS256)
- Option B: Next.js (Frontend) + Go (Fiber/Echo + sqlc/GORM) + Argon2id (ตัด Prisma/TypeORM ออกจาก Spec)
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ใช้ TypeScript ร่วมกันทั้ง Frontend/Backend แชร์ Validation Schema (Zod) ได้ และตรงกับไลบรารี Prisma/Socket.io ที่ระบุไว้แล้วใน Overview
- **Decision Owner:** Solution Architect / Technical Lead
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-TECH-002: Real-Time Transport Protocol (WebSocket vs SSE) for Live Scoreboard & OBS Overlay

- **Decision ID:** `DEC-TECH-002`
- **Related Finding ID:** `FRA-24`
- **Related Requirement ID:** FR-07.1, FR-07.2, NFR-02, NFR-06, Overview!D27
- **Context:** FR-07.1 ระบุ 'WebSocket/SSE' และ Overview ระบุ 'Socket.io / WebSocket, SSE' โดยยังไม่ได้ตัดสินใจเลือกโปรโตคอลเดียว
- **Problem:** การออกแบบ Redis Pub/Sub, Reconnect State Resync และ Load Testing ขึ้นกับโปรโตคอลที่เลือก
- **Impact if Unresolved:** ทีมพัฒนาอาจออกแบบซ้ำซ้อนหรือจัดการกรณี Reconnect บนมือถือไม่ดีพอ
- **Available Options:**
- Option A: WebSocket (Socket.io + Redis Adapter) สำหรับทั้ง Live Scoreboard และ OBS Overlay พร้อม Full State Resync เมื่อ Reconnect
- Option B: Server-Sent Events (SSE) สำหรับ Read-only Live Scoreboard/OBS (เบากว่า ผ่าน HTTP/2 Proxy ง่ายกว่า) และใช้ REST API สำหรับ Scorekeeper ส่งคะแนน
- **Recommended Option:** Option B (หรือ Option A หากต้องการ Bi-directional ในอนาคต) — PROPOSED
- **Recommendation Rationale:** Live Scoreboard และ OBS เป็นการส่งข้อมูลทางเดียว (Server → Client) SSE ทำงานผ่าน Corporate/Campus Firewall และ Load Balancer ได้เสถียรกว่า
- **Decision Owner:** Backend Architect / Solution Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-TECH-003: Offline Sync Conflict Resolution, Re-Authentication & Online Optimistic Locking

- **Decision ID:** `DEC-TECH-003`
- **Related Finding ID:** `FRA-23`, `DBA-09`, `BRA-16`
- **Related Requirement ID:** FR-06.3, RULE-04, NFR-04, T10, matches, match_entries, RISK-06
- **Context:** RULE-04 ระบุให้ส่ง `client_request_id` และ `updated_at` จาก PWA Offline Queue แต่ DB ไม่มีตาราง Idempotency, `match_entries` ไม่มี `updated_at`, ไม่มีนโยบายเมื่อ Access Token หมดอายุขณะออฟไลน์ และไม่ครอบคลุมการแก้ไขพร้อมกันแบบออนไลน์
- **Problem:** เสี่ยงบันทึกคะแนนซ้ำ เขียนทับคะแนนใหม่กว่า หรือข้อมูลในคิวออฟไลน์สูญหายเมื่อเกิด 401/409
- **Impact if Unresolved:** ข้อมูลผลคะแนนสูญหายหรือผิดเพี้ยน (RISK-06)
- **Available Options:**
- Option A: เพิ่มตาราง `idempotency_keys` (TTL 72 ชม.) + คอลัมน์ `version` (Optimistic Locking) ใน `matches`/`match_entries` ใช้ทั้ง Online และ Offline; เมื่อ Server มี `version` ใหม่กว่าให้คืน `409 Conflict` พร้อม Server State ให้ผู้ใช้ตัดสินใจ; เมื่อเกิด `401` ให้คงคิวใน IndexedDB และแสดง Modal Re-login เพื่อซิงค์ต่อ
- Option B: Last-Write-Wins ตาม `updated_at` ของ Client (เสี่ยงนาฬิกามือถือเพี้ยนเขียนทับผลจริง — ไม่แนะนำ)
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รับประกัน Idempotency และป้องกัน Lost Update โดยไม่พึ่งเวลานาฬิกาของเครื่องลูกข่าย
- **Decision Owner:** Backend Architect / Frontend Lead / Database Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-TECH-004: Notification Channel Architecture (LINE Messaging API & Web Push Keys/Outbox)

- **Decision ID:** `DEC-TECH-004`
- **Related Finding ID:** `SRC-07`, `FRA-33`, `DBA-15`
- **Related Requirement ID:** FR-10.1, Overview!D35, push_subscriptions, GAP-25, GAP-37, RISK-13
- **Context:** Overview!D35 อ้าง 'LINE Notify' (ซึ่งยุติให้บริการแล้ว — ข้อคิดเห็นผู้ตรวจต้องยืนยัน) ขณะที่ FR-10.1 ระบุ 'LINE Messaging API'; ตาราง `push_subscriptions` ขาด `p256dh`/`auth` ของ Web Push และไม่มี Outbox กันส่งซ้ำ
- **Problem:** Web Push ใช้งานไม่ได้จริงตาม Schema เดิม และ LINE Notify ใช้ไม่ได้แล้ว รวมถึง LINE Messaging API มีข้อจำกัดโควตาข้อความและต้องเพิ่มเพื่อน OA
- **Impact if Unresolved:** ฟีเจอร์แจ้งเตือนล้มเหลวหรือส่งข้อความซ้ำเกินโควตา LINE (RISK-13)
- **Available Options:**
- Option A: ยกเลิก LINE Notify ใช้เฉพาะ LINE Messaging API (ผูก LINE OA + Webhook/LIFF) + Web Push (RFC 8291 แยกคอลัมน์ `web_push_endpoint`, `p256dh`, `auth`) + ตาราง `notification_logs` ที่มี `dedup_key UNIQUE` + รองรับข้อจำกัด iOS Safari (ต้องติดตั้ง PWA ก่อน)
- Option B: Phase 3 เปิดเฉพาะ Web Push ก่อน และเปิด LINE Messaging API เฉพาะสถาบันที่มีงบโควตา LINE OA
- **Recommended Option:** Option A (พร้อม Feature Flag เปิด/ปิด LINE ต่อ Event ตามโควตา) — PROPOSED
- **Recommendation Rationale:** แก้ไขข้อจำกัดทางเทคนิคครบถ้วนและควบคุมค่าใช้จ่ายโควตาข้อความ LINE ต่อสถาบันได้
- **Decision Owner:** Backend Architect / Product Owner
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-TECH-005: JSONB Schema Versioning & API Validation Standard

- **Decision ID:** `DEC-TECH-005`
- **Related Finding ID:** `DBA-20`
- **Related Requirement ID:** events.theme_config, divisions.tie_breaker_rules, match_entries.score_detail, audit_logs(old_value, new_value)
- **Context:** มีคอลัมน์ JSONB 4 จุดในฐานข้อมูลที่ไม่มี JSON Schema กำหนดโครงสร้าง
- **Problem:** Frontend, Backend และ OBS Overlay อาจเขียน/อ่าน Key ไม่ตรงกัน ทำให้การแสดงผลหรือการคำนวณพัง
- **Impact if Unresolved:** Data Corruption ในฟิลด์ JSONB และ Bug ข้ามบริการ
- **Available Options:**
- Option A: กำหนด Versioned JSON Schema (`schema_version`) สำหรับทั้ง 4 คอลัมน์ และ Validate ที่ API Layer (Zod/AJV) ทุกครั้งก่อนเขียนลง DB
- Option B: ปล่อย JSONB เป็น Free-form โดยตรวจเฉพาะฟิลด์ที่จำเป็นในโค้ด
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** รักษาความยืดหยุ่นของ JSONB ควบคู่กับความน่าเชื่อถือของ Data Contract และรองรับการ Migrate โครงสร้างในอนาคต
- **Decision Owner:** Backend Architect / Database Architect
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

### DEC-TECH-006: Monitoring, Alerting & Maintainability Engineering Standards

- **Decision ID:** `DEC-TECH-006`
- **Related Finding ID:** `NFRA-02`
- **Related Requirement ID:** NFR-11(PROPOSED), NFR-13(PROPOSED), GAP-33, GAP-35, RISK-11
- **Context:** ชีต NFR ไม่มีข้อกำหนดด้าน Monitoring, Application/Error Logging, Alerting และ Maintainability (Test Coverage, OpenAPI Docs, CI Quality Gates)
- **Problem:** ทีมปฏิบัติการจะไม่ทราบปัญหาในวันแข่งจนกว่าผู้ใช้แจ้ง และคุณภาพโค้ดในการส่งมอบไม่มีเกณฑ์วัด
- **Impact if Unresolved:** ตรวจจับและแก้ไขปัญหาวันแข่งล่าช้า (RISK-11) และดูแลรักษาระยะยาวลำบาก
- **Available Options:**
- Option A: กำหนดมาตรฐาน Monitoring (`/healthz`, `/readyz`, Structured JSON Logs, Error Tracking เช่น Sentry, Metrics Prometheus/Grafana + Alert เมื่อ 5xx > X%) และ Maintainability (OpenAPI 3.1, Unit/Integration Test Coverage ขั้นต่ำ, CI Lint+Typecheck+Test)
- Option B: ใช้ Docker Container Logs และ Basic Uptime Ping เท่านั้น
- **Recommended Option:** Option A — PROPOSED
- **Recommendation Rationale:** ลด MTTR ในวันแข่งขันจริงและสร้างมาตรฐานการส่งมอบระบบที่ตรวจสอบได้
- **Decision Owner:** DevOps Lead / Technical Lead
- **Decision Status:** **PENDING TECHNICAL DECISION**
- **Approved Decision:** `— (Pending Approval — รอผู้มีอำนาจตัดสินใจจริง)`
- **Approval Evidence:** `— (None — ห้ามกรอกโดยไม่มีหลักฐานการอนุมัติจริง)`

> **Important:** ข้อเสนอใน Recommended Option เป็นเพียงข้อเสนอเชิงวิเคราะห์ (`PROPOSED`) **ไม่ใช่ข้อกำหนดที่ได้รับอนุมัติแล้ว**

---

