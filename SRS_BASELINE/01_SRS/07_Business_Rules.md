# 07 — Sports Business Rules & Approved Workflows (SRS Baseline v1.0.0)

> **Project:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Document Version:** **`v1.0.0`** · **Baseline Status:** **`APPROVED SRS BASELINE`** · **Effective Date:** `2026-12-07`
> **Authorization Charter:** `VERSPORT-CHARTER-2026-01` · **Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b601993…`)
> **Prepared By:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **Change Control:** Formal CR Only (`10_Baseline_Change_Control.md`)

---

## 7.1 All 12 Approved Rules (`RULE-01..04` & `BR-001..008` — All `APPROVED / BASELINED`)

| Rule ID | Rule Name | Approved Baseline Specification (`v1.0.0`) | Controlling Decision(s) | AC / Test Ref | Status |
|---|---|---|---|---|---|
| `RULE-01` | Tenant Isolation | ทุก Query ระดับงานกรองด้วย `resolved_event_id` ผ่าน Layer 4.5 (`resource.event_id === req.event.id`) + `event_id NOT NULL` ใน 7 ตารางลูก + Composite Tenant FK + PostgreSQL RLS (`app.current_event_id`) | `DEC-DB-001` (`Option A`), `DEC-SEC-006` | `AC-BR-01` (`T06`) | **`APPROVED`** |
| `RULE-02` | Medal Tally & Standings Real-Time Computation | คำนวณตารางเหรียญจาก `placements` (เรียง Olympic ทอง→เงิน→ทองแดง, รองรับอันดับ 3 ร่วม) และตารางคะแนนจาก `match_entries` สด/แคช ไม่เก็บยอดซ้ำใน `teams` | `CONFIRMED` + `DEC-BIZ-004` | `AC-BR-02` (`T05a`, `T21`) | **`APPROVED`** |
| `RULE-03` | Bracket Lock & Anti-Tampering Rule | ห้าม Scorekeeper แก้ผลเมื่อ `next_match_id` อยู่ในสถานะ `live` หรือ `finished`; Event Admin ปลดล็อกได้ด้วย Double Confirmation + Impact Preview + `audit_logs.reason` และรัน **Controlled Cascade Reset + Auto-Revoke E-Cert** ใน ACID Transaction เดียว | `DEC-BIZ-009` (`Option A`) | `AC-BR-03` (`T07`) | **`APPROVED`** |
| `RULE-04` | Offline Queue Idempotency & Concurrency | ทุกคำขอส่งผลคะแนนแนบ `client_request_id` (`idempotency_keys`) และ `version` (Optimistic Locking); Server-wins default พร้อมแจ้ง Conflict; Queue TTL `24h`, Max Retry `5` (Exponential Backoff) | `DEC-TECH-003` | `AC-BR-04` (`T10`) | **`APPROVED`** |
| `BR-001` | Event Lifecycle & Access Boundary | วงจรชีวิตงาน `draft → active → archived` (Archive แทน Hard Delete); งาน `archived` เป็น Read-Only สำหรับ Event Roles; สร้างงานโดย Super Admin | `DEC-BIZ-010`, `DEC-DB-003` | `AC-BR-05` (`T11`) | **`APPROVED`** |
| `BR-002` | Multi-Sport Format & Score Type Configurability | Phase 1 กีฬาทีม (1 entry/team) · Phase 2 กีฬาบุคคล & `ranking` (multi-entry/team); `score_type` ต่อรุ่น: `points` (มากชนะ), `sets` (ชนะเซตมากสุด), `time` (เวลาน้อยชนะ), `esports` (BO3/BO5) | `DEC-BIZ-001`, `DEC-BIZ-002` | `AC-BR-06` (`T16`, `T20`) | **`APPROVED`** |
| `BR-003` | Round Robin Points & Tie-Breaker Rules | ชนะ `3` / เสมอ `1` / แพ้ `0` (ตั้งค่าใน JSONB `schema_version`); ลำดับ Tie-Breaker: `คะแนน → H2H → ผลต่าง → ได้มากสุด → จับฉลาก` (Phase 3 Auto-Standings) | `DEC-BIZ-003` | `AC-BR-07` (`T21`) | **`APPROVED`** |
| `BR-004` | Competition Exceptions, KO Draw, Seeding/Bye & Medal Ordering | รองรับ `walkover`, `dq`, `cancelled`; ห้าม `draw` ใน Knockout; วาง Bye ให้ Seed ต้น; เรียงตารางเหรียญแบบ Olympic (`ทอง→เงิน→ทองแดง`); รองรับ `single`/`shared` อันดับ 3 | `DEC-BIZ-004` | `AC-BR-08` (`T05a`, `T28`) | **`APPROVED`** |
| `BR-005` | Athlete Registration Window, Quota, Duplicate & Eligibility | กำหนดวันปิดรับสมัครใน `events`; ห้ามซ้ำข้ามทีมในงานเดียวกัน; ตรวจโควตาต่อชนิดกีฬาผ่าน `entry_athletes`; `UNIQUE(event_id, team_id, student_code)`; บังคับ PDPA Consent | `DEC-BIZ-005`, `DEC-DB-004`, `DEC-BIZ-014` | `AC-BR-09` (`T02`) | **`APPROVED`** |
| `BR-006` | Match 5-Status Lifecycle & Schedule Conflict | 5 สถานะแมตช์ **`scheduled \| live \| finished \| postponed \| cancelled`**; ใช้ `duration_minutes` คำนวณช่วงเวลาเตือนตารางชนทั้งสนามและทีม | `DEC-BIZ-006` | `AC-BR-10` (`T03a`, `T28`) | **`APPROVED`** |
| `BR-007` | Result Approval Workflow, Provisional Visibility & Unlock Cascade | 6 สถานะผล **`pending → live_provisional → submitted → verified → official` (+ `disputed`)**; Live Score/OBS แสดงป้าย 'ผลไม่เป็นทางการ' ก่อน `official`; แยกผู้กรอก (`Scorekeeper`) กับผู้ยืนยัน (`Event Admin`, กรอกและยืนยันเองได้พร้อม `audit_logs`); Cascade Reset + Revoke E-Cert ใน ACID TX เดียวพร้อม Double Confirmation | `DEC-BIZ-007` (`Option A`), `DEC-BIZ-008`, `DEC-BIZ-009` (`Option A`) | `AC-BR-11` (`T04`, `T05b`, `T07`) | **`APPROVED`** |
| `BR-008` | Dispute SLA, E-Cert Freeze & Resolution Authority | Team Manager ยื่น Dispute ได้ภายใน **30 นาทีหลัง `verified`**; ระงับการออก E-Certificate จนกว่า Event Admin จะตัดสิน `upheld`/`dismissed` พร้อม `decision_note` | `DEC-BIZ-011` | `AC-BR-12` (`T26`) | **`APPROVED`** |

## 7.2 Approved Final Result Approval & Unlock Cascade Workflow (Zero Pending Forks)

```mermaid
flowchart TD
    A["Scorekeeper Submits Match Score"] --> B["result_status = submitted (Live & OBS Show Provisional Badge)"]
    B --> C["Event Admin Reviews & Verifies FR-15.1 (Maker-Checker / Self-Verify Audited)"]
    C --> D["result_status = verified -> Auto-Advance Winner in ACID TX + Open 30-min Dispute Window"]
    D --> EDispute Filed Within 30 min BR-008?
    E -->|"Yes"| F["result_status = disputed -> Freeze E-Cert Until Admin Resolves FR-15.3"]
    E -->|"No"| G["result_status = official -> Recompute Medal Tally RULE-02 & Enable E-Cert Issuance"]
    G --> HAdmin Unlocks Completed Bracket Later RULE-03?
    H -->|"Yes + Winner Changed"| I["Show Impact Preview + Double Confirmation + Mandatory audit_logs.reason"]
    I --> J["Single ACID TX: Controlled Cascade Reset Downstream Matches + Recompute Placements + Auto-Revoke Old Certificates"]
```
