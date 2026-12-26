# 10 — ตารางตรวจสอบย้อนกลับข้อกำหนด (Requirements Traceability Matrix · เวอร์ชัน 1.1.0)

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **เวอร์ชันเอกสาร:** **`v1.1.0-RC`** *(ปรับปรุงจาก `v1.0.0` ภายใต้คำขอเปลี่ยนแปลง `CR-001`)*
> **สถานะเอกสาร:** **`PENDING APPROVAL (CR-001)`** *(รอลงนามรับรอง `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` · ชุด `SRS_BASELINE/` v1.0.0 เดิมยังคงถูกแช่แข็งไม่ถูกแก้ไขทับ)*
> **ชุดเทคโนโลยีมาตรฐาน (`CR-001`):** **Backend: `NestJS` (Node.js 20 LTS / TypeScript) · Frontend: `Next.js 14+` (React 18+ / TypeScript / PWA)**
> **ผู้จัดทำ:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **วันที่จัดทำ:** `2026-12-07`

---

> FR-ACA-01 ถึง FR-ACA-04 เชื่อมกับ AC-ACA-01 ถึง AC-ACA-04 ผ่านข้อกำหนดที่อ้างอิงใน CR ดู [CR-002 การแข่งขันทักษะวิชาการ](../00_Change_Control/CR-002_Academic_Competitions.md)

## 10.1 ตารางตรวจสอบย้อนกลับข้อกำหนดเชิงหน้าที่ (43 ข้อ)


| รหัสเดิม / แหล่งอ้างอิง | รหัสข้อกำหนดและสถานะ | รหัสแก้ไข | กฎธุรกิจ | สิทธิ์ RBAC | ตารางฐานข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---|---|---|---|---|---|---|---|---|
| `FR-01.1` (`FR!E4` · Ext Ref `A-F01` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-01.1` (**`APPROVED`**) | `CHG-001` | `BR-001` | `PERM-EVT-01` | `events`, `event_memberships` | `DEC-BIZ-010`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-04`, `FRA-07`, `SRC-11`, `XDA-03`, `XDA-05`, `XDA-07` | `AC-FR-01` | `T11` |
| `FR-01.2` (`FR!E5` · Ext Ref `A-F01` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-01.2` (**`APPROVED`**) | `CHG-002` | — | `PERM-EVT-02` | `events` | `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-SEC-004` | `FRA-04`, `FRA-08`, `NFRA-04`, `RBA-05` | `AC-FR-02` | `T01` |
| `FR-01.3` (`FR!E6` · Ext Ref `NFR-05` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-01.3` (**`APPROVED`**) | `CHG-003` | — | — | `events`, `teams` | `DEC-BIZ-018` | `FRA-06`, `FRA-09`, `NFRA-07` | `AC-FR-03` | `T09` |
| `FR-02.1` (`FR!E7` · Ext Ref `A-F02` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-02.1` (**`APPROVED`**) | `CHG-004` | — | `PERM-CMS-01` | `news` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-016`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-10`, `NFRA-04`, `XDA-03` | `AC-FR-04` | `T12` |
| `FR-02.2` (`FR!E8` · Ext Ref `CMS` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-02.2` (**`APPROVED`**) | `CHG-005` | — | `PERM-CMS-01` | `news`, `media_assets` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-014`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-11`, `SRC-05` | `AC-FR-05` | `T13` |
| `FR-02.3` (`FR!E9` · Ext Ref `A-F02` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-02.3` (**`APPROVED`**) | `CHG-006` | — | `PERM-PUB-01` | `news`, `media_assets` | — | `FRA-12` | `AC-FR-06` | `T14` |
| `FR-03.1` (`FR!E10` · Ext Ref `A-F03` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-03.1` (**`APPROVED`**) | `CHG-007` | — | `PERM-CMS-01` | `venues`, `sports` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-DB-003`, `DEC-SEC-004` | `FRA-04`, `FRA-05`, `FRA-13`, `XDA-03` | `AC-FR-07` | `T15` |
| `FR-03.2` (`FR!E11` · Ext Ref `A-F03, A-F07` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-03.2` (**`APPROVED`**) | `CHG-008` | `BR-002`, `BR-003` | `PERM-CMS-01` | `divisions` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-003`, `DEC-BIZ-004`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-06`, `BRA-08`, `BRA-11`, `BRA-15`, `DBA-11`, `DBA-12`, `FRA-05`, `FRA-14`, `FRA-27`, `XDA-01`, `XDA-05` | `AC-FR-08` | `T16` |
| `FR-04.1` (`FR!E12` · Ext Ref `A-F04` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-04.1` (**`APPROVED`**) | `CHG-009` | — | `PERM-TEAM-01` | `teams`, `entries` | `DEC-BIZ-001`, `DEC-BIZ-012`, `DEC-BIZ-016` | `FRA-05`, `FRA-06`, `FRA-15`, `SRC-12`, `XDA-03` | `AC-FR-09` | `T17` |
| `FR-04.2` (`FR!E13` · Ext Ref `B-Scope` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-04.2` (**`APPROVED`**) | `CHG-010` | `BR-005` | `PERM-ATH-01` | `athletes`, `entry_athletes` | `DEC-BIZ-005`, `DEC-BIZ-014`, `DEC-DB-004`, `DEC-SEC-004` | `BRA-10`, `DBA-08`, `DBA-14`, `FRA-04`, `FRA-16`, `XDA-05` | `AC-FR-10` | `T02` |
| `FR-04.3` (`FR!E14` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-04.3` (**`APPROVED`**) | `CHG-011` | — | `PERM-EID-01` | `athletes` | `DEC-BIZ-012`, `DEC-SEC-005` | `FRA-05`, `FRA-17` | `AC-FR-11` | `T02` |
| `FR-05.1` (`FR!E15` · Ext Ref `A-F05` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.1` (**`APPROVED`**) | `CHG-012` | — | `PERM-SCH-01` | `venues` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-BIZ-015`, `DEC-SEC-005` | `FRA-04`, `FRA-05`, `FRA-06`, `FRA-18`, `SRC-06`, `XDA-03`, `XDA-04` | `AC-FR-12` | `T18` |
| `FR-05.2` (`FR!E16` · Ext Ref `A-F05, B-F04` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.2` (**`APPROVED`**) | `CHG-013` | `BR-006` | `PERM-SCH-01` | `venues`, `matches` | `DEC-BIZ-006`, `DEC-BIZ-012` | `BRA-13`, `DBA-10`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-19`, `XDA-05` | `AC-FR-13` | `T03a` |
| `FR-05.3` (`FR!E17` · Ext Ref `C06` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.3` (**`APPROVED`**) | `CHG-014` | `BR-004` | `PERM-SCH-01` | `venues`, `entries`, `matches` | `DEC-BIZ-004`, `DEC-BIZ-006`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-07`, `BRA-13`, `DBA-10`, `FRA-05`, `FRA-06`, `FRA-20`, `XDA-01`, `XDA-05` | `AC-FR-14` | `T03b` |
| `FR-05.4` (`FR!E18` · Ext Ref `B-F01` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-05.4` (**`APPROVED`**) | `CHG-015` | — | `PERM-PUB-01` | `venues`, `sports`, `teams`, `matches` | `DEC-BIZ-015` | `SRC-05`, `XDA-03` | `AC-FR-15` | `T19` |
| `FR-06.1` (`FR!E19` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-06.1` (**`APPROVED`**) | `CHG-016` | — | `PERM-MAT-01` | `athletes`, `match_rosters`, `entry_athletes` | `DEC-BIZ-004`, `DEC-BIZ-005` | `BRA-03`, `FRA-21` | `AC-FR-16` | `T04` |
| `FR-06.2` (`FR!E20` · Ext Ref `A-F06` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-06.2` (**`APPROVED`**) | `CHG-017` | `BR-002`, `RULE-03` | `PERM-MAT-02` | `matches`, `match_entries` | `DEC-BIZ-001`, `DEC-BIZ-002`, `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-008`, `DEC-BIZ-010` | `BRA-03`, `BRA-12`, `DBA-12`, `FRA-04`, `FRA-06`, `FRA-22`, `RBA-10`, `RBA-12`, `XDA-03` | `AC-FR-17` | `T04`, `T20` |
| `FR-06.3` (`FR!E21` · Ext Ref `NFR-02` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-06.3` (**`APPROVED`**) | `CHG-018` | `RULE-04` | `PERM-MAT-02` | `matches`, `match_entries`, `idempotency_keys` | `DEC-BIZ-019`, `DEC-TECH-003` | `DBA-09`, `FRA-06`, `FRA-23`, `SRC-10`, `XDA-02`, `XDA-05` | `AC-FR-18` | `T10` |
| `FR-07.1` (`FR!E22` · Ext Ref `B-F09` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-07.1` (**`APPROVED`**) | `CHG-019` | — | `PERM-PUB-01` | `matches`, `match_entries` | `DEC-BIZ-007`, `DEC-BIZ-019`, `DEC-TECH-002` | `BRA-17`, `FRA-06`, `FRA-24`, `SRC-10` | `AC-FR-19` | `T04` |
| `FR-07.2` (`FR!E23` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-07.2` (**`APPROVED`**) | `CHG-020` | — | `PERM-OBS-01` | `teams`, `matches` | `DEC-BIZ-012`, `DEC-BIZ-013`, `DEC-SEC-005`, `DEC-TECH-002` | `FRA-25`, `RBA-13`, `XDA-04` | `AC-FR-20` | `T04` |
| `FR-08.1` (`FR!E24` · Ext Ref `A-F07, B-F05` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.1` (**`APPROVED`**) | `CHG-021` | `BR-007`, `RULE-03` | `PERM-MAT-03` | `matches`, `audit_logs` | `DEC-BIZ-004`, `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-02`, `BRA-05`, `BRA-15`, `BRA-17`, `DBA-11`, `DBA-13`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-26`, `XDA-01`, `XDA-05` | `AC-FR-21` | `T05a`, `T07` |
| `FR-08.2` (`FR!E25` · Ext Ref `Tournament` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.2` (**`APPROVED`**) | `CHG-022` | `BR-003`, `RULE-02` | — | `divisions`, `entries`, `match_entries` | `DEC-BIZ-003`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-04`, `FRA-05`, `FRA-27`, `XDA-01`, `XDA-03` | `AC-FR-22` | `T21` |
| `FR-08.3` (`FR!E26` · Ext Ref `A-F07, B-F06` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.3` (**`APPROVED`**) | `CHG-023` | `BR-004`, `RULE-02` | `PERM-PLC-01` | `teams`, `placements` | `DEC-BIZ-004`, `DEC-BIZ-012` | `BRA-06`, `BRA-09`, `BRA-15`, `DBA-27`, `FRA-04`, `FRA-05`, `FRA-06`, `FRA-28` | `AC-FR-23` | `T05a` |
| `FR-08.4` (`FR!E27` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-08.4` (**`APPROVED`**) | `CHG-024` | — | `PERM-CRT-01`, `PERM-CRT-02`, `PERM-PLC-01` | `placements`, `certificates`, `entry_athletes` | `DEC-BIZ-009`, `DEC-BIZ-012`, `DEC-BIZ-014`, `DEC-BIZ-015`, `DEC-SEC-005` | `DBA-08`, `DBA-16`, `FRA-05`, `FRA-29`, `RBA-03`, `RBA-07`, `XDA-01`, `XDA-05` | `AC-FR-24` | `T05b` |
| `FR-09.1` (`FR!E28` · Ext Ref `B-F08` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-09.1` (**`APPROVED`**) | `CHG-025` | — | `PERM-PUB-01` | — (Client) | `DEC-BIZ-013`, `DEC-BIZ-015` | `FRA-30`, `SRC-06`, `XDA-03`, `XDA-08` | `AC-FR-25` | `T22` |
| `FR-09.2` (`FR!E29` · Ext Ref `Differentiator` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-09.2` (**`APPROVED`**) | `CHG-026` | — | `PERM-CMS-01`, `PERM-PUB-01` | `matches`, `placements` | `DEC-BIZ-012`, `DEC-BIZ-013` | `FRA-06`, `FRA-31`, `RBA-13`, `XDA-04` | `AC-FR-26` | `T23` |
| `FR-09.3` (`FR!E30` · Ext Ref `A-F08, B-F07` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-09.3` (**`APPROVED`**) | `CHG-027` | — | `PERM-PUB-01` | `events`, `matches` | `DEC-BIZ-013` | `FRA-04`, `FRA-32` | `AC-FR-27` | `T24` |
| `FR-10.1` (`FR!E31` · Ext Ref `B-F09` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-10.1` (**`APPROVED`**) | `CHG-028` | — | — | `matches`, `push_subscriptions`, `notification_logs` | `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-013`, `DEC-BIZ-019`, `DEC-TECH-004` | `BRA-13`, `BRA-17`, `DBA-15`, `FRA-04`, `FRA-33`, `SRC-07`, `SRC-10`, `XDA-03`, `XDA-04`, `XDA-05`, `XDA-08` | `AC-FR-28` | `T25` |
| `FR-11.1` (`FR!E32` · Ext Ref `Integrity` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-11.1` (**`APPROVED`**) | `CHG-029` | `RULE-03` | `PERM-AUD-01` | `audit_logs` | `DEC-BIZ-012`, `DEC-BIZ-015` | `FRA-04`, `FRA-05`, `FRA-34`, `XDA-01` | `AC-FR-29` | `T07` |
| `FR-11.2` (`FR!E33` · Ext Ref `Integrity` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-11.2` (**`APPROVED`**) | `CHG-030` | `BR-008` | `PERM-DSP-01` | `disputes`, `dispute_attachments` | `DEC-BIZ-007`, `DEC-BIZ-009`, `DEC-BIZ-011` | `BRA-02`, `BRA-14`, `DBA-07`, `FRA-35`, `RBA-02`, `XDA-03`, `XDA-05` | `AC-FR-30` | `T26` |
| `FR-12.1` (`FR!E34` · Ext Ref `B-F03, A-D07` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-12.1` (**`APPROVED`**) | `CHG-031` | `RULE-01` | `PERM-ACC-01` | `users`, `event_memberships`, `refresh_tokens` | `DEC-SEC-001`, `DEC-SEC-003`, `DEC-SEC-004` | `FRA-04`, `FRA-36`, `RBA-04`, `RBA-09`, `RBA-17`, `XDA-03`, `XDA-07` | `AC-FR-31` | `T06` |
| `FR-12.2` (`FR!E35` · Ext Ref `B-F10` *WAIVED `VERSPORT-WAIVER-2026-12-07`*) | `FR-12.2` (**`APPROVED`**) | `CHG-032` | — | `PERM-PLC-01` | `matches`, `match_entries`, `placements` | `DEC-BIZ-011`, `DEC-BIZ-012`, `DEC-BIZ-015` | `BRA-01`, `FRA-01`, `FRA-02`, `FRA-03`, `FRA-05`, `FRA-37`, `RBA-13` | `AC-FR-32` | `T27` |
| *(New — Audit Gap)* | `FR-13.1` (**`APPROVED`**) | `CHG-033` | — | `PERM-ACC-02`, `PERM-ACC-03` | `users`, `event_memberships` | — | RBAC!E11, RBAC!F11, users.is_active (`GAP-01`, `RBA-08`) | `AC-FR-33` | `T06` |
| *(New — Audit Gap)* | `FR-13.2` (**`APPROVED`**) | `CHG-034` | — | `PERM-ACC-01` | `users`, `refresh_tokens` | — | RBAC!C11 (`GAP-02`, `FRA-36`, `RBA-04`) | `AC-FR-34` | `T06` |
| *(New — Audit Gap)* | `FR-13.3` (**`APPROVED`**) | `CHG-035` | — | `PERM-ACC-02` | `sports`, `scorekeeper_assignments` | — | Database!B21 (`scorekeeper_assignments`, `GAP-03`, `RBA-14`) | `AC-FR-35` | `T06` |
| *(New — Audit Gap)* | `FR-13.4` (**`APPROVED`**) | `CHG-036` | — | `PERM-EVT-01` | `events` | — | RBAC!A4, RBAC!C17 (`GAP-05`, `RBA-15`, `BRA-18`) | `AC-FR-36` | `T11` |
| *(New — Audit Gap)* | `FR-14.1` (**`APPROVED`**) | `CHG-037` | — | `PERM-ATH-01`, `PERM-ATH-02` | `events`, `athletes` | — | RBAC!D7, RBAC!E7, athletes.is_verified (`GAP-06`, `GAP-07`, `FRA-16`) | `AC-FR-37` | `T02` |
| *(New — Audit Gap)* | `FR-14.2` (**`APPROVED`**) | `CHG-038` | — | `PERM-TEAM-01` | `entries`, `matches` | — | Database!B13 (`entries`), Overview!D33 (`GAP-08`, `GAP-17`, `XDA-01`) | `AC-FR-38` | `T03a` |
| *(New — Audit Gap)* | `FR-15.1` (**`APPROVED`**) | `CHG-039` | `BR-007` | `PERM-MAT-02`, `PERM-MAT-03` | `matches`, `match_entries` | — | matches(reported_by, verified_by, result_status), RBAC!E9 (`GAP-11`, `BRA-02`) | `AC-FR-39` | `T04`, `T07` |
| *(New — Audit Gap)* | `FR-15.2` (**`APPROVED`**) | `CHG-040` | `BR-004` | `PERM-MAT-03`, `PERM-SCH-01` | `entries`, `matches`, `match_entries` | — | FR-10.1 ('เลื่อนสนาม') (`GAP-12`, `GAP-13`, `GAP-14`, `BRA-03`) | `AC-FR-40` | `T28` |
| *(New — Audit Gap)* | `FR-15.3` (**`APPROVED`**) | `CHG-041` | `BR-008` | `PERM-DSP-02` | `audit_logs`, `disputes` | — | FR-11.2 ('ให้ Event Admin ตรวจสอบก่อนปิดรับรองผล') (`GAP-23`, `FRA-35`, `DBA-07`) | `AC-FR-41` | `T26` |
| *(New — Audit Gap)* | `FR-15.4` (**`APPROVED`**) | `CHG-042` | — | `PERM-CRT-02`, `PERM-PLC-01` | `certificates` | — | FR-08.4 ('QR Code ตรวจสอบความถูกต้อง') (`GAP-24`, `FRA-29`, `DBA-16`) | `AC-FR-42` | `T05b` |
| *(New — Audit Gap)* | `FR-16.1` (**`APPROVED`**) | `CHG-043` | — | `PERM-PLT-01` | `events`, `athletes`, `matches` | — | RBAC!F10 ('ดูรายงานรวมทั้งแพลตฟอร์ม') (`GAP-26`, `XDA-04`) | `AC-FR-43` | `T29` |

## 10.2 ตารางตรวจสอบย้อนกลับข้อกำหนดเชิงคุณภาพ (14 ข้อ)

| รหัส NFR เดิม / ที่มา | รหัส NFR และสถานะ | รหัสแก้ไข | กฎธุรกิจ | สิทธิ์ RBAC | ตารางฐานข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---|---|---|---|---|---|---|---|---|
| `NFR-01` (`NFR!C3`) | `NFR-01` (**`APPROVED`**) | `CHG-044` | — | `PERM-PUB-01`, `PERM-MAT-02` | — | `DEC-BIZ-018` | `NFRA-01`, `NFRA-03`, `XDA-02` | `AC-NFR-01` | `T04` |
| `NFR-02` (`NFR!C4`) | `NFR-02` (**`APPROVED`**) | `CHG-045` | — | — | `matches`, `media_assets` | `DEC-BIZ-016`, `DEC-TECH-002` | `NFRA-01`, `NFRA-04` | `AC-NFR-02` | `T04`, `T30` |
| `NFR-03` (`NFR!C5`) | `NFR-03` (**`APPROVED`**) | `CHG-046` | `RULE-01` | `L1`–`L4.5`, All `PERM-*` | `users`, `refresh_tokens`, `event_memberships` | `DEC-SEC-001..006`, `DEC-TECH-001` | `NFRA-05`, `RBA-17`, `XDA-02` | `AC-NFR-03` | `T06` |
| `NFR-04` (`NFR!C6`) | `NFR-04` (**`APPROVED`**) | `CHG-047` | `RULE-02..04`, `BR-007` | `PERM-MAT-02/03` | `matches`, `match_entries`, `idempotency_keys`, `audit_logs` | `DEC-TECH-003`, `DEC-BIZ-009` | `NFRA-06`, `DBA-09` | `AC-NFR-04` | `T05a`, `T07`, `T10` |
| `NFR-05` (`NFR!C7`) | `NFR-05` (**`APPROVED`**) | `CHG-048` | — | `PERM-EVT-02` | `events`, `teams` | `DEC-BIZ-018` | `NFRA-07`, `FRA-09`, `XDA-02` | `AC-NFR-05` | `T09` |
| `NFR-06` (`NFR!C8`) | `NFR-06` (**`APPROVED`**) | `CHG-049` | `RULE-01` | — | All 25 Tables | `DEC-BIZ-016` | `NFRA-08` | `AC-NFR-06` | `T30` |
| `NFR-07` (`NFR!C9`) | `NFR-07` (**`APPROVED`**) | `CHG-050` | — | — | All 25 Tables | `DEC-BIZ-019` *(A-D04)* | `NFRA-09` *(OPEN)*, `SRC-09` | `AC-NFR-07` | `T08` |
| *(New — `GAP-31`)* | `NFR-08` (**`APPROVED`**) | `CHG-051` | — | — | — | `DEC-BIZ-017` | `NFRA-02` | `AC-NFR-08` | `T30` |
| *(Split `NFR-04`)* | `NFR-09` (**`APPROVED`**) | `CHG-052` | — | — | All 25 Tables | `DEC-BIZ-017` | `NFRA-06` | `AC-NFR-09` | `T30` |
| *(New — `GAP-27`)* | `NFR-10` (**`APPROVED`**) | `CHG-053` | `BR-005` | `PERM-CRT-02` | `athletes`, `certificates`, `media_assets` | `DEC-BIZ-014` | `NFRA-02`, `RBA-16`, `DBA-25` | `AC-NFR-10` | `T05b`, `T30` |
| *(New — `GAP-33`)* | `NFR-11` (**`APPROVED`**) | `CHG-054` | — | — | `audit_logs` | `DEC-TECH-006` | `NFRA-02` | `AC-NFR-11` | `T30` |
| *(New — `GAP-34`)* | `NFR-12` (**`APPROVED`**) | `CHG-055` | — | — | — | `DEC-BIZ-018`, `DEC-TECH-004` | `NFRA-02` | `AC-NFR-12` | `T04`, `T10` |
| *(New — `GAP-35`)* | `NFR-13` (**`APPROVED`**) | `CHG-056` | — | — | — | `DEC-TECH-006` | `NFRA-02` | `AC-NFR-13` | `CI Gate` |
| *(New — `GAP-37/38`)* | `NFR-14` (**`APPROVED`**) | `CHG-057` | — | — | `push_subscriptions`, `notification_logs` | `DEC-TECH-004`, `DEC-BIZ-018` | `SRC-07`, `FRA-33` | `AC-NFR-14` | `T25` |

## 10.3 ตารางตรวจสอบย้อนกลับกฎทางธุรกิจและสถาปัตยกรรม (12 ข้อ)

| รหัสกฎเดิม / ที่มา | รหัสกฎและสถานะ | รหัสแก้ไข | FR/NFR ที่เกี่ยวข้อง | สิทธิ์ RBAC | ตารางฐานข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---|---|---|---|---|---|---|---|---|
| `RULE-01` (`Database!A27`) | `RULE-01` (**`APPROVED`**) | `CHG-095` | `FR-01.1`, `FR-12.1`, `NFR-03` | `L2`, `L4.5` | All Tenant Tables (20+5) | **`DEC-DB-001`**, `DEC-SEC-006` | **`DBA-03`**, `XDA-06`, `XDA-07` | `AC-BR-01` | `T06` |
| `RULE-02` (`Database!A28`) | `RULE-02` (**CONFIRMED**) | `CHG-096` | `FR-08.2`, `FR-08.3`, `NFR-04` | `PERM-PLC-01` | `placements`, `match_entries`, `teams` | None *(Ordering `DEC-BIZ-004`)* | `DBA-27`, `BRA-15` | `AC-BR-02` | `T05a`, `T21` |
| `RULE-03` (`Database!A29`) | `RULE-03` (**`APPROVED`**) | `CHG-097` | `FR-08.1`, `FR-11.1`, `FR-15.1` | `PERM-MAT-02/03` | `matches`, `audit_logs`, `certificates` | **`DEC-BIZ-009`**, **`DEC-BIZ-007`** | **`BRA-02`**, `DBA-13`, `BRA-15` | `AC-BR-03` | `T07` |
| `RULE-04` (`Database!A30`) | `RULE-04` (**`APPROVED`**) | `CHG-098` | `FR-06.3`, `NFR-04` | `PERM-MAT-02` | `matches`, `match_entries`, `idempotency_keys` | `DEC-TECH-003` | `DBA-09`, `BRA-16`, `FRA-23` | `AC-BR-04` | `T10` |
| *(New — `BRA-18`)* | `BR-001` (**`APPROVED`**) | `CHG-099` | `FR-01.1`, `FR-13.4` | `PERM-EVT-01` | `events` | `DEC-BIZ-010` | `BRA-18`, `RBA-15` | `AC-BR-05` | `T11` |
| *(New — `BRA-08/12`)* | `BR-002` (**`APPROVED`**) | `CHG-100` | `FR-03.2`, `FR-06.2` | `PERM-CMS-01`, `PERM-MAT-02` | `sports`, `divisions`, `match_entries` | `DEC-BIZ-001`, `DEC-BIZ-002` | `BRA-08`, `BRA-12`, `FRA-14` | `AC-BR-06` | `T16`, `T20` |
| *(New — `BRA-04/11`)* | `BR-003` (**`APPROVED`**) | `CHG-101` | `FR-03.2`, `FR-08.2` | `PERM-CMS-01` | `divisions`, `entries`, `match_entries` | `DEC-BIZ-003` | `BRA-04`, `BRA-11` | `AC-BR-07` | `T21` |
| *(New — `BRA-03..09`)* | `BR-004` (**`APPROVED`**) | `CHG-102` | `FR-05.3`, `FR-08.1/08.3`, `FR-14.2/15.2` | `PERM-SCH-01`, `PERM-PLC-01` | `matches`, `match_entries`, `placements` | `DEC-BIZ-004` | `BRA-03/05/06/07/09` | `AC-BR-08` | `T05a`, `T28` |
| *(New — `BRA-10`)* | `BR-005` (**`APPROVED`**) | `CHG-103` | `FR-04.2`, `FR-14.1` | `PERM-ATH-01/02` | `events`, `athletes`, `entry_athletes` | `DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014` | `BRA-10`, `FRA-16`, `DBA-14` | `AC-BR-09` | `T02` |
| *(New — `BRA-13`)* | `BR-006` (**`APPROVED`**) | `CHG-104` | `FR-05.2`, `FR-05.3`, `FR-15.2` | `PERM-SCH-01` | `matches`, `venues` | `DEC-BIZ-006` | `BRA-13`, `DBA-10`, `FRA-19` | `AC-BR-10` | `T03a`, `T28` |
| *(New — `BRA-02`)* | `BR-007` (**`APPROVED`**) | `CHG-105` | `FR-06.2`, `FR-07.1`, `FR-08.1/08.4`, `FR-15.1/15.4` | `PERM-MAT-02/03`, `PERM-PLC-01` | `matches`, `placements`, `certificates`, `audit_logs` | **`DEC-BIZ-007`**, `DEC-BIZ-008`, **`DEC-BIZ-009`** | **`BRA-02`**, `BRA-17`, `RBA-12`, `DBA-16` | `AC-BR-11` | `T04`, `T05b`, `T07` |
| *(New — `BRA-14`)* | `BR-008` (**`APPROVED`**) | `CHG-106` | `FR-11.2`, `FR-15.3` | `PERM-DSP-01/02` | `disputes`, `dispute_attachments`, `audit_logs` | `DEC-BIZ-011` | `BRA-14`, `FRA-35`, `DBA-07` | `AC-BR-12` | `T26` |

## 10.4 ตารางตรวจสอบย้อนกลับข้อกำหนดเฉพาะระบบ (`SRS-*` 48 ข้อ)

| กลุ่มข้อกำหนด SRS | จำนวน | แหล่งอ้างอิง | กฎ / สิทธิ์ / ตารางข้อมูล | การตัดสินใจ | ประเด็น Audit | เกณฑ์ตรวจรับ | กรณีทดสอบ |
|---|---:|---|---|---|---|---|---|
| `SRS-IF-UI-01..05` | 5 | `FR-01..09`, `NFR-01/05` | `PERM-PUB-01`, `PERM-OBS-01`, `PERM-CRT-02` | `DEC-BIZ-012/014/018`, `DEC-SEC-005` | `NFRA-03`, `FRA-25`, `RBA-07/16` | `AC-IF-01` | `T01`, `T04`, `T05b`, `T09`, `T18` |
| `SRS-IF-SW-01..04` | 4 | `Overview!C26:F29`, `NFR-04` | `RULE-01`, `RULE-02`, PostgreSQL/Redis/R2-S3 | `DEC-TECH-001/002`, `DEC-DB-001`, `DEC-BIZ-014/018` | `SRC-08`, `DBA-03`, `FRA-31` | `AC-IF-02` | `T04`, `T05b`, `T06`, `T27` |
| `SRS-IF-API-01..05` | 5 | `FR-06/12`, `RULE-01/04`, `RBA-17` | `L1`–`L4.5`, `idempotency_keys` | `DEC-DB-001`, `DEC-SEC-003/004/006`, `DEC-TECH-003/006` | `DBA-03/09`, `XDA-06`, `RBA-17` | `AC-IF-03` | `T06`, `T10` |
| `SRS-IF-COM-01..03` | 3 | `FR-06.3/07.1`, `NFR-02/03/04/06` | `RULE-04`, WebSocket (Socket.IO), IndexedDB (`Dexie.js`) | `DEC-TECH-002/003`, `DEC-BIZ-016` | `FRA-23/24`, `NFRA-04/08` | `AC-IF-04` | `T04`, `T10`, `T30` |
| `SRS-IF-INT-01..04` | 4 | `FR-05.1/10.1/13.1/13.2` | `push_subscriptions`, `notification_logs`, `venues` | `DEC-TECH-004`, `DEC-SEC-001/004`, `DEC-BIZ-015` | `SRC-06/07`, `FRA-33`, `DBA-15`, `RBA-08` | `AC-IF-05`–`07` | `T06`, `T18`, `T25` |
| `SRS-AUTH-01..04` | 4 | `FR-12.1/13.2`, `NFR-03`, `RBAC!C16` | `users`, `refresh_tokens`, `L1` | `DEC-SEC-003/004/005`, `DEC-TECH-001` | `FRA-36`, `RBA-09/17/18`, `DBA-24` | `AC-SEC-01`–`04` | `T04`, `T05b`, `T06` |
| `SRS-AUTHZ-01..05` | 5 | `RBAC!A3:D20`, `RULE-01` | `L2`–`L4.5`, 23 `PERM-*`, `event_memberships` | `DEC-SEC-001/002/006`, `DEC-DB-001`, `DEC-BIZ-005/010` | `RBA-01..08`, `RBA-15`, `DBA-03`, `XDA-06` | `AC-SEC-05`–`09` | `T02`, `T06`, `T11`, `T26` |
| `SRS-DATA-01..06` | 6 | `Database!A4:F30`, `NFR-07/10` | `RULE-01..04`, All 25 Tables | `DEC-DB-001..005`, `DEC-BIZ-014`, `DEC-TECH-005` | `DBA-01..29`, `NFRA-09` | `AC-DAT-01`–`06` | `T02`, `T06`, `T07`, `T08`, `T30` |
| `SRS-ERR-01..12` | 12 | Audit `06_...` (15 Edge Cases), `NFR-04` | `RULE-01/03/04`, `BR-006/007`, ACID | `DEC-DB-001/003`, `DEC-SEC-001/003/004/006`, `DEC-BIZ-002/006/007/009/017`, `DEC-TECH-002..005` | `DBA-02/03/05/09`, `RBA-08/09/17`, `BRA-02/16`, `FRA-16/19/23` | `AC-ERR-01`–`06` | `T02`, `T03a`, `T04`, `T05a`, `T06`, `T07`, `T10`, `T25`, `T30` |


## 10.5 สรุปความครอบคลุมการตรวจสอบย้อนกลับ (`v1.1.0` ภายใต้ `CR-001`)

| มิติการตรวจสอบย้อนกลับ | ค่าที่ตรวจสอบได้จริง | สถานะ |
|---|---:|:---:|
| **Baselined Requirements Traced End-to-End** | **`117 / 117 (100.0%)`** (`43 FR`, `14 NFR`, `12 Rules`, `48 SRS-*`) | **`PASS`** |
| **Original Source IDs Preserved Verbatim** | **`32 FR + 7 NFR + 4 Rules + 10 TCs + 20 Tables (162 Cols)` (`100.0%`)** | **`PASS`** |
| **Approved Decisions Linked & Reconciled** | **`36 / 36 (100.0%)`** (`4` Critical + `31` Remaining + `1` Waiver `DEC-BIZ-019`) | **`PASS`** |
| **Audit Findings Reconciled** | **`134 / 134 (100.0%)`** (`130 VERIFIED` + `4 CONFIRMED` Non-Defect; `0` Open) | **`PASS`** |
| **Measurable Acceptance Criteria & Test Cases** | **`97 / 97` `AC-*` + `30 / 30` `T01`–`T30` (`100.0%`)** | **`PASS`** |
| **Orphan Requirements / Orphan Test Cases / Broken Links** | **`0` / `0` / `0`** | **`PASS`** |
| **External 23 Sub-Documents (`DEC-BIZ-019`)** | **Formally Waived (`VERSPORT-WAIVER-2026-12-07`)**; `B-F09` split cleanly into `FR-07.1` & `FR-10.1` | **`APPROVED WAIVER`** |
