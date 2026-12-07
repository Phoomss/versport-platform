# 04 — Updated Risk Register (Post-Remediation)

> **โครงการ:** ระบบจัดการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **Phase:** PHASE 5 — Remediation Verification & Re-Audit (Baseline Authoritative from 09_Risk_Register.md (CRITICAL 6 / HIGH 10 / MEDIUM 4))
> **วันที่ตรวจสอบซ้ำ:** 2026-12-07
> **Re-Audit Governance:** ประเมินจากหลักฐานจริงเท่านั้น · **ไม่นับข้อเสนอที่ยังไม่ได้รับอนุมัติว่าแก้ไขสำเร็จ** · Excel ต้นฉบับและรายงาน Audit ทั้ง 13 ไฟล์ไม่ถูกแก้ไข

---

## 1. เปรียบเทียบโปรไฟล์ความเสี่ยง (Initial vs Post-Phase 4 Residual Risk)

> **Baseline Note (จาก Phase 0):** ใช้ค่าที่คำนวณจริงจาก `09_Risk_Register.md` (`CRITICAL 6 / HIGH 10 / MEDIUM 4 / LOW 0`) · **หลักความซื่อสัตย์:** ความเสี่ยงที่ผูกกับ Decision ที่ยังไม่ได้รับอนุมัติ **ไม่ถูกลดระดับความรุนแรง** จนกว่าผู้มีอำนาจจะอนุมัติและนำไปปฏิบัติจริง

| Risk Severity | Initial Baseline (`09_Risk_Register.md`) | Post-Phase 4 Residual Risk | การเปลี่ยนแปลง |
|---|---:|---:|---|
| **CRITICAL (16–25)** | 6 | **4** | ลดลง 2 รายการ (`RISK-05`, `RISK-06` มีแผนเทคนิค/Phase ชัดเจน → HIGH); เหลือ 4 CRITICAL ที่รอ Business/DB Decision (`RISK-01, 03, 04, 14`) |
| **HIGH (12–15)** | 10 | **8** | ลด `RISK-16`, `RISK-15`, `RISK-07` → MEDIUM และ `RISK-20` → LOW |
| **MEDIUM (6–11)** | 4 | **6** | |
| **LOW (1–5)** | 0 | **2** | `RISK-20`, `RISK-13` ลดลงหลังแก้เอกสารและตัด LINE Notify |
| **รวมทั้งหมด** | **20** | **20** | Owner ทั้งหมดยังคง `TBD` (รอแต่งตั้งผู้รับผิดชอบโครงการ) |

## 2. Updated Risk Register (ครบ 20 ความเสี่ยง)

| Risk ID | Description | Init (L×I) | Init Sev | Resid (L×I) | Resid Sev | Status | Justification / Remaining Action | Owner |
|---|---|---:|---|---:|---|---|---|---|
| `RISK-01` | ข้อมูลรั่ว/ปนข้าม Tenant (7 ตารางลูกขาด `event_id` + ไม่มี Composite FK) | 4×5=20 | CRITICAL | 4×5=20 | **CRITICAL** | OPEN — Pending `DEC-DB-001`, `DEC-SEC-006` | ออกแบบ Composite Tenant FK + RLS + Layer 4.5 แล้ว แต่ยังไม่ได้รับอนุมัติ (ความเสี่ยงยังคงเดิมจนกว่าจะอนุมัติ) | TBD |
| `RISK-03` | ผลแข่ง/เหรียญ/เกียรติบัตรขัดแย้งกันหลังปลดล็อกหรือข้อพิพาท | 4×5=20 | CRITICAL | 4×5=20 | **CRITICAL** | OPEN — Pending `DEC-BIZ-007`, `DEC-BIZ-009` | ออกแบบ State Machine, Cascade Reset & Revoke Certificate แล้ว แต่รอ Business Owner อนุมัติ | TBD |
| `RISK-04` | ทีมพัฒนาตีความสถานะ/Workflow ต่างกันเพราะไม่มี Enum | 5×4=20 | CRITICAL | 4×4=16 | **CRITICAL** | OPEN — Pending `DEC-BIZ-006`, `DEC-BIZ-007`, `DEC-BIZ-010` | ร่าง State Machines ครบใน Working Copy แต่ยังต้องรออนุมัติค่า Enum จริง | TBD |
| `RISK-05` | Phase 1 ใช้งานไม่ได้ครบเพราะพึ่งฟีเจอร์ Phase 3 | 4×4=16 | CRITICAL | 3×4=12 | **HIGH** | MITIGATING — Pending `DEC-BIZ-015` | จัดทำ Phase Re-alignment Plan และเพิ่มร่าง `FR-14.2` แล้ว รออนุมัติปรับ Phase | TBD |
| `RISK-06` | บันทึกคะแนนซ้ำหรือเขียนทับผลใหม่ระหว่างซิงค์ออฟไลน์/ออนไลน์ | 4×4=16 | CRITICAL | 3×4=12 | **HIGH** | OPEN — Pending `DEC-TECH-003` | ออกแบบ `idempotency_keys` + Optimistic Locking (`version`) แล้ว รอ Technical Approval | TBD |
| `RISK-14` | ตัดสินอันดับ Round Robin ผิดหรือถูกโต้แย้งเพราะไม่มีกฎแต้ม/Tie-breaker | 4×4=16 | CRITICAL | 4×4=16 | **CRITICAL** | OPEN — Pending `DEC-BIZ-003` | ออกแบบ Configurable Points/Tie-breaker แล้ว รอ Sports Director อนุมัติ | TBD |
| `RISK-02` | Event Admin ยึดบัญชีข้าม Tenant ผ่านตารางบัญชีกลาง `users` | 3×5=15 | HIGH | 3×5=15 | **HIGH** | OPEN — Pending `DEC-SEC-001` | ออกแบบแยก Event Membership ออกจาก Global Credential แล้ว รออนุมัติ | TBD |
| `RISK-16` | Scope creep / ประเมินงานผิด เพราะ FR ไม่ Atomic และไม่มี AC | 5×3=15 | HIGH | 2×3=6 | **MEDIUM** | REDUCED — `FRA-01`, `FRA-04` VERIFIED | ขยาย 11 ฟิลด์ + แตก 15 Sub-FR + ร่าง AC ครบ ลดโอกาสตีความผิดได้มาก (เหลือส่วน Pending Decisions) | TBD |
| `RISK-07` | ตรวจเวลาชน/Auto-Schedule ผิดเพราะไม่มีระยะเวลาแมตช์ | 4×3=12 | HIGH | 3×3=9 | **MEDIUM** | OPEN — Pending `DEC-BIZ-006` | ออกแบบ `scheduled_end_at` + Buffer แล้ว รออนุมัติ | TBD |
| `RISK-08` | ไม่รองรับกีฬาบุคคล/`ranking` ในกีฬาสี/มหาลัย | 3×4=12 | HIGH | 3×4=12 | **HIGH** | OPEN — Pending `DEC-BIZ-001` | เสนอ Option B/C รองรับกีฬาบุคคลแล้ว รอ Business Owner ยืนยัน Scope | TBD |
| `RISK-09` | ละเมิด PDPA จากการเปิดเผยรูป/รหัสนักศึกษา/เกียรติบัตร | 3×4=12 | HIGH | 3×4=12 | **HIGH** | OPEN — Pending `DEC-BIZ-014` | ร่าง `NFR-10` และ Field Whitelist แล้ว รอ DPO/เจ้าของระบบอนุมัติ | TBD |
| `RISK-10` | Brute-force / Credential Stuffing เพราะขาด Rate Limit/Lockout | 3×4=12 | HIGH | 3×4=12 | **HIGH** | OPEN — Pending `DEC-SEC-004` | ร่าง OWASP Security Baseline + Lockout columns แล้ว รออนุมัติ | TBD |
| `RISK-11` | ระบบล่มวันแข่งเพราะขาด Capacity/Availability/Monitoring | 3×4=12 | HIGH | 3×4=12 | **HIGH** | OPEN — Pending `DEC-BIZ-016`, `DEC-BIZ-017`, `DEC-TECH-006` | เพิ่ม Draft `NFR-08`, `NFR-11` และ `T30` แล้ว รออนุมัติเป้าหมาย Peak/Uptime | TBD |
| `RISK-15` | Team Manager ยื่นข้อพิพาทไม่ได้เพราะ Guard ขัด Matrix | 4×3=12 | HIGH | 2×3=6 | **MEDIUM** | REDUCED — `RBA-02` VERIFIED; Pending `DEC-BIZ-011` | แก้ Guard `PERM-DSP-01` เรียบร้อยแล้ว เหลือเพียงอนุมัติ Dispute SLA & ตาราง `disputes` | TBD |
| `RISK-19` | Super Admin มีสิทธิ์กว้างเกินจำเป็นโดยไม่มีการควบคุม | 3×4=12 | HIGH | 3×4=12 | **HIGH** | OPEN — Pending `DEC-SEC-002` | เสนอโหมด Break-Glass + Audit Reason แล้ว รออนุมัติ | TBD |
| `RISK-20` | ผู้มีส่วนได้ส่วนเสียเชื่อว่าสเปก 'สมบูรณ์ 100%' จึงเริ่มพัฒนาก่อนแก้ช่องว่าง | 4×3=12 | HIGH | 1×3=3 | **LOW** | MITIGATED — `SRC-01` VERIFIED | แทนที่ข้อความรับรองเกินจริงด้วย Working Copy Status และ Gate `NOT READY FOR SRS` อย่างชัดเจน | TBD |
| `RISK-12` | สูญเสียผลแข่งเพราะ Backup ไม่มี RPO/RTO และไม่ทดสอบ Restore | 2×5=10 | MEDIUM | 2×5=10 | **MEDIUM** | OPEN — Pending `DEC-BIZ-017` | แยก `NFR-09` พร้อมเสนอ WAL/PITR แล้ว รออนุมัติ | TBD |
| `RISK-17` | รหัสนักศึกษาชนกันในงานกีฬาสัมพันธ์ 4 มหาวิทยาลัย | 3×3=9 | MEDIUM | 3×3=9 | **MEDIUM** | OPEN — Pending `DEC-DB-004` | เสนอ Multi-Institution Unique Scope แล้ว รออนุมัติ | TBD |
| `RISK-18` | E-ID QR ถูกแคปหน้าจอไปสวมสิทธิ์หน้าสนาม | 3×3=9 | MEDIUM | 2×3=6 | **MEDIUM** | OPEN — Pending `DEC-SEC-005`, `DEC-BIZ-012` | ออกแบบ CSPRNG Token + Rotate/Revoke + เทียบรูปถ่ายแล้ว รออนุมัติ | TBD |
| `RISK-13` | LINE Notify ยุติให้บริการ / โควตา LINE Messaging API | 4×2=8 | MEDIUM | 2×2=4 | **LOW** | REDUCED — Pending `DEC-TECH-004` | ตัด LINE Notify ออกจาก Working Copy + ออกแบบ `notification_logs` Dedup แล้ว เหลือยืนยันงบโควตา OA | TBD |
