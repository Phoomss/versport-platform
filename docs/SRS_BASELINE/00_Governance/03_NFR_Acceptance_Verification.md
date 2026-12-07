# GATE 3 — NFR Completeness & Business Acceptance Verification (RE-VERIFIED — PASS)

> **โครงการ:** Versport — Central Sports Competition Management System
> **วันที่ตรวจสอบซ้ำ:** `2026-12-07`
> **Source Approval Evidence:** `SRS_BASELINE/00_Governance/11_Unified_Baseline_Approval_Submission_Form.md` (Section E.1–E.3 · SHA-256: `3358324c1b6019935b0e8902395a483d8aac046b827fcb4fb53b263127cee53f`)
> **GATE 3 OVERALL STATUS:** **`PASS` (`14 / 14 NFRs APPROVED & MEASURABLE` · `5 / 5 SPOTLIGHT NFRs APPROVED`)**

---

## 1. 5 Spotlight NFR Approvals Verified (`5 / 5 PASS`)

| NFR ID | Metric | Approved Measurable Target | Measurement / Test Method | Owner & Approver | Date | Evidence Ref | Status |
|---|---|---|---|---|---|---|---|
| **`NFR-05`** | WCAG Conformance & Accessibility | **WCAG 2.1 Level AA**; Contrast `>= 4.5:1`; Keyboard Nav & Screen Reader บนหน้าสาธารณะและฟอร์มกรอกผล | Lighthouse Accessibility `>= 90` + Tab/ARIA Test (`T09`) | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | `2026-12-07` | `VERSPORT-NFR-05` | **`APPROVED`** |
| **`NFR-06`** | Platform Peak Concurrent Users | **500 concurrent users** (`100+` WS/แมตช์), สูงสุด **5 active events**, **20 live matches** พร้อมกัน | k6 Load Test (`Error Rate < 1%`) + `EXPLAIN ANALYZE` (`T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-NFR-06` | **`APPROVED`** |
| **`NFR-08`** | Availability / Uptime SLA | **`>= 99.5%` uptime** ช่วงวันจัดงาน (`07:00–21:00`); Maintenance เฉพาะ `01:00–05:00` | Uptime Monitor ตลอดช่วงจัดงาน + `/health` (`T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | `2026-12-07` | `VERSPORT-NFR-08` | **`APPROVED`** |
| **`NFR-09`** | Backup RPO / RTO | **RPO `<= 15 นาที`** (WAL Archiving), **RTO `<= 60 นาที`**, Off-site **30 วัน**, ซ้อม Restore `>= 1` ครั้งก่อนแข่ง | Staging Restore Drill จับเวลา `<= 60 นาที` (`T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | `2026-12-07` | `VERSPORT-NFR-09` | **`APPROVED`** |
| **`NFR-10`** | PDPA Data Retention & Whitelist | เก็บ PII **365 วัน** หลังปิดงานแล้ว Anonymize; Public E-Cert แสดงเฉพาะ `ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`; บังคับ Consent | PDPA Checklist & API Payload Audit (`T05b`, `T30`) | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | `2026-12-07` | `VERSPORT-NFR-10` | **`APPROVED`** |

---

## 2. Complete 14 / 14 Approved NFR Matrix (`NFR-01` – `NFR-14`)

| NFR ID | Category | Approved Measurable Target Summary | Verification Method | Approver (`2026-12-07`) | Status |
|---|---|---|---|---|---|
| `NFR-01` | Usability | Mobile `360–430px`, ปุ่ม `>= 44px`, 3 ขั้นตอน (เลือกแมตช์→กด +/-→บันทึก), Task Success `>= 95%`, Breakpoints `360–430 / 768 / 1280+`, PWA | Usability Test + Lighthouse PWA (`T04`) | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | **`APPROVED`** |
| `NFR-02` | Performance | 4G Load `<= 2s`, REST API `p95 <= 500ms` (`p99 <= 1000ms`) ที่ 500 users, WS `<= 1s`, WebP Display `<= 300KB` (Upload `<= 2MB`) | Lighthouse 4G + k6 Load Test (`T04`, `T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | **`APPROVED`** |
| `NFR-03` | Security | HTTPS, `Argon2id`, JWT 15m + Refresh 7d Rotation, 4.5-Layer + RLS, Rate Limit 5/15m + Lockout 15m, Password `>= 10` ตัว, Magic Bytes, Helmet, MFA Optional (Super Admin) | Automated Security Suite (`T06`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Security Architect) | **`APPROVED`** |
| `NFR-04` | Reliability | IndexedDB Offline Queue (TTL 24h, Max Retry 5 Exponential Backoff), Optimistic Lock `version` + `client_request_id` (Server-wins + Conflict alert), ACID Transactions | Fault Injection & Rollback Drill (`T05a`, `T07`, `T10`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | **`APPROVED`** |
| `NFR-05` | Accessibility | **WCAG 2.1 Level AA**, Contrast `>= 4.5:1`, Keyboard Nav & Screen Reader, ข้อความ/ไอคอนคู่สี | Lighthouse `>= 90` + WAVE + Tab/ARIA (`T09`) | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | **`APPROVED`** |
| `NFR-06` | Scalability | **500 concurrent users**, `100+` WS/แมตช์, `<= 5` active events, `<= 20` live matches, `<= 32` ทีม/รุ่น | k6 Stress Test (`Error < 1%`) + `EXPLAIN ANALYZE` (`T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | **`APPROVED`** |
| `NFR-07` | Portability | `.env` + Docker Compose + Migration/Seed `<= 15 นาที` บน `2 vCPU / 4 GB RAM / >= 50 Mbps` (รวม pull/build, 2 รอบ, Smoke Test ผ่าน) | Clean-Machine Drill 2 รอบ (`T08`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | **`APPROVED`** |
| `NFR-08` | Availability | **`>= 99.5%` uptime** (07:00–21:00 วันแข่ง); Maintenance 01:00–05:00 เท่านั้น | Uptime Monitor + `/health` (`T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | **`APPROVED`** |
| `NFR-09` | Backup & Recovery | **RPO `<= 15 นาที`** (WAL), **RTO `<= 60 นาที`**, Off-site 30 วัน, Restore Drill `>= 1` ครั้งก่อนแข่ง | Staging Restore Drill (`T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Database Architect) | **`APPROVED`** |
| `NFR-10` | Privacy (PDPA) | Retention **365 วัน** → Anonymize; E-Cert Whitelist (`ชื่อ-สกุล, ทีม, กีฬา/รุ่น, รางวัล, วันที่`); Mandatory Consent | PDPA Audit & Purge Job Test (`T05b`, `T30`) | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | **`APPROVED`** |
| `NFR-11` | Observability | Structured JSON Logs (Pino), `/health`, Prometheus/Sentry Alert (`5xx > 2%` หรือ `p95 > 1s` ต่อเนื่อง 5 นาที, ตอบสนอง `<= 15 นาที`), Log Retention 90 วัน | Alert Simulation & Log Audit (`T30`) | นายนรงศ์ศักดิ์ ภูมิประเสริฐ (Acting Solution Architect) | **`APPROVED`** |
| `NFR-12` | Compatibility | iOS 16+ (Safari), Android 11+ (Chrome 110+), Desktop Chrome/Edge/Firefox 2 เวอร์ชันล่าสุด, OBS Studio 29+ | Physical Device Matrix Test (`T04`, `T10`) | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | **`APPROVED`** |
| `NFR-13` | Maintainability | Unit/Integration Coverage **`>= 70%`** บน Core Logic (Bracket, RBAC, Tenant Isolation), ESLint + Prettier + Typecheck + CI Gate | CI/CD Pipeline Gate (`CI Gate`) | นายสมหมาย สุภาวงศ์ (Acting QA Lead) | **`APPROVED`** |
| `NFR-14` | Interoperability & L10n | LINE Messaging API (ตัด LINE Notify) + Web Push VAPID Outbox, Timeout 5s + Retry 3, UI วันที่ พ.ศ. / DB ISO-8601 UTC | Integration Fault & L10n Test (`T25`) | นายสมหมาย สุภาวงศ์ (Acting Business Owner) | **`APPROVED`** |
