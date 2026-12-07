# VERSPORT — Design System & UI Guidelines

> **Every Sport. Every Scale.**  
> Modern Athletic Technology / Athletic Minimalism · Mobile-first · Multi-tenant  
> มาตรฐานการออกแบบและสัญญาการส่งต่อ Figma → Frontend สำหรับระบบบริหารจัดการแข่งขันกีฬาส่วนกลาง

## 0. Document control

| รายการ | ค่า |
|---|---|
| Document ID | DS-VERSPORT-001 (เสนอ) |
| Version | v0.2.0 — Design foundation synchronized / conditional approval |
| วันที่ | 2026-12-07 |
| Owner | UX/UI Designer & Frontend Developer |
| Reviewers | สมาชิกทีม Backend / Security / Business Owner / QA Lead ตามธรรมนูญโครงการ |
| Repository path | `documentation/design/VERSPORT_DESIGN_SYSTEM.md` |
| Scope | Phase 1 ตามรายละเอียด FR รายข้อใน SRS; P2/P3 เป็น extension ที่ยังไม่เปิดใช้ |
| Requirement baseline | SRS v1.0.0 APPROVED; v1.1.0-RC ภายใต้ CR-001 PENDING SIGN-OFF ตามเอกสารต้นทาง |
| UX baseline | `VERSPORT_UX_SPEC.md` (เนื้อหาฉบับ v0.2.0-DRAFT) |
| Figma | [Versport — Design Platform](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform) |
| สถานะ | **APPROVED WITH CONDITIONS — เฉพาะ Design Foundation และ Home reference สำหรับเริ่ม FE Spec**; ไม่ใช่การอนุมัติ production, SRS CR-001 หรือการรับรองจากผู้ตรวจคนอื่น |

### 0.1 หลักการใช้งานและแหล่งอ้างอิง

- **[SRS]** = ข้อกำหนดต้นทาง ไม่เปลี่ยนเอง; **[UX]** = UX Spec v0.2.0; **[AS-IS]** = สิ่งที่ตรวจพบจริงใน Figma; **[DS]** = มาตรฐาน Design System ที่เสนอ; **[TEST]** = ผลการทดสอบที่รันจริงในรอบนี้; **[OPEN]** = รอตัดสินใจ/contract/หลักฐานเพิ่มเติม.
- [S1] `../../SRS_BASELINE_v1.1.0/Versport_SRS_Final_v1.1.0_TH.md`: บท 1, 2, 3 (`FR-01.2`, `FR-01.3` และ FR ที่ผูกกับ component), 4 (`NFR-*`), 5 (`SRS-IF-UI-*`, `SRS-ERR-*`), 7 (`RULE-*`, `BR-*`), 8 (`PERM-*`), 9 (`AC-*`, `T*`), ภาคผนวก ง (`DEC-*`).
- [S2] Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx: `FR!A5:G6`, แท็บ NFR แถว 3, 4, 7, 14, 22 (FR-01.2/01.3, NFR-01/02/05, T01/T09). ตรวจเฉพาะส่วนที่สัมพันธ์กับงานนี้ ไม่ใช่ full audit Excel.
- [S3] [UX Spec](VERSPORT_UX_SPEC.md) v0.2.0-DRAFT: §4 navigation, §5 screen inventory, §6 flows, §7 states, §8 accessibility, §10 traceability, §11 gates, §12 open decisions. หากชื่อไฟล์ในเครื่องยังมี suffix `_v0.2.0` ให้ rename ตาม repo convention ก่อนใช้ link นี้.
- [S4] [Figma Design System](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=0-1), [Mobile Prototype](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=3-2): ตรวจ inventory, modes, resolved colors, component bounds/effects, text styles และภาพตัวอย่าง; v0.2.0 แก้ source masters และตรวจซ้ำตาม §13.
- [S5] [W3C WCAG 2.1](https://www.w3.org/TR/WCAG21/) และ [Understanding 1.4.3](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum): ใช้อธิบาย contrast/reflow/keyboard/non-text contrast. เกณฑ์ของ Versport 4.5:1 สำหรับข้อความทุกขนาดและ touch target 44px ยึด SRS แม้ WCAG มีข้อยกเว้นบางกรณี.

### 0.2 Single source of truth / ลดการเขียนซ้ำ

| สิ่งที่ต้องการทราบ | แหล่งหลัก |
|---|---|
| ขอบเขต FR, phase, RBAC, กฎกีฬา, AC/T | SRS + Core Spec; ไม่คัดลอกหรือแก้ใน DS |
| หน้าจอ, flow, route proposal, UX copy, screen states | UX Spec; ใช้ Screen ID เดิม |
| Design contract, token semantics, component states, visual QA criteria | เอกสารนี้; ใช้ DS IDs ใน issue/PR |
| ภาพและ component geometry | Figma; ผูก token ตามเอกสารนี้หลัง remediation |
| ค่าที่แอปใช้จริง | source code tokens / CSS variables หลัง implement; sync กับ DS และ Figma ใน PR เดียว |
| API contract / security / state management | OpenAPI + `../frontend/VERSPORT_FE_SPEC.md` (planned) |
| ผลทดสอบการใช้งานจริง / defect | `../frontend/VERSPORT_FE_QA.md` (planned), GitHub Issues/CI |

ไม่มี requirement หรือสิทธิ์ใหม่จาก DS. ค่าและชื่อ component ในเอกสารเป็น working design contract ที่เสนอ; หากขัดกับ SRS ให้หยุดเฉพาะ module ที่กระทบและใช้ CR. ไม่จำเป็นต้องแยก Brand Guidelines, Token Spec, Component Guidelines หรือ Accessibility Checklist เป็นหลายไฟล์.

---

## 1. Design audit — สภาพปัจจุบันและแผนแก้ไข

### 1.1 Inventory ที่ตรวจจริง [AS-IS]

| รายการ | ตรวจพบ |
|---|---|
| Pages | `design system` (0:1), `mobile prototype` (3:2) |
| Variables | 33 primitive colors + 16 semantic colors + 9 dimensions = 58 ตัวแปร |
| Modes | Semantic colors 10 modes (5 themes × Light/Dark), resolved mode ของ Home ทั้ง 10 frame ตรงชื่อ |
| Components | 24 main components: 12 icons, 4 brand assets, 8 UI components; ไม่พบ component set ในหน้า design system |
| Typography | 6 local text styles (ดู §5); line height ทั้ง 6 เป็น AUTO |
| Glass | Navigation 358×73px, 4 tabs ขนาด 82×59px, blur 24px + drop/inner shadow |
| Home prototype | 10 frames 390×844px; UI ตัวอย่างเท่านั้น ไม่ใช่ responsive implementation หรือ functional E2E |
| ภาพที่ตรวจ | Sport Tech Dark (9:328): accent น้ำเงินบนพื้นมืด/selected glass มีความชัดต่ำ; ตัวอย่างยังมีชื่อทีม/คะแนนสมมติ |

| Preset | Light node | Dark node |
|---|---|---|
| Athletic | 9:41 | 9:136 |
| Sport Tech | 9:233 | 9:328 |
| Future | 9:425 | 9:520 |
| Energy | 9:617 | 9:712 |
| Universal | 9:809 | 9:904 |

Main UI components ที่มีจริง: `Home / Header` 8:62, `Button / Primary` 8:72, `Home / Event Hero` 8:74, `Home / Shortcut` 8:85, `Home / Quick Links` 8:90, `Home / Live Match Card` 8:111, `Home / Upcoming Match Card` 8:129, `Navigation / Liquid Glass / Home Active` 8:138. Brand nodes: V mark 8:53, V emblem 8:57, Wordmark 8:58, Full Lockup 11:36. ใช้ ID เหล่านี้รักษา component เดิมเมื่อปรับปรุง ไม่สร้างสำเนาที่ตัดขาดจาก instance.

### 1.2 Findings & remediation backlog

Severity: **S1** = blocker สำหรับปล่อย component/module ที่กระทบ (requirement/contrast/security), **S2** = ต้องแก้ก่อน Design-ready ของ module, **S3** = refinement/maintainability. ไม่ได้หมายความว่าระบบ production มี defect เหล่านี้แล้ว.

| Finding | Severity | หลักฐาน | วิธีแก้ / เกณฑ์ปิด |
|---|---|---|---|
| DS-A01 CTA foreground | S1 | Energy white on #EA580C = 3.56; Universal white on #059669 = 3.77 | derive `on-primary` ขาว/ดำ; ทุก normal/pressed state ≥4.5 (T09) |
| DS-A02 Dark accent | S1 | Sport Tech/Future/Universal accent บน dark base ต่ำกว่า 4.5; Energy dark บน surface ก็ต่ำกว่า | แยก brand raw, accent-text และ hero accent; ใช้ §3; ทดสอบทุก mode |
| DS-A03 Glass selected tab | S1 | Dark Sport Tech/Future/Energy/Universal ต่ำกว่า 4.5 บน active pill model; ต่ำสุด 1.42 | active solid/opaque pill + accessible ink; glass fallback; ตรวจจริงบนภาพ/เนื้อหาเลื่อน (T09) |
| DS-A04 Touch target | S1 | Primary component สูง 42px (8:72); header action group สูง 22px (8:62), icon 22px ไม่พิสูจน์ว่าพื้นที่กด 44 | primary ≥44 (แนะนำ 48); icon button hit box ≥44; ตรวจ DOM และมือถือจริง T04 |
| DS-A05 Responsive geometry | S2 | 358px fixed + gutter 16×2 ต้องใช้จอ 390px; 360px มีพื้นที่ 328px; nav/quick links fixed tabs ไม่สามารถรับรองว่าหดได้ | auto layout Fill/Hug, fluid grid, long content + 360/430/768/1280 tests |
| DS-A06 Header bounds | S2 | 8:62 สูง 44 แต่ Wordmark instance 148×100 ที่ y=-28; screenshot ยังดูปกติ | ปรับ bounding box/hug และ test header กับชื่อยาว ไม่สรุปว่าภาพถูกตัดจริง |
| DS-A07 Variant coverage | S2 | 24 components แต่ไม่มี component set; nav มี Home Active เพียง master เดียว; 6 text styles line height AUTO | สร้าง states ตาม registry เฉพาะที่ใช้จริง; เพิ่ม type/semantic status tokens; verify bindings |
| DS-A08 State truth | S1 | Home demo แสดง LIVE และตัวอย่าง 2:1 SET 3; ไม่มี result-status chip ใน live card ที่ตรวจ | แสดง match status จาก server + result status แยกกัน, ไม่สื่อ push/live stream ใน P1, ไม่แสดงสกอร์ที่ไม่มี |
| DS-A09 Dynamic theme | S1 | 10 mode เป็น preset เท่านั้น ไม่ใช่หลักฐาน custom theme runtime/tenant isolation | validate config, derive CSS tokens และ preview แยก tenant ตาม §4; T01/T06/T09 |
| DS-A10 A11y & real states | S2 | ยังไม่มีหลักฐาน keyboard/screen reader/zoom/browser/4G หรือ scorekeeper flow จริง | implement semantics + QA §10; ไม่ใช้ Figma เพียงอย่างเดียวเป็นหลักฐานผ่าน WCAG |
| DS-A11 Visual consistency | S3 | fixed height hero และ spacing/card เดิม; heading กับ wordmark ใช้ English display | กำหนด line-height/Thai fallback, asset sizing, responsive wrap; ทดสอบ theme เปลี่ยนฟอนต์ |
| DS-A12 Form/admin/domain coverage | S2 | library ปัจจุบันเน้น public Home เท่านั้น | สร้าง component ตาม W1–W5 เฉพาะ Phase 1 registry; reuse shadcn/ui ไม่สร้าง component พื้นฐานทั้งหมดใหม่ |

ตารางด้านบนเป็นหลักฐานก่อนแก้ไข (historical audit). สถานะปัจจุบันและผล retest ให้ยึด §13 ซึ่งแทนสถานะ OPEN เดิม.

## 2. Brand identity & visual language [DS]

| Attribute | Standard |
|---|---|
| Product | Versport (Versatile + Sport) |
| Slogan | Every Sport. Every Scale. |
| Personality | Dynamic, Flexible, Reliable, Professional, Inclusive |
| Style | Athletic Minimalism: headline มีพลัง แต่ UI ข้อมูลเรียบและอ่านง่าย |
| Product branding | V mark/wordmark เดิม + Athletic electric lime `#C6F432` / carbon `#111710`; ยังไม่ล็อก final logo geometry |
| Event branding | ชื่องาน/องค์กร, logo, hero, favicon, สี, font, team_label ตาม event; ไม่บังคับทุก event ใช้แบรนด์ผลิตภัณฑ์ |
| Visual priority | สถานะ/เวลา/สนาม/ผล > identity > decorative artwork; บริบท event ชัดเจนทุก management screen |
| Graphic elements | เส้นเฉียง speed lines และรูปทรง modular ใช้ใน hero/branding เท่านั้น; ไม่รบกวนตารางหรือ field input |

Logo proposal: icon-only ใช้พื้นที่อย่างน้อย 24×24px (logo ไม่เท่ากับ touch target), wordmark สูงประมาณ 28–32px ใน header; clear space อย่างน้อย 1/4 ความสูง symbol, ไม่ยืด/บีบ/เปลี่ยนสัดส่วน, พื้นหลังยุ่งให้ใช้ solid logo container. ตรวจ logo จริงก่อนอนุมัติ brand assets. Event logo ขนาดปรับตาม content, fallback เป็นชื่อ/initial ที่อ่านได้; ใช้ alt text ที่มีความหมายเฉพาะเมื่อรูปให้ข้อมูลเพิ่ม. รูป hero เป็น decorative ถ้าข้อมูลซ้ำข้อความ; ไม่ฝังข้อความสำคัญในรูปอย่างเดียว. Team colors เป็น identity ไม่ใช่ความหมายผลแพ้ชนะ.

---

## 3. Color architecture & tokens

### 3.1 Token hierarchy

```text
Primitive: palette/<HEX>, spacing/<n>, radius/<n>
    ↓ alias
Semantic: color/brand, color/background, color/text, color/accent, ...
    ↓ semantic/component alias
Component: button/primary/bg, nav/glass/surface, match/status/live, ...
    ↓
Figma component properties → CSS variables → Tailwind / shadcn/ui / domain components
```

- Primitive เป็น raw values ไม่เรียกใช้ตรงจาก screen (ยกเว้น artwork/geometry ที่ไม่ใช่ UI token). Semantic เป็นชื่อที่อธิบายหน้าที่ ไม่ใช้ชื่อสีที่ผูกกับ tenant. Component alias ใช้เมื่อต้องควบคุมหลาย state; หลีกเลี่ยงสร้าง alias ทุก property โดยไม่มีประโยชน์.
- ค่าใน §3.2 ได้ sync กับ Figma ทั้ง 10 modes แล้วใน v0.2.0; runtime ยังเป็น contract ที่ต้อง implement. รักษา `color/brand` เดิมทุก preset; แก้ foreground และ ink แทนการเปลี่ยน identity. สี hex ในตารางเป็น sRGB.
- ใช้สี semantic สำหรับ status โดยแยกจาก brand. Event Admin เปลี่ยน primary ไม่เปลี่ยนสี/ข้อความ semantic สำหรับ warning, error, official หรือ cancelled.

### 3.2 Five preset palettes — target [DS]

| Preset | Raw brand (primary) | Dark / hero base | Light base | Accent text light | Accent text dark / hero | On-primary |
|---|---|---|---|---|---|---|
| Athletic Performance | #C6F432 | #111710 | #F5F7F2 | #354D0A | #C6F432 | #000000 |
| Professional Sport Tech | #2563EB | #0B1220 | #F1F5F9 | #2563EB | #93C5FD | #FFFFFF |
| Versatile Future | #7C3AED | #17132B | #F5F3FF | #6D28D9 | #C4B5FD | #FFFFFF |
| Competitive Energy | #EA580C | #1C1815 | #FAF7F2 | #C2410C | #FDBA74 | #000000 |
| Universal Sports | #059669 | #092B23 | #F0FDF4 | #047857 | #6EE7B7 | #000000 |

Athletic foreground เดิม #111710 ก็ผ่าน 14.20:1 แต่เสนอ #000000 เพื่อให้สูตรเลือก black/white เป็นหนึ่งเดียว. Light theme ยังมี hero พื้นมืด จึงต้องใช้ `hero-accent` (สีคอลัมน์ dark/hero) ไม่ใช้ `accent` ของหน้า. ใน implementation ต้องตรวจ background จริงของ text; อย่านำ `brand` ไปใช้เป็น text class โดยไม่ตรวจคู่สี. สำหรับ CTA หรือองค์ประกอบที่ต้องแยกจากพื้นหลังใกล้เคียง ให้ใช้ border ที่ contrast ผ่าน + focus ring ไม่บังคับเปลี่ยน raw brand.

### 3.3 Existing semantic mapping → target CSS contract

ใช้ชื่อ variable Figma เดิมที่มีอยู่และเพิ่มเฉพาะที่จำเป็น. CSS values ใช้รูปแบบสีเดียวกันทั้ง codebase (เสนอ full color values เช่น `#C6F432`/`#FFFFFFE6`; ถ้า shadcn/ui version ใช้ channel format ให้แปลงใน adapter เดียว ไม่ wrap `hsl()`/`rgb()` ซ้ำ). Table นี้ไม่ล็อก library version นอก CR-001.

| Figma token (current → target) | CSS variable (proposed) | Light | Dark / behavior |
|---|---|---|---|
| color/brand | `--primary` | raw brand | raw brand |
| color/onBrand | `--primary-foreground` | computed B/W | computed B/W |
| color/background | `--background` | preset light base | preset dark base |
| color/surface | `--card` | #FFFFFF | #FFFFFF0D composite on opaque dark base; for nested/modal use opaque equivalent or dedicated elevated surface |
| color/text | `--foreground` | preset dark base | #FFFFFF |
| new color/surfaceRaised | `--popover` | #FFFFFF | #242924 (neutral opaque; validate on all presets) |
| color/muted | `--muted-foreground` | #58636B | #BCC5C2 |
| new color/mutedSurface | `--muted` | #F1F5F9 | #263246 |
| color/accent | `--accent-foreground` / `--versport-link` | accent text light | accent text dark |
| new color/accentSurface | `--accent` | #F1F5F0 | #333A35 (active pill target; other uses must test pair) |
| color/hero | `--versport-hero` | preset dark base | preset dark base |
| color/white | `--versport-hero-foreground` | #FFFFFF | #FFFFFF |
| color/heroMuted | `--versport-hero-muted` | #CBD5E1 | #CBD5E1 |
| new color/heroAccent | `--versport-hero-accent` | dark/hero accent | dark/hero accent |
| color/line | `--versport-divider` | #17203316 | #FFFFFF1A (decorative only, not control boundary) |
| new color/controlBorder | `--input`, `--versport-control-border` | #64748B | #94A3B8 |
| new color/border | `--border` | #D8E0DE (decorative) | #404A47 (decorative) |
| color/glass | `--versport-nav-glass` | #FFFFFFE6 | #171C19E6 |
| color/glassBorder | `--versport-nav-highlight` | #FFFFFFE6 | #FFFFFF55; decorative specular line only |
| color/glassActive | `--versport-nav-active` | #F1F5F0 (opaque) | #333A35 (opaque) |
| new color/glassSolid | `--versport-nav-solid` | #FFFFFF | #171C19 |
| new color/focusInner + focusOuter | `--versport-focus-inner`, `--versport-focus-outer` | #FFFFFF / #000000 | #FFFFFF / #000000; choose contrast on adjacency |
| new color/error + onError | `--destructive`, `--destructive-foreground` | #991B1B / #FFFFFF | #FECACA / #000000 |
| color/blue, color/red | sample only | #2563EB / #DC2626 | replace by actual team.color_hex with auto-contrast; not state semantics |

`--secondary` / `--secondary-foreground` ให้ alias opaque `--muted`/foreground ที่ตรวจแล้วหรือคู่สี dedicated; `--card-foreground`, `--popover-foreground` ให้เลือกสีจากพื้นจริง. ไม่สับสน `accent` ของ shadcn (surface) กับ Figma `color/accent` (ink). สำหรับ `--ring` ใช้ focus token ที่มีความต่างอย่างน้อย 3:1 กับพื้นติดกัน; double ring ขาว/ดำและทดสอบจริง. `--muted-foreground` บน muted surface และ secondary, destructive, elevated, border, interaction states ต้องตรวจเพิ่มก่อน release (matrix §11 ทดสอบเฉพาะคู่ที่ระบุ ไม่รับรองทุก token combination).

### 3.4 Semantic status tokens (theme-independent)

| Family | Light FG / BG | Dark FG / BG | Icon suggestion (Lucide) |
|---|---|---|---|
| neutral | #475569 / #F1F5F9 | #CBD5E1 / #263246 | clock / minus-circle |
| live / success | #166534 / #DCFCE7 | #BBF7D0 / #173A28 | activity / circle-check |
| finished / info | #1D4ED8 / #DBEAFE | #BFDBFE / #1E3152 | flag / info |
| warning | #92400E / #FEF3C7 | #FDE68A / #493515 | calendar-clock / triangle-alert |
| danger | #991B1B / #FEE2E2 | #FECACA / #492020 | circle-x / alert-circle |
| provisional | #854D0E / #FEF9C3 | #FEF08A / #443B17 | clock-3 |
| submitted | #5B21B6 / #EDE9FE | #DDD6FE / #34244F | send |
| verified | #155E75 / #CFFAFE | #A5F3FC / #153940 | shield-check |

Token naming: `color/status/<family>/fg`, `/bg` → `--status-<family>-fg`/`-bg`. สีชุดนี้เป็นข้อเสนอเฉพาะคู่บนพื้น opaque; ไม่แทน text ปกติบนพื้นอื่น. ผล test 16/16 คู่ใน §11. ใช้ icon+label เสมอตาม NFR-05; สีเขียวของ live ไม่ได้แปลว่าผลได้รับรองแล้ว. ใช้ medal gold/silver/bronze เป็น visual identity พร้อมข้อความ/อันดับ 1/2/3 และ contrast ที่ทดสอบได้ ไม่ใช้สีอย่างเดียว.

| Dimension | Value → family | Label/behavior (อ้าง UX §7.1) |
|---|---|---|
| Match | scheduled → neutral | รอแข่งขัน |
| Match | live → live | กำลังแข่งขัน (ไม่ imply push/stream) |
| Match | finished → finished | แข่งขันจบแล้ว ไม่เท่ากับ official |
| Match | postponed → warning | เลื่อนการแข่งขัน |
| Match | cancelled → danger | ยกเลิกการแข่งขัน |
| Result | pending → neutral | รอผลการแข่งขัน |
| Result | live_provisional → provisional | ผลระหว่างแข่งขัน + ผลไม่เป็นทางการ |
| Result | submitted → submitted | ส่งผลแล้ว/รอตรวจสอบ + ผลไม่เป็นทางการเมื่ออนุญาตแสดง |
| Result | verified → verified | ตรวจสอบผลแล้ว + ผลไม่เป็นทางการ |
| Result | official → success | ผลอย่างเป็นทางการ |
| Result | disputed → warning | อยู่ระหว่างทักท้วง + ผลไม่เป็นทางการ (P3 flow) |
| Separate flags | lock, readonly, stale, offline | ไอคอน/ข้อความแยก; offline queue P2; ไม่คำนวณ state เอง |

---

## 4. Dynamic theme engine / multi-tenant [DS + SRS]

### 4.1 Theme Studio contract

อ้าง `FR-01.2/01.3`, `AC-FR-02/03`, `PERM-EVT-02`, `DEC-TECH-005`, `NFR-02/03/05`, `RULE-01`; screen `UX-EA-02`, `UX-TM-01` ตาม UX scope. Input ที่ SRS อนุญาต: name, logo, hero_banner, favicon, theme colors, font, light/dark, team_label. Actual JSON keys, allowed fonts/secondary colors, schema version, image formats และ mode preference ต้องตกลงร่วม BE ผ่าน shared Zod schema; ไม่ประกาศ JSONB contract ใหม่ใน DS.

| Layer | Responsibility |
|---|---|
| Product shell | default Versport brand; ไม่ inherit theme tenant ก่อน resolve slug |
| Event shell | ใช้ theme_config ที่ผ่าน validation สำหรับ event ปัจจุบัน; render published values เท่านั้น |
| Preview shell | draft theme ใน subtree ของตัวอย่างมือถือ; แก้ field แล้ว derive tokens ทันที; ไม่ mutate published theme หรือทั้ง document |
| Team Manager | ดู preview read-only ตาม PERM-EVT-02 และขอบเขตที่ยืนยัน; ไม่มี save/reset theme action |
| Save | Event Admin ยืนยัน save ผ่าน server; หาก fail ให้เก็บ draft + error; success เมื่อ server commit แล้วเท่านั้น |
| Switch event/logout | reset preview/theme/context ของงานก่อนหน้า; resolve tenant ใหม่ก่อนแสดงข้อมูล; cache/metadata/favicon ต้องไม่ค้างข้าม event |
| Invalid/missing config | fallback ไป preset ที่ปลอดภัย (เสนอ Athletic) ใน event เดิม; แจ้ง validation ที่ Theme Studio; ไม่ save invalid และไม่ copy config จาก event อื่น |
| Assets | file input ≤2MB, display WebP ≤300KB ตาม NFR-02; server ตรวจ Magic Bytes/MIME/size, ไม่ยอมรับ arbitrary HTML/SVG; favicon format และ PDF validation ตาม contract |

Phase 1 preset 5 แบบเป็นตัวช่วยเริ่มต้น ไม่ใช่ข้อจำกัดของระบบ; โหมด custom ต้องใช้งานได้. Font เป็น allowlist ที่รองรับไทย/ละติน/ตัวเลข, ไม่รับ URL หรือ CSS จาก user โดยตรง. จำกัด hex เป็น `#RRGGBB` แบบ opaque (ข้อเสนอ validation รอยืนยัน schema), normalize uppercase. ถ้าองค์กรเลือก secondary สีอิ่มตัว ให้ derive on-secondary ด้วยหลักเดียวกับ primary. ไม่รับ CSS expression, script, gradient หรือ alpha เป็น arbitrary theme input ใน P1 เว้นแต่ CR/contract อนุมัติ.

### 4.2 Theme resolution & contrast algorithm

1. Resolve event + permission/lifecycle จาก source ที่เชื่อถือได้. Parse `theme_config.schema_version` ด้วย shared schema; map known values ไป internal tokens. Default palette อยู่ใน frontend source ไม่ดึง hardcoded ค่า Figma runtime.
2. เลือก mode Light/Dark ตาม policy ที่ทีมยืนยัน. เสนอ precedence: user explicit mode ที่อนุญาต → event default → OS preference เมื่อ event policy อนุญาต → Light fallback. เก็บ preference แบบ scoped ตาม event; SSR/CSR ใช้ค่าเดียวกันเพื่อลด flash; ไม่มี forced override ของ event policy เอง.
3. สำหรับ filled brand button ให้เลือกขาว/ดำที่มี contrast สูงกว่าเทียบกับพื้นหลัง opaque; compute ใหม่หาก hover/pressed เปลี่ยนสีพื้น. สำหรับ brand text บน neutral surfaces ให้เลือก preset ink หรือ derive accent ที่ผ่านทุก surface ที่อนุญาต; hero accent เป็นคู่แยก.
4. สำหรับโปร่งใส ให้ composite กับพื้นจริงก่อนวัด; หากพื้นเป็นภาพ/unknown gradient ให้ใช้ opaque backing/fallback. ไม่ถือว่า black/white ที่เลือกจาก raw hex ผ่านบน glass โดยอัตโนมัติ. สำหรับภาพ hero วาง headline ใน solid/contrast-verified scrim ที่ไม่เปลี่ยนตามพิกเซลของภาพโดยควบคุมไม่ได้.
5. ประเมินทุกคู่ที่ใช้จริงรวม normal, hover, pressed, focus, status, team badge; หากไม่ผ่านให้ปรับ ink/พื้นหรือใช้ fallback. ไม่แก้ raw brand สีที่ลูกค้าเลือกโดยไม่แจ้ง; preview แสดงว่าปรับสีข้อความเพื่อให้อ่านง่าย.

**สูตรที่ใช้ในรอบทดสอบ [TEST]:** สำหรับช่อง sRGB 0..1, linearize `c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4`; `L = .2126R + .7152G + .0722B`; contrast = `(Lmax+.05)/(Lmin+.05)`. เปรียบเทียบค่าจริงก่อนปัดเศษ. สำหรับพื้นทึบ การเลือก max contrast ระหว่างดำ/ขาวให้ค่าต่ำสุดตามทฤษฎี `sqrt(21) ≈ 4.583:1`; สำหรับพื้นหลายแบบหรือ glass ต้องทดสอบเพิ่ม.

ตัวอย่าง reference logic (เสนอ ไม่ใช่ code ใน repo ที่ deploy แล้ว):

```ts
// Internal color values only; validate input at the API/schema boundary.
type RGB = readonly [number, number, number]; // normalized 0..1
const linear = (v: number) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const lum = ([r,g,b]: RGB) => .2126*linear(r) + .7152*linear(g) + .0722*linear(b);
const contrast = (a: RGB, b: RGB) => {
  const x = lum(a), y = lum(b);
  return (Math.max(x,y) + .05) / (Math.min(x,y) + .05);
};
const black: RGB = [0,0,0], white: RGB = [1,1,1];
const onSolid = (bg: RGB) => contrast(black,bg) >= contrast(white,bg) ? black : white;
const composite = (fg: RGB, alpha: number, bg: RGB): RGB => [
  fg[0]*alpha+bg[0]*(1-alpha), fg[1]*alpha+bg[1]*(1-alpha), fg[2]*alpha+bg[2]*(1-alpha)
];
// A deterministic candidate search, quantized to 8-bit as in the audit.
const readableInk = (brand: RGB, surfaces: RGB[], mode: 'light'|'dark'): RGB | null => {
  const end = mode === 'light' ? black : white;
  for (let i=0; i<=20; i++) {
    const t=i/20;
    const candidate: RGB = [0,1,2].map(k => Math.round(255*((1-t)*brand[k]+t*end[k]))/255) as unknown as RGB;
    if (surfaces.every(bg => contrast(candidate,bg)>=4.5)) return candidate;
  }
  return null; // use a known safe opaque surface / per-surface ink, then revalidate
};
```

Audit ใช้โมเดล composite ใน encoded sRGB แบบคำนวณ ไม่ใช่การวัด pixel หลัง browser blur. โค้ดอ้างอิงด้านบนยังไม่ได้ build/type-check ใน Next.js; ต้อง unit-test และ validate actual CSS, browser rendering ก่อนปิด T09.

### 4.3 Token scoping (frontend handoff, ไม่แทน FE Spec)

```css
/* Representative contract — actual values from validated theme resolver. */
[data-versport-scope="event"] { color: var(--foreground); background: var(--background); }
.versport-primary { background: var(--primary); color: var(--primary-foreground); }
.versport-hero { background: var(--versport-hero); color: var(--versport-hero-foreground); }
.versport-hero-accent { color: var(--versport-hero-accent); }
```

ตั้ง variables บน event root และ preview root คนละ node; portaled Dialog/Popover ต้อง render ใน scope ที่ถูกต้องหรือส่ง theme scope ผ่าน provider ที่ตรวจสอบแล้ว. ห้าม global mutable CSS state ที่เอาข้อมูล A ไป B; `event_id` มาจาก server context ไม่ใช่ CSS/route guard ฝั่ง client อย่างเดียว. SSR ต้องไม่แสดง preview เป็น public, ไม่ embed private identity/asset URL ใน public cache. Figma mode ไม่ใช่ implementation ของ tenant security.

---

## 5. Typography, layout & foundations

### 5.1 Typography

[AS-IS] styles ทั้ง 6: Display/Hero Barlow Condensed ExtraBold Italic 38; Heading/Thai Noto Sans Thai SemiBold 18; Body/Thai Noto Sans Thai Regular 14; Caption/Thai Noto Sans Thai Regular 12; Label/English Inter Regular 12; Score/English Inter Bold 30; line height AUTO ทั้งหมด. เสนอปรับเป็น scale ด้านล่างเพื่อให้ deterministic และอ่านไทยได้ดีขึ้น. px เป็น design reference; CSS ใช้ rem สำหรับ type (ฐาน 16px) รองรับ zoom/text resize.

| Token | Size / line-height (px) | Weight | Usage |
|---|---|---|---|
| type/display | 38/44 mobile, 48/56 desktop | 800 italic Barlow Condensed | hero อังกฤษ ไม่ใช้กับ label ยาว; ไทย fallback Noto Sans Thai 700 |
| type/h1 | 28/40 | 700 | page heading |
| type/h2 | 24/34 | 600 | section/title |
| type/h3 | 20/30 | 600 | card heading |
| type/section | 18/28 | 600 | Home section / group |
| type/body | 16/26 | 400 | ข้อมูลหลัก/field body |
| type/body-sm | 14/22 | 400 | supporting text/table |
| type/label | 14/22 | 600 | button/field label |
| type/caption | 12/18 | 400 | metadata ไม่ใช่ข้อมูล critical เพียงอย่างเดียว |
| type/nav | 12/18 | 600 | bottom navigation |
| type/score | 30/38, 48/56 scoreboard | 700 Inter | tabular figures, `font-variant-numeric: tabular-nums` |

Thai font stack: Noto Sans Thai → system sans; English/numeric: Inter → system; display: Barlow Condensed → UI fallback. ไม่บังคับใช้ webfont ทุกน้ำหนักทุกหน้า; self-host/subset ตาม licensing ที่ทีมตรวจ, `font-display: swap`, fallback metrics ตรวจ CLS. Font custom เลือกจาก allowlist ที่ทดสอบ glyph Thai/English/number และ line-height. ห้าม clamp ชื่อ event/team ในจุดตัดสินใจจนแยกไม่ออก; ชื่อเต็มดูได้ใน detail หรือ disclosure ที่เข้าถึงได้ด้วย keyboard/touch. ทดสอบสระ/วรรณยุกต์ ชื่อยาว ภาษาอังกฤษ mixed Thai, numerals, 200% text/zoom. Date UI พ.ศ. ตาม NFR-14; timezone จาก event config ที่ยืนยัน (ไม่ hardcode timezone) และ format เวลาเดียวกันทั้ง match card/form/preview.

### 5.2 Spacing, radius, borders, elevation, motion

| Token family | Target |
|---|---|
| Spacing | 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px; 4px base; existing 4/8/12/16/24 reuse |
| Control heights | default 48px, compact interactive ≥44px, Scorekeeper +/- ≥56px (เสนอ 64 สำหรับ field UI) |
| Icon | 16 metadata, 20 small control, 24 navigation, 32 shortcut, 48 empty illustration; hit box ≥44 independent icon size |
| Radius | 4/8 chip, 12 control, 16 card, 24 hero/sheet, 40 navigation, full avatar/pill; existing 12/16/24/40 reuse |
| Border | 1px default; 2px focus with sufficient adjacency contrast; decorative divider ไม่ใช้เป็น boundary เดียวของ input |
| Elevation | card 0–1 (border/small shadow), floating nav 2, popover 3, modal 4; overlay/modal opaque content with scrim; ไม่ใช้ shadow เป็นตัวบอก state เพียงอย่างเดียว |
| Motion | fast 120ms, default 180ms, overlay 240ms (proposed); opacity/transform only when appropriate; reduced motion → instant/no unnecessary transition; no flashing ticker P1 |

Spacing rules: section padding 16 mobile, 24 tablet/desktop; cards 12–16, fields gap 8, grouped form gap 16–24, dense table row min44, score input gap ≥8. Focus/disabled state must not shift geometry. Tooltip เป็น supplementary ไม่ใช้เป็นวิธีเดียวในการให้ข้อมูล critical. Z-index proposal: content 0, sticky 20, nav 30, popover 40, dialog/sheet 50, toast 60 (ตรวจ focus และ stacking context; modal overlay must cover nav; toast ไม่บัง action). Actual stacking integrate กับ shadcn ใน FE Spec.

### 5.3 Responsive system / layout templates

| Viewport | Grid / gutter | Behavior |
|---|---|---|
| 360–430 | 4 columns, gap 8–12, margin 16 (safe area aware) | base Figma 390; Public bottom bar; Scorekeeper one column, full-width primary action |
| 431–767 | fluid mobile layout | ไม่ fix width 390px; content grows, long names wrap |
| 768–1279 | 8 columns, margin 24, gap 16 | content/form preview stacked or split; admin drawer/rail as appropriate |
| ≥1280 | 12 columns, margin 24–32, gap 24 | admin sidebar + main, max-width content ~1440px for public; tables with available space |
| 320px / 400% zoom | reflow safety test per WCAG 2.1 §1.4.10 | no whole-page horizontal scroll except genuinely two-dimensional content with alternative accessible controls; design target remains SRS 360–430 |

Breakpoint decisions are design proposals, not new product requirements. At 360px, inner width = 328px with 16px gutters, so 358px nav/cards are not reusable as fixed size. Use fill width with min-width:0, grid/flex shrink; nav tabs each flex 1, no fixed 82px; if text wraps allow height to grow. Four 44px targets fit 328px; actual labels, padding and 200% zoom must be tested. Hero no fixed height after content reflow. Keep document scroll natural; use inner scroll only when needed. Bracket/table horizontal scroll scoped to component with round-list/list fallback per UX §7.2.

| Layout pattern (UX §5.7) | Design system template |
|---|---|
| Public List & Detail | EventShell + header + content container + floating nav + optional filters |
| CRUD & Form | ManagementShell + list toolbar + table/card list + shared form/detail + sticky actions when needed |
| Workspace | Role-aware shell + context header + dashboard/task cards; no fake analytics beyond scope |
| Transactional Form | high-contrast task surface, prominent score/save, lock/error state, confirmation at correct step |
| Visual Editor | form/control panel + preview/bracket canvas, keyboard alternative, stacked mobile |
| Authentication | neutral product shell + accessible form, session/error, optional MFA only per OPEN-15 |

---

## 6. Liquid Glass Navigation — preserve identity, improve usability

**Design intent:** soft floating glass capsule only for Public navigation (Home / Schedule / Results / More). คง design concept ที่ผู้ใช้เลือก; ไม่เพิ่ม Capture หรือ tab อื่นจากภาพอ้างอิง. Admin ใช้ solid sidebar/drawer; Scorekeeper ใช้ high-contrast task navigation. Glass เป็น progressive enhancement ไม่ใช่ core functionality.

| Property | Existing Figma | Target [DS] |
|---|---|---|
| Width | 358px fixed | fluid `min(100% - 2*gutter, max-content-width)`; centered; mobile 328/358/398 at 360/390/430 |
| Height | 73px | min 73px; grow with text; 6px internal gap/padding, each item ≥44px |
| Radius | 40px | 40px/full capsule; selected tab pill |
| Surface | #FFFFFFB8 / #343A38C7 | #FFFFFFE6 / #171C19E6; solid fallback #FFFFFF / #171C19 |
| Selected | #FFFFFFD9 / #FFFFFF26 | opaque #F1F5F0 / #333A35; text contrast per §3; add non-color active marker (e.g. filled icon + visible label, aria-current) |
| Blur | 24px background | max 24px as enhancement; lower/disable if performance or legibility affected |
| Shadow | 0,7,20 @20% black; inner 0,1,2 @24% white | retain moderate elevation and edge highlight; decorative only |
| Insets | home frame y751, h73, bottom20 | fixed/sticky by tested layout; bottom offset `max(12px, env(safe-area-inset-bottom))`; reserve actual measured nav height + insets + gap in content |

Implementation proposal: `backdrop-filter: blur(24px)` + WebKit equivalent when supported, base style solid fallback, switch to translucent only when known readable. For opaque/unknown image backgrounds or forced colors/reduced transparency setting when supported, use solid. Reduced motion disables animated active-pill motion. No nested blur, continuous glowing/animated background or expensive effects across list cards. Glass active FG on pill and inactive FG on actual composite must pass ≥4.5; essential icon/control state contrast ≥3; selected action not distinguished by color alone. Use native `<nav aria-label="เมนูหลัก">` and links with `aria-current="page"`, not ARIA tabs for route navigation. Ensure keyboard focus visible, order correct, browser Back works, no overlay of input keyboard / bottom CTA / safe area. At zoom if capsule cannot fit use accessible compact/wrapped navigation rather than hide essential labels. Dialog traps focus and covers nav.

Test before release: 360/390/430 + iOS Safari/Android Chrome, scroll over light/dark/image extremes, active all four tabs, no blur support, reduced motion, 200% text/zoom, keyboard, focus, touch target, last list item visible, no horizontal overflow. Performance with blur on/off compare against NFR-02; no invented ms from Figma. See DS-A03/04/05 and §11 numeric model.

---

## 7. Component library & Figma-to-code contract

### 7.1 Strategy / naming

Use shadcn/ui for generic accessible primitives where compatible with locked stack; customize tokens and wrappers rather than reimplement basic controls. Domain components belong to feature layer, composed of base controls. No new framework/library introduced here. Figma `Domain / Component` + variant properties `Size`, `State`, `Kind` etc; code PascalCase (`MatchCard`, `ScoreInput`, etc). One component master / set, use instances; theme via modes, not variants per tenant/mode. Variant axes only when visually/behaviorally necessary; text/boolean/instance swap for label/icon. Do not combine every axis Cartesian product without usage. Stable IDs below used for tracking, not SRS requirement IDs.

`Existing` = actual base in Figma, not complete; `P1 planned` = create during slice; `Conditional` = UX open decision/permission; `P2/P3` = extension only. Code names and paths are proposed; FE Spec finalizes folder structure. `components/ui/*` for generic, `components/layouts/*` shells, `features/<domain>/components/*` domain. Do not couple shared primitive to API/business logic.

### 7.2 Core component registry (Phase 1)

| DS ID | Figma / code name | Variants / behaviors | Screen refs / source | Status |
|---|---|---|---|---|
| DS-C01 | Action / Button → Button | primary, secondary, outline, ghost, destructive; default/hover/pressed/focus/disabled/loading; icon optional; ≥44 | all; NFR-01/05 | Primary 8:72 existing; expand |
| DS-C02 | Action / Icon Button → IconButton | 44/48 hit box; accessible label; toggle pressed only when applicable | PUB, admin, score; NFR-01/05 | planned |
| DS-C03 | Form / Field → FormField, Input, Textarea | label, helper, required, error, read-only, disabled; input type/mode; preserve draft | AUT, EA-02–08, EA-12, SA; SRS-ERR-01 | planned |
| DS-C04 | Form / Select → Select, Combobox | single/multi only per contract, search when long, no options, keyboard | filters, EA-05–08, EA-12; FR-05.4/13.3 | planned |
| DS-C05 | Form / Selection → Checkbox, RadioGroup, Switch | selected/indeterminate (where needed), focus, disabled, label; confirm destructive changes | EA-02/03/05/12; NFR-05 | planned |
| DS-C06 | Form / Date Time → DateTimeField | date/time/range, timezone, Thai display, invalid; input fallback for keyboard | PUB-04, EA-03/08; BR-006/NFR-14 | planned |
| DS-C07 | Form / Upload → FileUploader | idle/select/progress/success/error/retry/remove; client hint + server verdict | EA-02/03/04/06/07; FR-01.2/03.1, ERR-01/10 | planned |
| DS-C08 | Data / Search & Filter → FilterBar | search/date/filter chips, mobile sheet, reset/applied count, empty/no results | PUB-04/03, EA lists; FR-05.4/T19 | planned |
| DS-C09 | Data / Table & List → DataTable, ResponsiveList | header, sort (if contract), loading/empty/error, pagination, row actions, accessible headers | EA/SA CRUD, PUB medals; NFR-01/05 | planned |
| DS-C10 | Feedback / Notice → Alert, InlineMessage, Toast | info/success/warning/error; polite status or alert as appropriate; no auto-dismiss critical error | all; SRS-ERR-* | planned |
| DS-C11 | Feedback / State → Skeleton, EmptyState, ErrorState | initial/refresh, empty/no result, retry, 403/404, locked, archived | all; UX §7 | planned |
| DS-C12 | Overlay / Dialog → Dialog, AlertDialog, Sheet | focus trap/restore; close/cancel; confirm/destructive; busy, error; reason when required | DLG-01–07; RULE-03/NFR-05 | planned |
| DS-C13 | Layout / Header → EventHeader, ProductHeader | product/event identity, long name, context, action buttons | PUB/AUT/management; FR-01.2 | Header 8:62 / brand nodes existing; refine |
| DS-C14 | Navigation / Liquid Glass → PublicBottomNav | four active states, solid fallback, focus, safe area; aria-current | PUB; UX-DEC-03 | 8:138 existing; expand |
| DS-C15 | Navigation / Management → Sidebar, Drawer, Breadcrumb, ContextSwitcher | role/scope, current event, collapsed/open, read-only, mobile | EA/SA/SK/TM; RULE-01, PERM-* | planned |
| DS-C16 | Home / Hero & Quick Links → EventHero, ShortcutGrid | optional banner, fallback, primary action, text wrap, CTA role | PUB-02; FR-01.2, UX §5.1 | 8:74/85/90 existing; refine |
| DS-C17 | Sport / Team Identity → TeamIdentity | crest/initial, color + name, long/unknown team, optional seed/slot | PUB-04–07/10/11, EA-06/08/09, SK | planned; sample inside 8:111 |
| DS-C18 | Sport / Match Card → MatchCard | scheduled/live/finished/postponed/cancelled, score nullable, result status separate, compact/detail, TBD | PUB-02/04/05/09; FR-05.4, BR-006/007 | 8:111/129 existing; consolidate |
| DS-C19 | Sport / Status → MatchStatus, ResultStatus, LockIndicator | separate enums, text/icon, semantic token, unknown-safe; no state computation | PUB/EA/SK; BR-006/007, RULE-03 | planned |
| DS-C20 | Sport / Score Input → ScoreInput | points/sets/time/esports from config; numeric controls +/-, pending/locked/conflict/submitted | SK-02, EA-10; FR-06.2/15.1, T04/T20 | conditional OPEN-01/06/12 |
| DS-C21 | Sport / Bracket → BracketNode, RoundList, BracketEditor | TBD/bye/live/finished, seed, connector, focusable alternative, 4–32 teams | PUB-10, EA-09; FR-08.1/14.2, T05a | planned |
| DS-C22 | Sport / Placement → PlacementList, MedalTable | Olympic order, rank3 shared, zero/empty, official/provisional as allowed | PUB-11, EA-11; FR-08.3, RULE-02 | planned |
| DS-C23 | Domain / Venue & Share → VenueCard, ShareSheet, QRView | map/image fallback, copy link, QR + accessible link, failure state | PUB-05/08, EA-07, DLG-01; FR-05.1/09.3 | planned |
| DS-C24 | Domain / News → NewsCard, NewsEditor | pinned/category/published; draft/scheduled only admin; image fallback | PUB-02/03, EA-03; FR-02.1/02.3 | planned; gallery conditional OPEN-04 |
| DS-C25 | Domain / Theme Studio → ColorField, ThemePreview, ThemeSettingsForm | hex validation, computed ink preview, light/dark, draft/save/read-only | EA-02/TM-01; FR-01.2/01.3 | planned |
| DS-C26 | Domain / Schedule → ScheduleForm, ConflictPanel | date/time/venue/team, duration, hard/soft collision according to contract, old/new time | EA-08, DLG-03; FR-05.2/15.2, T03a/T28 | planned; OPEN-12 |
| DS-C27 | Domain / Result Review → ResultReview, ImpactPreview | current version, review/verify, lock, reason, double confirmation, controlled cascade | EA-10, DLG-04/06; RULE-03, FR-15.1 | planned; OPEN-06/08 |
| DS-C28 | Domain / Membership & Event → MemberPicker, SportAssignment, EventStatus, EventForm | scope badge, active/inactive, lifecycle, permission errors, clone preview | EA-12, SA-01/02, AUT; FR-01.1/13.1–13.4 | planned; OPEN-08/16 |
| DS-C29 | Domain / Auth → AuthForm, AccountForm | password visibility, inline policy, expiry, lockout, neutral response, conditional MFA | AUT-01–03; FR-12.1/13.2 | planned; OPEN-05/15 |

Static About page (`UX-PUB-12`) uses base layout, text, image and links, no special component needed. `UX-PUB-01` platform directory uses list/cards with permitted events only (OPEN-13); `UX-EA-01` Dashboard uses shared Workspace/summary components. Registry groups reusable implementations instead of duplicating 32 screen specs. UI actions obey UX Spec §5.8, SRS §8; component does not grant permission.

### 7.3 Interaction state contract (all applicable components)

| State | Visual + behavior |
|---|---|
| Default | meaningful label, normal contrast, stable size |
| Hover | pointer-only enhancement; no hidden critical information; recompute text contrast if fill changes |
| Focus-visible | visible 2px+ outline/ring separated from control, sufficient adjacent contrast; no layout shift |
| Pressed / selected | shape/icon/label change as well as color; state reflected in aria-pressed/aria-selected/aria-current only as appropriate |
| Disabled | non-interactive, explain why if user has permission but state locked; no hover-only explanation; no unauthorized action |
| Loading / saving | stable width, spinner + meaningful text, prevent repeated mutation; keep focus when possible; success only after server acknowledgment |
| Error / invalid | label + text + icon, associated error with `aria-describedby`/`aria-invalid`; not color alone; field retains valid input |
| Read-only | data still readable; distinguish from disabled control; action removed or blocked with reason from allowed state |
| Empty vs zero | `—` or explicit missing data, not `0`; zero is valid score; show no results vs no data separately |
| Conflict / stale | show server latest state and safe retry/reload; do not overwrite automatically; use UX §7.4/7.6 |
| Offline / unknown submission | P1 show connection/error and check current server state; no promise of offline save; P2 sync UI only after FR-06.3 |

Buttons use min target 44, default 48. Destructive states require text labels, appropriate confirmation and API validation; not every ordinary save needs confirmation. Score Entry ≤3 steps defined by NFR-01; do not add extra navigation/dialog to routine score save. Confirmations for unlocking/cascade are business-critical and not part of routine score flow. Dialog title, description, focus trap/restore, Escape/close where safe, explicit primary/cancel; do not allow accidental dismissal of destructive in-flight action. Form label remains visible; use native semantics and autocomplete where appropriate. No fake interactive state when feature not implemented.

### 7.4 Sports component details (critical)

**MatchCard / Scoreboard:** name of sport/division, round (if available), participants, start time/venue, match status, score if available, result status separately when allowed, update time when supplied, tap to detail. `match.status=live` may exist in P1 but does not promise real-time WebSocket, use “กำลังแข่งขัน” with last known update only if contract provides. Missing score `— : —`, zero `0 : 0`, bye/TBD distinct from real opponent. Team identity uses name + crest/color with on-color foreground. Don't derive winner or official from score numbers. Long team names wrap; score tabular. Verify layout at 360px with 2 long Thai names; data from same event only.

**ScoreInput:** select match → input +/- or valid typed value according to `score_type` → save/send per contract; button ≥44, target proposed ≥56, separate score buttons and destructive action; no gesture-only controls. Set count, units, BO3/BO5, allowed tie, score validation from division contract, not hardcoded sports rule. Show source/version conflict and lock reason. P1 online working scope conditional OPEN-01; P2 Offline/QR/live push must not be enabled early.

**BracketNode:** two slots, seed/bye/TBD, readable scores + match/result status; expand accessible match detail, round list alternative for keyboard, screen reader and mobile; connectors decorative with equivalent ordering/labels; support 32 teams test. Manual P1 editor uses select/link controls, not drag-only; cycle/cross-division errors from server; no auto-scheduler P3 UI. Round robin auto standings P3; OPEN-07 governs P1 format behavior.

**MedalTable/Placement:** numeric rank, team name, gold/silver/bronze counts (labels), total when data supplies, sort Olympic gold→silver→bronze from server; shared third shows both entries; no client business recomputation. Pending/official use separate status where API permits. Use semantic table header + caption; mobile list or scoped scroll.

**ThemePreview:** exact same tokens/typography/layout components as real public view; sample data clearly labeled; draft and published distinct; mode switch updates preview not global settings; label contrast status and actual derived ink; file errors inline, reset to saved (UX proposal), read-only TM. No iframe that can leak tenant or unsafe styles.

### 7.5 Extension registry (not part of P1 build)

| Phase | Component family | Requirement |
|---|---|---|
| P2 | AthleteRegistration, AthleteReview, DigitalEId, QrScanner, CheckInResult | FR-04.2/04.3, 06.1, 14.1; PDPA/OPEN-09 |
| P2 | OfflineQueueIndicator, SyncConflict, LiveScoreboard, OBS overlay (transparent dedicated route) | FR-06.3/07.1/07.2; UX OPEN-11 |
| P2 | FanMode, NewsTicker, Gallery, IndividualRanking | FR-09.1/02.2, DEC-BIZ-001; OPEN-02/04 |
| P3 | AutoSchedulePreview, Standings, CertificateViewer/Verify, SocialCard | FR-05.3/08.2/08.4/09.2/15.4 |
| P3 | NotificationSettings, AuditViewer, DisputeForm/Review, Export/Analytics | FR-10.1/11.1/11.2/12.2/15.3/16.1; core audit dependency remains P1 |

Can reserve semantic state enum for compatibility without adding routes/menu/interactive buttons. Do not build all extension components until FR phase is confirmed.

---

## 8. Accessibility, localization & field usability

| ID | Rule [DS unless cited] | Evidence / acceptance |
|---|---|---|
| DS-Q01 | text ≥4.5:1 (SRS stricter than WCAG large-text exception); essential icon/indicator/boundary ≥3:1 (WCAG 1.4.11); adjacent pairs only as used | numerical unit tests + actual rendered combinations, axe/WAVE, manual T09 |
| DS-Q02 | 44×44 CSS px min touch (SRS NFR-01); 56+ score controls proposed; keyboard alternatives | actual DOM bounds and field iOS/Android test T04 |
| DS-Q03 | use color+text/icon; programmatic label/state, native heading order/landmarks; keyboard logical order/focus visible | Tab/Shift+Tab, Enter/Space, screen reader VoiceOver/TalkBack; T09 |
| DS-Q04 | labels/hints/errors tied to field; announce meaningful changes via appropriate status region; avoid announcing every score change or duplicate messages | manual form/async state test; screen reader verification |
| DS-Q05 | responsive 360/390/430, 768, ≥1280; reflow 320/400% and text resize 200%; no loss of data/actions | browser resize/zoom, long Thai names, density test |
| DS-Q06 | motion optional, no rapid flashing; reduce motion, solid glass fallback, no hover-dependent interaction | OS preference/browser test |
| DS-Q07 | correct Thai language `lang="th"`, English segments when useful; dates พ.ศ., UTC storage per SRS; screen reader score reading e.g. ทีม A สอง ทีม B หนึ่ง | locale/date/timezone fixtures; `NFR-14`, T25 relevant scope |
| DS-Q08 | semantic links, actionable route nav; forms label, aria-current; table `<th scope>` and accessible bracket equivalent | DOM/accessibility tree + real assistive technology |
| DS-Q09 | public page avoids personal data; private assets not exposed; disabled/archived/forbidden states do not reveal protected details | cross-tenant/role negative tests T06; BE validates authorization |
| DS-Q10 | NFR-02 ≤2s homepage 4G, images display WebP ≤300KB/input ≤2MB; avoid blur on large surfaces, lazy noncritical assets, render data before decorative motion | Lighthouse 4G + real device, performance collaboration BE; not measured yet |

NFR-05 Lighthouse Accessibility ≥90 target is supplementary, not proof of WCAG AA conformance. Usability score entry task success ≥95%/≤3 steps per NFR-01; use UX Spec test tasks and log actual success/time/errors in FE QA. PWA basic installability per NFR-01; advanced offline queue tests P2 pending OPEN-11. Browser matrix NFR-12 (iOS16+ Safari, Android11+/Chrome110+, desktop last 2 Chrome/Edge/Firefox); actual browser test needed. For reduced-transparency/forced-color support, use progressive fallback; verify on real device instead of assuming media query availability.

## 9. Figma remediation & handoff workflow

### 9.1 Figma structure (do not recreate existing file)

Keep existing pages and migrate to UX Spec proposed structure only when team agrees. In `design system`: sections `00 Foundations`, `01 Color & Theme`, `02 Type`, `03 Dimensions`, `04 Base Components`, `05 Domain Components`, `06 Navigation & Layout`, `07 QA Samples`, `99 Deprecated`. Existing 10 Home frames remain visual regression references; mark as exploration until corrected. Avoid designing all 32 screen groups × 10 theme modes; one base layout + actual representative mode/screen tests.

Collections: keep `Versport / Primitives`, `Versport / Semantic colors`, `Versport / Dimensions`; add missing variables alias primitives, 10 semantic modes, typography styles, status, component-specific tokens only as needed. Add modes for test custom color via scoped preview rather than endless tenant modes. Explicit scope for variable picker (e.g. text fills only for ink, gap for spacing, corner radius for radius). Do not delete existing tokens in use; deprecate with replacement mapping. If account limits prevent modes, use documented fallback copies for samples, but maintain a single runtime token resolver.

| Batch | Actions | Evidence to close |
|---|---|---|
| B1 / W1 | Apply §3 target ink/foreground, nav surface/fallback, hero accent and semantic states; modify source masters not instances | contrast unit results + Figma resolved pairs + 10 mode snapshots representative |
| B2 / W1 | button 48px, icon hit box ≥44, header hug, fluid nav/hero/grid; add type styles & dimensions | 360/390/430 render, 200% text sample, no clipping |
| B3 / W1–W2 | base controls/field, feedback, shell, table/list, modal and theme preview; states and accessibility annotations | component registry + Figma instance link + code mapping |
| B4 / W3–W4 | match card/state, score input, schedule conflict, bracket, placement, result review | critical flows, exact data/action contract, state/permission tests |
| B5 / W5 | public page polish, theme stress, all required states, visual QA | G1/G2 then G3 evidence per UX Spec §11 |

### 9.2 Naming, mapping & governance

Frame name from UX: `UX-PUB-04 / Schedule / Mobile / Default`; component name `Sport / Match Card`, set variant `Status=Scheduled, Density=Default` (result status via nested separate component). Figma design description/issue should record `DS-Cxx / UX screen / FR / Figma node link / code path / state / accessibility note / AC/T / open decisions`. No new documents per component. Code mapping uses `Button`/`Input` (shadcn wrappers) and `MatchCard`, `ResultStatus` etc; actual paths finalized FE Spec. Record code reference in Figma description or code connect if available, not require paid features.

Change workflow: issue with reason → check FR/phase → test affected tokens/components → update Figma + token code + document version in one PR → screenshot/QA evidence → review by teammate → merge. If a change alters FR/permission/phase use CR (do not approve in DS). For breaking token changes add replacement/deprecation before removal. Keep stable filename + revision history in Git. Minor visual fix does not require duplicate SRS or separate SDD for each component.

### 9.3 Definition of ready / done (connect UX gates)

- G0 Scope-ready: Screen ID/FR/AC, role, phase, source and open decision resolved for slice.
- G1 Design-ready: component master/variant bound to semantic tokens, required states, responsive behavior, focus/text/contrast spec, Figma link, visual checks. Home foundation ผ่านเกณฑ์เฉพาะที่ตรวจใน §13; full G1 ของทุก module ยังไม่ครบ.
- G2 Dev-ready: G1 + shared schema/OpenAPI contract, token-to-code mapping and fallback, no hidden data/security assumptions. Use same DS-C IDs in issue/PR.
- G3 Implementation QA: tests executed on actual code/device, visual parity, contrast and target bounds, a11y, performance gates, permission/tenant checks as applicable. Store evidence in FE QA. Numeric audit alone is not G3.

---

## 10. Test plan & traceability (not duplicate FE QA)

| DS test ID | Requirement / AC / T | Verification | Current evidence |
|---|---|---|---|
| DS-T01 | FR-01.2 / AC-FR-02 / T01 | resolve all 10 preset modes; custom draft preview, save & switch tenants A/B; logo/font/team label update | Figma modes verified; runtime pending |
| DS-T02 | FR-01.3 / AC-FR-03 / T09, NFR-05 | primary/hero/accent/glass/status contrast, arbitrary colors, invalid/fallback, hover/pressed | numeric audit §11; Figma selected pairs retest PASS §13; code pending |
| DS-T03 | NFR-01 / AC-NFR-01 / T04 | actual target sizes, 360–430, scorekeeper ≤3 steps & ≥95% task success, PWA install | Historical 42px fail; fixed to 48px, header 44px and 360/430 reference checked §13; runtime pending |
| DS-T04 | NFR-05 / AC-NFR-05 / T09 | tab/focus/screen reader, reflow, 200% text, no color-only status, forced colors/reduced motion | planned |
| DS-T05 | NFR-02 / AC-NFR-02 / T04/T30 | 4G homepage ≤2s, images, nav blur on/off; CLS and heavy font/asset budget | planned, joint BE |
| DS-T06 | FR-05.4 / AC-FR-15 / T19; BR-006/007 | schedule filters/status and result display; zero/missing, long Thai content, unknown status | proposed cases; prototype fixture only |
| DS-T07 | FR-06.2/15.1 / AC-FR-17/39 / T04/T20/T07 | score type forms, validation, save/locked/conflict, official separation | conditional OPEN-01/06/12; planned |
| DS-T08 | FR-08.1/08.3/14.2 / AC-FR-21/23/38 / T05a/T07 | bye, 32 teams, shared third, keyboard bracket alternative, cascade preview | planned |
| DS-T09 | RULE-01, FR-13.1/13.3 / AC-FR-33/35 / T06 | tenant/theme isolation, role/action access, cache/portal scope, unauthorized deep links | planned joint BE; visual shell not security proof |
| DS-T10 | NFR-12 / AC-NFR-12 / T04/T10 | browser/device matrix, no blur fallback, safe areas and keyboard; OBS only P2 | planned |
| DS-T11 | FR-01.2, NFR-02/03 / AC-FR-02 / T01 | upload >2MB, invalid types, processing fail, preview rollback, output ≤300KB | planned joint BE |

Test IDs DS-* supplement existing AC/T; no new product requirement. FE QA owns real test runs. For each check save build/commit, Figma node ID, role/event, viewport/browser/mode/config, expected, measured actual, pass/fail, screenshot/trace link, defect & retest. Use representative screen fixtures: short/long Thai + English names, missing logo/banner, 0 and null score, postponed without new time, 32 teams, shared rank 3, pending/official states, archived/private/suspended per policy, validation/409/403, low connection. Use all 10 modes for theme smoke and automated pair checks, black/white/custom saturations for derived colors, then visual regression on high-risk screens rather than duplicating all screens manually.

## 11. Executed audit evidence [TEST]

### 11.1 Color comparison methodology

Figma resolved semantic colors from all 10 frames in §1.1 on 2026-12-07. Existing `surface` dark #FFFFFF0D composited on dark background; glass existing light #FFFFFFB8, dark #343A38C7; active existing light #FFFFFFD9/dark #FFFFFF26 composited on glass. Test pairs per mode: B=CTA onBrand/brand, H=hero accent/hero, A=accent/page, S=accent/card, N=active nav label/active pill, I=muted/inactive glass, F=foreground/page, C=foreground/card, M=muted/card. Old test uses actual resolved values (and expected opaque layer underneath based on Home); target uses §3.2, §3.3. In target I tested worst of solid black, white and page backdrop with target translucent glass. For other pairs backgrounds are as specified in table, no arbitrary nested layers. Compute formula §4.2 on unrounded values; table display rounds to 2 decimals; `FAIL` when <4.5. This is analytical color contrast, not pixel sampling or a full WCAG audit. Nine pairs × ten modes = 90 checks (some same values repeat between modes by design).

### AS-IS — existing colors

| Theme | Mode | B | H | A | S | N | I | F | C | M | Result |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Athletic | Light | 14.20 | 14.20 | 8.78 | 9.47 | 9.44 | 6.03 | 16.87 | 18.20 | 6.15 | 9/9 |
| Athletic | Dark | 14.20 | 14.20 | 14.20 | 12.53 | 6.33 | 7.39 | 18.20 | 16.06 | 9.10 | 9/9 |
| Sport Tech | Light | 5.17 | 3.62 FAIL | 4.72 | 5.17 | 5.15 | 6.00 | 17.09 | 18.72 | 6.15 | 8/9 |
| Sport Tech | Dark | 5.17 | 3.62 FAIL | 3.62 FAIL | 3.23 FAIL | 1.59 FAIL | 7.47 | 18.72 | 16.67 | 9.45 | 5/9 |
| Future | Light | 5.70 | 3.16 FAIL | 6.48 | 7.10 | 7.08 | 6.00 | 16.44 | 18.03 | 6.15 | 8/9 |
| Future | Dark | 5.70 | 3.16 FAIL | 3.16 FAIL | 2.79 FAIL | 1.42 FAIL | 7.38 | 18.03 | 15.91 | 9.02 | 5/9 |
| Energy | Light | 3.56 FAIL | 4.95 | 4.85 | 5.18 | 5.16 | 6.04 | 16.50 | 17.63 | 6.15 | 8/9 |
| Energy | Dark | 3.56 FAIL | 4.95 | 4.95 | 4.34 FAIL | 2.26 FAIL | 7.31 | 17.63 | 15.44 | 8.75 | 6/9 |
| Universal | Light | 3.77 FAIL | 4.03 FAIL | 5.24 | 5.48 | 5.47 | 6.08 | 14.52 | 15.20 | 6.15 | 7/9 |
| Universal | Dark | 3.77 FAIL | 4.03 FAIL | 4.03 FAIL | 3.49 FAIL | 2.06 FAIL | 7.04 | 15.20 | 13.15 | 7.45 | 4/9 |

### Target — proposed corrections

| Theme | Mode | B | H | A | S | N | I | F | C | M | Result |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Athletic | Light | 16.39 | 14.20 | 8.78 | 9.47 | 8.60 | 4.93 | 16.87 | 18.20 | 6.15 | 9/9 |
| Athletic | Dark | 16.39 | 14.20 | 14.20 | 12.53 | 9.12 | 7.36 | 18.20 | 16.06 | 9.10 | 9/9 |
| Sport Tech | Light | 5.17 | 10.38 | 4.72 | 5.17 | 4.69 | 4.93 | 17.09 | 18.72 | 6.15 | 9/9 |
| Sport Tech | Dark | 5.17 | 10.38 | 10.38 | 9.25 | 6.48 | 7.36 | 18.72 | 16.67 | 9.45 | 9/9 |
| Future | Light | 5.70 | 9.77 | 6.48 | 7.10 | 6.45 | 4.93 | 16.44 | 18.03 | 6.15 | 9/9 |
| Future | Dark | 5.70 | 9.77 | 9.77 | 8.62 | 6.33 | 7.36 | 18.03 | 15.91 | 9.02 | 9/9 |
| Energy | Light | 5.90 | 10.46 | 4.85 | 5.18 | 4.70 | 4.93 | 16.50 | 17.63 | 6.15 | 9/9 |
| Energy | Dark | 5.90 | 10.46 | 10.46 | 9.16 | 6.93 | 7.36 | 17.63 | 15.44 | 8.75 | 9/9 |
| Universal | Light | 5.57 | 9.97 | 5.24 | 5.48 | 4.98 | 4.93 | 14.52 | 15.20 | 6.15 | 9/9 |
| Universal | Dark | 5.57 | 9.97 | 9.97 | 8.63 | 7.67 | 7.36 | 15.20 | 13.15 | 7.45 | 9/9 |

**ผล:** Existing 69/90 ผ่าน (21 ไม่ผ่าน); proposed 90/90 ผ่านในชุดคู่สีที่ทดสอบ. Existing minimum 1.42:1 (Future Dark selected nav); proposed minimum 4.69:1 (Sport Tech Light selected nav). ตารางนี้เป็นผลก่อน sync; §13 ยืนยันการอ่านค่าจริงหลัง sync. ยังไม่ได้ทดสอบทุกคู่สีของ token ใหม่หรือ runtime.

### 11.2 Semantic colors, custom theme & geometry

| Test | Actual result | Status |
|---|---|---|
| neutral status FG/BG | light 6.92:1 / dark 8.69:1 | PASS both |
| live status FG/BG | light 6.49:1 / dark 10.36:1 | PASS both |
| finished status FG/BG | light 5.49:1 / dark 9.14:1 | PASS both |
| warning status FG/BG | light 6.37:1 / dark 9.35:1 | PASS both |
| danger status FG/BG | light 6.80:1 / dark 9.61:1 | PASS both |
| provisional status FG/BG | light 6.38:1 / dark 9.58:1 | PASS both |
| submitted status FG/BG | light 7.57:1 / dark 10.01:1 | PASS both |
| verified status FG/BG | light 6.49:1 / dark 9.95:1 | PASS both |
| Custom on-primary | 4,096 deterministic colors (R/G/B in 0,17,...,255); 4,096/4,096 pass; min 4.58429 at #8855EE | PASS numeric |
| Custom accent search | 8,192 cases (4,096 colors × Light/Dark Athletic neutral surfaces, each candidate checked on page/card/active pill); 0 failures, min 4.500149:1 | PASS numeric |
| Existing primary bounds | 326×42px < 44px height | FAIL geometry |
| Existing bottom nav target sizes | 4 tabs 82×59px on 390px base | PASS geometry only |
| Existing fixed width at 360 | 358px component vs available 328px (16px margins) | FAIL fixed-width contract; no actual 360 render |
| Existing header bounds | actions 22px tall; wordmark instance 100px high inside 44px header | REVIEW; hit box/overflow must verify |
| Figma mode resolution | 10/10 home frame names match assigned semantic mode | PASS inventory |
| Existing type styles | 6 styles, all AUTO line-height | REVIEW for Thai/resize |


Custom sample is a deterministic grid, not random sampling or exhaustive RGB 16,777,216 cases. Tested `readableInk` candidate step 0.05 with 8-bit rounding and Athletic surfaces only (not all possible custom surfaces). White/black backdrop bounds for target inactive nav foreground represent a simplified compositing model; blur, image/scrim, antialiasing, CSS stacking and actual native browser require real tests. No keyboard, device, functional PWA, Lighthouse, screen reader, performance, full permission or user task result is asserted as passed.

### 11.3 Reproduction notes (minimal Python reference)

Use Python 3 standard library; recompute from §3 values and existing values below. This is audit reproduction in the document, not a new repo file or production code. The `ratio` function accepts hex or normalized RGB tuple; `over` accepts RGBA hex. Compare unrounded values. The earlier matrix uses these formulas; output for custom samples can be regenerated with this snippet.

```python
from itertools import product

def rgb(s):
    return tuple(int(s[i:i+2], 16) / 255 for i in (1, 3, 5))

def luminance(c):
    c = rgb(c) if isinstance(c, str) else c
    return sum(w * (x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4)
               for w,x in zip((.2126,.7152,.0722),c))

def ratio(a,b):
    lo,hi = sorted((luminance(a), luminance(b)))
    return (hi+.05)/(lo+.05)

def over(fg,bg):
    a = int(fg[7:9],16)/255 if len(fg)==9 else 1
    bg = rgb(bg) if isinstance(bg,str) else bg
    return tuple(a*x+(1-a)*y for x,y in zip(rgb(fg),bg))

def on(bg):
    return max(('#000000','#FFFFFF'), key=lambda fg: ratio(fg,bg))

def ink(brand,surfaces,endpoint):
    for i in range(21):
        t=i/20
        c='#'+''.join(f'{int(255*((1-t)*x+t*y)+.5):02X}'
                      for x,y in zip(rgb(brand),rgb(endpoint)))
        if all(ratio(c,b)>=4.5 for b in surfaces): return c
    return None

colors = ['#%02X%02X%02X'%c for c in product(range(0,256,17),repeat=3)]
assert len(colors)==4096
assert all(ratio(on(c),c)>=4.5 for c in colors)
for c in colors:
    for dark in (False, True):
        base = '#111710' if dark else '#F5F7F2'
        surface = over('#FFFFFF0D',base) if dark else '#FFFFFF'
        active = '#333A35' if dark else '#F1F5F0'
        targets = [base,surface,active]
        assert ink(c,targets,'#FFFFFF' if dark else '#000000') is not None
```

Existing mode reconstruction (resolved Figma values): raw brand/dark/light and light accent in §3.2 unchanged; dark accent and hero headline = raw brand; old onBrand = #111710 Athletic, #FFFFFF others; old dark surface #FFFFFF0D on base; old muted light #58636B/dark #BCC5C2; old text light dark-base/dark white; old glass and active as §11.1. For target use new onBrand/ink, hero accent, active surface, new glass from §3.3. Example `ratio('#FFFFFF','#EA580C')` = 3.56 and `ratio('#000000','#EA580C')` = 5.90. For target glass worst-case test use `min(ratio(muted,over(glass,b)) for b in ('#000000','#FFFFFF',base))`. Table outputs rounded only for display.

---

## 12. Decision log, approval & next actions

| ID | Proposal / issue | Status / next owner |
|---|---|---|
| DS-DEC-01 | keep existing 5 raw brand palettes, correct ink/on-brand/hero color separately | Proposed; numeric tests pass; UX/FE review |
| DS-DEC-02 | higher-opacity nav, solid active + fallback; retain Liquid Glass and 4 public routes | Proposed; UX/QA visual/device test |
| DS-DEC-03 | 48px default button, ≥44 hit target, flexible responsive layout, Thai type scale | Proposed; UX/QA |
| DS-DEC-04 | one semantic source + component mapping, no theme-specific component copies | Proposed; FE/UX |
| DS-DEC-05 | separate result/match/lock/status tokens; status UI from backend not local inference | SRS-derived, visual mapping proposed; FE/BE/Sports Director |
| DS-OPEN-01 | theme schema, default/override policy, allowed font/asset format and secondary palette; `schema_version` | BE/FE; before Theme Studio implementation |
| DS-OPEN-02 | CR-001 sign-off and FE framework/config details; UX OPEN-05 | Owners; before baseline release |
| DS-OPEN-03 | FR-06.2 Phase 1 and official/verified/notification/cascade scope (UX OPEN-01/06/12) | Business Owner/QA; before score/result component lock |
| DS-OPEN-04 | Fan Mode/Audit UI/Gallery/PWA phase and scope (UX OPEN-02/03/04/11) | Owners/QA; do not activate extensions early |
| DS-OPEN-05 | MFA/lifecycle/Break-Glass/membership/public directory permissions (UX OPEN-08/13/15/16) | BE/Security; before protected actions |
| DS-OPEN-06 | approve product logo/brand, font licensing and exact files; test actual typography | UX/Owners |
| DS-OPEN-07 | all component contrast states, 320/360/430 and device performance; no full browser code yet | FE/QA before release |
| DS-OPEN-08 | final Figma-to-code token names and CSS adapter with selected Tailwind/shadcn version | FE; before W1 implementation |

Phase issues remain in UX Spec §12 and SRS; do not duplicate separate issue register or resolve them by DS. No decision in this document changes authorization or SRS baseline. Recommended immediate order: (1) teammate review DS-DEC-01–04; (2) fix DS-A01–A08 in Figma source components/variables and verify 10 modes + 360/430; (3) create W1 base component library only; (4) prepare `VERSPORT_FE_SPEC.md` using this contract and confirmed API schema; (5) build each vertical slice and collect QA evidence. Can work on independent token/geometry components while awaiting phase decisions.

### Review and sign-off

| Review role | Name / date / link | Status |
|---|---|---|
| UX/UI & Frontend owner | ผู้ใช้ขอให้ตรวจ ปรับให้ตรงและอนุมัติ (2026-12-07) | Conditional working approval recommendation; ไม่สมมติลายเซ็น |
| Backend / Security reviewer | — | Pending |
| Business Owner / QA | — | Pending |

Revision history: v0.1.0-DRAFT (2026-12-07) — initial design system specification with direct SRS/UX/Core source review, read-only Figma inventory and numerical contrast/geometry audit, proposed remediation, token and component contract, test traceability. No original source, Figma, repository or application code modified. No sign-off or acceptance results fabricated.


---

## 13. Synchronization acceptance record — v0.2.0 (2026-12-07)

**Decision: APPROVED WITH CONDITIONS — Design foundation / Home reference only.** ผู้ใช้อนุญาตให้ปรับและขออนุมัติในรอบนี้; ผลด้านล่างเป็นการตรวจรับเชิงเทคนิคของผู้ช่วย ไม่ใช่การลงนามแทนเจ้าของโครงการหรือ reviewer. ใช้เป็น working baseline เพื่อจัดทำ FE Spec และออกแบบ vertical slices ได้ โดยไม่เปลี่ยน FR, RBAC, phase หรือ SRS. ข้อมูล AS-IS ใน §1, §5, §6, §11 เป็นประวัติก่อน remediation; §13 มีลำดับเหนือกว่าสำหรับสถานะการ implement ใน Figma เท่านั้น.

### 13.1 Figma changes verified

| Item | Actual after sync | Evidence |
|---|---|---|
| Variables | 77 primitive + 43 semantic + 17 dimensions = 137; 10 modes | existing collections 6:2, 6:3, 6:53 retained |
| Color aliases | brand unchanged; accent, onBrand, heroAccent, glass, glassActive, glassSolid and 8 status families synced | resolved color checks below |
| Typography | 6 existing styles updated: Display 38/44, Heading 18/28, Body 16/26, Caption 12/18, English label 12/18, Score 30/38 | style definitions updated; not all text nodes are bound; remaining scale planned |
| Components | 28 main components (24 previous + 4 navigation masters); original IDs retained | Figma inventory |
| Header | 358×48; wordmark 148×31; two 44×44 action wrappers | 8:62, 8:58, 8:67 |
| CTA / Hero | 326×48 CTA; hero 358×196 on 390 reference; heroAccent applied to headline and full lockup text | 8:72, 8:74, 8:81, 11:42 |
| Quick links | four fill-width shortcuts; height 74 | 8:90 |
| Live card | 358×194, provisional result chip with semantic colors; live section uses text + dot | 8:111, 23:255 |
| Navigation | Home master 8:138 retained; Schedule 24:253; Results 24:266; More 24:279; solid Home fallback 24:310 | separate masters, not a variant set; no route interactions yet |
| Home frames | 10 original 390×844 frames reflowed; no top-level overflow | §1.1 node IDs retained |
| Responsive references | 360×844 (23:1107), 430×844 (23:1120), Athletic Dark | actual Figma resized instance references; not CSS runtime |

### 13.2 Retest evidence

Re-read actual resolved Figma variables after mutation and recomputed the nine pairs defined in §11.1 using unrounded WCAG ratio and simplified alpha model.

| Theme | Light pass / min | Dark pass / min |
|---|---|---|
| Athletic | 9/9 · 4.9314 | 9/9 · 7.3592 |
| Sport Tech | 9/9 · 4.6909 | 9/9 · 5.1686 |
| Future | 9/9 · 4.9314 | 9/9 · 5.6986 |
| Energy | 9/9 · 4.6999 | 9/9 · 5.8997 |
| Universal | 9/9 · 4.9314 | 9/9 · 5.5730 |

**90/90 selected pairs PASS** (previous 69/90); minimum 4.6909:1. Provisional chip pair 6.3789 light / 9.5794 dark. Top-level bounds 10/10 original frames and 2/2 responsive samples pass; nav targets at 360 approximately 75–77×59px, at 430 approximately 93–94×59px. Visual screenshots inspected: [Athletic Dark 360](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=23-1107), [Athletic Dark 430](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=23-1120), [Sport Tech Dark](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=9-328), [Energy Light](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=9-617). No observed overlap of main sections in those screenshots. Other modes checked by resolved values and top-level geometry, not individual screenshot inspection.

### 13.3 Finding disposition and conditions

| ID | Disposition | Remaining evidence |
|---|---|---|
| DS-A01/A02 | PASS scoped Figma numeric checks | runtime custom color and interaction states |
| DS-A03 | PARTIAL: selected pair corrected; 4 active masters + Home solid fallback | inspect all states and actual browser composite; non-color marker, focus, safe area |
| DS-A04 | PASS scoped geometry: CTA 48 and header wrappers 44 | actual DOM hit areas and scorekeeper controls |
| DS-A05 | PARTIAL: 360/390/430 sample bounds pass | long text, zoom, auto reflow, tablet/desktop |
| DS-A06 | PASS scoped header bounds | long event name and alternate logo |
| DS-A07 | PARTIAL: text styles, nav masters and tokens added | full component sets, states, binding coverage and typography scale |
| DS-A08 | PARTIAL: Home sample separates provisional result and match state | complete enum variants, public permission and server data validation |
| DS-A09 | OPEN runtime | custom Theme Studio, save/preview, tenant isolation |
| DS-A10 | OPEN runtime | keyboard, screen reader, zoom, performance, real users |
| DS-A11 | PARTIAL | full type scale application, long content and font stress |
| DS-A12 | OPEN planned slices | management and sports-specific components from registry §7 |

Approval applies to existing visual direction, tested color pairs, reference dimensions and naming/token contract as a working design baseline. It does **not** mark all 29 component groups built or all G1/G2/G3 gates passed. Separate navigation masters are intentionally retained to preserve source IDs; consolidate into variant set only after instance compatibility review. No independent approval of logo licensing, security, business decisions or CR-001. No actual browser, code, device, WCAG certification, full custom theme runtime or real-user acceptance test executed in this round.

### 13.4 Next gate

- FE Spec can proceed using §3–§7 as design contract, including unresolved schema/adapter decisions and §13 evidence.
- Before releasing each module: complete registry states, responsive and accessibility tests, API contracts, and UX G0–G3 as applicable.
- Record teammate sign-off and remaining findings in Git; do not duplicate SRS or alter baseline.
- Repo location: `documentation/design/VERSPORT_DESIGN_SYSTEM.md`; this file supersedes v0.1.0. Git commit and repository sync remain user/team actions.

Revision v0.2.0 — updated live Figma variables, six styles, existing home masters, ten home frames, four navigation additions and two responsive review frames; recorded resolved-color and bounds retests and conditional working approval. SRS, UX Spec, Excel and application code unchanged.
