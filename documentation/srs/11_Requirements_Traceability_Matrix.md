# 11 — Requirements Traceability Matrix

> **โครงการ:** ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Document Type:** Software Requirements Specification (SRS) — **CONTROLLED WORKING DRAFT (`v0.1-DRAFT`)**
> **Section:** IEEE SRS Section 11: Full 9-Column Evidence-Backed Traceability · **วันที่จัดทำ:** 2026-12-07
> **SRS Gate Status:** **`NOT READY FOR SRS`** *(คงเดิมตาม `remediation/05_Re_Audit/07_SRS_Readiness_Assessment.md` — ไม่เปลี่ยนแปลง Gate)*
> **Governance Notice:** เอกสารฉบับนี้เป็น **WORKING DRAFT สำหรับการทบทวน** เท่านั้น ไม่ใช่ Approved SRS Baseline · ข้อกำหนดสถานะ `PROPOSED`, `PENDING BUSINESS DECISION`, `PENDING TECHNICAL DECISION`, `NEEDS EVIDENCE` และ `TBD` ยังไม่ได้รับการอนุมัติจาก Decision Owners · ห้ามนำไปถือเป็นข้อสรุปอย่างเป็นทางการ

---

## 11.0 Traceability Integrity Statement

- **ห้ามสร้างความสัมพันธ์ที่ไม่มีหลักฐาน (§4.11):** ทุกความเชื่อมโยงด้านล่างตรวจสอบจาก `remediation/04_Updated_Specification/06_Updated_Cross_Domain_Traceability.md`, `remediation/01_Master_Remediation_Tracker.md` และ `remediation/03_Decision_Register/`
- **External Source Limitation (`NEEDS EVIDENCE`):** การเชื่อมโยงย้อนกลับไปยังเอกสารภายนอก (`A-F*`, `B-F*`, `A-D*`, `C06`) ไม่อยู่ใน Workspace และคงสถานะ `NEEDS EVIDENCE` (`SRC-09`, `SRC-10`, `DEC-BIZ-019`)

## 11.1 Functional Requirements Traceability (43 FRs: 32 Original + 11 Proposed)

| Original FR/NFR | Updated Req ID | Business Rules | RBAC | Database Entities | Decisions | Audit Findings | Test Cases | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|
| `FR-01.1` (`FR!E4`) | `FR-01.1` (PENDING BUSINESS DECISION) | BR-001 | PERM-EVT-01 | `events`, `event_memberships` | `DEC-BIZ-010`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-04`, `FRA-07`, `SRC-11`, `XDA-03`, `XDA-05`, `XDA-07` | T11 | §10.1 `FR-01.1` |
| `FR-01.2` (`FR!E5`) | `FR-01.2` (PENDING BUSINESS DECISION) | — | PERM-EVT-02 | `events` | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-08`, `NFRA-04`, `RBA-05` | T01 | §10.1 `FR-01.2` |
| `FR-01.3` (`FR!E6`) | `FR-01.3` (PROPOSED) | — | — | `events`, `teams` | `DEC-BIZ-018` | `FRA-01`, `FRA-02`, `FRA-06`, `FRA-09`, `NFRA-07` | T09 | §10.1 `FR-01.3` |
| `FR-02.1` (`FR!E7`) | `FR-02.1` (PENDING BUSINESS DECISION) | — | PERM-CMS-01 | `news` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-10`, `NFRA-04`, `XDA-03` | T12 | §10.1 `FR-02.1` |
| `FR-02.2` (`FR!E8`) | `FR-02.2` (PENDING BUSINESS DECISION) | — | PERM-CMS-01 | `news`, `media_assets` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-11`, `SRC-05` | T13 | §10.1 `FR-02.2` |
| `FR-02.3` (`FR!E9`) | `FR-02.3` (PROPOSED) | — | PERM-PUB-01 | `news`, `media_assets` | — | `FRA-01`, `FRA-02`, `FRA-12` | T14 | §10.1 `FR-02.3` |
| `FR-03.1` (`FR!E10`) | `FR-03.1` (PENDING BUSINESS DECISION) | — | PERM-CMS-01 | `sports`, `venues` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-13`, `XDA-03` | T15 | §10.1 `FR-03.1` |
| `FR-03.2` (`FR!E11`) | `FR-03.2` (PENDING BUSINESS DECISION) | BR-002, BR-003 | PERM-CMS-01 | `divisions` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-06`, `BRA-08`, `BRA-11`, `BRA-15`, `DBA-11`, `DBA-12`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-14`, `FRA-27`, `XDA-01`, `XDA-05` | T16 | §10.1 `FR-03.2` |
| `FR-04.1` (`FR!E12`) | `FR-04.1` (PENDING BUSINESS DECISION) | — | PERM-TEAM-01 | `teams`, `entries` | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` | `FRA-01`, `FRA-02`, `FRA-05`, `FRA-06`, `FRA-15`, `SRC-12`, `XDA-03` | T17 | §10.1 `FR-04.1` |
| `FR-04.2` (`FR!E13`) | `FR-04.2` (PENDING BUSINESS DECISION) | BR-005 | PERM-ATH-01 | `athletes`, `entry_athletes` | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` | `BRA-10`, `DBA-08`, `DBA-14`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-16`, `XDA-05` | T02 | §10.1 `FR-04.2` |
| `FR-04.3` (`FR!E14`) | `FR-04.3` (PENDING BUSINESS DECISION) | — | PERM-EID-01 | `athletes` | `DEC-BIZ-012`, `DEC-SEC-005` | `FRA-01`, `FRA-02`, `FRA-05`, `FRA-17` | T02 | §10.1 `FR-04.3` |
| `FR-05.1` (`FR!E15`) | `FR-05.1` (PENDING BUSINESS DECISION) | — | PERM-SCH-01 | `venues` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-18`, `SRC-06`, `XDA-03`, `XDA-04` | T18 | §10.1 `FR-05.1` |
| `FR-05.2` (`FR!E16`) | `FR-05.2` (PENDING BUSINESS DECISION) | BR-006 | PERM-SCH-01 | `matches`, `venues` | `DEC-BIZ-006`, `DEC-BIZ-012` | `BRA-13`, `DBA-10`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-19`, `XDA-05` | T03a | §10.1 `FR-05.2` |
| `FR-05.3` (`FR!E17`) | `FR-05.3` (PENDING BUSINESS DECISION) | BR-004 | PERM-SCH-01 | `matches`, `entries`, `venues` | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-07`, `BRA-13`, `DBA-10`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-06`, `FRA-20`, `XDA-01`, `XDA-05` | T03b | §10.1 `FR-05.3` |
| `FR-05.4` (`FR!E18`) | `FR-05.4` (PROPOSED) | — | PERM-PUB-01 | `matches`, `sports`, `teams`, `venues` | `DEC-BIZ-015` | `FRA-01`, `FRA-02`, `SRC-05`, `XDA-03` | T19 | §10.1 `FR-05.4` |
| `FR-06.1` (`FR!E19`) | `FR-06.1` (PENDING BUSINESS DECISION) | — | PERM-MAT-01 | `match_rosters`, `athletes`, `entry_athletes` | `DEC-BIZ-004`, `DEC-BIZ-005` | `BRA-03`, `FRA-01`, `FRA-02`, `FRA-21` | T04 | §10.1 `FR-06.1` |
| `FR-06.2` (`FR!E20`) | `FR-06.2` (PENDING BUSINESS DECISION) | RULE-03, BR-002 | PERM-MAT-02 | `matches`, `match_entries` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` | `BRA-03`, `BRA-12`, `DBA-12`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-06`, `FRA-22`, `RBA-10`, `RBA-12`, `XDA-03` | T04, T20 | §10.1 `FR-06.2` |
| `FR-06.3` (`FR!E21`) | `FR-06.3` (PENDING TECHNICAL DECISION) | RULE-04 | PERM-MAT-02 | `matches`, `match_entries`, `idempotency_keys` | `DEC-BIZ-019`, `DEC-TECH-003` | `DBA-09`, `FRA-01`, `FRA-02`, `FRA-06`, `FRA-23`, `SRC-10`, `XDA-02`, `XDA-05` | T10 | §10.1 `FR-06.3` |
| `FR-07.1` (`FR!E22`) | `FR-07.1` (PENDING BUSINESS DECISION) | — | PERM-PUB-01 | `matches`, `match_entries` | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` | `BRA-17`, `FRA-01`, `FRA-02`, `FRA-06`, `FRA-24`, `SRC-10` | T04 | §10.1 `FR-07.1` |
| `FR-07.2` (`FR!E23`) | `FR-07.2` (PENDING BUSINESS DECISION) | — | PERM-OBS-01 | `matches`, `teams` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` | `FRA-01`, `FRA-02`, `FRA-25`, `RBA-13`, `XDA-04` | T04 | §10.1 `FR-07.2` |
| `FR-08.1` (`FR!E24`) | `FR-08.1` (PENDING BUSINESS DECISION) | RULE-03, BR-007 | PERM-MAT-03 | `matches`, `audit_logs` | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-02`, `BRA-05`, `BRA-15`, `BRA-17`, `DBA-11`, `DBA-13`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-26`, `XDA-01`, `XDA-05` | T05a, T07 | §10.1 `FR-08.1` |
| `FR-08.2` (`FR!E25`) | `FR-08.2` (PENDING BUSINESS DECISION) | RULE-02, BR-003 | — | `match_entries`, `divisions`, `entries` | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-04`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-27`, `XDA-01`, `XDA-03` | T21 | §10.1 `FR-08.2` |
| `FR-08.3` (`FR!E26`) | `FR-08.3` (PENDING BUSINESS DECISION) | RULE-02, BR-004 | PERM-PLC-01 | `placements`, `teams` | `DEC-BIZ-004`, `DEC-BIZ-012` | `BRA-06`, `BRA-09`, `BRA-15`, `DBA-27`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-28` | T05a | §10.1 `FR-08.3` |
| `FR-08.4` (`FR!E27`) | `FR-08.4` (PENDING BUSINESS DECISION) | — | PERM-PLC-01, PERM-CRT-01, PERM-CRT-02 | `certificates`, `placements`, `entry_athletes` | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` | `DBA-08`, `DBA-16`, `FRA-01`, `FRA-02`, `FRA-05`, `FRA-29`, `RBA-03`, `RBA-07`, `XDA-01`, `XDA-05` | T05b | §10.1 `FR-08.4` |
| `FR-09.1` (`FR!E28`) | `FR-09.1` (CONFIRMED) | — | PERM-PUB-01 | — (Client) | `DEC-BIZ-013`, `DEC-BIZ-015` | `FRA-01`, `FRA-02`, `FRA-30`, `SRC-06`, `XDA-03`, `XDA-08` | T22 | §10.1 `FR-09.1` |
| `FR-09.2` (`FR!E29`) | `FR-09.2` (PENDING BUSINESS DECISION) | — | PERM-PUB-01, PERM-CMS-01 | `matches`, `placements` | `DEC-BIZ-012`, `DEC-BIZ-013` | `FRA-01`, `FRA-02`, `FRA-06`, `FRA-31`, `RBA-13`, `XDA-04` | T23 | §10.1 `FR-09.2` |
| `FR-09.3` (`FR!E30`) | `FR-09.3` (PENDING BUSINESS DECISION) | — | PERM-PUB-01 | `events`, `matches` | `DEC-BIZ-013` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-32` | T24 | §10.1 `FR-09.3` |
| `FR-10.1` (`FR!E31`) | `FR-10.1` (PENDING TECHNICAL DECISION) | — | — | `push_subscriptions`, `notification_logs`, `matches` | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` | `BRA-13`, `BRA-17`, `DBA-15`, `FRA-01`, `FRA-02`, `FRA-04`, `FRA-33`, `SRC-07`, `SRC-10`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-08` | T25 | §10.1 `FR-10.1` |
| `FR-11.1` (`FR!E32`) | `FR-11.1` (PENDING BUSINESS DECISION) | RULE-03 | PERM-AUD-01 | `audit_logs` | `DEC-BIZ-012`, `DEC-BIZ-015` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-05`, `FRA-34`, `XDA-01` | T07 | §10.1 `FR-11.1` |
| `FR-11.2` (`FR!E33`) | `FR-11.2` (PENDING BUSINESS DECISION) | BR-008 | PERM-DSP-01 | `disputes`, `dispute_attachments` | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` | `BRA-02`, `BRA-14`, `DBA-07`, `FRA-01`, `FRA-02`, `FRA-35`, `RBA-02`, `XDA-03`, `XDA-05` | T26 | §10.1 `FR-11.2` |
| `FR-12.1` (`FR!E34`) | `FR-12.1` (PENDING BUSINESS DECISION) | RULE-01 | PERM-ACC-01 | `users`, `refresh_tokens`, `event_memberships` | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` | `FRA-01`, `FRA-02`, `FRA-04`, `FRA-36`, `RBA-04`, `RBA-09`, `RBA-17`, `XDA-03`, `XDA-07` | T06 | §10.1 `FR-12.1` |
| `FR-12.2` (`FR!E35`) | `FR-12.2` (PENDING BUSINESS DECISION) | — | PERM-PLC-01 | `placements`, `matches`, `match_entries` | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-05`, `FRA-37`, `RBA-13` | T27 | §10.1 `FR-12.2` |
| *(New — Gap)* | `FR-13.1` (PENDING BUSINESS DECISION) | — | PERM-ACC-02, PERM-ACC-03 | `users`, `event_memberships` | `DEC-SEC-001` | `GAP-01`, `RBA-08` | T06 | §10.1 `FR-13.1` |
| *(New — Gap)* | `FR-13.2` (PENDING BUSINESS DECISION) | — | PERM-ACC-01 | `users`, `refresh_tokens` | `DEC-SEC-004` | `FRA-36`, `GAP-02`, `RBA-04` | T06 | §10.1 `FR-13.2` |
| *(New — Gap)* | `FR-13.3` (PROPOSED) | — | PERM-ACC-02 | `scorekeeper_assignments`, `sports` | — | `GAP-03`, `RBA-14` | T06 | §10.1 `FR-13.3` |
| *(New — Gap)* | `FR-13.4` (PENDING BUSINESS DECISION) | — | PERM-EVT-01 | `events` | `DEC-BIZ-010` | `BRA-18`, `GAP-05`, `RBA-15` | T11 | §10.1 `FR-13.4` |
| *(New — Gap)* | `FR-14.1` (PENDING BUSINESS DECISION) | — | PERM-ATH-01, PERM-ATH-02 | `events`, `athletes` | `DEC-BIZ-005` | `FRA-16`, `GAP-06`, `GAP-07` | T02 | §10.1 `FR-14.1` |
| *(New — Gap)* | `FR-14.2` (PENDING BUSINESS DECISION) | — | PERM-TEAM-01 | `entries`, `matches` | `DEC-BIZ-004`, `DEC-BIZ-015` | `GAP-08`, `GAP-17`, `XDA-01` | T03a, T05a | §10.1 `FR-14.2` |
| *(New — Gap)* | `FR-15.1` (PENDING BUSINESS DECISION) | BR-007 | PERM-MAT-02, PERM-MAT-03 | `matches`, `match_entries` | `DEC-BIZ-007`, `DEC-BIZ-008` | `BRA-02`, `GAP-11` | T04, T07 | §10.1 `FR-15.1` |
| *(New — Gap)* | `FR-15.2` (PENDING BUSINESS DECISION) | BR-004 | PERM-SCH-01, PERM-MAT-03 | `matches`, `match_entries`, `entries` | `DEC-BIZ-004`, `DEC-BIZ-006` | `BRA-03`, `GAP-12`, `GAP-13`, `GAP-14` | T28 | §10.1 `FR-15.2` |
| *(New — Gap)* | `FR-15.3` (PENDING BUSINESS DECISION) | BR-008 | PERM-DSP-02 | `disputes`, `audit_logs` | `DEC-BIZ-011` | `DBA-07`, `FRA-35`, `GAP-23` | T26 | §10.1 `FR-15.3` |
| *(New — Gap)* | `FR-15.4` (PENDING BUSINESS DECISION) | — | PERM-PLC-01, PERM-CRT-02 | `certificates` | `DEC-BIZ-014`, `DEC-SEC-005` | `DBA-16`, `FRA-29`, `GAP-24` | T05b | §10.1 `FR-15.4` |
| *(New — Gap)* | `FR-16.1` (PENDING BUSINESS DECISION) | — | PERM-PLT-01 | `events`, `matches`, `athletes` | `DEC-BIZ-013` | `GAP-26`, `XDA-04` | T29 | §10.1 `FR-16.1` |

## 11.2 Non-Functional Requirements Traceability (14 NFRs: 7 Original + 7 Proposed)

| Original NFR | Updated NFR ID | Business Rules | RBAC | Database Entities | Decisions | Audit Findings | Test Cases | Acceptance Criteria |
|---|---|---|---|---|---|---|---|---|
| `NFR-01` (`NFR!C3`) | `NFR-01` | — | `PERM-PUB-01`, `PERM-MAT-02` | — | `DEC-BIZ-018` | `NFRA-01`, `NFRA-03`, `XDA-02` | `T04` | §10.5 `NFR-01` |
| `NFR-02` (`NFR!C4`) | `NFR-02` | — | — | `matches`, `media_assets` | `DEC-BIZ-016`, `DEC-TECH-002` | `NFRA-01`, `NFRA-04` | `T04`, `T30` | §10.5 `NFR-02` |
| `NFR-03` (`NFR!C5`) | `NFR-03` | `RULE-01` | `L1..L4.5`, All `PERM-*` | `users`, `refresh_tokens`, `event_memberships` | `DEC-SEC-001..006`, `DEC-TECH-001` | `NFRA-05`, `RBA-17`, `XDA-02` | `T06` | §10.2 / §10.5 `NFR-03` |
| `NFR-04` (`NFR!C6`) | `NFR-04` | `RULE-02..04`, `BR-007` | `PERM-MAT-02/03` | `matches`, `match_entries`, `idempotency_keys`, `audit_logs` | `DEC-TECH-003`, `DEC-BIZ-009` | `NFRA-06`, `DBA-09` | `T05a`, `T07`, `T10` | §10.3 / §10.5 `NFR-04` |
| `NFR-05` (`NFR!C7`) | `NFR-05` | — | `PERM-EVT-02` | `events`, `teams` | `DEC-BIZ-018` | `NFRA-07`, `FRA-09`, `XDA-02` | `T09` | §10.5 `NFR-05` |
| `NFR-06` (`NFR!C8`) | `NFR-06` | `RULE-01` | — | All 25 Tables | `DEC-BIZ-016` | `NFRA-08` | `T30` | §10.5 `NFR-06` |
| `NFR-07` (`NFR!C9`) | `NFR-07` | — | — | All 25 Tables | `DEC-BIZ-019` *(A-D04)* | `NFRA-09` *(OPEN Gap)*, `SRC-09` | `T08` | §10.5 `NFR-07` |
| *(New — `GAP-31`)* | `NFR-08` | — | — | — | `DEC-BIZ-017` | `NFRA-02` | `T30` | §10.5 `NFR-08` |
| *(Split `NFR-04`)* | `NFR-09` | — | — | All 25 Tables | `DEC-BIZ-017` | `NFRA-06` | `T30` | §10.5 `NFR-09` |
| *(New — `GAP-27`)* | `NFR-10` | `BR-005` | `PERM-CRT-02` | `athletes`, `certificates`, `media_assets` | `DEC-BIZ-014` | `NFRA-02`, `RBA-16`, `DBA-25` | `T05b`, `T30` | §10.5 `NFR-10` |
| *(New — `GAP-33`)* | `NFR-11` | — | — | `audit_logs` | `DEC-TECH-006` | `NFRA-02` | `T30` | §10.5 `NFR-11` |
| *(New — `GAP-34`)* | `NFR-12` | — | — | — | `DEC-BIZ-018`, `DEC-TECH-004` | `NFRA-02` | `T04`, `T10` | §10.5 `NFR-12` |
| *(New — `GAP-35`)* | `NFR-13` | — | — | — | `DEC-TECH-006` | `NFRA-02` | CI Gate | §10.5 `NFR-13` |
| *(New — `GAP-37/38`)* | `NFR-14` | — | — | `push_subscriptions`, `notification_logs` | `DEC-TECH-004`, `DEC-BIZ-018` | `SRC-07`, `FRA-33` | `T25` | §10.5 `NFR-14` |

## 11.3 SRS-Specific Requirements Traceability (48 New SRS IDs: `SRS-IF-*`, `SRS-AUTH*`, `SRS-DATA-*`, `SRS-ERR-*`)

| SRS Req Group | Count | Source Basis | Business Rules / RBAC / DB | Decisions | Audit Findings | Tests | AC Ref |
|---|---:|---|---|---|---|---|---|
| `SRS-IF-UI-01..05` | 5 | `FR-01..09`, `NFR-01/05` | `PERM-PUB-01`, `PERM-OBS-01`, `PERM-CRT-02` | `DEC-BIZ-012/014/018`, `DEC-SEC-005` | `NFRA-03`, `FRA-25`, `RBA-07/16` | `T01`, `T04`, `T05b`, `T09`, `T18` | §04 & §10 |
| `SRS-IF-SW-01..04` | 4 | `Overview!C26:F29`, `NFR-04` | `RULE-01`, `RULE-02`, PostgreSQL/Redis/S3 | `DEC-TECH-001/002`, `DEC-DB-001`, `DEC-BIZ-014/018` | `SRC-08`, `DBA-03`, `FRA-31` | `T04`, `T05b`, `T06`, `T27` | §04 & §10 |
| `SRS-IF-API-01..05` | 5 | `FR-06/12`, `RULE-01/04`, `RBA-17` | `L1..L4.5`, `idempotency_keys` | `DEC-DB-001`, `DEC-SEC-003/004/006`, `DEC-TECH-003/006` | `DBA-03/09`, `XDA-06`, `RBA-17` | `T06`, `T10` | §04 & §10 |
| `SRS-IF-COM-01..03` | 3 | `FR-06.3/07.1`, `NFR-02/03/04/06` | `RULE-04`, WebSocket/SSE, IndexedDB | `DEC-TECH-002/003`, `DEC-BIZ-016` | `FRA-23/24`, `NFRA-04/08` | `T04`, `T10`, `T30` | §04 & §10 |
| `SRS-IF-INT-01..04` | 4 | `FR-05.1/10.1/13.1/13.2` | `push_subscriptions`, `notification_logs`, `venues` | `DEC-TECH-004`, `DEC-SEC-001/004`, `DEC-BIZ-015` | `SRC-06/07`, `FRA-33`, `DBA-15`, `RBA-08` | `T06`, `T18`, `T25` | §04 & §10 |
| `SRS-AUTH-01..04` | 4 | `FR-12.1/13.2`, `NFR-03`, `RBAC!C16` | `users`, `refresh_tokens`, L1 | `DEC-SEC-003/004/005`, `DEC-TECH-001` | `FRA-36`, `RBA-09/17/18`, `DBA-24` | `T04`, `T05b`, `T06` | §06 & §10.2 |
| `SRS-AUTHZ-01..05` | 5 | `RBAC!A3:D20`, `RULE-01` | `L2..L4.5`, 23 `PERM-*`, `event_memberships` | `DEC-SEC-001/002/006`, `DEC-DB-001`, `DEC-BIZ-005/010` | `RBA-01..08`, `RBA-15`, `DBA-03`, `XDA-06` | `T02`, `T06`, `T11`, `T26` | §06 & §10.2 |
| `SRS-DATA-01..06` | 6 | `Database!A4:F30`, `NFR-07/10` | `RULE-01..04`, All 25 Tables | `DEC-DB-001..005`, `DEC-BIZ-014`, `DEC-TECH-005` | `DBA-01..29`, `NFRA-09` | `T02`, `T06`, `T07`, `T08`, `T30` | §07 & §10.3 |
| `SRS-ERR-01..12` | 12 | Audit `06_...` (15 Edge Cases), `NFR-04` | `RULE-01/03/04`, `BR-006/007`, ACID | `DEC-DB-001/003`, `DEC-SEC-001/003/004/006`, `DEC-BIZ-002/006/007/009/017`, `DEC-TECH-002/003/004/005` | `DBA-02/03/05/09`, `RBA-08/09/17`, `BRA-02/16`, `FRA-16/19/23` | `T02`, `T03a`, `T04`, `T05a`, `T06`, `T07`, `T10`, `T25`, `T30` | §09 & §10 |
