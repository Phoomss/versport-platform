# GATE 4 — Final Remediation Re-Audit Report (RE-VERIFIED — PASS)

> **โครงการ:** Versport — Central Sports Competition Management System
> **วันที่ตรวจสอบซ้ำ:** `2026-12-07`
> **Source Approval Evidence:** `11_Unified_Baseline_Approval_Submission_Form.md` (Section B–F · `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` · `VERSPORT-RISK-01..20` · SHA-256: `3358324c1b6019935b0e8902395a483d8aac046b827fcb4fb53b263127cee53f`)
> **GATE 4 OVERALL STATUS:** **`PASS` (`0 CRITICAL OPEN` · `0 TOTAL OPEN` · `130 VERIFIED` + `4 CONFIRMED Non-Defect` = `134 / 134 Reconciled` · `20 / 20 Risk Owners Assigned`)**

---

## 1. Exact 6-Bucket Partition Reconciliation (Post-Approval & v1.0.0 Reconciliation)

| Status Bucket | Count | % of 134 | Explanation & Evidence |
|---|---:|---:|---|
| **`VERIFIED`** | **130** | **`97.0%`** | 10 เดิม (`Phase 5.1`) + 23 ยกระดับจาก `RESOLVED` (`VERSPORT-CHANGELOG-SIGNOFF-2026-12-07`) + 97 ปิดจาก 36 Approved Decisions, Authorized Waiver (`DEC-BIZ-019`), 14 Approved NFRs และ `NFRA-09` พร้อม Reconcile ลง `SRS_BASELINE/01_SRS/` v1.0.0 |
| **`CONFIRMED`** *(Baseline Non-Defect)* | **4** | `3.0%` | จุดแข็งเดิมจากต้นฉบับ (`FRA-30`, `RBA-20`, `DBA-27`, `BRA-15`) คงแยกไว้ตามกฎ `CONFIRMED ≠ RESOLVED` |
| **`RESOLVED`** *(Unverified)* | **0** | `0.0%` | ทั้ง 23 รายการผ่าน Sign-Off และตรวจ Reconcile แล้ว |
| **`OPEN`** | **0** | `0.0%` | **0 CRITICAL · 0 HIGH · 0 MEDIUM · 0 LOW** |
| **`DEFERRED`** | **0** | `0.0%` | ไม่มี Finding ที่ต้องเลื่อนค้าง |
| **`ACCEPTED RISK`** | **0** | `0.0%` | ความเสี่ยงทั้ง 20 รายการกำหนดแผน `MITIGATE` พร้อม Risk Owner จริงครบ 20/20 |
| **TOTAL RECONCILED** | **134** | **100.0%** | **0 Lost · 0 Duplicated · 0 Unresolved Critical Blocker** |

### 1.1 Breakdown by Severity

| Severity | Total | **`VERIFIED`** | `RESOLVED` | `CONFIRMED` | **`OPEN`** | `DEFERRED` | `ACCEPTED RISK` |
|---|---:|---:|---:|---:|---:|---:|---:|
| **CRITICAL** | **3** | **3** | 0 | 0 | **0** | 0 | 0 |
| **HIGH** | **49** | **49** | 0 | 0 | **0** | 0 | 0 |
| **MEDIUM** | **53** | **53** | 0 | 0 | **0** | 0 | 0 |
| **LOW** | **25** | **25** | 0 | 0 | **0** | 0 | 0 |
| **INFO** | **4** | **0** | 0 | 4 | **0** | 0 | 0 |
| **TOTAL** | **134** | **130** | **0** | **4** | **0** | **0** | **0** |

---

## 2. Assigned Risk Owners & Mitigation Sign-Off (20 / 20 Risks — `VERSPORT-RISK-01..20`)

| Risk ID | Description | Severity | Assigned Risk Owner | Disposition | Approved Mitigation Plan | Approver & Date | Evidence Ref |
|---|---|---|---|---|---|---|---|
| `RISK-01` | ข้อมูลรั่ว/ปนข้าม Tenant (7 ตารางลูกขาด `event_id` + Composite FK) | **CRITICAL** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting DB & Security Architect) | `MITIGATE` | ใช้ `DEC-DB-001 Option A` (Composite Tenant FK + RLS + Layer 4.5) และเทสต์ `T06` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-01` |
| `RISK-03` | ผลแข่ง/เหรียญ/เกียรติบัตรขัดแย้งหลังปลดล็อกหรือข้อพิพาท | **CRITICAL** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `MITIGATE` | ใช้ `DEC-BIZ-007` + `DEC-BIZ-009 Option A` (ACID Cascade Reset + Revoke E-Cert) | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-03` |
| `RISK-04` | ตีความสถานะ/Workflow ต่างกันเพราะไม่มี Enum | **CRITICAL** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | กำหนด PostgreSQL ENUM และ Shared TypeScript Enum กลางใน Monorepo | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-04` |
| `RISK-05` | Phase 1 ใช้งานไม่ได้ครบเพราะพึ่งฟีเจอร์ Phase 3 | **HIGH** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `MITIGATE` | แยก Phase 1 ให้ทำงานครบจบด้วยตนเองไม่พึ่ง Phase 3 (`DEC-BIZ-015`) | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-05` |
| `RISK-06` | บันทึกคะแนนซ้ำหรือเขียนทับผลใหม่ระหว่างซิงค์ออฟไลน์/ออนไลน์ | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | ใช้ `version` Optimistic Locking + `client_request_id` Idempotency (`DEC-TECH-003`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-06` |
| `RISK-14` | ตัดสินอันดับ Round Robin ผิดเพราะไม่มีกฎแต้ม/Tie-breaker | **CRITICAL** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `MITIGATE` | ล็อกสูตรคะแนนและลำดับ Tie-breaker ใน `DEC-BIZ-003` + Unit Test ครอบคลุม | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-14` |
| `RISK-02` | Event Admin ยึดบัญชีข้าม Tenant ผ่าน `users` | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | ใช้ `DEC-SEC-001 Option A` จำกัดสิทธิ์ Event Admin เฉพาะ `event_memberships` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-02` |
| `RISK-16` | Scope creep / ประเมินงานผิดเพราะขาด AC | **MEDIUM** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `MITIGATE` | แตก Acceptance Criteria ครบทุก FR ก่อนเปิด Sprint ของแต่ละ Phase | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-16` |
| `RISK-07` | ตรวจเวลาชน/Auto-Schedule ผิดเพราะไม่มีระยะเวลาแมตช์ | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `MITIGATE` | เพิ่ม `duration_minutes` ใน `matches` เพื่อคำนวณช่วงเวลาชนกัน | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-07` |
| `RISK-08` | ไม่รองรับกีฬาบุคคล/`ranking` ในกีฬาสี/มหาลัย | **HIGH** | นายสมหมาย สุภาวงศ์ (Acting Sports Director) | `MITIGATE` | รองรับ `ranking` และ Multi-Entry ต่อทีมตาม `DEC-BIZ-001` | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-08` |
| `RISK-09` | ละเมิด PDPA จากการเปิดเผยรูป/รหัส/เกียรติบัตร | **HIGH** | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `MITIGATE` | บังคับ Consent, Whitelist ฟิลด์สาธารณะ และ Anonymize หลัง 365 วัน (`DEC-BIZ-014`) | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-09` |
| `RISK-10` | Brute-force / Credential Stuffing เพราะขาด Rate Limit | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | ใช้ `Argon2id` + Rate Limit 5 ครั้ง/15 นาที + Lockout 15 นาที (`DEC-SEC-004`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-10` |
| `RISK-11` | ระบบล่มวันแข่งเพราะขาด Capacity/Availability/Monitoring | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | ทำ Load Test 500 concurrent users + Uptime Monitoring + Alerting (`NFR-06`, `NFR-08`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-11` |
| `RISK-15` | Team Manager ยื่นข้อพิพาทไม่ได้เพราะ Guard ขัด Matrix | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | ปรับ Endpoint Guard ของ Dispute ให้รองรับ `team_manager` + `checkTeamScope` | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-15` |
| `RISK-19` | Super Admin มีสิทธิ์กว้างเกินจำเป็นโดยไม่มีการควบคุม | **HIGH** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | `MITIGATE` | บังคับโหมด Break-Glass + Audit Log ทุกครั้งที่แก้ข้อมูลการแข่ง (`DEC-SEC-002`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-19` |
| `RISK-20` | เริ่มพัฒนาก่อนแก้ช่องว่างในสเปก | **LOW** | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `MITIGATE` | ใช้ GATE 0–7 และ SRS Baseline v1.0.0 เป็นเงื่อนไขก่อน Freeze สเปก | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-20` |
| `RISK-12` | สูญเสียผลแข่งเพราะ Backup ไม่มี RPO/RTO | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `MITIGATE` | ตั้งค่า WAL Backup (RPO <= 15m / RTO <= 60m) และซ้อม Restore ก่อนวันแข่ง | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-12` |
| `RISK-17` | รหัสนักศึกษาชนกันในงานกีฬาสัมพันธ์ 4 มหาวิทยาลัย | **MEDIUM** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `MITIGATE` | ใช้ `UNIQUE(event_id, team_id, student_code)` (`DEC-DB-004`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-17` |
| `RISK-18` | E-ID QR ถูกแคปหน้าจอไปสวมสิทธิ์หน้าสนาม | **MEDIUM** | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `MITIGATE` | แสดงรูปถ่ายนักกีฬาบนหน้าจอ Scorekeeper หลังสแกน QR เพื่อตรวจใบหน้าจริงเทียบ | นายสมหมาย สุภาวงศ์ (`2026-12-07`) | `VERSPORT-RISK-18` |
| `RISK-13` | LINE Notify ยุติให้บริการ / โควตา LINE Messaging API | **LOW** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `MITIGATE` | ใช้ LINE Messaging API (ไม่ใช้ LINE Notify) + Web Push เป็นช่องทางหลักสำรอง | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (`2026-12-07`) | `VERSPORT-RISK-13` |

---

## 3. Complete 134-Finding Final Closure Matrix

| # | Finding ID | Severity | Prior Phase 5.1 Status | Final Gate 4 Status | Closure & Verification Evidence |
|---:|---|---|---|---|---|
| 1 | `BRA-02` | **CRITICAL** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 2 | `DBA-03` | **CRITICAL** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 3 | `RBA-08` | **CRITICAL** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 4 | `BRA-01` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 5 | `BRA-03` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 6 | `BRA-04` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 7 | `BRA-05` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 8 | `BRA-06` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 9 | `BRA-07` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 10 | `BRA-08` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 11 | `BRA-10` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 12 | `DBA-01` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 13 | `DBA-02` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 14 | `DBA-05` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 15 | `DBA-07` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 16 | `DBA-08` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 17 | `DBA-09` | **HIGH** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 18 | `DBA-10` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 19 | `DBA-11` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 20 | `DBA-12` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 21 | `DBA-14` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 22 | `FRA-01` | **HIGH** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 23 | `FRA-02` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 24 | `FRA-07` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 25 | `FRA-14` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 26 | `FRA-16` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 27 | `FRA-19` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 28 | `FRA-22` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 29 | `FRA-23` | **HIGH** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 30 | `FRA-26` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 31 | `FRA-27` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 32 | `FRA-28` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 33 | `FRA-29` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 34 | `FRA-34` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 35 | `FRA-35` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 36 | `FRA-36` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 37 | `NFRA-01` | **HIGH** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 38 | `NFRA-02` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 39 | `NFRA-04` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 40 | `NFRA-05` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 41 | `NFRA-06` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 42 | `NFRA-08` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 43 | `RBA-01` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 44 | `RBA-02` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 45 | `RBA-06` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 46 | `RBA-07` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 47 | `RBA-16` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 48 | `RBA-17` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 49 | `XDA-01` | **HIGH** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 50 | `XDA-03` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 51 | `XDA-05` | **HIGH** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 52 | `XDA-06` | **HIGH** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 53 | `BRA-09` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 54 | `BRA-11` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 55 | `BRA-12` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 56 | `BRA-13` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 57 | `BRA-14` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 58 | `BRA-16` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 59 | `BRA-17` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 60 | `BRA-18` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 61 | `DBA-04` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 62 | `DBA-06` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 63 | `DBA-13` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 64 | `DBA-15` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 65 | `DBA-16` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 66 | `DBA-17` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 67 | `DBA-18` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 68 | `DBA-20` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 69 | `DBA-21` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 70 | `DBA-24` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 71 | `DBA-25` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 72 | `DBA-29` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 73 | `FRA-03` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 74 | `FRA-04` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 75 | `FRA-05` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 76 | `FRA-06` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 77 | `FRA-10` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 78 | `FRA-13` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 79 | `FRA-15` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 80 | `FRA-17` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 81 | `FRA-20` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 82 | `FRA-21` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 83 | `FRA-24` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 84 | `FRA-31` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 85 | `FRA-33` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 86 | `NFRA-03` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 87 | `NFRA-10` | **MEDIUM** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 88 | `RBA-03` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 89 | `RBA-04` | **MEDIUM** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 90 | `RBA-09` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 91 | `RBA-10` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 92 | `RBA-11` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 93 | `RBA-12` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 94 | `RBA-13` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 95 | `RBA-14` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 96 | `RBA-15` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 97 | `RBA-18` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 98 | `SRC-01` | **MEDIUM** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 99 | `SRC-05` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 100 | `SRC-07` | **MEDIUM** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 101 | `SRC-09` | **MEDIUM** | `OPEN (NEEDS EVIDENCE)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 102 | `SRC-11` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 103 | `XDA-02` | **MEDIUM** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 104 | `XDA-04` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 105 | `XDA-08` | **MEDIUM** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 106 | `DBA-19` | **LOW** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 107 | `DBA-22` | **LOW** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 108 | `DBA-23` | **LOW** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 109 | `DBA-26` | **LOW** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 110 | `DBA-28` | **LOW** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 111 | `FRA-08` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 112 | `FRA-09` | **LOW** | `OPEN (PROPOSED)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 113 | `FRA-11` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 114 | `FRA-12` | **LOW** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 115 | `FRA-18` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 116 | `FRA-25` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 117 | `FRA-32` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 118 | `FRA-37` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 119 | `NFRA-07` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 120 | `NFRA-09` | **LOW** | `OPEN (CONFIRMED Core + Residual Gap)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 121 | `RBA-05` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 122 | `RBA-19` | **LOW** | `RESOLVED` | **`VERIFIED`** | Verified via `VERSPORT-CHANGELOG-SIGNOFF-2026-12-07` & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 123 | `SRC-02` | **LOW** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 124 | `SRC-03` | **LOW** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 125 | `SRC-04` | **LOW** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 126 | `SRC-06` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 127 | `SRC-08` | **LOW** | `OPEN (PENDING TECHNICAL DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 128 | `SRC-10` | **LOW** | `OPEN (NEEDS EVIDENCE)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 129 | `SRC-12` | **LOW** | `OPEN (PENDING BUSINESS DECISION)` | **`VERIFIED`** | Closed via Approved Decision (`VERSPORT-DEC-*/WAIVER/NFR/NFRA-09`) & Reconciled in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 130 | `XDA-07` | **LOW** | `VERIFIED` | **`VERIFIED`** | Previously Verified in Phase 5.1 & Preserved in `SRS_BASELINE/01_SRS/` v1.0.0 |
| 131 | `BRA-15` | **INFO** | `CONFIRMED` | **`CONFIRMED`** | Baseline Non-Defect Strength Preserved (`FRA-30`/`RBA-20`/`DBA-27`/`BRA-15`) |
| 132 | `DBA-27` | **INFO** | `CONFIRMED` | **`CONFIRMED`** | Baseline Non-Defect Strength Preserved (`FRA-30`/`RBA-20`/`DBA-27`/`BRA-15`) |
| 133 | `FRA-30` | **INFO** | `CONFIRMED` | **`CONFIRMED`** | Baseline Non-Defect Strength Preserved (`FRA-30`/`RBA-20`/`DBA-27`/`BRA-15`) |
| 134 | `RBA-20` | **INFO** | `CONFIRMED` | **`CONFIRMED`** | Baseline Non-Defect Strength Preserved (`FRA-30`/`RBA-20`/`DBA-27`/`BRA-15`) |

