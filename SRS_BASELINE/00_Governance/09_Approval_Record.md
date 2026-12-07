# 09 — Formal SRS Baseline Approval Record (`v1.0.0`)

> **โครงการ:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Release Status:** **`APPROVED SRS BASELINE (v1.0.0)`** *(All 8 Mandatory Gates Passed · Signed Authorization & Approval Evidence Verified)*
> **Primary Approval Evidence File:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (SHA-256: `3358324c1b6019935b0e8902395a483d8aac046b827fcb4fb53b263127cee53f`)

---

## 1. Baseline Identification Record

| Field | Value |
|---|---|
| **SRS Title** | Software Requirements Specification — Central Sports Competition Management System |
| **Version** | **`1.0.0`** |
| **Release Type** | Approved Baseline |
| **Release Date** | `2026-12-07` |
| **Release Checksum Manifest** | See `SRS_BASELINE/SHA256_MANIFEST.txt` (SHA-256 recorded for every released file in `SRS_BASELINE/`) |
| **Scope of Baseline** | 43 Approved FRs (32 Orig + 11 Proposed), 14 Approved Measurable NFRs (7 Orig + 7 Proposed), 5 Roles + 23 Approved `PERM-*` + 4.5 Layers, 25 Approved DB Tables (`20` Orig / `162` Cols + `5` New, `UUID v7`, Composite FK + RLS), 12 Approved Rules, 48 Approved `SRS-*`, 97 Approved `AC-*`, 30 Test Scenarios (`T01`–`T30`), 36 Approved Decisions (`4` Critical + `31` Remaining + `1` Waiver) |
| **Source Revision** | Original Excel (`b024f240079204623bc247c97acc39dd776fda1d728a09797f7e59e6ced178d3`) + 13 Immutable Audit Reports + Remediation `CHG-001`–`108` (`VERSPORT-CHANGELOG-SIGNOFF-2026-12-07`) + Signed `11_Unified_Baseline_Approval_Submission_Form.md` |
| **Approval Authority Basis** | `VERSPORT-CHARTER-2026-01` (2-Person Project Team Dual-Role Governance Charter, Effective `2026-12-07`) |
| **Release Status** | **`APPROVED SRS BASELINE (v1.0.0)`** |

---

## 2. Development Team Members (Recorded Separately Per §1 & §6)

| Name | Technical Project Role |
|---|---|
| **นายนรงศ์ศักดิ์ ภูมิประเสริฐ** | Full-Stack Developer / Document Author (`Prepared By`) |
| **นายสมหมาย สุภาวงศ์** | Full-Stack Developer / Document Author (`Prepared By`) |

---

## 3. Authorized Approvers Sign-Off Record (`7 / 7 APPROVED` — Transcribed Verbatim from Signed Form)

| Approval Authority Role | Approver Name | Approver Position | Signature | Approval Date | Approval Evidence Reference | Approval Conditions | Approval Status |
|---|---|---|---|---|---|---|---|
| **Project Owner / Sponsor** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Co-Project Owner | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `VERSPORT-BASELINE-V1.0.0` (`VERSPORT-CHARTER-2026-01`) | Dual-Role Governance Charter; Waiver `VERSPORT-WAIVER-2026-12-07` | **`APPROVED`** |
| **Business Owner** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Co-Project Owner | `/s/ นายสมหมาย สุภาวงศ์` | `2026-12-07` | `VERSPORT-BASELINE-V1.0.0` (`VERSPORT-CHARTER-2026-01`) | 365-day PDPA Retention; 3-Phase MoSCoW Delivery | **`APPROVED`** |
| **Sports Director** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Acting Sports Director | `/s/ นายสมหมาย สุภาวงศ์` | `2026-12-07` | `VERSPORT-BASELINE-V1.0.0` (`VERSPORT-CHARTER-2026-01`) | Provisional Badge on Live/OBS; Double Confirmation on Cascade | **`APPROVED`** |
| **Solution Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Solution Architect | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `VERSPORT-BASELINE-V1.0.0` (`VERSPORT-CHARTER-2026-01`) | Node.js 20 LTS + Prisma + WebSocket/Redis + Outbox | **`APPROVED`** |
| **Database Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Database Architect | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `VERSPORT-BASELINE-V1.0.0` (`VERSPORT-CHARTER-2026-01`) | `app.current_event_id` set per request; `UUID v7`; WAL RPO `<= 15m` | **`APPROVED`** |
| **Security Architect** | นายนรงศ์ศักดิ์ ภูมิประเสริฐ | Full-Stack Developer / Acting Security Architect | `/s/ นายนรงศ์ศักดิ์ ภูมิประเสริฐ` | `2026-12-07` | `VERSPORT-BASELINE-V1.0.0` (`VERSPORT-CHARTER-2026-01`) | One-Time Link `<= 24h`; Argon2id; Layer 4.5 + RLS; Break-Glass Audit | **`APPROVED`** |
| **QA Lead** | นายสมหมาย สุภาวงศ์ | Full-Stack Developer / Acting QA Lead | `/s/ นายสมหมาย สุภาวงศ์` | `2026-12-07` | `VERSPORT-BASELINE-V1.0.0` (`VERSPORT-CHARTER-2026-01`) | Core Coverage `>= 70%`; WCAG 2.1 AA; `T08` 2-run drill `<= 15m` | **`APPROVED`** |
