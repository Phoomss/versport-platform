# ภาคผนวก ก — อภิธานศัพท์ (เวอร์ชัน 1.1.0)

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **เวอร์ชันเอกสาร:** **`v1.1.0-RC`** *(ปรับปรุงจาก `v1.0.0` ภายใต้คำขอเปลี่ยนแปลง `CR-001`)*
> **สถานะเอกสาร:** **`PENDING APPROVAL (CR-001)`** *(รอลงนามรับรอง `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` · ชุด `SRS_BASELINE/` v1.0.0 เดิมยังคงถูกแช่แข็งไม่ถูกแก้ไขทับ)*
> **ชุดเทคโนโลยีมาตรฐาน (`CR-001`):** **Backend: `NestJS` (Node.js 20 LTS / TypeScript) · Frontend: `Next.js 14+` (React 18+ / TypeScript / PWA)**
> **ผู้จัดทำ:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **วันที่จัดทำ:** `2026-12-07`

---

## ก.1 คำศัพท์สำคัญของระบบ

| คำศัพท์ / คำย่อ | คำจำกัดความ |
|---|---|
| **ACID Transaction** | คุณสมบัติของ Database Transaction (Atomicity, Consistency, Isolation, Durability) ที่บังคับใช้กับการยืนยันผล การเลื่อนสาย และ Unlock Cascade (`NFR-04`, `RULE-03`) |
| **Append-Only Audit Log** | ตาราง `audit_logs` ที่อนุญาตให้ Application เพิ่มแถวใหม่ (`INSERT`) เท่านั้น และเพิกถอนสิทธิ์ `UPDATE`/`DELETE` (`DBA-22`, `SRS-DATA-05`) |
| **Auto-Advance** | กลไกเลื่อนผู้ชนะไปยัง `matches.next_match_id` และผู้แพ้ไปยัง `matches.loser_next_match_id` (กรณี `third_place_rule='single'`) อัตโนมัติหลังรับรองผล (`FR-08.1`) |
| **Auto-Contrast** | การคำนวณ WCAG Luminance จากสีธีม/สีทีม เพื่อเลือกสีตัวอักษรขาวหรือดำที่มี Contrast Ratio `>= 4.5:1` อัตโนมัติ (`FR-01.3`, `NFR-05`) |
| **Bracket Lock (`RULE-03`)** | การล็อกไม่ให้ Scorekeeper แก้ผลแมตช์ที่รอบถัดไปเริ่มแข่งหรือจบแล้ว เพื่อป้องกันสายการแข่งขันผิดเพี้ยน |
| **Break-Glass Access** | โหมดการเข้าถึงฉุกเฉินของ Super Admin ที่มี Audit Reason และการแจ้งเตือน Event Admin (`DEC-SEC-002`) |
| **Bye (`is_bye`)** | การผ่านเข้ารอบอัตโนมัติในสาย Knockout เมื่อจำนวนทีมไม่เป็นกำลังของ 2 |
| **Composite Tenant FK** | Foreign Key แบบ 2 คอลัมน์ `(parent_id, event_id)` ที่บังคับให้แถวลูกอ้างอิงเฉพาะแถวแม่ใน `event_id` เดียวกัน (`DEC-DB-001`) |
| **Digital E-ID** | บัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์พร้อม QR Code (`e_id_qr_token`) สำหรับสแกนยืนยันตัวตนหน้าสนาม (`FR-04.3`, `FR-06.1`) |
| **Dispute Freeze (`BR-008`)** | การระงับ Auto-Advance และการออก E-Certificate ชั่วคราวระหว่างที่มีคำร้องทักท้วงผลสถานะ `open`/`under_review` (`DEC-BIZ-011`) |
| **Division (`divisions`)** | รุ่นการแข่งขันภายใต้ชนิดกีฬา เช่น ฟุตบอลชาย วอลเลย์บอลหญิง ที่มี Format, Score Type และ Tie-Breaker เฉพาะรุ่น |
| **Entry (`entries`)** | ระเบียนการลงทะเบียนทีม (หรือตัวแทนนักกีฬา) เข้าแข่งขันใน 1 รุ่น (`division`) |
| **Final Review Candidate** | สถานะเอกสาร SRS ฉบับรวมเล่มที่สมบูรณ์ด้านโครงสร้างและพร้อมส่งตรวจอนุมัติอย่างเป็นทางการ แต่ยังไม่ได้รับการลงนามเป็น `APPROVED SRS BASELINE` |
| **Idempotency (`RULE-04`)** | คุณสมบัติที่การส่ง Request เดิมซ้ำด้วย `client_request_id` เดียวกันให้ผลลัพธ์เดิมโดยไม่สร้างข้อมูลซ้ำ (`idempotency_keys`) |
| **Modular Monolith** | สถาปัตยกรรม Backend (`apps/api` บน `NestJS`) ที่ Deploy เป็นบริการเดียวแต่แบ่งขอบเขต Domain Modules ชัดเจน ห้ามเรียกข้าม Repository เพื่อรักษา PostgreSQL ACID Transaction/RLS และคุมการใช้ทรัพยากรบนเครื่อง `4 GB RAM` (`CR-001`) |
| **Monorepo (`pnpm` + `Turborepo`)** | โครงสร้างคลังโค้ดเดียวที่รวม `apps/web`, `apps/api`, `apps/worker` และ `packages/shared` เพื่อแชร์ Zod Schemas, Types, Error Codes และฟังก์ชันวันที่ พ.ศ. ร่วมกัน (`CR-001`) |
| **OBS Overlay** | หน้าเว็บพื้นหลังโปร่งใส (`/obs/overlay/:token`) สำหรับโหลดเข้า OBS Studio Browser Source เพื่อแสดงสกอร์สด (`FR-07.2`) |
| **Optimistic Locking** | การควบคุมการแก้ไขพร้อมกันด้วยคอลัมน์ `version` บน `matches` และ `match_entries` หาก `version` ไม่ตรงให้คืน `409 Conflict` (`DEC-TECH-003`) |
| **Path-Based Multi-Tenancy** | การแยกงานแข่งขันของแต่ละสถาบันผ่าน URL `/e/:slug` และแปลงเป็น `resolved_event_id` ใน Middleware Layer 2 (`RULE-01`) |
| **PDPA** | พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (`NFR-10`, `DEC-BIZ-014`) |
| **Provisional vs Official** | สถานะผลคะแนนชั่วคราวที่แสดงระหว่างแข่ง/รอตรวจ เทียบกับผลทางการที่ผ่านการรับรองแล้ว (`DEC-BIZ-007`) |
| **Shared 3rd Place** | อันดับ 3 ร่วม (`third_place_rule='shared'`) — ผู้แพ้รอบรองชนะเลิศทั้ง 2 ทีมได้เหรียญทองแดงร่วมกัน (`placements.rank` ไม่ตั้ง UNIQUE) |
| **Standalone Background Worker** | Process แยก (`apps/worker` บน `NestJS` + `@nestjs/bullmq`) สำหรับงานเบื้องหลังที่ใช้เวลานานหรือกิน CPU (Outbox Notification, `PDFKit`/`pdf-lib`, `sharp`, PDPA Cron) เพื่อไม่ให้บล็อก Event Loop ของคะแนนสดและ WebSocket (`CR-001`) |
| **TenantPrismaService** | บริการกลางใน `NestJS` ที่หุ้ม Prisma Interactive `$transaction` เพื่อรัน `SET LOCAL app.current_event_id` อัตโนมัติทุกคำขอระดับ Tenant ควบคู่กับ PostgreSQL RLS (`DEC-DB-001`, `CR-001`) |
| **Unlock Cascade (`DEC-BIZ-009`)** | กระบวนการรีเซ็ตแมตช์ปลายทาง คำนวณเหรียญใหม่ และเพิกถอน E-Certificate เดิมใน ACID Transaction เมื่อ Event Admin ปลดล็อกเปลี่ยนผู้ชนะ |
