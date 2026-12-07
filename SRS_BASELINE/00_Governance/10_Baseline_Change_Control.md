# 10 — Baseline Immutability & Change Control Policy (`ACTIVE`)

> **โครงการ:** Versport — Central Sports Competition Management System
> **Policy Status:** **`ACTIVE / EFFECTIVE`** *(Effective Date: `2026-12-07` — Frozen Baseline `v1.0.0`)*

---

## 1. Baseline Freeze & Immutability Rules (§7)

1. **Freeze Snapshot (`v1.0.0`):** เอกสารทั้งหมดใน `SRS_BASELINE/` เวอร์ชัน `1.0.0` ถูก Freeze และบันทึก SHA-256 ครบทุกไฟล์ไว้ใน `SRS_BASELINE/SHA256_MANIFEST.txt` — **ห้ามเขียนทับไฟล์ต้นฉบับ `v1.0.0` หลังการปล่อย**
2. **Read-Only Enforcement:** แนะนำให้สร้าง Git Tag `srs-baseline-v1.0.0` แบบ Protected Read-Only
3. **Formal Change Request Only:** การแก้ไขข้อกำหนดใดๆ หลังวันที่ `2026-12-07` ต้องออกเป็น Change Request (`CR-001`, `CR-002`, ...) และได้รับอนุมัติจากผู้มีอำนาจตาม `VERSPORT-CHARTER-2026-01` ก่อนดำเนินการ

---

## 2. Semantic Versioning Policy

| Version Bump | Scope of Approved Change |
|---|---|
| **`MAJOR` (`2.0.0`)** | Approved baseline scope or architecture-level requirement change |
| **`MINOR` (`1.1.0`)** | Approved addition or modification of functional/non-functional requirements |
| **`PATCH` (`1.0.1`)** | Editorial correction with no semantic requirement change |

---

## 3. Post-Baseline Change Request (CR) Register

| CR ID | Requester | Reason | Affected Requirement IDs | Impact Analysis | Approval (Approver, Date, Evidence) | Version Impact | Test Impact |
|---|---|---|---|---|---|---|---|
| *(Baseline `v1.0.0` Frozen `2026-12-07` — 0 Post-Baseline CRs)* | — | — | — | — | — | — | — |
