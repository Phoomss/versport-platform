# ภาคผนวก ข — คำย่อและสัญลักษณ์ (เวอร์ชัน 1.1.0)

> **โครงการ:** Versport — ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง (Central Sports Competition Management System)
> **เวอร์ชันเอกสาร:** **`v1.1.0-RC`** *(ปรับปรุงจาก `v1.0.0` ภายใต้คำขอเปลี่ยนแปลง `CR-001`)*
> **สถานะเอกสาร:** **`PENDING APPROVAL (CR-001)`** *(รอลงนามรับรอง `CR-001` ใน `00_Change_Control/CR-001_TechStack_NestJS_NextJS_and_Thai_Localization.md` · ชุด `SRS_BASELINE/` v1.0.0 เดิมยังคงถูกแช่แข็งไม่ถูกแก้ไขทับ)*
> **ชุดเทคโนโลยีมาตรฐาน (`CR-001`):** **Backend: `NestJS` (Node.js 20 LTS / TypeScript) · Frontend: `Next.js 14+` (React 18+ / TypeScript / PWA)**
> **ผู้จัดทำ:** นายนรงศ์ศักดิ์ ภูมิประเสริฐ, นายสมหมาย สุภาวงศ์ · **วันที่จัดทำ:** `2026-12-07`

---

| คำย่อ | ชื่อเต็ม | คำอธิบาย |
|---|---|---|
| **AC** | Acceptance Criteria | เกณฑ์ตรวจรับข้อกำหนดที่ทดสอบได้จริง (`AC-*`) |
| **ACID** | Atomicity, Consistency, Isolation, Durability | คุณสมบัติความสมบูรณ์ของ Database Transaction |
| **ADR** | Architecture Decision Record | บันทึกการตัดสินใจทางสถาปัตยกรรม |
| **API** | Application Programming Interface | ส่วนเชื่อมต่อระบบผ่าน REST/HTTP หรือ Real-Time |
| **BR** | Business Rule | กฎทางธุรกิจการแข่งขันกีฬา (`BR-001`–`BR-008`) |
| **CHG** | Change ID | รหัสติดตามการเปลี่ยนแปลงใน `CHANGELOG.md` (`CHG-001`–`CHG-108`) |
| **CMS** | Content Management System | ระบบจัดการข่าวสาร สื่อ ชนิดกีฬา และกติกา |
| **CSPRNG** | Cryptographically Secure Pseudo-Random Number Generator | ตัวสร้างค่าสุ่มปลอดภัยสำหรับ Token สาธารณะ |
| **DEC** | Decision ID | รหัสการตัดสินใจใน Decision Register (`DEC-BIZ/TECH/SEC/DB-*`) |
| **DPO** | Data Protection Officer | เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล |
| **DQ** | Disqualification | การตัดสิทธิ์การแข่งขัน |
| **FR / NFR** | Functional / Non-Functional Requirement | ข้อกำหนดเชิงหน้าที่ / ข้อกำหนดเชิงคุณภาพ |
| **H2H** | Head-to-Head | ผลการพบกันเองระหว่างทีมที่คะแนนเท่ากัน |
| **IDOR** | Insecure Direct Object Reference | ช่องโหว่การเข้าถึงข้อมูลข้ามสิทธิ์/ข้าม Tenant ด้วยการเปลี่ยน ID |
| **JWT** | JSON Web Token | โทเค็นยืนยันตัวตนสำหรับ Access Token |
| **MFA / TOTP** | Multi-Factor Authentication / Time-Based One-Time Password | การยืนยันตัวตนหลายปัจจัย |
| **OBS** | Open Broadcaster Software | ซอฟต์แวร์ถ่ายทอดสดที่ใช้โหลด Overlay |
| **PDPA** | Personal Data Protection Act (Thailand, B.E. 2562) | พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 |
| **PWA** | Progressive Web Application | เว็บแอปพลิเคชันติดตั้งบนมือถือและทำงานแบบ Offline Queue ได้ |
| **RBAC** | Role-Based Access Control | การควบคุมสิทธิ์ตามบทบาทและขอบเขตทรัพยากร |
| **RLS** | Row-Level Security | การควบคุมสิทธิ์ระดับแถวใน PostgreSQL |
| **RPO / RTO** | Recovery Point Objective / Recovery Time Objective | เป้าหมายจุดกู้คืนข้อมูล / ระยะเวลากู้คืนระบบ |
| **RTM** | Requirements Traceability Matrix | ตารางตรวจสอบย้อนกลับข้อกำหนด |
| **SLA** | Service Level Agreement | ข้อตกลงระดับการให้บริการ |
| **SSE / WS** | Server-Sent Events / WebSocket | โปรโตคอลส่งข้อมูลแบบ Real-Time (`DEC-TECH-002` ล็อกใช้ WebSocket ผ่าน Socket.IO + `@socket.io/redis-adapter`) |
| **TBD / TBC** | To Be Determined / To Be Confirmed | รอการกำหนดค่า/ตัดสินใจ / รอการยืนยันหลักฐาน |
| **VAPID** | Voluntary Application Server Identification | มาตรฐานกุญแจยืนยันตัวตนเซิร์ฟเวอร์สำหรับการส่ง Web Push (`web-push`) |
| **WCAG** | Web Content Accessibility Guidelines | มาตรฐานการเข้าถึงเนื้อหาเว็บ (Contrast `>= 4.5:1`) |
