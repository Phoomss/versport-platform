# 12 — Audit Traceability Matrix

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Multi-Tenant Sports Platform)
> **ไฟล์ที่ตรวจ:** `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`
> **ประเภทงาน:** Independent Core Specification Audit (อ่านอย่างเดียว ไม่ได้แก้ไขไฟล์ต้นฉบับ)
> **วันที่ตรวจ:** 2026-12-07 · **ผลการประเมินเป็น Internal Quality Assessment ไม่ใช่การรับรองมาตรฐานอย่างเป็นทางการ**

## 1. End-to-End Traceability Matrix (ครบทุก 32 FR)

Mapping: **Module (Feature) → FR → Phase → Source Ref → NFR → RBAC → Business Rules → Database Entities → Test Scenarios → Audit Findings & Status**

> สัญลักษณ์สถานะรวมรายข้อ:
> - **CONFIRMED / READY:** พร้อมนำไปพัฒนาโดยแทบไม่ต้องปรับ
> - **NEEDS CLARIFICATION:** มีโครงสร้างหลักแต่ต้องเติมเงื่อนไข/AC
> - **GAP / CONFLICT:** มีข้อขัดแย้งหรือขาด DB/Guard/Dependency ที่ต้องแก้ก่อน

| FR ID | Module | Phase | Source Ref | Related NFR | RBAC Row / Layer | Business Rules | DB Entities (Mapped) | Tests | Findings | Overall Status |
|---|---|---|---|---|---|---|---|---|---|---|
| **FR-01.1** | Multi-Tenant & Theme Studio | 1 | `A-F01` | NFR-03, NFR-06 | Row 4 | BRA-18 | `events`, `users`, `event_memberships` | **✗ NONE** | SRC-11, FRA-04, FRA-07, RBA-15, XDA-03, XDA-05 | **GAP / CONFLICT** |
| **FR-01.2** | Multi-Tenant & Theme Studio | 1 | `A-F01` | NFR-01, NFR-02, NFR-05 | Row 5 | — | `events` | T01 | FRA-04, FRA-08 | NEEDS CLARIFICATION |
| **FR-01.3** | Multi-Tenant & Theme Studio | 1 | `NFR-05` | NFR-05 | **✗ NONE** | — | `events` | T09 | FRA-06, FRA-09 | NEEDS CLARIFICATION |
| **FR-02.1** | CMS ข่าวสารและสื่อ (News) | 1 | `A-F02` | NFR-03 | Row 6 | — | `news`, `users` | **✗ NONE** | FRA-04, FRA-05, FRA-10, XDA-03 | **GAP / CONFLICT** |
| **FR-02.2** | CMS ข่าวสารและสื่อ (News) | 2 | `CMS` | NFR-02 | Row 6 | — | `news`, `media_assets` | **✗ NONE** | SRC-05, FRA-04, FRA-05, FRA-11, XDA-03 | **GAP / CONFLICT** |
| **FR-02.3** | CMS ข่าวสารและสื่อ (News) | 1 | `A-F02` | NFR-01, NFR-02 | Row 3, Row 6 | — | `news`, `media_assets` | **✗ NONE** | FRA-12, XDA-03 | **GAP / CONFLICT** |
| **FR-03.1** | CMS กีฬาและกติกา (Sports) | 1 | `A-F03` | — | Row 6 | — | `sports`, `venues` | **✗ NONE** | FRA-04, FRA-05, FRA-13, XDA-03 | **GAP / CONFLICT** |
| **FR-03.2** | CMS กีฬาและกติกา (Sports) | 1 | `A-F03, A-F07` | — | Row 6 | BRA-04, BRA-06, BRA-08, BRA-11 | `divisions` | **✗ NONE** | FRA-05, FRA-06, FRA-14, FRA-27, DBA-27, BRA-15, XDA-01, XDA-03 | **GAP / CONFLICT** |
| **FR-04.1** | ทีม นักกีฬา และ E-ID | 1 | `A-F04` | — | Row 7 | — | `teams`, `entries` | **✗ NONE** | FRA-05, FRA-06, FRA-15, XDA-03 | **GAP / CONFLICT** |
| **FR-04.2** | ทีม นักกีฬา และ E-ID | 2 | `B-Scope` | NFR-03 | Row 7 | BRA-10 | `athletes`, `teams`, `sports` | T02 | FRA-04, FRA-16, DBA-08, XDA-05 | **GAP / CONFLICT** |
| **FR-04.3** | ทีม นักกีฬา และ E-ID | 2 | `Differentiator` | — | Row 7 | — | `athletes` | T02 | FRA-05, FRA-17 | NEEDS CLARIFICATION |
| **FR-05.1** | สนาม แผนที่ และตารางแข่ง | 1 | `A-F05` | — | Row 8 | — | `venues` | **✗ NONE** | SRC-06, FRA-04, FRA-05, FRA-06, FRA-18, XDA-03, XDA-04 | **GAP / CONFLICT** |
| **FR-05.2** | สนาม แผนที่ และตารางแข่ง | 1 | `A-F05, B-F04` | — | Row 8 | BRA-13 | `matches`, `venues`, `match_entries` | T03 | FRA-04, FRA-05, FRA-06, FRA-19, DBA-10, XDA-05 | **GAP / CONFLICT** |
| **FR-05.3** | สนาม แผนที่ และตารางแข่ง | 3 | `C06` | — | Row 8 | BRA-07, BRA-13 | `matches`, `entries`, `venues` | T03 | FRA-05, FRA-06, FRA-20, DBA-10, XDA-01, XDA-05 | **GAP / CONFLICT** |
| **FR-05.4** | สนาม แผนที่ และตารางแข่ง | 1 | `B-F01` | NFR-01, NFR-02 | Row 3, Row 8 | — | `matches`, `sports`, `teams`, `venues` | **✗ NONE** | SRC-05, XDA-03 | **GAP / CONFLICT** |
| **FR-06.1** | เช็กอินสนามและ Scorekeeper PWA | 2 | `Differentiator` | NFR-01 | Row 9 | BRA-03 | `match_rosters`, `athletes`, `scorekeeper_assignments` | T04 | FRA-21 | NEEDS CLARIFICATION |
| **FR-06.2** | เช็กอินสนามและ Scorekeeper PWA | 1 | `A-F06` | NFR-01 | Row 9 | RULE-03, BRA-12 | `matches`, `match_entries`, `scorekeeper_assignments` | **✗ NONE** | FRA-04, FRA-06, FRA-22, XDA-03 | **GAP / CONFLICT** |
| **FR-06.3** | เช็กอินสนามและ Scorekeeper PWA | 2 | `NFR-02` | NFR-04 | Row 9 | RULE-04, BRA-16 | `matches`, `match_entries` | T10 | SRC-10, FRA-06, FRA-23, NFRA-06, XDA-02, XDA-05 | **GAP / CONFLICT** |
| **FR-07.1** | Real-Time Live & OBS Overlay | 2 | `B-F09` | NFR-02, NFR-06 | Row 3 | BRA-17 | `matches`, `match_entries` | T04 | SRC-10, FRA-06, FRA-24 | NEEDS CLARIFICATION |
| **FR-07.2** | Real-Time Live & OBS Overlay | 2 | `Differentiator` | NFR-02 | Row 3 | — | `matches`, `teams` | T04 | FRA-05, FRA-25, XDA-04 | NEEDS CLARIFICATION |
| **FR-08.1** | Bracket อันดับ เหรียญ และ E-Cert | 1 | `A-F07, B-F05` | NFR-04 | Row 9 | RULE-03, BRA-02, BRA-05 | `matches`, `match_entries`, `audit_logs` | T05, T07 | FRA-04, FRA-05, FRA-06, FRA-26, FRA-34, NFRA-10, BRA-02, BRA-15, XDA-01 | **GAP / CONFLICT** |
| **FR-08.2** | Bracket อันดับ เหรียญ และ E-Cert | 3 | `Tournament` | — | Row 3 | RULE-02, BRA-04 | `match_entries`, `divisions`, `entries` | **✗ NONE** | FRA-05, FRA-27, XDA-01, XDA-03 | **GAP / CONFLICT** |
| **FR-08.3** | Bracket อันดับ เหรียญ และ E-Cert | 1 | `A-F07, B-F06` | NFR-04 | Row 10 | RULE-02, BRA-06, BRA-09 | `placements` | T05 | FRA-04, FRA-05, FRA-06, FRA-28, NFRA-10, DBA-27, BRA-15 | **GAP / CONFLICT** |
| **FR-08.4** | Bracket อันดับ เหรียญ และ E-Cert | 3 | `Differentiator` | — | Row 10 | BRA-02 | `certificates`, `placements`, `athletes` | T05 | FRA-05, FRA-29, NFRA-10, DBA-08, XDA-01, XDA-05 | **GAP / CONFLICT** |
| **FR-09.1** | Fan Mode, PR Card และผู้พัฒนา | 2 | `B-F08` | NFR-01 | Row 3 | — | — (Client-only) | **✗ NONE** | FRA-30, XDA-03, XDA-08 | **GAP / CONFLICT** |
| **FR-09.2** | Fan Mode, PR Card และผู้พัฒนา | 3 | `Differentiator` | — | **✗ NONE** | — | `matches`, `match_entries`, `placements` | **✗ NONE** | FRA-06, FRA-31, RBA-13, XDA-03, XDA-04 | **GAP / CONFLICT** |
| **FR-09.3** | Fan Mode, PR Card และผู้พัฒนา | 1 | `A-F08, B-F07` | — | Row 3 | — | `events`, `matches` | **✗ NONE** | FRA-04, FRA-32, XDA-03 | **GAP / CONFLICT** |
| **FR-10.1** | ระบบแจ้งเตือนหลายช่องทาง | 3 | `B-F09` | — | **✗ NONE** | BRA-17 | `push_subscriptions`, `matches` | **✗ NONE** | SRC-07, SRC-10, FRA-04, FRA-33, BRA-13, BRA-17, XDA-03, XDA-04, XDA-05, XDA-08 | **GAP / CONFLICT** |
| **FR-11.1** | Audit Log และข้อพิพาทผลแข่ง | 3 | `Integrity` | NFR-04 | Row 11, Row 9 | RULE-03 | `audit_logs` | T07 | FRA-04, FRA-05, FRA-34, NFRA-06, XDA-01 | **GAP / CONFLICT** |
| **FR-11.2** | Audit Log และข้อพิพาทผลแข่ง | 3 | `Integrity` | — | Row 9, Row 11 | BRA-14 | `audit_logs` | **✗ NONE** | FRA-35, RBA-02, DBA-07, XDA-03, XDA-05 | **GAP / CONFLICT** |
| **FR-12.1** | Auth, Multi-Tenant RBAC & Export | 1 | `B-F03, A-D07` | NFR-03 | L1-L4 | RULE-01 | `users`, `refresh_tokens`, `event_memberships` | **✗ NONE** | FRA-04, FRA-36, XDA-03, XDA-07 | **GAP / CONFLICT** |
| **FR-12.2** | Auth, Multi-Tenant RBAC & Export | 3 | `B-F10` | — | Row 10 | — | `placements`, `matches`, `match_entries` | **✗ NONE** | FRA-05, FRA-37, XDA-03 | **GAP / CONFLICT** |

**สรุปสถานะ Traceability 32 FR:**
- **GAP / CONFLICT**: **26** ข้อ
- NEEDS CLARIFICATION: **6** ข้อ
- FR ที่มี Test Case อ้างถึง: **14 / 32** (43.8%) · ไม่มี Test Case: **18 / 32** (`FR-01.1, FR-02.1, FR-02.2, FR-02.3, FR-03.1, FR-03.2, FR-04.1, FR-05.1, FR-05.4, FR-06.2, FR-08.2, FR-09.1, FR-09.2, FR-09.3, FR-10.1, FR-11.2, FR-12.1, FR-12.2`)

## 2. Reverse Traceability: NFR → FR / Test Cases

| NFR ID | Category | Trace ในไฟล์ (`NFR!E`) | FR ที่เชื่อมโยง (Auditor Mapped) | Test Cases ที่อ้าง NFR นี้จริง | สถานะ Traceability |
|---|---|---|---|---|---|
| **NFR-01** | Usability & PWA | `A-D02, T03, T04` | FR-01.2, FR-02.3, FR-05.4, FR-06.1, FR-06.2, FR-09.1 | **✗ NONE** | ⚠️ ผิดเป้าหมาย (อ้าง T03 Auto-Scheduler) |
| **NFR-02** | Performance & Real-Time | `T04, WebSocket` | FR-01.2, FR-02.2, FR-02.3, FR-05.4, FR-07.1, FR-07.2 | **✗ NONE** | △ ไม่มี Load Test case ที่ระบุเกณฑ์ |
| **NFR-03** | Security & Tenant Isolation | `T06, T09, A-D07` | FR-01.1, FR-02.1, FR-04.2, FR-12.1 | T06 | ⚠️ ผิดเป้าหมาย (อ้าง T09 Auto-Contrast) |
| **NFR-04** | Offline Reliability & Integrity | `T05, T07, T10` | FR-06.3, FR-08.1, FR-08.3, FR-11.1 | T10 | ⚠️ FR-06.3 อ้าง NFR-02 ผิดแทนที่จะเป็น NFR-04 |
| **NFR-05** | Accessibility | `FR-01.3, B-F02` | FR-01.2, FR-01.3 | T09 | ⚠️ ทางเดียว (T09 อ้าง NFR-05 แต่ NFR-05 ไม่อ้าง T09) |
| **NFR-06** | Scalability & Multi-Tenancy | `Multi-Tenant` | FR-01.1, FR-07.1 | **✗ NONE** | ✗ ไม่มี Test Case และไม่อ้าง FR |
| **NFR-07** | Deployability (A-D04) | `T08, A-D04` | — (Platform) | T08 | ✓ สอดคล้องกับ T08 (แต่ A-D04 ไม่อยู่ในไฟล์) |

## 3. Reverse Traceability: Database Entity (20 Tables) → FR / RBAC / Rules

| # | Table | Related FRs | RBAC Guard / Role | Integrity Rules | Traceability Status |
|---:|---|---|---|---|---|
| 1 | `events` | FR-01.1, FR-01.2, FR-01.3, FR-09.3 | Row 4, 5 | RULE-01 | ✓ เชื่อมโยง |
| 2 | `users` | FR-12.1 (ขาด FR จัดการบัญชี GAP-01/02) | Row 11, L1 | (Platform) | ⚠️ ขาด FR/Rule ขัด |
| 3 | `event_memberships` | FR-01.1, FR-12.1 (ขาด FR จัดการสมาชิก GAP-01) | Row 11, L3 | RULE-01 | ⚠️ ขาด FR/Rule ขัด |
| 4 | `refresh_tokens` | FR-12.1 | L1 | (Platform) | ✓ เชื่อมโยง |
| 5 | `venues` | FR-05.1, FR-05.2, FR-05.4 | Row 3, 8 | RULE-01 | ✓ เชื่อมโยง |
| 6 | `sports` | FR-03.1, FR-04.2 (quota), FR-05.4 | Row 6 | RULE-01 | ✓ เชื่อมโยง |
| 7 | `divisions` | FR-03.2, FR-08.1, FR-08.2, FR-08.3 | Row 6 | RULE-01 (✗ ไม่มี event_id) | ⚠️ ขาด FR/Rule ขัด |
| 8 | `teams` | FR-04.1, FR-05.4, FR-07.2, FR-08.3 | Row 7 | RULE-01, RULE-02 | ✓ เชื่อมโยง |
| 9 | `athletes` | FR-04.2, FR-04.3, FR-06.1, FR-08.4 | Row 7 | RULE-01 | ✓ เชื่อมโยง |
| 10 | `entries` | FR-04.1, FR-05.3, FR-08.2 (ขาด FR จัดการ Entry/Seed GAP-08) | Row 7 (ขาด Seed/Group) | RULE-01 (✗ ไม่มี event_id) | ⚠️ ขาด FR/Rule ขัด |
| 11 | `matches` | FR-05.2, FR-05.3, FR-05.4, FR-06.2, FR-06.3, FR-07.1, FR-07.2, FR-08.1, FR-10.1 | Row 8, 9 | RULE-01 (✗), RULE-03, RULE-04 | ⚠️ ขาด FR/Rule ขัด |
| 12 | `match_entries` | FR-05.2, FR-06.2, FR-06.3, FR-07.1, FR-08.1, FR-08.2 | Row 9 | RULE-01 (✗), RULE-02, RULE-04 (✗ ไม่มี updated_at) | ⚠️ ขาด FR/Rule ขัด |
| 13 | `match_rosters` | FR-06.1 | Row 9 | RULE-01 (✗ ไม่มี event_id) | ⚠️ ขาด FR/Rule ขัด |
| 14 | `placements` | FR-08.3, FR-08.4, FR-09.2, FR-12.2 | Row 10 | RULE-01 (✗), RULE-02 | ⚠️ ขาด FR/Rule ขัด |
| 15 | `certificates` | FR-08.4 | Row 10 (⚠️ Guard conflict) | RULE-01 | ✓ เชื่อมโยง |
| 16 | `news` | FR-02.1, FR-02.2, FR-02.3 | Row 6 | RULE-01 | ✓ เชื่อมโยง |
| 17 | `media_assets` | FR-02.2, FR-02.3 | Row 6 | RULE-01 | ✓ เชื่อมโยง |
| 18 | `scorekeeper_assignments` | FR-06.1, FR-06.2 (ขาด FR มอบหมายกีฬา GAP-03) | L4 (ขาด FR มอบหมาย) | RULE-01 (✗ ไม่มี event_id) | ⚠️ ขาด FR/Rule ขัด |
| 19 | `audit_logs` | FR-08.1 (RULE-03), FR-11.1, FR-11.2 (ใช้แทน disputes ชั่วคราว) | Row 9, 11 | RULE-01, RULE-03 | ⚠️ ขาด FR/Rule ขัด |
| 20 | `push_subscriptions` | FR-10.1 | ✗ ไม่มีใน RBAC | RULE-01 | ⚠️ ขาด FR/Rule ขัด |

## 4. Reverse Traceability: Data Integrity Rules (RULE-01..04)

| Rule | ชื่อ | Ref ในไฟล์ | Affected Tables (ในไฟล์) | ความสอดคล้องจริง |
|---|---|---|---|---|
| **RULE-01** | Tenant Isolation | `NFR-03, T06` | ทุกตารางระดับ Tenant ยกเว้น users | ✗ CONFLICT (DBA-03): 7 ตารางลูกไม่มี `event_id` |
| **RULE-02** | Medal Tally & Standings Real-time Computation | `FR-08.3, NFR-04` | placements, match_entries, teams | ✓ CONFIRMED (DBA-27) |
| **RULE-03** | Bracket Lock & Anti-Tampering Rule | `FR-08.1, FR-11.1, T07` | matches, audit_logs | ⚠️ ISSUE (DBA-13, XDA-01): `audit_logs` ไม่มี `reason`, FR-11.1 อยู่ P3 |
| **RULE-04** | Offline Queue Idempotency | `FR-06.3, NFR-04, T10` | matches, match_entries | ✗ CONFLICT (DBA-09): ไม่มี `client_request_id` และ `match_entries.updated_at` |

## 5. Complete Finding Index (134 รายการ)

| Domain | จำนวน | CRITICAL | HIGH | MEDIUM | LOW | INFO | รายงานรายละเอียด |
|---|---:|---:|---:|---:|---:|---:|---|
| SRC — Source & Overview | 12 | 0 | 0 | 5 | 7 | 0 | [07_Cross_Domain_Consistency.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/07_Cross_Domain_Consistency.md) |
| FR — Functional Requirements | 37 | 0 | 15 | 13 | 8 | 1 | [02_FR_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/02_FR_Audit.md) |
| NFR — Non-Functional Requirements | 10 | 0 | 6 | 2 | 2 | 0 | [03_NFR_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/03_NFR_Audit.md) |
| RBAC — RBAC & Security | 20 | 1 | 6 | 10 | 2 | 1 | [04_RBAC_Security_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/04_RBAC_Security_Audit.md) |
| DB — Database Design | 29 | 1 | 10 | 12 | 5 | 1 | [05_Database_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/05_Database_Audit.md) |
| BR — Sports Business Rules | 18 | 1 | 8 | 8 | 0 | 1 | [06_Sports_Business_Rules_Audit.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/06_Sports_Business_Rules_Audit.md) |
| XD — Cross-Domain Consistency | 8 | 0 | 4 | 3 | 1 | 0 | [07_Cross_Domain_Consistency.md](file:///Users/mac/Desktop/versport-platform/audit/core-specification/07_Cross_Domain_Consistency.md) |
| **รวมทั้งหมด** | **134** | **3** | **49** | **53** | **25** | **4** | — |
