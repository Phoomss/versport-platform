# 01 — Introduction (SRS Baseline v1.0.0)

> **Project:** Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)
> **Document Version:** **`v1.0.0`** · **Baseline Status:** **`APPROVED SRS BASELINE`** · **Effective Date:** `2026-12-07`
> **Authorization Charter:** `VERSPORT-CHARTER-2026-01` · **Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (`SHA-256: 3358324c1b601993…`)
> **Prepared By:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **Change Control:** Formal CR Only (`10_Baseline_Change_Control.md`)

---

## 1.1 Purpose
เอกสาร Software Requirements Specification (SRS) ฉบับ **`APPROVED SRS BASELINE (v1.0.0)`** นี้กำหนดข้อกำหนดฉบับสมบูรณ์ที่ได้รับการอนุมัติอย่างเป็นทางการสำหรับโครงการ **Versport — Central Sports Competition Management System (ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง)** เพื่อใช้เป็นสัญญาข้อกำหนดกลาง (Authoritative Baseline) สำหรับการออกแบบ พัฒนา ทดสอบ และตรวจรับระบบตลอดวงจรการพัฒนา

## 1.2 Scope & Target Use Cases
ระบบเป็น **Multi-Tenant Customizable Sports Platform** แบบ Mobile-First PWA ที่แยกแต่ละงานแข่งขันด้วย Path-Based Multi-Tenancy (`/e/:slug`) และ `event_id` รองรับทั้งการติดตั้งแบบ Centralized Portal กลาง และ Self-Host ผ่าน Docker Compose (`<= 15 นาที`, `NFR-07`) ครอบคลุม 4 บริบทการใช้งานหลัก:
1. **กีฬาภายในสถาบัน:** เช่น มรน. เฟื่องฟ้าเกมส์ (5 คณะ) — รองรับนักศึกษา นักกีฬา คณะ/สี, Knockout, Round Robin และตารางสรุปเหรียญรางวัล
2. **กีฬาสีโรงเรียน/หน่วยงาน:** กีฬาสี 4–6 สี (รองรับสูงสุด `32` ทีมต่อรุ่นตาม `DEC-BIZ-016`) พร้อม Digital E-ID และ Live Scoreboard
3. **กีฬาสัมพันธ์สถาบัน:** เช่น พ.จ.น.ก. สัมพันธ์ (4 มหาวิทยาลัยราชภัฏ) — รองรับหลายชนิดกีฬา (ทั้งทีมใน Phase 1 และบุคคล/`ranking` ใน Phase 2 ตาม `DEC-BIZ-001`), อันดับ 3 ร่วม (`shared`), Verified E-Certificate และ OBS Live Overlay
4. **Multi-Tenant Expansion:** เปิดงานกีฬาใหม่ได้ผ่าน Super Admin (`DEC-BIZ-010`) พร้อม Dynamic CSS Theme Studio และ Auto-Contrast (`WCAG 2.1 Level AA`, `>= 4.5:1`)

## 1.3 In-Scope & Approved Delivery Phases (`DEC-BIZ-015`)
- **Phase 1 — Core Foundation (`Must Have`):** Multi-Tenant & Theme Studio (`FR-01.1..01.3`, `FR-13.4`), CMS ข่าวสาร/กีฬา/รุ่น (`FR-02.1`, `02.3`, `03.1`, `03.2`), ทีมและสายแข่ง Manual (`FR-04.1`, `FR-14.2`), สนาม/ตารางแข่ง 5 สถานะ + `duration_minutes` (`FR-05.1`, `05.2`, `05.4`), Bracket Auto-Advance & Medal Tally (`FR-08.1`, `08.3`, `15.1`, `15.2`), Fan Mode & Share (`FR-09.1`, `09.3`), Auth/RBAC 4.5-Layer & Account Admin (`FR-12.1`, `13.1..13.3`) และ Audit Logging (`FR-11.1`)
- **Phase 2 — Real-Time & Field PWA (`Should Have`):** Live Ticker & Gallery (`FR-02.2`), กีฬาบุคคล/Multi-Entry (`DEC-BIZ-001`), Athlete Registration/Verification & Digital E-ID (`FR-04.2`, `04.3`, `14.1`), QR Check-in, Scorekeeper PWA & Offline Sync (`FR-06.1..06.3`), Real-Time Live Scoreboard (WebSocket + Redis Pub/Sub) & OBS Overlay (`FR-07.1`, `07.2`)
- **Phase 3 — Automation, PR, Disputes & E-Cert (`Could Have`):** Auto-Scheduler (`FR-05.3`), Auto Round Robin Standings (`FR-08.2`), Verified E-Certificate & Revocation (`FR-08.4`, `15.4`), PR Social Card PNG (`FR-09.2`), Notifications Outbox (Web Push VAPID & LINE Messaging API — `FR-10.1`), Dispute Workflow 30-min SLA (`FR-11.2`, `15.3`), Official Export PDF/Excel (`FR-12.2`), Platform Reports (`FR-16.1`)

## 1.4 Out-of-Scope & Formal Exclusions
1. **LINE Notify:** ตัดออกอย่างเป็นทางการเนื่องจากยุติให้บริการแล้ว (ใช้ LINE Messaging API + Web Push VAPID แทน — `DEC-TECH-004`)
2. **Payment Gateway / Ticketing / Built-in Video Streaming Server / Native Mobile Apps / IoT Hardware Timing**
3. **23 External Sub-Documents (`DEC-BIZ-019` Waiver `VERSPORT-WAIVER-2026-12-07`):** ยกเว้นการแนบเอกสารย่อย 23 รหัส (`A-F01..08`, `B-F01..10`, `A-D02/04/07`, `C06`, `B-Scope`) และประกาศใช้ชุด `Final Core Spec` + `SRS_BASELINE/01_SRS/` v1.0.0 เป็น Authoritative New Source of Truth โดยแยก `B-F09` ที่ซ้ำกันเป็น `FR-07.1` และ `FR-10.1` ชัดเจน

## 1.5 Stakeholders, Team & Authorized Governance Roles (`VERSPORT-CHARTER-2026-01`)
- **Development Team & Document Authors:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Full-Stack Developer), นายสมหมาย สุภาวงศ์ (Full-Stack Developer)
- **Authorized Governance Approvers (2-Person Dual-Role Charter `VERSPORT-CHARTER-2026-01`):**
  - นายนรงศ์ศักดิ์ ภูมิประเสริฐ: Co-Project Owner / Sponsor, Acting Solution Architect, Acting Database Architect, Acting Security Architect
  - นายสมหมาย สุภาวงศ์: Co-Project Owner, Acting Business Owner, Acting Sports Director, Acting QA Lead
- **System User Classes:** `ROLE-01` Public/Fan, `ROLE-02` Scorekeeper, `ROLE-03` Team Manager, `ROLE-04` Event Admin, `ROLE-05` Super Admin; กลุ่ม PR/ผู้บริหารใช้งานหน้าสาธารณะและ Social Card, กลุ่ม OBS Crew ใช้ Read-Only `obs_overlay_token` (`DEC-BIZ-012`)

## 1.6 Document Conventions & Preserved ID Scheme
คง Original IDs จาก Excel ต้นฉบับ 100% (`FR-01.1..12.2`, `NFR-01..07`, `RULE-01..04`, `T01..T10`, 20 ชื่อตารางเดิม) ร่วมกับ Remediation & SRS IDs ที่ได้รับอนุมัติ (`FR-13.1..16.1`, `NFR-08..14`, `ROLE-01..05`, `PERM-*` 23 รายการ, `BR-001..008`, `SRS-IF/AUTH/AUTHZ/DATA/ERR-*` 48 รายการ, `AC-*` 97 รายการ, `T11..T30`, 5 ตารางใหม่) — รวม **117 Baselined Requirements** สถานะ **`APPROVED`** ทั้งหมด
