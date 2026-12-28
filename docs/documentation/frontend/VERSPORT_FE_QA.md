# VERSPORT — Frontend Quality Assurance & Testing Specification

> Every Sport. Every Scale. · Requirement-driven QA · Mobile-first · Multi-tenant
> v0.1.0-RC — Test design & static traceability audit. Historical test results are dated below.
> [ผลล่าสุดของการแก้สิทธิ์ Private Event และ OBS วันที่ 28 ธ.ค. 2569](#prelaunch-competition) ผ่านการทดสอบในเครื่องแล้ว การตรวจรับร่วมยังรอผู้รับผิดชอบยืนยัน
> [ผลทดสอบ Live Score และฟีเจอร์วันแข่งขัน วันที่ 29 ธ.ค. 2569](#event-experience) ครอบคลุมการทดสอบในเครื่องและระบุรายการที่ยังต้องใช้บริการภายนอก
> [ผลตรวจรับ 13 ระบบ วันที่ 29 ธ.ค. 2569](#event-acceptance) พบยอดรายงาน Super Admin ไม่ตรงกับข้อมูลการแข่งขัน ยังไม่ผ่านการตรวจรับรวม

## 0. Document control / วิธีใช้

| รายการ | ค่า |
|---|---|
| Document ID | QA-VERSPORT-001 (เสนอ) |
| Version | v0.1.0-RC |
| Date | 2026-12-07 |
| Owner | UX/UI & Frontend Developer |
| Review | FE owner + BE owner; PO/Sports owner/Security/QA ตามประเด็น (บทบาทอาจเป็นคนเดียวกันในทีมขนาดเล็ก) |
| Repository | `documentation/frontend/VERSPORT_FE_QA.md` |
| Status | Test plan ready for team review; ไม่ใช่ผลรับรอง implementation, joint sign-off PENDING |
| Scope | 23 FR Phase 1 ตามรายละเอียดรายข้อ; 20 FR Phase 2–3 เป็น extension register; ทุก NFR/AC รักษา trace ไม่ตัดทิ้ง |

**แหล่งอ้างอิงที่เปิดอ่านจริง**

- [SRS v1.1.0-RC](../../SRS_BASELINE_v1.1.0/Versport_SRS_Final_v1.1.0_TH.md) §3–10, Appendix ง; CR-001 pending ตามเอกสาร. Baseline v1.0.0 ไม่ถูกแก้ในรอบนี้.
- `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx` — ตรวจ FR!A4:C35, NFR!A14:D23 และอ่าน RBAC!A4:H8; ไม่ใช่ audit ทุกเซลล์.
- [UX Spec v0.2.0](../design/VERSPORT_UX_SPEC.md) (input filename `VERSPORT_UX_SPEC_v0.2.0.md`) §5–8,10–12.
- [Design System v0.2.0](../design/VERSPORT_DESIGN_SYSTEM.md) §7–13; [Figma](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform) เป็น visual reference; ไม่ตรวจ Figma สดในรอบนี้.
- [FE Spec v0.2.0-RC](VERSPORT_FE_SPEC.md) §4–18; conditional technical acceptance; FE/BE sign-off pending.
- OpenAPI, shared package, repo source, staging URL, actual devices/test accounts: ไม่มี artifact ที่ใช้ทดสอบได้ในรอบนี้. ไม่ถือว่าการทดสอบ API หรือ runtime เสร็จแล้ว.

[SRS] เกณฑ์ต้นทาง; [QA] ขั้นตอน/fixture/coverage ที่เสนอ; [OPEN] ต้องตัดสินก่อนใช้; [TEST] ตรวจจริงเฉพาะหลักฐานที่ระบุ. เกณฑ์ที่ขัดกันต้องใช้ CR/Decision Register เดิม ไม่แก้โดย QA เอง. ให้เอกสารนี้เป็น test design + release evidence index; actual test code ใน repo, CI artifacts สำหรับผลรัน, GitHub Issues สำหรับ defect; ไม่ต้องเขียนรายงานทดสอบใหม่ทุก Module. ห้ามคัดลอก SRS/UX/DS/FE เพื่อสร้าง source of truth ใหม่.

## 1. QA objectives / scope and risk

| เป้าหมาย | หลักการ |
|---|---|
| Functional correctness | ทุก P1 FR มี positive + negative path, AC/T เดิม, หน้าจอ/Role และ owner |
| UX & accessibility | ทำงานกลางสนามบนมือถือ, เข้าใจ match/result status, ไม่พึ่งสีอย่างเดียว |
| Tenant & security | ไม่รั่วข้อมูล/สิทธิ์เมื่อ switch, logout, stale response หรือ deep link; ตรวจ UI และ API แยก |
| Result integrity | ไม่มี duplicate/lost score, ไม่ overwrite version, ไม่แสดง official/advance/medal จากการเดา, rollback มีหลักฐาน BE |
| Quality | อ้างเกณฑ์ NFR ทั้ง 14; split by phase โดยไม่ waive เกณฑ์ |
| Maintainability | ใช้ reusable test fixture + test ID เดียวต่อ scenario; evidence ต่อ commit; ไม่มีเอกสาร duplicate |

ลำดับ [QA]: P0 critical = auth, tenant, score, official/lock/cascade, event lifecycle, permission; P1 high = schedule, public, theme, responsive, accessibility, media, setup; P2 lower = copy/polish ที่ไม่กระทบ AC. P0/P1/P2 ในบริบท **test priority** ไม่ใช่ Phase 1/2/3. FE test ผ่านไม่ได้พิสูจน์ RLS หรือ ACID; BE ต้องแสดงผล API/DB/worker. P1 mock development อนุญาตตาม FE §18.5; ไม่ใช้ mock เป็น evidence ของ production. ไม่มี feature ใหม่ เช่น Activity Pass ใน scope.

### 1.1 Status / exit definitions

| Status | ความหมาย |
|---|---|
| NOT RUN | ยังไม่รัน (ค่าเริ่มต้นทุก runtime case) |
| BLOCKED | ขาด contract, environment, decision หรือ prerequisite; ระบุ FE-OPEN/issue; ไม่ใช่ PASS |
| FAIL | actual ไม่ตรง expected; เปิด defect, ระบุ severity, retest หลังแก้ |
| PASS | รันบน build ที่ระบุและทุก assertion ในขอบเขตผ่าน มี evidence |
| DEFERRED | อยู่ Phase ถัดไป หรือมี signed disposition; เก็บ ID เดิม; ไม่รวมเป็น PASS |
| N/A | ใช้เฉพาะข้อที่ไม่เกี่ยวจริงและมีเหตุผล/ผู้อนุมัติ ไม่ใช้แทน test ที่รันไม่ได้ |

Report สถานะตาม **subcase** (เช่น score online vs offline) ไม่ยก PASS ของ subset เป็น PASS ของ T/AC ทั้งชุด. Test completion = executed applicable / applicable planned; pass rate = passed / executed (PASS+FAIL); รายงาน BLOCKED/NOT RUN/DEFERRED แยก. ไม่มีผลให้คำนวณในรอบนี้. Coverage ของ ID ไม่เท่ากับ code coverage หรือการผ่าน requirement.

## 2. Strategy, environments and test data [QA]

| Level | Tool ตาม FE/SRS | จุดประสงค์ / ข้อจำกัด |
|---|---|---|
| L0 static | Markdown/Python + ESLint/Prettier/tsc | doc ID mapping, build types; static ไม่เท่ากับ runtime |
| L1 unit | Jest | pure theme resolver, score presentation, status mapping, path/key factory, date/validation, retry/reconcile state; mock clock |
| L2 component/integration | Jest + browser/Playwright fixtures | UI states, focus/keyboard, form, query invalidation; mock API เทียบ approved schema; ไม่อ้าง security |
| L3 contract/API | OpenAPI 3.1, Zod, BE Jest/Supertest | method/path/status/schema/errors, real guards/RLS, transaction, worker, upload |
| L4 E2E | Playwright + real API | role journey, tenant, published data, score submission/verification, failure recovery; isolated fixtures |
| L5 visual/a11y/device | Figma + Playwright screenshot + axe + Lighthouse/WAVE + real devices | actual composited colors, layout, keyboard, screen reader, no blur fallback |
| L6 nonfunctional | Lighthouse/DevTools + k6 + Compose + monitoring | staging 4G/500 users; real device usability, backup/restore, fault drill (joint) |

| Environment | Use / guard |
|---|---|
| Local mock | UI iteration and deterministic negative responses; clearly mark mock, no real credentials |
| Local integration | Compose + test DB/Redis/storage/worker; migrate + synthetic seed; no production access |
| CI | isolated test DB, reproducible lockfile, test accounts, fake clock and sandbox email, sanitized evidence |
| Staging | release candidate same proxy/HTTPS/config shape, synthetic data and controlled load; validate actual OpenAPI and security policies |
| Field device | physical phone/tablet at simulated venue conditions; permission to test; synthetic matches, no real competition mutation |

Fixtures (เสนอ, not real persons): Event A (`qa-a`, public, 6 teams), Event B (`qa-b`, public, same team/sport names but different IDs/brand), Event C private/draft; archived/suspended/pending according approved access matrix. R1 anonymous; R2 assigned A/sport1, R2 second writer, R3 own team, R4 A-only, R4 B-only, user with A/B memberships, R5 regular and approved break-glass path; disabled account, revoked membership and revoked sport. Seed 3 sports, points/sets/time/esports divisions as applicable, 4–6/5/32 entries, two venues, matching/mismatched object IDs, scheduled/live/finished/postponed/cancelled, six result states when phase allows, unlocked/locked, zero/null score, rank3 single/shared, pending/official, long Thai/English team/event names, missing assets, published/draft/scheduled/soft-deleted news, valid and forged file content. Keep data sets reproducible; oracle for expected scores/placements computed from fixture rules reviewed by Sports owner, never from FE output itself.

Generate test IDs dynamically, seed per worker/test, reset DB/Redis/object storage between suites; one isolated pair of browser contexts for concurrency. Do not run destructive SQL, lockout stress, provider faults or k6 against production. Use sandbox SMTP/LINE/Web Push when enabled. Record timezone, test time/clock, seed version, commit, environment, browser OS and feature flags. Never log passwords, JWT, cookies, reset links or personal info; sanitize trace/HAR/screenshots.

## 3. Quality gates and test cadence

| Gate | Entry evidence | Exit / responsible |
|---|---|---|
| G0 Scope-ready | FR/AC/phase + applicable FE-OPEN disposition + expected outcomes | no unresolved scope ambiguity for slice; PO/Sports+FE/BE |
| G1 Design-ready | UX screen+flow+states, DS component states, accessibility/viewport evidence, Figma node | high-risk states/roles represented; UX/FE, BE data feasibility |
| G2 Dev-ready | approved OpenAPI/schema/errors + fixtures + auth/tenant rules + G1 | signed contract for slice; no unapproved protected integration; FE+BE |
| G3 Implementation QA | PR/build on actual integration, unit/contract/E2E/visual/a11y tests, defect retest | all applicable AC/NFR evidenced, no unresolved Blocker/Major affecting them; FE+BE + PO/QA |
| Release/UAT | G3 all release slices; NFR and security/infra evidence; signed scope/defer list | team approval; unresolved mandatory requirements block release; no self-signing as external reviewer |

| Cadence | Suite |
|---|---|
| Each commit/PR | lint/format check, typecheck, unit, changed component/contract tests, relevant regression smoke, static link IDs |
| Merge/integration | real API E2E critical flows, negative permission and score cases, public smoke for all applicable routes |
| Nightly / RC (when CI exists) | all applicable E2E, browser matrix, accessibility/visual, cache/revoke, replay/rollback, performance trend |
| Before event / release | physical device & field UAT, 4G/load, fresh install 2 runs, recovery/backup, monitoring/availability plan, final sign-off |

[QA] Commands are **proposed scripts**, not verified existing: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm test:a11y`, `pnpm test:contract`. Wire to actual workspace in W1 (FE-OPEN-03). Pin versions via lockfile. CI must fail on test failure or missing mandatory evidence; retry for diagnostics only, flaky tests tracked and fixed, no skip-to-green. `Jest` coverage ≥70% on SRS core logic (Bracket/RBAC/Tenant Isolation), not arbitrary FE UI line coverage. For FE unit functions report measured coverage separately; do not invent a mandatory FE target. k6 Socket.IO workload must use compatible protocol/client and verify actual event receipt, not plain WebSocket handshake only.

## 4. Phase 1 functional cases — canonical QA execution index

Each row is a test group ID `QA-FR-xx` (suffix follows AC number, e.g. QA-FR-17); split into `-a`, `-b`, etc in code for individual assertions. All rows NOT RUN; when a listed gate is unresolved, relevant subcases BLOCKED. Common prerequisites: approved role/contract, seeded isolated data, known build, actual API for integration; use screen specification in UX §5. `Gate` numbers below mean `FE-OPEN-xx` from FE §16/18, not UX OPEN. For P1*, score and related NFR phase conflicts remain OPEN. No assumption that listed statuses/fields are endpoints before OpenAPI approval.

| Case | FR / AC / T | UX screens (UX- prefix) | Gate | Setup / role | Procedure (positive + negative) | Expected / oracle | Evidence |
|---|---|---|---|---|---|---|---|
| QA-FR-01 | FR-01.1 / AC-FR-01 / T11 | SA-01 | 01/04/10 | R5; งาน A มีข้อมูลกีฬา/สนาม/ผลเดิม | สร้างงาน C slug ใหม่และแต่งตั้ง R4; โคลน A; ส่ง slug ซ้ำ/สงวน; ลองด้วย R4 | สร้างงาน+สมาชิกเริ่มต้น; โคลนเฉพาะ scope ไม่เอานักกีฬา/ผล; 409/422 สำหรับ slug และ 403 สำหรับ R4; audit | UI+API+DB/Audit |
| QA-FR-02 | FR-01.2 / AC-FR-02 / T01 | EA-02, TM-01, PUB-02 | 09/10/12 | R4 A; A/B published; R3 มี preview | แก้ชื่อ/โลโก้/banner/favicon/font/team_label และ preset/custom; preview โดยไม่ save; save; สลับ A→B→A; อัปโหลดไฟล์ผิด | preview แยกจาก published; save อัปเดต A เท่านั้น; R3 อ่าน preview ไม่เขียน; invalid hex/ไฟล์ 422; B ไม่เปลี่ยน | DOM/screenshot+API+asset evidence |
| QA-FR-03 | FR-01.3 / AC-FR-03 / T09 | EA-02, global theme | 09/12 | 10 modes + custom hex/สีทีม + background fixtures | ทดสอบดำ/ขาว/สีอิ่มตัว; invalid hex; hover/pressed/focus; actual glass over content; force fallback | ข้อความ/ปุ่ม/ป้ายตาม SRS ≥4.5:1; ไม่มี color-only; fallback safe และไม่ save ค่าผิด | unit + axe + contrast measurements |
| QA-FR-04 | FR-02.1 / AC-FR-04 / T12 | EA-03 | 04/05/10 | R4 A; clock fixture; published/draft news | สร้าง draft/scheduled/published, pin, edit, soft delete; เลื่อน clock; slug ซ้ำ; rich text hostile/cover ผิด | เผยแพร่ตามเวลา/สถานะ; pin ถูก; draft ไม่ public; soft delete ไม่ทำลายประวัติ; sanitize ไม่รัน script; 409/422 | UI+API+worker+DB |
| QA-FR-06 | FR-02.3 / AC-FR-06 / T14 | PUB-03 | 01/04/05/10 | R1; A public, B private; ข่าวทุกสถานะ | เปิดข่าว/กรองหมวด/ปักหมุด; deep link draft/scheduled/ข่าว B; gallery อ่านตาม disposition | published เฉพาะ A, pinned ก่อน; 403/404 ตาม policy; ไม่มี PII/ข้อมูล draft; gallery ส่วนที่ยังไม่ตกลง BLOCKED | browser+public payload |
| QA-FR-07 | FR-03.1 / AC-FR-07 / T15 | EA-04, PUB-06 | 04/10 | R4 A; สนาม A/B; PDF fixture | สร้าง/แก้กีฬาและ PDF, quota, active/inactive, soft delete; slug ซ้ำ, venue B, PDF ปลอม | public แสดงเฉพาะข้อมูลที่อนุญาต; 409/403/422; master ที่มีประวัติไม่ hard delete | UI+API+DB |
| QA-FR-08 | FR-03.2 / AC-FR-08 / T16 | EA-05 | 08/10 | R4 A; กีฬา active | ตั้ง format, score_type ทั้ง 4, single/shared third; ส่งชื่อซ้ำ/JSONB ผิด; ทดลอง ranking P2 | สร้างรุ่น valid; duplicate 409, invalid 422; ไม่เปิด ranking P2/auto standings P3; Round Robin รอ gate | form+contract+API |
| QA-FR-09 | FR-04.1 / AC-FR-09 / T17 | EA-06, PUB-07 | 04/10 | R4 A; 2 รุ่น; team A/B | สร้างทีม, เปลี่ยนชื่อ/สี/logo; ลงหลายรุ่น; ส่ง entry ทีมเดิมรุ่นเดิม; invalid hex | M:N ถูกต้อง; หนึ่ง entry/ทีม/รุ่นใน P1; duplicate 409 ตาม contract; UI ไม่แสดงนักกีฬาส่วนตัว | UI+API+DB |
| QA-FR-12 | FR-05.1 / AC-FR-12 / T18 | EA-07, PUB-08 | 01/04/10 | R4 A; map image และพิกัด fixtures | สร้างสนามด้วย lat/lng valid และ image; ทดสอบขอบเขต ±90/±180 และเกิน; สแกน QR จริง | map/QR ไปสนามและแมตช์ A; invalid 422; token ซ้ำ 409; ไม่มี map ให้ fallback ที่เข้าใจได้ | mobile QR+API |
| QA-FR-13 | FR-05.2 / AC-FR-13 / T03a | EA-08, DLG-02 | 04/06/10 | R4 A; สองทีมและสนามพร้อมแมตช์ 10:00–11:00 | เพิ่มแมตช์ไม่ชน, ชนสนามต่างทีม, ชนทีมต่างสนาม, ขอบเขต 11:00, ต่างงาน; ทดสอบ 5 สถานะ | เวลาใช้ duration; แสดงคู่ชนที่อนุญาต; block/override ตาม policy เท่านั้น; 403 cross-event; UI สถานะตรง server | UI+API+DB conflict evidence |
| QA-FR-15 | FR-05.4 / AC-FR-15 / T19 | PUB-04/05 | 01/04/10/12 | R1; A public; B มีชื่อทีมเหมือน A | กรองกีฬา/ทีม/วันที่/สนาม/สถานะทีละตัวและร่วมกัน; clear/back/reload; no match; เปิด detail | ผลตรง fixture A; zero-login; URL filter ตาม FE; Empty vs No Results; status ข้อความ+ไอคอน; เวลา NFR-02 | browser+API+timing |
| QA-FR-17 | FR-06.2 / AC-FR-17 / T04,T20 | SK-01/02 | 02/04/05/06/10/12 | R2 assigned A; unassigned sport และ locked match; 4 score types | เลือกแมตช์→กรอกคะแนน→บันทึก; valid/invalid แต่ละ type; duplicate/version stale/timeout; unassigned/locked | ≤3 ขั้นตอน, target ≥44px; submitted/live_provisional ตาม contract; 422 invalid, 409 conflict, 403 locked/scope; 0 duplicate/lost; ไม่กล่าวว่า saved เมื่อไม่ทราบผล | DOM+API+DB+UX-T05/JIT-07/08 |
| QA-FR-21 | FR-08.1 / AC-FR-21 / T05a,T07 | PUB-10, EA-09/10, DLG-04 | 04/06/07/08/10 | R2/R4; 4–6 และ 32 ทีม; next match live/finished | ส่งผล knockout; ตรวจ next/loser slot; ทดลองเสมอ; R2 แก้ผลล็อก; R4 impact preview+reason+double confirmation; fault/stale preview | advance เฉพาะ trigger server; tie ปฏิเสธ; R2 403; rollback 100% เมื่อ fault; audit ครบ; cert/dispute P3 dependency ไม่อ้างผ่าน | UI+transaction+audit |
| QA-FR-23 | FR-08.3 / AC-FR-23 / T05a | PUB-11, EA-11 | 04/07/10 | R4 A; single/shared rank3; placements known | บันทึก 1/2/3 และ 3 ร่วม; duplicate/mismatch; เทียบตาราง public กับ fixture placements | Olympic gold→silver→bronze; 2 rank3 เมื่อ shared; duplicate 409; aggregate server ไม่เก็บยอด client; B ไม่ปน | UI+API+DB oracle |
| QA-FR-27 | FR-09.3 / AC-FR-27 / T24 | PUB-02/05/12, DLG-01 | 01/04/10 | R1 A public; clipboard supported/unsupported | แชร์ event/match; copy/download QR; scan; ปิด clipboard; เปิด About | ลิงก์ถูก event/match; fallback copy manual; About ชื่อ/บทบาท/หน้าที่ที่ทีมอนุญาต (DEC-BIZ-013); ไม่มีข้อมูลลับ | mobile/browser+URL comparison |
| QA-FR-31 | FR-12.1 / AC-FR-31 / T06 | AUT-01/03 | 02/04/10 | R1–R5; active/revoked accounts; 2 tabs | login valid/invalid, expire/refresh/logout, repeat old refresh, rate-limit, direct URL/API, CSRF, MFA cases | session ตาม approved policy; ไม่มี token localStorage; deny 401/403, 429/423; revoke family; logout clear protected state; MFA mismatch BLOCKED | cookie/network redacted+API/BE |
| QA-FR-33 | FR-13.1 / AC-FR-33 / T06 | SA-02, EA-12, AUT-02 | 02/04/10 | R5, R4 A, user X member A/B | R5 create/appoint R4; R4 invite R2/R3; deactivate A membership; R4 พยายามแก้ credentials/global active; activate one-time | A ถูกถอนทันทีแต่ B ยังใช้ได้; 403 global edit; audit; one-time activation ≤24h; no account enumeration | UI+API+audit+email sandbox |
| QA-FR-34 | FR-13.2 / AC-FR-34 / T06 | AUT-02/03 | 02/10 | บัญชี active; reset token valid/expired/used | change old correct/wrong; new password 9/10 chars + policy; forgot/reset, reuse token, other tab session | ตรวจ policy ≥10; wrong 401, invalid 422, expired 410/400; one-time ≤24h; revoke sessions เดิม | UI+API+email sandbox |
| QA-FR-35 | FR-13.3 / AC-FR-35 / T06 | EA-12, SK-01 | 04/10 | R4 A; R2/R3 A; sport A/B | assign sport A, refresh list; revoke while R2 editing; assign R3/foreign sport | เฉพาะ R2 A assigned; revoke ทันที; 422/403 invalid; audit; stale draft ห้าม submit | UI+API+audit |
| QA-FR-36 | FR-13.4 / AC-FR-36 / T11 | SA-01, lifecycle states | 04/10 | R5; draft/active/archived/pending/suspended fixtures ตาม approved matrix | เปลี่ยน lifecycle valid/invalid; R4 พยายามเปลี่ยน; เปิด public/manage 5 roles; เปลี่ยนสถานะกลาง edit | matrix ทุกช่องตาม contract; archived read-only; suspended deny ตาม policy; 409 invalid, 403 R4; no stale protected UI | role matrix+API+audit |
| QA-FR-38 | FR-14.2 / AC-FR-38 / T03a,T05a | EA-09 | 04/08/10 | R4; 5/6/32 entries, seeds and groups | สร้าง manual bracket + Bye; connect next/loser slots; cycle/cross-division; keyboard list editor | Bye ให้ทีมวางตามกติกา; ไม่มี cycle/cross-division (422); ไม่มี auto-scheduler P3; UI อ่านได้ 360px | UI+API+graph oracle |
| QA-FR-39 | FR-15.1 / AC-FR-39 / T04,T07 | SK-02, EA-10, PUB-05/09 | 02/04/05/07/10 | R2 submit; R4 verify; R5 normal/break-glass fixture | submit→verify→official ตาม trigger; R2 verify, invalid jump; R4 self-report+verify พร้อม audit; R5 no reason | reported_by/verified_by ถูก; R2 403, invalid 409; R4 self-case audit ตาม BR-007; ก่อน official ป้ายไม่เป็นทางการ; P3 dependencies blocked | UI+API+audit+transaction |
| QA-FR-40 | FR-15.2 / AC-FR-40 / T28 | EA-08/10, DLG-03, PUB-05 | 04/05/06/07/10 | R4; match scheduled/live และกติกา approved | เลือก walkover/forfeit/disqualified/cancelled/postponed; reason valid/missing; เลื่อนเวลาชน | reason บังคับ (422); conflict ตาม policy; server คำนวณผลตามกติกา; new time หรือรอประกาศ; audit; notification P3 ไม่เปิดก่อนอนุมัติ | UI+API+audit |

### 4.1 Score protocol — precise concurrency/recovery checks (QA-FR-17, 21, 39; JIT-07/08/09)

1. Seed match with server version 12 and score 2:1; open 2 authorized browser contexts; record baseline DB counts (score, idempotency, audit, downstream matches). A sends command A for 3:1, B sends command B for 2:2, both expected version 12. Run concurrently via barrier (not sequential simulation). Exactly one write succeeds and one is rejected 409; latest server state/version matches winner. UI displays conflict and no automatic overwrite. Capture DB and redacted response evidence.
2. Replay the *winning* logical command with identical key and payload in allowed scope; outcome according to approved idempotency contract, no second version increment or side effect. Reuse same key with changed payload, different actor/event or after expiry per contract: reject or safely handle according scope; never disclose other actor result. Do not assume replay before contract defined.
3. Drop response after confirmed DB commit via test proxy. UI shows unknown outcome, not “saved” or “failed definitely”; reload/re-auth and reconcile using authorized lookup/read as agreed. No new logical command sent blindly. If not committed and contract permits safe replay, same key/payload only; after explicit conflict review new intent uses new key. P1 draft memory-only; persistent offline recovery P2, not falsely promised on reload.
4. Verify authorized submitted score; check `reported_by`, `verified_by`, version, official trigger, downstream slots and medal source. R2 verify fails, R4 self-report/self-verify allowed only as BR-007 with audit, R5 normal override denied. Do not conflate `finished` with `official`. Use backend transaction oracle.
5. When next match live/finished, attempt R2 edit (403); R4 impact preview, reason and two confirmations; mutate impact between preview/commit → reject stale preview and require re-review. Inject DB fault mid-cascade in isolated test: compare before/after all affected rows, audit per approved policy, no partial changes. P3 E-Cert revocation/notification/dispute dependency stays BLOCKED/DEFERRED pending approved phase disposition; do not claim full AC-BR-03/11 on P1 subset.

### 4.2 Error/recovery matrix (cross-cutting all forms)

| Input/event | Expected assertion |
|---|---|
| 422 field/schema/upload | field error + focus first invalid, retain safe input; no partial write |
| 409 duplicate/overlap | permitted conflict details, edit or authorized override with reason; no blind retry |
| 409 stale version/invalid transition/replay mismatch | distinct safe messages, refetch; no overwrite or false success |
| 401 | one eligible refresh; on failure clear protected state/login; no loop |
| 403/404 | generic deny/not-found for unauthorized; clear private stale data; no detail leak |
| 429/423 | rate limit/lockout UI, honor agreed Retry-After; no automatic repeated login |
| 5xx | safe message/request_id, no raw stack/PII; generic 5xx not proof rollback; reconcile uncertain mutation |
| timeout/offline | distinguish unsent from unknown outcome; stale/last-updated label; no P1 offline queue claim |
| 204 / malformed success / unknown enum | success only for valid contract; no JSON parse of 204; safe fallback and no unsafe actions |
| upload/worker failure | safe draft, no fake processed URL or delivery; retry only agreed idempotent path |
| WS disconnect (P2) | reconnect/stale + snapshot resync; no claim live when stale |

Test error details from approved shared schema (FE §7.3); raw server message must not be rendered as HTML. All rows NOT RUN.

## 5. Screen smoke & visual coverage (32 groups)

`QA-SM-<UX screen ID without UX->` is a smoke case: open proposed route with authorized fixture, verify title/current tenant/role and principal CTA, complete listed assertions; also check loading, empty/no-result, error, no-permission, content overflow and navigation where applicable. Check list/detail/form variants per UX §5; no new screen requirements. Test direct navigation and browser refresh; protected routes deny inappropriate roles with API verification. `E/A/K/TM/SA` as defined in FE §4. FE-09A below records Mock Edition acceptance. The joint API checks are tracked separately in §6, and FR cases in §4 cover deeper business behavior.

| Smoke ID | Screen / route (FE §4) | Specific assertion | Source trace (UX §5) |
|---|---|---|---|
| QA-SM-PUB-01 | UX-PUB-01 `/` | directory only authorized public events, private/draft not leaked | 01.1,13.4 / 01,36 / T11 |
| QA-SM-PUB-02 | UX-PUB-02 `E` | published identity/news, next/live status from server, links/empty sections | 01.2/01.3,02.3,05.4,09.3 / 02,03,06,15,27 / T01,T09,T14,T19,T24 |
| QA-SM-PUB-03 | UX-PUB-03 `E/news` + `/:newsSlug` | published only, category/pin/deep link/404, gallery gate | 02.3 / 06 / T14 |
| QA-SM-PUB-04 | UX-PUB-04 `E/schedule` | filters/empty/clear/URL/back | 05.4 / 15 / T19 |
| QA-SM-PUB-05 | UX-PUB-05 `E/matches/:matchId` | match info/status/zero-null/venue/share | 05.4,08.1,09.3,15.1/15.2 / 15,21,27,39,40 / T19,T05a,T24,T04,T28 |
| QA-SM-PUB-06 | UX-PUB-06 `E/sports` + `/:sportSlug` | active sport/detail/PDF/divisions | 03.1/03.2,05.4 / 07,08,15 / T15,T16,T19 |
| QA-SM-PUB-07 | UX-PUB-07 `E/teams` + `/:teamId` | team label/logo/missing logo/entries; no PII | 04.1,05.4 / 09,15 / T17,T19 |
| QA-SM-PUB-08 | UX-PUB-08 `E/venues` + `/:venueId` | map/QR/deep link/fallback | 05.1 / 12 / T18 |
| QA-SM-PUB-09 | UX-PUB-09 `E/results` | official vs provisional, filters | 05.4,15.1 / 15,39 / T19,T04,T07 |
| QA-SM-PUB-10 | UX-PUB-10 `E/bracket/:divisionId` | 32-team/Bye/TBD, readable keyboard alternative | 08.1,14.2 / 21,38 / T05a,T07,T03a |
| QA-SM-PUB-11 | UX-PUB-11 `E/medals` | rank3 shared and medal ordering | 08.3 / 23 / T05a |
| QA-SM-PUB-12 | UX-PUB-12 `E/about` | approved developer names/roles | 09.3 / 27 / T24; DEC-BIZ-013 / Excel FR!E30 (อนุมัติแล้ว) |
| QA-SM-AUT-01 | UX-AUT-01 `/login` | login/password toggle/lockout/MFA contract | 12.1 / 31 / T06 |
| QA-SM-AUT-02 | UX-AUT-02 `/activate`, `/forgot-password`, `/reset-password` | activate/forgot/reset valid/expired/used | 13.1/13.2,12.1 / 33,34,31 / T06 |
| QA-SM-AUT-03 | UX-AUT-03 `/account`, `/workspace` | account/workspace/context/logout/revoke | 12.1,13.1/13.2 / 31,33,34 / T06 |
| QA-SM-SK-01 | UX-SK-01 `K` | assigned sport only/empty assignment | 06.2,13.3 / 17,35 / T04,T20,T06; P1* OPEN-01 |
| QA-SM-SK-02 | UX-SK-02 `K/matches/:matchId` | score forms/lock/409/unknown outcome | 06.2,15.1,08.1 / 17,39,21 / T04,T20,T07; P1* OPEN-01 |
| QA-SM-TM-01 | UX-TM-01 `TM` | own team/read-only preview; phase gated actions | 01.2,13.1 / 02,33 / T01,T06; [UX] workspace ไม่บังคับแยก portal |
| QA-SM-EA-01 | UX-EA-01 `A` | current event dashboard and authorized links | 01.2,05.2,15.1 / 02,13,39 / T01,T03a,T04 |
| QA-SM-EA-02 | UX-EA-02 `A/theme` | theme draft vs published; contrast/upload | 01.2/01.3 / 02,03 / T01,T09 |
| QA-SM-EA-03 | UX-EA-03 `A/news` + `/new`/`/:id/edit` | CRUD/schedule/pin/soft delete | 02.1 / 04 / T12 |
| QA-SM-EA-04 | UX-EA-04 `A/sports` + form | sport/PDF/foreign venue/soft delete | 03.1 / 07 / T15 |
| QA-SM-EA-05 | UX-EA-05 `A/sports/:id/divisions` + form | format-specific fields/validation | 03.2 / 08 / T16 |
| QA-SM-EA-06 | UX-EA-06 `A/teams` + form/entries | team/entry uniqueness/labels | 04.1 / 09 / T17 |
| QA-SM-EA-07 | UX-EA-07 `A/venues` + form | map/coordinates/QR | 05.1 / 12 / T18 |
| QA-SM-EA-08 | UX-EA-08 `A/schedule` + match form | schedule conflict/status/reschedule | 05.2 / 13 / T03a |
| QA-SM-EA-09 | UX-EA-09 `A/bracket/:divisionId` | manual seeds/Bye/cycle; keyboard editor | 14.2,08.1 / 38,21 / T03a,T05a,T07 |
| QA-SM-EA-10 | UX-EA-10 `A/results` + `/:matchId` | verify/locked/impact/confirmation | 15.1,08.1 / 39,21 / T04,T07,T05a |
| QA-SM-EA-11 | UX-EA-11 `A/placements` | placements/medals/duplicate | 08.3 / 23 / T05a |
| QA-SM-EA-12 | UX-EA-12 `A/members` + assign dialog | memberships and sport assignments only | 13.1/13.3 / 33,35 / T06 |
| QA-SM-SA-01 | UX-SA-01 `SA/events` + `/new`/`/:id` | create/clone/lifecycle/slug | 01.1,13.4 / 01,36 / T11 |
| QA-SM-SA-02 | UX-SA-02 `SA/accounts` | global account/initial admin/activation | 13.1 / 33 / T06 |

FE-05 (Mock Edition) implements these two groups with session-scoped fixtures. The local Backend
`/api/v1/admin/events` and `/api/v1/admin/users` controllers, DTO schemas and OpenAPI paths cover
create/detail, clone, status and event membership assignment. The UI requires an initial Event Admin
when creating an event for AC-FR-01. The create DTO makes that assignment optional. Mock activation
simulates the result of consuming a 24-hour one-time request. Production activation delivery and
server enforcement remain under FE-OPEN-02/04 and the joint suite in §6.

FR-13.4 and AC-FR-36 describe pending/suspended states, and B6 includes conditional Pending
(50:2258) and Suspend (47:1647). The Backend supports Draft → Active or Archived and Active →
Archived, consistent with BR-001 and the approved lifecycle in FR-13.4. FE-05 uses those transitions
and treats Archived as read-only. Account suspension changes global account access independently of
event membership status.

The runtime clone schema accepts institution, visibility, team label and date overrides that the
Swagger DTO omits. FE-05 mirrors the runtime schema. The demo excludes archived events from
assignment. Verify the platform membership endpoint's archived-event behavior in JIT-05 because its
controller checks event existence and does not apply the tenant lifecycle guard.

## 6. Joint integration & security (reuse JIT-01..12)

FE-06A (Mock Edition) covers UX-EA-01/02/03. The dashboard derives counts and tasks from
the event data already available to the adapter. The local controller provides
`GET/PATCH /api/v1/e/{slug}/settings` and multipart `POST /api/v1/e/{slug}/assets/{assetType}`
with `logo`, `hero_banner` and `favicon`. The CMS controller provides list, create, detail,
update and soft delete under `/api/v1/e/{slug}/news`, with a separate multipart cover endpoint
for existing records. The UI keeps local image previews and mock mutations in memory.
The Backend controllers declare `AllowSuperAdmin`. FE-06A requires an explicit Event Admin
workspace for the selected event. The production permission mapping remains a joint decision.

FE-OPEN-09 remains open. Shared `themeConfigV1Schema` represents five color fields and
allows Sarabun, Prompt and Noto Sans Thai. It has no preset ID, Light/Dark mode, full semantic
token set, Barlow Condensed or Inter. FE-06A applies these settings only to the mock event
preview and its simulated published projection. Real file transfer, compression, theme mapping
and protected transport require FE-OPEN-02/04/09 and joint verification.

The news editor renders a safe formatting subset through React and treats pasted HTML as
literal text in both preview and Public News. A real adapter still needs an explicit mapping to
the Backend's sanitized HTML content contract. The mock promotes due scheduled items on read
for active events, matching the worker's active-event scope without simulating its one-minute
polling cadence. Server permissions remain part of the FE-OPEN-04 joint tests.

### FE-06B.1 Sports (Mock Edition)

- UX-EA-04 reuses the setup editor and event-scoped adapter. The rulebook field shows the
  validated filename, PDF type and byte count as text. It checks the PDF signature and 10 MiB
  ceiling from the Backend storage profile. Saving rechecks the selected file. Files stay in
  the mock flow.
- The adapter validates the default venue within the selected event and enforces the DTO's
  1–200 athlete limits, minimum/maximum order and 255-character contact limit. The legacy
  mock quota remains fixture data. A separate team-count quota or coordinator membership link
  has no corresponding sport DTO field in the inspected contract. The supported contact
  mapping is free text. Protected transport and multipart integration remain gated by
  FE-OPEN-02/04/10.
- Simulated deletion follows `softDeleteSport` at Backend `1b3f210`. It marks the sport
  inactive and deleted, preserves divisions and matches for management history, and excludes
  the sport and its dependent public projections. The deleted slug can be reused and the
  deleted record cannot be edited.
- Targeted evidence in `tests/e2e/specs/fe-06b.spec.ts`: 6/6 passed with
  `pnpm --filter @versport/e2e test specs/fe-06b.spec.ts --workers=1` across mobile and desktop
  Chromium. Coverage includes create/edit, duplicate slug, spoofed and oversized PDFs,
  metadata retention, foreign venue, archived writes, active/public visibility, and preserved
  history. Web lint and typecheck passed. The list and editor passed axe at 390 and 1440 px.
  The test also checked keyboard opening, a 44 px add target, and list overflow.
- Compared the rendered Sports list with B6 `62:4392`. It retains the shared Event Admin shell
  and solid management surface. The rendered list uses stacked record details and per-row
  actions where B6 groups slug, venue/quota, status and management in columns. The demo
  banner and fixture row counts also differ. Screenshots are in the Playwright test output.
- Changes are confined to `setup-screens.tsx`, `mock-adapter.ts`, `contracts.ts`,
  `event-admin/assets.tsx`, the focused Playwright spec and this QA record. Full regression,
  production build and production mock-isolation rerun are deferred to FE-06B.6.

### FE-06B.2 Divisions (Mock Edition)

- UX-EA-05 reuses the sport-scoped list and setup editor. Conditional scoring, group
  qualification and ordered tie-breaker fields use the shared V1 schemas at form submission
  and adapter write. The mock retains the four score types, both third-place rules, and
  duplicate-name conflicts within a sport. It rejects missing, deleted and foreign parents,
  foreign divisions, and attempts to move an existing division to another sport.
- Existing matches lock changes to format and score type. Deletion requires confirmation
  and is blocked independently by entries, matches or placements. Archived event writes
  are forbidden. The archived fixture has no sports or divisions, so browser QA checks the
  readonly state and absent mutation controls. Adapter tests cover archived writes directly.
- The Backend DTO accepts null scoring and qualification configs, while the service maps
  null to an omitted write. The mock preserves stored configs on null or omission and
  exposes no clear-config action. FE-OPEN-08 still covers approved format/qualification
  policy and automatic standings. Round Robin stores manual configuration only. Ranking,
  automatic standings and advancement are outside this slice. The B6 read-only team
  maximum has no field in the inspected division DTO.
- `pnpm --filter @versport/e2e test specs/fe-06b.spec.ts --workers=1` passed **12/12** across
  mobile and desktop Chromium (6 Division, 6 Sports). The targeted suite covered CRUD,
  structured validation, null updates, match locks, each deletion dependency, scope,
  archived readonly, keyboard, axe and responsive behavior at 390 and 1440 px. Web lint,
  typecheck and `git diff --check` passed.
- Compared rendered list and editor with B6 `62:5294`, `62:5369` and `62:5579`. The editor
  uses two columns on desktop and additional conditional inputs. The list retains the
  shared stacked record layout with inline edit and delete actions. The sport context
  sits above the card. Full regression, production build and production isolation
  remain scheduled for FE-06B.6.

### FE-06B.3 Teams & Entries (Mock Edition)

- UX-EA-06 uses the existing setup lists, confirmation dialog, dynamic team label and
  event-scoped adapter. The mock maps short name and color to `shortName` and `colorHex`,
  keeps the local raster logo preview flow, and rejects duplicate team names after trimming.
  Existing description fixtures remain display data because the Team DTO has no description
  field. Team deletion checks entries, athlete links and memberships. The mock also protects
  its team-ID references in matches and placements.
- Team-sport entry creation validates the team, division and live parent sport within the
  event, one entry per team per division, and unique non-null seed numbers from 1–64. Group
  names are optional, trimmed and limited to 64 characters. Teams may share a group name.
  Entry edits preserve team and division and allow group, seed and status updates. Confirmed
  deletion checks matches, rosters and placements. Athlete and roster references use private
  synthetic links. The public entry projection derives the current team name and retains
  the Backend's entry statuses.
- `EntriesService.createEntry` enforces the 32-active-entry limit on active creation.
  `updateEntry` has no corresponding reactivation check. The mock mirrors that gap and the
  test confirms a reactivation can produce 33 active entries. Individual entries require an
  athlete belonging to the selected team. The editor excludes those divisions from entry
  creation and shows the unavailable state when they are present. Athlete registration,
  roster workflows, E-ID and protected transport remain outside this slice.
- `pnpm --filter @versport/e2e test specs/fe-06b.spec.ts --workers=1` passed **20/20**
  across mobile and desktop Chromium (8 Teams & Entries, 12 Sports and Divisions).
  Tests cover CRUD, duplicate names/teams/seeds, capacity, immutable references, statuses,
  reference conflicts, cross-event validation, archived writes and public projection.
  Keyboard and axe checks passed at 390 and 1440 px. Web lint, typecheck and
  `git diff --check` passed.
- Compared rendered screens with B6 `63:4750`, `63:5325` and `63:5412`. The implementation
  uses stacked Teams and Entries cards with inline editors on the same route. B6 shows
  column-based lists and a separate Entry form. The Division selector includes the sport
  in each option, and the active-entry count appears below the fields after selection.
  Full regression, production build and production isolation remain scheduled for FE-06B.6.

### FE-06B.4 Venues (Mock Edition)

- UX-EA-07 validates the Venue DTO field limits and the complete coordinate pair at form
  submission and after merging a mock update. Latitude accepts −90 to 90 and longitude
  accepts −180 to 180. Explicit null clears each coordinate, and both must be cleared
  together. Zero remains a valid coordinate in the editor, adapter and public directions.
- The existing image picker checks PNG/JPEG/WebP signatures, the Backend's 2 MiB source
  limit and browser decoding before showing a local preview. HTTPS map links and local
  raster images are available as public map fallbacks. Confirmed deletion rejects matches
  and non-deleted sports that reference the venue, including inactive sports. The same
  event projection serves the admin and public views. Archived and cross-event writes are
  rejected.
- The share QR encodes the public venue page URL. The Backend issues a separate 256-bit
  token, resolves it through the public QR landing endpoint, and exposes its rotation
  separately. Backend-issued QR, token rotation and map-image upload/compression remain
  CONTRACT_PENDING. Newly created mock venues exist only in the running browser's memory.
- The focused Venue run passed **8/8** (6 Venue and 2 related Sports). The combined
  `pnpm --filter @versport/e2e test specs/fe-06b.spec.ts --workers=1` passed **26/26** across
  mobile and desktop Chromium. Tests cover create/edit, coordinate bounds and partial
  updates, invalid images, preview, public directions and QR, deletion/reference guards,
  tenant scope and archived readonly. Keyboard and axe checks passed at 390 and 1440 px.
  Web lint, typecheck and `git diff --check` passed.
- Compared the rendered list and form with B6 `63:5922`, `63:6017` and `63:6335`. The
  implementation retains the shared stacked records and inline edit/share/delete actions.
  Coordinates and map inputs appear together on the form, while B6 shows separate GPS
  and map-image states. Full regression, production build and production isolation remain
  scheduled for FE-06B.6.

### FE-06B.5 Members (Mock Edition)

- UX-EA-12 lists only the selected event's members, with local search, role and membership
  status filters, and five records per page. Exact lookup accepts one email or username and
  reuses the FE-04 identities and FE-05 account fixtures. Lookup returns only memberships
  in the selected event. The in-memory lookup window simulates the Backend's 20 attempts
  per actor and event in 15 minutes.
- Linking and invitations validate roles, team scope and duplicate user/role/team tuples
  before writes. Team Managers require an event team. Event Admin and platform-protected
  memberships are outside the member editor's mutation scope. Account status and event
  membership status are separate. A new invitation creates a pending mock identity with no
  credentials. The `delivery-failure.example.test` domain simulates a failed delivery
  after recording the membership, matching the Backend's create-before-activation order.
- Scorekeeper assignments support adding, replacing and revoking sports. Deleted and
  foreign sports cannot be assigned. Changing away from Scorekeeper clears old assignments.
  Active memberships drive mock workspace grants and adapter projections. Changes to the
  signed-in identity invalidate the local session through the existing epoch and private
  cache cleanup. FE-05's independently edited per-session platform snapshot remains
  separate from these seeded identities. Email delivery, distributed rate limiting, server
  authorization and server-side session revocation remain CONTRACT_PENDING under FE-OPEN-02/04/10.
- The initial focused Member run passed 8/8 across mobile and desktop Chromium. Four
  targeted FE-04/05 membership-isolation and direct-route authorization cases also passed.
  The earlier Team deletion test now creates and deactivates its referenced membership
  through the dedicated Member adapter, keeping the existing deletion-conflict assertion.
- The final `pnpm --filter @versport/e2e test specs/fe-06b.spec.ts --workers=1` run passed
  **34/34** (8 Member cases and 26 earlier FE-06B cases). Member list and assignment
  keyboard and axe checks passed at 390 and 1440 px. An earlier run had one axe failure
  before the main landmark rendered. The test now waits for the Member heading and uses
  the same axe assertions. Web lint, typecheck and `git diff --check` passed.
- Compared the rendered list, invite and assignment dialogs with B6 `63:6691`, `63:6789` and
  `63:7159`. The implementation uses stacked member records with filters, pagination and
  dialogs. B6 uses column-based records and standalone invite and assignment forms.
  Full FE-01–06B regression, production build and production isolation remain scheduled for
  FE-06B.6.

### FE-06B.6 Final QA and acceptance

Resume preflight (2026-12-12) confirmed a clean `chore/web-fe06b-final-qa` worktree
at `0e3edf0`, the same tip as `dev/frontend`. FE-06B checkpoint `e264da4` and
freshly fetched `origin/develop` at `1b3f210` are both ancestors. The focus,
Dashboard navigation, cross-feature, responsive and production-isolation changes
are already in the checkpoint. Existing FE-06B rendered screenshots remain in
`tests/e2e/test-results/`.

Resume status on Windows with Node `24.8.0` and pnpm `11.1.1`:

| Acceptance check | Result |
|---|---|
| `pnpm --filter @versport/web lint` | PASS |
| `pnpm --filter @versport/web typecheck` | PASS |
| `pnpm --filter @versport/e2e test --workers=2` against the local web dev server | 131 passed, 1 timed out, 0 skipped in 5.3 minutes across `mobile-chrome` and `desktop-chromium`. The FE-01 ten-theme mobile case exhausted its 30-second budget during cold startup. The unchanged targeted rerun passed in 7.9 seconds after warm-up, giving 132/132 verified across the two runs. FE-06B passed 44/44 in the full run. |
| `pnpm --filter @versport/web build` | PASS. Next.js 14.2.35 produced a fresh production build. |
| `pnpm --filter @versport/e2e test --config playwright.production.config.ts` | PASS 1/1 on the fresh build after correcting the test's handling of request parameters. Verified 45 route responses, two neutral control routes, linked scripts, all 24 static JS files and six mock mutation POST checks. The suite served the build with its existing `next start` harness. |

The FE-01 rerun used `specs/fe-01.spec.ts --project=mobile-chrome --grep 'all ten Figma theme modes' --workers=1`.
The full regression and rerun reports are in `%TEMP%/versport-fe06b-72796bd1-b784-40f2-b1cf-7b60bc13a7ef/`.

| Screen group | B6 reference | Mock scope verified |
|---|---|---|
| UX-EA-04 Sports | `62:4392` | Create/edit, PDF metadata, event venue guard and soft deletion |
| UX-EA-05 Divisions | `62:5294` | Parent-sport scope, V1 configurations, match locks and deletion restrictions |
| UX-EA-06 Teams & Entries | `63:4750` | CRUD, immutable entry references, uniqueness, status and creation capacity |
| UX-EA-07 Venues | `63:5922` | Coordinate pairs, map preview, public share QR and reference-safe deletion |
| UX-EA-12 Members | `63:6691` | Exact lookup, mock invitations, status, assignments and workspace authorization |

Acceptance fixed two verified issues. Inline editors now focus the form heading when opened
and restore focus to the opening control when closed. Dashboard now links to the five
completed master-data routes. Its FE-06A assertion verifies the Members link and still
requires Schedule to remain disabled there. A new browser case checks that a created sport
appears in both Dashboard counts and Public Sports. The existing cases exercise public
teams and venues, private membership projections, session cleanup, cross-event references,
archived reads and mutation failures.

The first production isolation run flagged a requested demo slug echoed in Next.js
routing metadata. The test now compares the complete response for each requested
fixture parameter with a neutral control response after substituting that parameter.
It scans the neutral HTML and checks rendered content, served scripts, static bundles
and mutation responses for private fixture markers. The targeted production rerun passed
against the same build.

Both Chromium projects passed the five screen groups' responsive and accessibility
cases at 360, 390, 430, 768, 1280 and 1440 px. The cases check representative 44 px
targets, keyboard activation and zero axe violations in the scanned lists, inline
editors and Member dialogs. The 360/430/768/1280 px cases also check document width,
focus on the form heading, Tab to the first field and return to the opener. Existing
390 and 1440 px screenshots and B6 comparisons document the stacked records, inline
editors, Member dialogs and single Venue form for both GPS and map-image inputs.

| Accepted in the Mock Edition | Release decisions or integration still pending |
|---|---|
| Athlete minimum/maximum and contact text follow supported sport fields. Legacy team quota remains fixture data. | Map distinct team quota and coordinator relationships to approved contracts. |
| Division configuration is stored and validated, with manual Round Robin configuration. The mock preserves stored configs on a null update. | FE-OPEN-08 format and qualification policy, including Round Robin and automated standings, plus the nullable config clearing contract. |
| The mock mirrors the 32-active-entry creation cap and the Backend's ability to reactivate beyond it. Individual-sport entry creation is unavailable. | Confirm capacity policy on reactivation and resolve the athlete dependency before enabling individual entry creation. |
| Local map, logo and rulebook previews and public-link venue QR work with mock projections. | Backend-issued venue QR tokens and rotation, real uploads and server-side compression. |
| Invitations, delivery failures, lookup throttling and session invalidation are simulated. | Real invitation delivery, distributed rate limits and server-side revocation. FE-OPEN-02/04/10 continue to gate protected integration. |

The checkpoint acceptance delta is `event-admin/dashboard.tsx` and `setup-screens.tsx` under
`apps/web/src/features/versport/`, `tests/e2e/specs/fe-06a.spec.ts`,
`tests/e2e/specs/fe-06b.spec.ts`, `tests/e2e/production/fe-02.spec.ts`, and this QA record.
This resume changed only `tests/e2e/production/fe-02.spec.ts` and this QA record.
The branch `chore/web-fe06b-final-qa` remains at `0e3edf0` with those two tracked
files modified, nothing staged and no untracked files. `git diff --check` passed.
Joint tests requiring protected Backend transport or real delivery, uploads, QR token
rotation and server revocation were outside this mock acceptance. Manual assistive
technology and physical QR scans were not run.

**Final acceptance:** FE-06B passes frontend Mock Edition acceptance, bringing
Frontend MVP v0.0.1 to **25/32 accepted Mock MVP Screen Groups**. The integration
gates in this record remain open.

### FE-07A Schedule Management (UX-EA-08)

Preflight on 2026-12-12 confirmed a clean `feat/web-fe07-competition` worktree at
`c4df796`, the `dev/frontend` tip. FE-06B acceptance `4ebc4a8` and freshly fetched
`origin/develop` at `1b3f210` are ancestors.

`/e/:slug/manage/schedule` uses the existing Event Admin shell and event-scoped mock
records. The list supports search, sport, division, date, venue and status filters,
with local pagination. Inline create and detail/edit forms use division entries,
same-event venues, Thai dates and times, round and match numbers, and UTC ISO writes.
Editing keeps the division fixed. Dashboard, Public Schedule and Match Detail read
the same match records. Locked, scored and archived records are readonly in Schedule.
Legacy fixture pairings with missing or inactive entry records are preserved when only
schedule fields change. Both matchup selectors retain all eligible entries, including
the 33rd active entry reachable through the FE-06B reactivation gap.

The tenant matches controller implements `GET` and `POST /api/v1/e/:slug/matches`
and `GET` and `PATCH /api/v1/e/:slug/matches/:matchId`. The list returns a filtered
array. `divisionId` is create-only. Schedule uses the DTO's `venueId`, `roundNumber`,
`matchNumber`, `startAt`, `durationMinutes` and `entries` (`entryId`, `slot`) fields.
The mock uses its fixture identifiers and the two head-to-head slots rendered by the
current public match view. The Backend DTO supports up to 32 slots and UUIDs. The
editor defers scored-state transitions, match exceptions and multi-slot competition
workflows. Protected transport remains `MOCK_ONLY` with FE-OPEN-02/04/10 pending.

**FE-OPEN-06:** The service accepts `overrideConflict` with a 3–1000 character
`overrideReason` for an authorized writer and records an audit event. Baseline
`DEC-BIZ-006` and B6 leave the choice of Hard Block versus Soft Warning unresolved.
The frontend mock blocks both venue and team overlaps, displays the matches and their
time ranges, and rejects override requests even from an Event Admin. It uses half-open
intervals across the event and excludes postponed and cancelled matches, matching the
Backend detector. A permitted override and its audit behavior await a joint decision.

Figma Developer Handoff `101:632` maps UX-EA-08 to `76:6709`. Reviewed the desktop
list, create, edit and collision states (`76:6709`, `76:6805`, `76:6914`, `76:7149`)
and the mobile list/form (`80:9305`, `80:9322`). The implementation retains the B6
record rows, desktop two-column and mobile stacked fields, Thai time display and
warning details. The list adds functional filters and paging. The conflict warning
opens as an accessible dialog. Saving checks actual fixture overlaps in place of the
prototype's simulated collision trigger. The prototype's Bracket Editor action is
deferred to the Bracket Editor slice.

Verification on Windows with Node `24.8.0` and pnpm `11.1.1`:

| Check | Result |
|---|---|
| `pnpm --filter @versport/web lint` and `pnpm --filter @versport/web typecheck` | PASS |
| `fe-07.spec.ts` | **12/12 PASS** in the final run across mobile and desktop Chromium. Covers create/edit, scope and validation, local paging and filters, ISO round-trip across midnight, conflict details and override denial, 33 eligible entries, readonly states and public/Dashboard consistency. |
| Affected FE-02, FE-06A and FE-06B specs | **68/68 verified across runs**. The first run passed 63. Four FE-06B adapter cases passed after migrating two fixture setup calls to the new Schedule command. The FE-06A mobile duplicate-news case timed out while opening its editor and passed on an unchanged targeted rerun. |
| Keyboard, responsive and axe | Both Chromium projects passed the list and form checks at 390 and 1440 px. The checks include no horizontal document overflow, representative 44 px targets, focus into and out of the editor, unsaved-change confirmation and zero axe violations in the scanned list, form and conflict dialog. |

Playwright reports and rendered screenshots are under `%TEMP%/versport-fe07a-20261212/`.

Changed files under `apps/web/src/features/versport/` include `competition-screens.tsx`,
`contracts.ts`, `demo-app.tsx`, `mock-adapter.ts`, and `event-admin/dashboard.tsx`,
`schedule.tsx`, `schedule-model.ts` and `screens.css`. Added `tests/e2e/specs/fe-07.spec.ts`
and updated the affected `fe-06a.spec.ts` and `fe-06b.spec.ts` cases. This record tracks
the review. `git diff --check` passed. The branch remains at `c4df796` with the FE-07A
changes unstaged. Full regression, production build and production isolation are
scheduled for FE-07E.

**Review status:** UX-EA-08 brings Frontend MVP v0.0.1 to **26/32 Mock MVP Screen Groups
ready for review**.

### FE-07B Bracket Editor (UX-EA-09)

The clean starting point was FE-07A checkpoint `24c8b45` on `feat/web-fe07-competition`.
`/e/:slug/manage/bracket/:divisionId` supports division selection, a visual preview and
a keyboard-editable list grouped by round. Event Admin Dashboard and Schedule link to
the editor. The form configures an existing scheduled match or creates a match with
round and match numbers, optional stage and group, eligible entry slots, and separate
winner and loser destination slots. Entry choices show the FE-06B seed where present.
Blank slots display TBD. Bye is explicit. The manual editor supports the 32-entry,
31-match, five-round knockout case. A division with more than 32 active eligible entries
opens for review only and displays the actual count.

Match records are the source of the graph and public bracket rows. Schedule metadata
and scored results are preserved. The mock validates same-event and same-division
references, both link/slot pairs, cycles, duplicate entries and positions within a
match, and conflicting feeder or directly occupied target slots. Writes preserve prior
state when validation fails, including a Bye whose destination would introduce a
schedule collision. Protected matches and paths into protected destinations stay
readonly. FE-07A collision checks also protect changes to participants, including
Schedule edits to configured bracket matches.

The Backend uses protected match `POST`/`PATCH` and public
`GET /api/v1/public/e/:slug/divisions/:divisionId/bracket`. The editor uses the actual
`nextMatchId`, `nextSlot`, `loserNextMatchId`, `loserNextSlot`, `isBye` and `entries`
fields in mock commands. The public Backend query returns every match in the division.
The mock preview includes the explicitly configured bracket matches. The Backend DTO
accepts slot positions 1–32. The mock uses slots A/B for head-to-head matches.

The Backend validates cycles, same-division links and duplicate slots/entries on each
match. Its Bye POST records a finished/official Bye and advances the sole entry when
a winner destination and slot are supplied. Its PATCH stores `isBye` without those
effects. The mock permits new Bye creation with exactly one entry and no loser link,
and mirrors the observed POST effects atomically in the adapter. Existing Bye flags are
readonly in the editor. The Backend Bye upsert can replace an occupied slot. The
mock rejects occupied destinations and competing feeders. These differences and
protected writes remain pending joint verification under FE-OPEN-02/04/06/07/08/10.
Controlled Unlock, scoring and official result advancement remain gated.

Developer Handoff `101:632` maps UX-EA-09 to preview `76:8198`. Reviewed edit
`76:8284`, list `76:8382`, Bye `76:8475`, validation `76:8563`, saved states
`76:8629` and `76:8692`, and mobile `80:9382` and `80:9402`. The existing management
shell and Public Bracket board are reused. The preview labels winner and loser
destinations on the match cards. Validation and save receipts appear inline. The
editable list uses keyboard-operable controls and reads the event's match records.

| Verification | Result |
|---|---|
| `fe-07.spec.ts` | **20/20 PASS** across mobile and desktop Chromium, including **8/8 Bracket** and **12/12 Schedule** cases. The adapter checks include a manual 31-match graph, the 33-entry block, both link types, capacity, and atomic rejection of invalid graphs and Bye schedule collisions. |
| Affected `fe-02.spec.ts`, `fe-06a.spec.ts`, `fe-06b.spec.ts` | **68/68 PASS**. Covers public bracket navigation and the existing 32-team display, Dashboard navigation and Master Data regressions. |
| Web lint and typecheck | PASS |
| Responsive, keyboard and accessibility | The list and editor passed at 390 and 1440 px across both projects, including representative 44 px controls, focus entry and return, no horizontal document overflow, and zero axe violations in the scanned list and form. |

Rendered preview, list, form, Bye and invalid-state screenshots and Playwright reports
are in `%TEMP%/versport-fe07b-20261212/`. The two Bracket browser flows passed their
final visual rerun in both projects (4/4). The comparison includes B6's round columns,
compact mobile rows, two-column desktop editor and validation presentation.

Changed web files include the match contracts, `mock-adapter.ts`, competition fixtures
and screen wiring, the Public Bracket board, and `event-admin/bracket.tsx`,
`bracket-model.ts`, `dashboard.tsx`, `schedule.tsx`, `schedule-model.ts` and `screens.css`.
Added coverage in `fe-07.spec.ts` and updated the Dashboard navigation assertion in
`fe-06a.spec.ts`. `git diff --check` passed. The branch remains at `24c8b45` with
these changes unstaged.
Full regression and production checks are reserved for FE-07E.

**Review status:** UX-EA-09 brings Frontend MVP v0.0.1 to **27/32 Mock MVP Screen Groups
ready for review**.

### FE-07C Result Verification and Controlled Unlock (UX-EA-10)

The clean starting checkpoint was `d826798` on `feat/web-fe07-competition`. The
Event Admin Dashboard links to `/e/:slug/manage/results`. The queue supports search,
sport, match and result filters and local pagination. `/e/:slug/manage/results/:matchId`
shows the two statuses separately, with a version, score, and submitter and verifier
when present. The shared score controls cover points, sets, time and esports. Empty
scores stay empty until entered. The frontend supports two competitors per match.

The guarded Backend controller exposes `PATCH /score`, `POST /submit`,
`POST /verify`, `POST /officialize`, `POST /exception`, `GET /unlock-impact` and
`POST /unlock` below `/api/v1/e/:slug/matches/:matchId`. Score, submit, verify and
officialize pass `Idempotency-Key` or `client_request_id` to the idempotency service.
The mock uses DTO-shaped commands, version checks and actor-scoped replay receipts in
memory. The same payload can recover a lost response. An altered payload, endpoint,
or event using the same key is rejected. The UI reconciles via a fresh read before
another write after stale or uncertain outcomes. The unlock DTO accepts a request ID,
and the current controller does not forward it to the idempotency service.

The mock applies final validation using the Division format, stage, and scoring
config. It requires both assigned entries once, rejects duplicate entries, and uses
per-set values to check aggregate counters and configured point/margin limits. The
Backend validates aggregate set/game counts and accepts optional score detail. The
existing fixture matches without explicit entry IDs use deterministic local slot IDs.
FE-OPEN-06/08 remain open for two-slot shape, detailed set/esports semantics and
production idempotency/reconciliation.

Verification and officialization are separate, versioned actions. Event Admin
self-verification retains its actor relationship in the mock. Verification advances
the winner and advances the loser for the single third-place rule. Officialization
changes the result status only. The Backend upserts destination slots. The mock
protects occupied destinations and checks schedule conflicts before advancing. The
mock also protects verified and official results from ordinary edits. The Backend
admin score path explicitly blocks official and cancelled states and uses a different
lock check for scorekeepers. Real dispute checks and notification delivery remain at
the Backend integration gate. The exception adapter follows the observed transitions
for walkover, DQ, cancellation and postponement. Rescheduling keeps FE-07A conflict
checks and disallows override.

Controlled Unlock previews the transitive bracket descendants and the root division's
placements. It requires a trimmed reason of at least five characters followed by two
explicit confirmation actions. The adapter checks the version, confirmation and
current impact hash before publishing a staged update. A stale snapshot or failure
before publish preserves previous state. The root keeps its score for correction,
downstream matches return to pending with cleared slots and scores, and unrelated
matches and placements stay intact. The mock fingerprint includes downstream state
and placement data. The Backend hash also accounts for certificate dependencies.
The mock derives medal views from the remaining placements and simulates the cascade
in memory. Real audit persistence, transactional guarantees, certificate revocation
and notification dependencies remain governed by FE-OPEN-07. Protected transport is
mock-only under FE-OPEN-02/04/06/07/08/10.

Developer Handoff `101:632` maps UX-EA-10 to `78:7868`. Reviewed the queue,
review `78:7953`, verified `78:8039`, official `78:8116`, admin score entry
`78:8267`, admin self-review `84:9619`, impact `78:8490`, second confirmation
`78:8569`, stale state `78:8642`, and mobile `80:9415` and `80:9430`. The mock
reuses the management shell, compact queue records and match summary. It presents
review confirmations and both unlock steps in the existing accessible dialog.

| Verification | Result |
|---|---|
| FE-07C Result Verification | **14/14 PASS** in the focused run across mobile and desktop Chromium. Covers score types, zero/empty scores, valid transitions, self-verification, advancement, exceptions, stale commands, idempotent replay, uncertain responses, and cascade rollback. The browser test corrected a seeded schedule overlap before verifying the result. |
| Existing FE-07A and FE-07B | **20/20 verified across runs**. The combined FE-07 run passed 33/34, and the FE-07A mobile Schedule case passed on an unchanged targeted rerun. |
| Affected FE-02, FE-06A and FE-06B | **68/68 verified across runs**. The initial run passed 66/68. The mobile Venue and Member cases passed on unchanged targeted reruns after the dev server stabilized. |
| Web lint, typecheck, `git diff --check` | PASS |
| Responsive and accessibility | Queue and detail verified at 390 and 1440 px with no document overflow, a 44 px target check, keyboard entry and zero axe violations in scanned states. The unlock preview and second confirmation were exercised in both Chromium projects. |

Playwright reports and screenshots are under `%TEMP%/versport-fe07c-20261212/`.
The final verified and official visual cases passed 2/2 across Chromium projects.
During the combined run the existing mock login took a native GET submission path in
one mobile test, putting synthetic credentials in the dev URL. The warm rerun passed.
The login fallback remains a FE-OPEN-02 issue for review.

Changed web files include the result adapter, model, screens and shared score controls
under `event-admin/`, match contracts, mock adapter, bracket reservation validation,
Dashboard navigation, screen wiring and scoped styles. Extended `fe-07.spec.ts` and
updated the superseded disabled-result link assertion in `fe-06a.spec.ts`. The
branch remains at `d826798` with the changes unstaged. Full regression and
production checks are reserved for FE-07E.

**Review status:** UX-EA-10 brings Frontend MVP v0.0.1 to **28/32 Mock MVP Screen Groups
ready for review**.

### FE-07D implementation evidence — UX-EA-11 Placements & Awards

The canonical route is `/e/:slug/manage/placements`. FE-07D is `MOCK_ONLY`.
The clean starting HEAD `7d5af93` contained FE-07C `b040245`, updated
`dev/frontend` at `4af5eb9`, and freshly fetched `origin/develop` at `eae6d42`.
The working tree had no unresolved conflicts. The Backend review used `1b3f210`
as the lower bound and covered the lifecycle guard, tenant-scoped idempotency,
offline score sync route and runtime verification baseline `6cbf361`. The FE-07C
QA record supplied the prior audit evidence.

- Tenant `GET/PUT /e/:slug/divisions/:divisionId/placements` and
  `GET /e/:slug/medals` use event scope. The public controller serves
  `GET /public/e/:slug/medals` and
  `GET /public/e/:slug/divisions/:divisionId/placements` for public active or
  archived events. Backend PUT requires 1–32 rows, integer rank 1–32, matching
  medal type, integer points 0–1000 with a default of zero, unique division entry
  IDs, and at least one non-cancelled match with all such matches official.
  First and second allow one entry each. Single third allows one and shared
  third allows two.
- PUT replaces the division's placement set. Omitted placements are previewed
  in the confirmation dialog. The mock rechecks write scope, readiness and the
  reviewed placement snapshot before publishing the replacement. The service
  explicitly blocks removal of active certificate references, and the database
  relation uses `onDelete: Restrict`. Certificate-dependent writes remain at the
  integration gate because this mock phase has no certificate records.
- The updated lifecycle guard permits reads and rejects suspended writes with
  `EVENT_SUSPENDED` and archived placement writes with
  `INVALID_STATE_TRANSITION`. Pending is absent from public placements and
  medals. The mock conservatively makes pending placements readonly. Existing
  FE-07C demo placements are visible while their division awaits official
  results, and changes require all non-cancelled matches to become official.
- The mock adapter computes event medal rows for every team, ordered by gold,
  silver, bronze, then points descending and Thai team name ascending. Equal
  medal counts and points share competition rank. Division filters aggregate
  the selected division's recorded placements. The management summary,
  Dashboard count, public division rows and medal tally use the same records,
  including after Controlled Unlock.

Developer Handoff `101:632` maps UX-EA-11 to
[overview 78:8998](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=78-8998).
The prototype links to
[shared-third editor 78:9069](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=78-9069),
[single-third state 78:9159](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=78-9159),
[validation 78:9244](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=78-9244)
and [confirmation 78:9321](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=78-9321).
Rendered comparisons covered the management shell, division status, two-column
desktop editor, validation and confirmation. The implementation adds the sport
and division controls, editable rank/medal/points rows and medal summary.
Validation appears in the editor, and confirmation uses the shared accessible
dialog to list both submitted and omitted placements.

| Verification | Result |
|---|---|
| FE-07D targeted | **8/8 PASS** in the final focused run, plus four bracket and Controlled Unlock cross-checks. Covers readiness, lifecycle and scope rejection, duplicate/rank/medal/points validation, placement replacement and rollback, ties and points ordering, zero-medal teams and public projection after unlock. |
| FE-07A/B/C regression | **34/34 PASS** in the FE-07 run after restoring the active Schedule picker baseline. The FE-07D cases that depended on shared mock test state were corrected and passed in the subsequent focused run. |
| Affected FE-02, FE-06A and FE-06B | **68/68 PASS** in the final combined affected run. The preceding run started before the Dashboard link expectation and historical entry status were updated and also hit browser timeouts. |
| Web lint, typecheck, `git diff --check` | PASS |
| Responsive and accessibility | Mobile and desktop Chromium both exercised keyboard entry, Escape from confirmation, 390/1440 px layout without document overflow, and zero axe violations in the editor and confirmation. Screenshots are under `%TEMP%/versport-fe07d/final-focused/`. |

FE-07D reserved full regression, the production build and production isolation
for FE-07E. The mock login native GET fallback was carried into FE-07E as an
acceptance blocker under FE-OPEN-02. Its disposition is recorded below.

UX-EA-11 brings Frontend MVP v0.0.1 to **29/32 Mock MVP Screen Groups ready for
review**.

### FE-07E final QA and security acceptance

The work started on a clean `feat/web-fe07-competition` at `04540df` (FE-07D).
HEAD contains the FE-06B acceptance merge `c4df796`, FE-07A `24c8b45`,
FE-07B `d826798`, FE-07C `b040245` and parent `dev/frontend` at `4af5eb9`.
The fetched `origin/develop` was `eae6d42` and is an ancestor of HEAD. This
acceptance reused the FE-07D Backend baseline and the B6 references recorded
in FE-07A–D.

The login form relied on React's submit handler to cancel a native form
submission. Without the handler, the browser used the default GET method
and serialized the named account and password controls into the query.
A Chromium probe with JavaScript disabled reproduced both query parameters
using synthetic values. The test intercepted the navigation before it reached
the server and reported only the boolean result. [HTML form submission rules](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#form-submission-algorithm)

The login and MFA forms now use explicit POST semantics and leave account,
password and TOTP inputs unnamed. The initialized React handler reads them
through refs and clears the password or TOTP field after each attempt. The
submit button starts disabled and becomes available after mount. With
JavaScript disabled, the form displays a JavaScript requirement. Forcing a
native submission sends an empty POST. The frontend defect is closed by
browser evidence. FE-OPEN-02 real authentication remains pending.

| FE-07 scope | Acceptance evidence |
|---|---|
| UX-EA-08 Schedule Management | Scoped entries, schedule conflicts and preserved drafts. Keyboard opens the editor, focuses its heading and returns to the opener. |
| UX-EA-09 Bracket Editor | Round list and editor, slot and graph validation, focus restoration and public bracket projection. |
| UX-EA-10 Result Verification | Officialization, stale versions, idempotency, failed transitions and both Controlled Unlock confirmations. |
| UX-EA-11 Placements & Awards | Official match readiness, replacement and omitted-entry review, focus restoration, event-scoped medal ordering and public projection. |

The combined mock workflow creates Master Data entries, schedules a match,
wires bracket advancement, submits, verifies and officializes both matches,
records placements and reads the public tally. Controlled Unlock clears the
affected placements and downstream result while preserving unrelated matches
and placements and restoring the previous medal totals. The regression also
covers role and tenant scoping, stale versions, duplicate requests, failure
rollback and session cleanup.

| Acceptance check | Result |
|---|---|
| Initial focused auth | **4/12 passed**. Eight new assertions failed because the Next route announcer matched an unscoped alert locator and the request event preceded the route handler. The rerun scopes the alert to the form page and waits for the intercepted response before asserting count and body. |
| Targeted FE-07E rerun | **10/10 PASS** across mobile and desktop Chromium, including eight login cases and two complete competition workflow cases. Login checks cover failed and successful Enter submissions, deferred scripts, failed initialization, JavaScript disabled, and credential-free request and navigation URLs. |
| Responsive and accessibility | **8/8 PASS** across both Chromium projects. Representative Schedule, Bracket, Results and Placements states passed at 360, 390, 430, 768, 1280 and 1440 px. Checks cover overflow, representative 44 px targets, keyboard activation, focus restoration and axe. Screenshots are under `%TEMP%/versport-fe07e/visual/`. |
| Web lint and typecheck | PASS |
| Initial full FE-01–07 regression and smoke | **177 passed, 7 failed, 0 skipped out of 184**. Failures were three stale smoke scenarios, one FE-07A test inheriting a soft-deleted sport from a previous fixture mutation, one Public detail loading timeout, and two desktop FE-07A cases loading a changed test hook against a cached module during the run. |
| Targeted regression rerun | **12/12 PASS**. Covered Public fallbacks, FE-06B Sports fixture mutation, FE-07A Schedule adapter validation and all three updated legacy smoke cases for conflicts, same-match review and management navigation. |
| Final FE-07 rerun | **44/44 PASS** with a fresh Playwright process, including both desktop Schedule cases that hit the stale test module. All **184/184** FE-01–07 and smoke cases were verified across the full run and reruns. |
| Fresh production build | **PASS** on Next.js 14.2.35 from a clean output directory. |
| Production mock isolation | **1/1 PASS** against the fresh build. Checked 52 HTML and rendered routes, seven FE-07 navigation payloads, two neutral route controls, linked scripts, all 24 static JavaScript files and 15 mutation probes. The existing `next start` harness emitted Next's standalone startup warning and served the build for the entire suite. |

The Backend rejects suspended writes with `EVENT_SUSPENDED` and archived
placement writes with `INVALID_STATE_TRANSITION`. The mock uses
`FORBIDDEN` for both and preserves authorized readonly access. Public
placement reads exclude pending and suspended events. The mock additionally
makes pending placement writes readonly, while the synchronized Backend
placement guard does not independently reject them. No P2/P3 feature was enabled.

Remaining integration gates are FE-OPEN-02/04 (protected transport and
authorization), FE-OPEN-06 (schedule conflicts, scoring and idempotency),
FE-OPEN-07 (officialization and Controlled Unlock), FE-OPEN-08 (competition
format policy) and FE-OPEN-10 (wire verification). Two-slot head-to-head,
the 32-active-entry creation cap versus reactivation behavior, certificate
dependencies and mock-only persistence remain unresolved. Browser and mock
adapter evidence establishes frontend behavior only. Real Backend,
database and ACID verification remain outside this acceptance.

The FE-07E delta covers `auth/login.tsx`, `auth/forms.tsx`, `mock-adapter.ts`,
`tests/e2e/specs/fe-04.spec.ts`, `tests/e2e/specs/fe-07.spec.ts`,
`tests/e2e/specs/versport.spec.ts`, `tests/e2e/production/fe-02.spec.ts` and
this QA record. The branch remains at `04540df` with unstaged changes and
no unresolved conflicts. FE-07 adapter tests reset their fixtures so that
the rejection assertions also run against fresh data when a worker previously
ran a mutating Master Data case.

**Final acceptance** — UX-EA-08 through UX-EA-11 pass Mock Edition acceptance.
Frontend MVP v0.0.1 has **29/32 accepted Mock MVP Screen Groups**.

### FE-08A Scorekeeper Match List — UX-SK-01

The clean starting branch was `feat/web-fe08-staff` at `8e6f3a5`. HEAD
contained `dev/frontend`, FE-07E acceptance `b801d98`, and freshly fetched
`origin/develop` at `eae6d42`. The list at `/e/:slug/scorekeeper` is mock-only
and reuses Event Admin Schedule records and FE-06B memberships.

Developer Handoff `101:632` maps UX-SK-01 to
[assigned list 79:8735](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-8735).
The linked [additional match examples 79:8760](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-8760)
cover Time and Esports. The mock list uses actual assigned divisions
for both sports. The prototype's score links target `79:8940` and `79:9266`
under UX-SK-02. Direct match navigation in FE-08A shows scoped match facts and
an explicit readonly availability notice. The unfinished Scorekeeper write
path was removed. FE-07 Event Admin score entry remains available.

The adapter requires a current active Scorekeeper membership in the selected
event and derives the visible divisions from its assigned sports. A direct
match request resolves inside the same scope and excludes other match records.
An unassigned or missing match gets the same response. Zero assignments produce
an empty list. Member updates to the current principal invalidate the existing
session and private query cache. Membership and assignment changes are held in
mock runtime memory. Separate mock tabs have independent fixture state, while
logout uses the existing cross-tab session invalidation channel.

**FE-OPEN-04** — `GET /api/v1/e/:slug/matches` and
`GET /api/v1/e/:slug/matches/:matchId` use tenant-scoped reads and the event role
guard. Both allow the existing Super Admin bypass. The service receives the
event and requested filters or match ID, with no actor assignment in the read
predicate. The optional `sportId` filter limits the view requested by the caller.
Assigned-sport enforcement remains a Backend integration gate. The mock
requires explicit active Scorekeeper membership even for a platform account.
The Backend lifecycle guard permits authorized reads and blocks suspended and
archived writes. FE-08A displays pending, suspended and archived matches as
readonly. Its lock label combines existing mock locks and bye records with
the result, cancellation and downstream match conditions. No protected
transport or offline feature was activated.

The rendered 390 px list preserves the prototype's single-column cards and
workspace navigation. It adds a collapsible filter above the match cards,
Bangkok dates and venues, separate match and result status, and a lock label.
The 1280 px review uses the existing centered Scorekeeper layout. The
snapshots include the assigned list and the readonly detail under
`%TEMP%/versport-fe08a/review/`.

| Verification | Result |
|---|---|
| Initial FE-08A focused run | **8/10 passed**. The revocation setup attempted to grant Event Admin through the Event Admin membership adapter, which correctly rejected escalation. The rerun seeds the dual-role fixture and exercises the original revocation commands. |
| Final FE-08A focused run | **10/10 PASS** across mobile and desktop Chromium. Covers live assignment changes, lifecycle reads, stale grants, missing and unassigned details, tenant and role rejection, Schedule projection, filters, keyboard, logout, representative 44 px touch targets and axe. |
| Private response follow-up | **6/6 PASS** after making the Scorekeeper response an explicit field allowlist. Assertions cover exclusion of unassigned match, entry and bracket data, plus the absence of division medal data. |
| Web lint, typecheck, `git diff --check` | PASS |
| Affected authorization and competition regression | **80/80 PASS** across both Chromium projects. Includes FE-04 auth, FE-06B Members, the 44-case FE-07 suite and the Scorekeeper/Admin and account-workspace smoke cases. |
| Closeout checks | **4/4 PASS** across both Chromium projects. Rendered the existing Scorekeeper component with scoped mock responses to verify the distinct no-matches and no-assignments states and the readonly notices for pending, suspended, and archived events. Restricted lists retained assigned matches, excluded unassigned links, and exposed no entry form. |

Closeout confirmed Match List navigation, date/sport/match-status filters,
assigned-sport scope, empty states, lifecycle restrictions, keyboard and
44 px targets, 390/1280 px layout, axe, and comparison against the linked
Figma frames. The cumulative result is **14/14 FE-08A cases** and
**80/80 affected cases**, or **94/94 distinct cases verified across runs**.
The six private-response checks reran a subset of the focused cases and
are excluded from the distinct count.

The changes are in the Scorekeeper view, shared card and layout, auth
logout control, route and adapter contracts, mock adapter, FE-08 browser and
adapter tests, and the existing same-match smoke test. The smoke test now
opens the assigned match as a Scorekeeper and verifies score submission and
review through the Event Admin workflow. Changes remain unstaged. Full
regression, production build and isolation are reserved for FE-08D.

UX-SK-01 brings Frontend MVP v0.0.1 to **30/32 Mock MVP Screen Groups ready for
review**. The mock list has no remaining review blockers. FE-OPEN-04 remains
the Backend assigned-sport authorization gate. FE-08A deferred Score Entry
to FE-08B. Full regression, production build, and isolation are reserved for FE-08D.

### FE-08B Score Entry — UX-SK-02

The clean starting checkpoint was `feat/web-fe08-staff` at `300951a`, with
FE-08A, FE-07 acceptance and the Login/MFA submission fix at `b801d98`,
and Backend baseline `eae6d42`. The mock-only route is
`/e/:slug/scorekeeper/matches/:matchId`.

[Developer Handoff 101:632](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=101-632)
maps UX-SK-02 to [points 79:9039](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9039).
The linked references cover [points at a draw 79:8940](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-8940),
[sets 79:9266](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9266),
[validation 79:9177](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9177),
[submitted points 79:9230](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9230)
and [submitted sets 79:9353](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9353).
The implementation follows UX Spec §5.3 using the existing theme and brand
asset, 64 px steppers, paired set fields and a stacked action layout. It adds
the venue and latest stored score, an explicit provisional action, inline
validation that keeps the score controls visible, and reconciliation on the
same screen. The normal workflow is open the match, enter the score, then
save or submit. The editable points example is M02 because the shared M01
fixture is already verified. The M04 division uses the handoff's Best of 3.
Time and esports use the same Score Entry layout and shared inputs. The
submitted screen directs Scorekeepers back to their match list and leaves
the review action in the Event Admin workspace.

**Contracts and gates**

- `GET /api/v1/e/:slug/matches/:matchId` has an event-scoped lookup and
  role guard. The live calls are `PATCH .../:matchId/score` and
  `POST .../:matchId/submit`. Both accept integer `version >= 1`, optional
  `client_request_id` up to 128 characters, and two to 32 entry rows with
  UUIDs, numeric scores and optional display/detail. The controller gives
  `Idempotency-Key` precedence over the body key. The mock keeps its
  existing two-slot limit and fixture IDs, sending the body key to the
  existing result adapter.
- Scorekeeper reads and writes use current active event membership and
  assigned-sport scope. Scope, lifecycle and RULE-03 checks run before a
  write or replay, including both bracket destinations. The existing FE-08A
  response allowlist remains in place. Admin review, officialization,
  exception and unlock remain on their existing privileged paths.
- A stale version or uncertain write requires a scoped read before the
  user can resend. The draft stays in memory for the open screen and
  current session. Reapplying a draft
  to a newer version requires an explicit choice and matching participants.
  An identical command keeps its request ID. The shared match record feeds
  Event Admin and Public. Public projects provisional and submitted scores
  without private actor data.
- **FE-OPEN-04/06** remain open. The current Backend detail predicate omits
  assigned-sport filtering, and its idempotency service can return a stored
  response before the mutation handler's sport and RULE-03 checks. Joint
  integration still needs authorized replay, conflict and reconciliation
  evidence. **FE-OPEN-02/07/08/10/11** remain open for protected transport,
  officialization and advancement, supported format policy, API contracts,
  and eventual offline/realtime work.

**Changed files** — `score-entry.tsx`, `demo-app.tsx`, `layouts.tsx`,
`competition-screens.tsx`, `globals.css`, `contracts.ts`, `mock-adapter.ts`,
`event-admin/{result-model.ts,result-mock.ts,score-inputs.tsx}`,
`tests/e2e/specs/{fe-08.spec.ts,versport.spec.ts}`, and this QA record.

**Verification**

| Check | Result |
|---|---|
| FE-08B | **16/16** across mobile and desktop Chromium. Browser flows covered the four score types, offline draft preservation, rapid double submit, focus, touch and axe. Adapter cases covered all score types, zero and blank, stale versions, altered replay and a lost response after commit, lifecycle and scope denials, both RULE-03 destinations, administrative permissions and shared projections. |
| FE-08A | **14/14**, including locked deep-link and assignment regressions. |
| Affected regression | **44/44** across FE-07C (14), auth and Login/MFA (24), FE-06B membership (4) and Scorekeeper-to-Admin smoke (2). |
| Web lint, typecheck and `git diff --check` | PASS |
| Rendered comparison | Reviewed the 390 px points, sets, knockout validation and both submitted states against the linked Figma frames. The Playwright captures are in `tests/e2e/test-results/fe08b/`. The points flow also checked 320 px and 1280 px for overflow, dimensions and axe. |

UX-SK-02 brings Frontend MVP v0.0.1 to **31/32 Mock MVP Screen Groups ready
for review**. The mock retains a two-slot score model and in-memory drafts.
Full regression, production build and production isolation are reserved for
FE-08D.

### Team Manager Dynamic Sports Glass — UX-TM-01

Neutral surfaces give match data and status labels a consistent background across event
presets. The workspace uses the event accent for the team banner and featured scoreboards,
with a separate theme scope for the read-only event preview. Layered shadows distinguish
standard cards, featured cards and the floating navigation within the existing layout.

### V2.1.1 Team Manager Sports UI — UX-TM-01

V2.1 brought schedules, divisions and placements onto the dashboard. Its match list and
detail still used public-style cards, which gave the schedule, score and result status
similar visual weight. The Sports Command Center refinement gives those items distinct
positions across the dashboard, filtered Match Center and read-only scoreboard. The
workspace palette and mode are scoped to Team Manager. The preview displays the event's
saved mode, brand colors and assets in its separate theme scope.

The source references are the approved Team Manager workspace, matches, detail and
preview frames linked below. The requested V2.1.1 concept supplies the desktop visual
direction. The redesign uses the existing team-scoped development fixtures and adds a
cancelled match to demonstrate its status. The real competition contract remains pending.

FE-08C passed 12 checks across mobile and desktop Chromium, including keyboard and
touch, match filters, team selection, authorization and the saved custom event color
in both workspace modes. All four views were captured in light and dark at 390, 768
and 1440 px. The captures are in `tests/e2e/test-results/tm011-review/`.

### V2.1 Team Manager dashboard — UX-TM-01

The approved [workspace frame 79:9562](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9562)
was designed around a 390 px mobile layout with a team card and stacked destination buttons.
The scoped workspace now supplies schedules, entries and placements, which need to be easy to
scan without scrolling past navigation and account actions. V2.1 makes the selected team and
upcoming matches the first dashboard sections, groups divisions and results into dedicated
cards, and uses the available width for a desktop navigation rail and dashboard columns.
The original match list, match detail and read-only theme preview remain available from the
workspace. Contract readiness follows the existing Team Manager integration record.

FE-08C/D passed 12 checks across mobile and desktop Chromium. The dashboard regression
checks team-scoped match navigation, keyboard and touch, 44 px targets, theme isolation,
and reflow and axe at 320, 360, 390, 430, 768, 1280 and 1440 px. Captures are in
`tests/e2e/test-results/tm01-v21/`.

### FE-08C Team Manager Workspace — UX-TM-01

Started on clean `feat/web-fe08-staff` at `88a082f`, with FE-08A/B, FE-07
acceptance and Login/MFA fix `b801d98`, and Backend baseline `eae6d42` in
its ancestry. `/e/:slug/team-manager` is mock-only.

[Developer Handoff 101:632](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=101-632)
maps UX-TM-01 to [workspace 79:9562](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9562).
The prototype links [team matches 79:9582](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9582),
[team match detail 79:9597](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9597)
and [theme preview 79:9615](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=79-9615).
The workspace keeps these views on the canonical route. An optional `team`
query selects among the teams authorized by current memberships. The default
is the first assigned team in event record order. The workspace adds eligible
entries, own placements, the team's event medal row, and logout. The preview
uses the event's saved theme mode and assets within its own theme scope.

The adapter builds an allowlisted DTO from the shared FE-06B/FE-07 records.
Only the selected team gets full identity fields. Other assigned teams provide
selector ID and name, and opponents on visible matches provide display
identity only. Scoped match status and result status follow the shared
records, including provisional results after Controlled Unlock. Placements
come from persisted rows, and Controlled Unlock removes affected medal data.
Pending, suspended and archived events retain scoped readonly views. Current
membership is checked on every read. Reassignment and revocation invalidate
the current principal's mock session and private cache.

**FE-OPEN-04/10**

- `GET /api/v1/e/:slug/teams` and `GET .../teams/:teamId` require Event
  Admin or the annotated Super Admin bypass. They cannot supply the Team
  Manager's protected identity or entry data. The self-membership contract
  provides active membership context with `teamId`. A scoped own-team
  workspace projection still needs an approved contract.
- `TeamScopeGuard` checks active Team Manager membership against the requested
  team ID on the athlete controller, where Event Admin and Super Admin can
  bypass the team check. That controller also includes athlete writes and
  E-ID, which are outside UX-TM-01. `EventRoleGuard` loads active
  memberships per event, but the tenant match reads and placement/medal reads
  authorize by role and return event or division data without a Team Manager
  team predicate.
- `GET .../settings` admits Team Manager and returns the shared event
  summary, including approval actor and cloning metadata. `PATCH .../settings`
  is Event Admin-only with an annotated Super Admin bypass. Integration
  requires a readonly theme allowlist and agreed team-scoped read,
  lifecycle, error and revocation contracts. The mock does not use these
  protected endpoints.

**Changed files** — `team-workspace.tsx`, `demo-app.tsx`, `contracts.ts`,
`mock-adapter.ts`, `ui.tsx`, `globals.css`, `public-supporting/teams.tsx`,
`event-admin/theme-studio.tsx`, `tests/e2e/specs/{fe-08.spec.ts,versport.spec.ts}`
and this QA record.

| Verification | Result |
|---|---|
| FE-08C focused rerun | **10/10 PASS** across mobile and desktop Chromium. Covers all scoped fields, multiple-team selection, lifecycle reads, direct privilege denials, reassignment and revocation, shared competition state, workspace switching, logout, readonly preview, 44 px targets, keyboard, touch and axe. |
| FE-08A/B | **30/30 PASS**. |
| Affected authorization and competition | **68/68 verified across runs**. Includes FE-04 auth and Login/MFA, FE-06B membership, FE-07A/C/D/E, and both workspace smoke cases. The combined run passed 105/108. An unchanged mobile Login/Enter rerun passed after the initial failure to render the protected destination. The two Team Manager browser cases passed after the tests used same-document navigation for a forged team query, preserving the in-memory session. |
| Web lint, typecheck, `git diff --check` | PASS. |
| Figma comparison | Reviewed the 390 px workspace, matches, detail and preview against the four linked frames and checked the workspace at 1280 px. Captures are in `tests/e2e/test-results/fe08c-final/`. The match list shows the team's full scoped schedule and results. The preview uses the event's saved dark mode, with an isolated background and text colors verified by axe. |

UX-TM-01 brings Frontend MVP v0.0.1 to **32/32 Mock MVP Screen Groups ready
for review**. Protected integration remains gated by FE-OPEN-04/10. Full
regression, production build, and production isolation are reserved for FE-08D.

### FE-08D Staff Workspace Final Acceptance

Preflight started clean on `feat/web-fe08-staff` at `23b0b6c`. HEAD contains
`dev/frontend`, FE-07 acceptance and Login/MFA fix `b801d98`, FE-08A
`300951a`, FE-08B `88a082f`, and FE-08C `23b0b6c`. The fetch of
`origin/develop` returned `eae6d42`, which is also an ancestor of HEAD.

The Scorekeeper response passed through actor names and IDs on authorized
matches. FE-08D projects the match fields explicitly and omits private actor
metadata, administrative exception notes, outcome entry IDs, and sport contact
and rulebook metadata. A detail request now limits its entry rows to the
requested match's division and participants. Scope, write authorization and
the Team Manager's readonly projection continue to be enforced by the mock
adapter.

The acceptance suite adds one cross-role run on the same mock records,
extends the three Staff screen checks to 360/390/430/768/1280/1440 px, and
extends production coverage to Staff routes, navigation payloads and
privileged requests. The Figma comparisons for those routes are recorded in
FE-08A, FE-08B and FE-08C above.

| Screen group | Acceptance evidence |
|---|---|
| UX-SK-01 Scorekeeper Match List | **14/14**. Current event and assigned-sport filtering, pending/suspended/archived readonly notices, distinct empty states, locked detail, keyboard navigation and sign-out. Revocation invalidates the session and the previous grant cannot restore scope. |
| UX-SK-02 Score Entry | **16/16**. Points, sets, time and esports, null versus zero, knockout and best-of validation, version conflicts, deduplicated submission, lost outcome, explicit reconciliation and preservation of the open draft. Both downstream bracket destinations enforce RULE-03. Scorekeepers cannot verify, officialize, record exceptions or unlock. |
| UX-TM-01 Team Manager Workspace | **10/10**. Explicit authorized team selection, minimal opponent identity, readonly theme preview, lifecycle and membership denials, reassignment, logout and shared own-team results and placements. Administrative reads and mutations are rejected. |

A cross-role test passed on both Chromium projects. Event Admin created the
division and entries, scheduled and linked the matches, and assigned the
sport. Scorekeeper saved 0–0 provisionally and submitted both results. Event
Admin verified, officialized, and placed the team. The result reached Public
Medal Tally and the assigned Team Manager's scoped view. Controlled Unlock
restored the source score to provisional, reset the linked match and removed
its team visibility and placements. It restored the prior public medal tally
and preserved unrelated Admin matches and placements.

Responsive checks passed at **360, 390, 430, 768, 1280 and 1440 px** on all
three views. They covered horizontal overflow, representative 44 px targets,
64 px point controls, keyboard activation, touch, focus after submit and axe.
The Scorekeeper smoke followed the three-step open, enter, submit flow. New
captures supplement the existing Figma comparisons. The FE-07E Login/MFA
regressions ran as part of the full suite.

| Final verification | Result |
|---|---|
| Initial full FE-01–08 regression and smoke | **226 passed, 0 failed, 0 skipped** in 6.9 minutes across mobile and desktop Chromium. This includes 42 Staff cases. Evidence is in `tests/e2e/test-results/fe08d/`. |
| Focused verification and failure reruns | The independent desktop cross-role run passed **1/1**. The initial full run had no failures to rerun. |
| Web lint, typecheck and `git diff --check` | PASS. |
| Fresh production build | PASS with Next.js 14.2.35 after moving the development output out of `apps/web/.next`. The build generated the standalone server artifact. |
| Initial production mock isolation | **1/1 PASS** against the fresh build. Covered 59 rendered and HTML routes, 17 navigation payloads, two neutral-route controls, linked scripts, all 24 static JS files, 19 mutation probes and three protected-read probes. Responses exposed no private fixture data or synthetic credentials and all privileged mutation probes returned 404 or 405. No rerun was required. |

The existing local production harness started the fresh build on port 3100
with `next start`. Next.js emitted the `output: standalone` warning and
served the build for the complete suite. This verifies local production
responses and assets with workspace dependencies. The generated standalone
server and deployment packaging were outside this harness.

**Changed files** — `apps/web/src/features/versport/mock-adapter.ts`,
`tests/e2e/specs/fe-08.spec.ts`, `tests/e2e/production/fe-02.spec.ts`, and
this QA record. The four files are uncommitted on `feat/web-fe08-staff` at
`23b0b6c`, with no integration branch changes.

**Final acceptance** — **32/32 Mock MVP Screen Groups accepted**. FE-OPEN-02
(real auth), FE-OPEN-04 (Backend staff read scope), FE-OPEN-06 (scoring and
idempotency), FE-OPEN-07 (officialization and Controlled Unlock), FE-OPEN-08
(format policies), FE-OPEN-10 (wire contracts), and FE-OPEN-11 (offline and
realtime) remain open. The two-slot score model and per-runtime mock
persistence remain in effect. This acceptance establishes frontend Mock
Edition behavior. Backend security, database enforcement and deployment
verification require separate evidence.

### FE-09A Mock MVP Release Acceptance

Preflight started clean on `chore/web-fe09a-mvp-acceptance` at `b09ca67`, the
same commit as `dev/frontend`. The branch contains FE-08D `e432040` and its
FE-07E Login/MFA and FE-08A/B/C checkpoints. The complete tree matched the
accepted FE-08D tree before release changes. The fresh `origin/develop` fetch
returned `eae6d42`, an ancestor of HEAD.

**Screen registry**

The release check compared the UX Spec §5, FE Spec §4, and QA §5 registry
entries by screen ID and exact route text. All **32 groups** matched. The
current resolver matched **44 canonical and variant paths** to the expected
screen ID and audience. `/e/:slug/more` remains shared navigation.

| Surface | Accepted registry from FE-08D | Canonical path families |
| --- | ---: | --- |
| Public Portal | 12, UX-PUB-01–12 | `/`, `E`, `E/news`, `E/schedule`, `E/matches/:matchId`, `E/sports`, `E/teams`, `E/venues`, `E/results`, `E/bracket/:divisionId`, `E/medals`, `E/about` |
| Authentication | 3, UX-AUT-01–03 | `/login`, `/activate`, `/forgot-password`, `/reset-password`, `/account`, `/workspace` |
| Super Admin | 2, UX-SA-01–02 | `/super-admin/events`, `/super-admin/accounts` |
| Event Admin | 12, UX-EA-01–12 | `A`, `A/theme`, `A/news`, `A/sports`, `A/sports/:id/divisions`, `A/teams`, `A/venues`, `A/schedule`, `A/bracket/:divisionId`, `A/results`, `A/placements`, `A/members` |
| Scorekeeper | 2, UX-SK-01–02 | `E/scorekeeper`, `E/scorekeeper/matches/:matchId` |
| Team Manager | 1, UX-TM-01 | `E/team-manager` |

`E` is `/e/:slug`. `A` is `E/manage`. Detail and form variants use the
registry in §5. Prior browser evidence covers shared actions, direct links,
tenant-scoped navigation, loading, empty, error, readonly and forbidden
states where applicable.

**Release blocker fixed**

The obsolete `/e/:slug/manager` scaffold answered anonymous requests with a
Team Manager placeholder. The route now returns 404. The canonical
`/e/:slug/team-manager` retains its existing membership check and readonly
workflow. A focused browser-project run verified the retired route and the
existing phase-gated OBS and certificate routes return 404 (**2/2**). The
production suite also checks all three routes. Individual athlete
registration, disputes, certificates, offline scoring and realtime are
intentional phase restrictions. Canonical production routes deliberately show
the neutral shell while protected transport is gated.

**Design and workflow evidence**

Reused the recorded B6 comparisons and FE-08D's six-width checks at
360/390/430/768/1280/1440 px. The browser suite covers the five presets and
ten light/dark combinations, semantic theme overrides, loaded self-hosted
fonts, Thai labels and Buddhist Era dates in the Bangkok fixtures, modal and
form feedback, keyboard/focus, axe, 44 px control targets and 64 px points
steppers. Theme Studio and Staff preview checks verify published theme
isolation. Physical-device and assistive-technology sign-off is a separate
gate.

The inherited FE-08D **226/226** run had zero failures or skips. It includes
credential-free Login/MFA URLs, workspace and session switching, tenant,
sport and team isolation, Staff response allowlists, lifecycle restrictions,
score submission and verification, Controlled Unlock and medal
recalculation. Its fresh production build, lint, typecheck and production
isolation also passed. Because the FE-09A fix changes a runtime route, the
full suite and build/isolation gates are being repeated on the candidate.

**Test commands**

```sh
pnpm --filter @versport/e2e exec playwright install chromium
pnpm dev:web
# With the dev server running, use a second terminal for the browser suite.
pnpm --filter @versport/e2e test --workers=2 --reporter=list
pnpm --filter @versport/web lint
pnpm --filter @versport/web typecheck
# Stop the dev server and start with fresh generated build output.
pnpm --filter @versport/web build
pnpm --filter @versport/e2e test --config=playwright.production.config.ts --workers=1 --reporter=list
```

Start the demo from the [README](../../../README.md#frontend-mock-mvp-v001).
The browser suite defaults to port 3000. The production test starts its own
server on port 3100 and requires that port to be free.

**Planned release notes for `fe-v0.0.1`**

- Frontend Mock Edition with 32 screen groups spanning the public portal,
  account and workspace flows, platform and event operations, scoped
  online Scorekeeper flows, and readonly Team Manager views.
- Includes Thai event theming, schedule and bracket management, score
  submission and verification, Controlled Unlock, placements and the public
  medal tally on shared synthetic records. The score model supports two
  slots, and mock changes persist only within the active runtime.
- The demo runs in development with synthetic accounts and fixtures.
  Production serves neutral shells while approved real transport and
  deployment verification remain pending. The planned Git tag names the
  Mock MVP release. Existing package version fields remain `0.1.0`.

Keep all FE-OPEN items in FE Spec §18.2 open. Prioritize signed public and
protected read contracts and joint authentication and scope evidence
(FE-OPEN-01/02/04/10), then verify scoring, officialization, Controlled
Unlock and format policies (FE-OPEN-06/07/08). Theme contract alignment,
deployment and standalone startup verification remain separate gates.
FE-OPEN-11 offline and realtime are deferred. Mock authorization provides
frontend evidence only. Backend enforcement, database isolation and
production deployment require separate verification.

**Release verification**

| Check | FE-09A result |
| --- | --- |
| Registry | **32/32 groups** matched across UX, FE and QA. **44/44** canonical and variant paths resolved to the expected screen and audience. |
| Focused route fix verification | **2/2 passed** before the full run across both Chromium projects. |
| Initial full FE-01–08 regression and smoke | **228 passed, 0 failed, 0 skipped** in 6.9 minutes across mobile and desktop Chromium. The first run passed and required no failure reruns. Evidence is in `tests/e2e/test-results/fe09a/`. |
| Web lint, typecheck and diff check | PASS. |
| Fresh production build | PASS on Next.js 14.2.35 from an empty `apps/web/.next` output path. |
| Initial production mock isolation | **1/1 PASS** against the fresh build. Rechecked 59 rendered/HTML routes, 17 navigation payloads, two neutral-route comparisons, linked and static scripts, 19 mutation probes and three protected-read probes. The three additional obsolete or deferred route probes returned 404. No rerun was required. |

The existing harness used `next start` with workspace dependencies at
`127.0.0.1:3100`. Next displayed the `output: standalone` warning and
served the fresh build through the entire isolation test. The generated
standalone server was outside the harness. B6 comparisons were reused.
Physical-device and assistive-technology sign-off, joint Backend or database
tests, and standalone deployment verification were outside FE-09A.

Changed files are `README.md`, this QA record,
`apps/web/src/app/(manager)/e/[slug]/manager/page.tsx`,
`tests/e2e/specs/versport.spec.ts`, and `tests/e2e/production/fe-02.spec.ts`.
Changes remain uncommitted on `chore/web-fe09a-mvp-acceptance` at `b09ca67`.
The planned tag was absent locally and on origin at verification.

**Release recommendation — READY for `fe-v0.0.1` (Mock Edition).**
All **32/32** screen groups are accepted. Backend integration and deployment
readiness remain subject to the gates above.

All JIT scenarios inherited from FE §18.4 are NOT RUN; FE writes browser/contract tests, BE verifies server permissions/data and infra. For every forbidden test inspect response (status and no confidential fields), verify no mutation and audit event where SRS requires. Test allowed counterpart too to avoid false positives caused by environment. Keep these scenarios as joint suite; link functional cases rather than duplicating execution. No penetration test of live systems.

| ID | Execute | Expected (FE §18.4) | Trace / gate |
|---|---|---|---|
| JIT-01 | A public, B private/draft; anonymous open directory, route/API/asset URL, tamper slug/object | only public allowlist, generic denied/not found; no private theme/PII | T06/T11, QA-FR-06/15/36; FE-OPEN-01/04 |
| JIT-02 | delay A response, switch B, logout actor A, log in B, browser back/forward and BFCache; old fetch completes | old response dropped, no previous private content; current scope revalidated | T06, QA-FR-31/33; FE-OPEN-02/04 |
| JIT-03 | expire token; send 2 protected requests/tabs concurrently; refresh old/revoked token; logout across tabs | no uncontrolled retries; family policy honored; no token logs | T06, QA-FR-31; FE-OPEN-02 |
| JIT-04 | R2 wrong sport, R4 wrong event/object/credential, R3 wrong team, ordinary R5 score edit; direct API even if hidden button | BE denies 403/404; no leak; audit according to SRS | T06, QA-FR-31/33/35/39; FE-OPEN-04 |
| JIT-05 | change lifecycle or revoke assignment/membership during edit; direct save, browser back, next request | deny writes as approved access matrix; clear stale protected UI | T11/T06, QA-FR-35/36; FE-OPEN-04 |
| JIT-06 | invalid DTO/enum/schema/file magic bytes, 204, malformed response, 422 fields; inspect error UI | safe no-action fallback, typed error, no false success | AC-IF-03/AC-ERR-01; FE-OPEN-10 |
| JIT-07 | two writers version 12, duplicate key replay and altered payload; compare DB side effects | one write, conflict/reconcile; no duplicate, no unauthorized replay | RULE-04, T10; §4.1; FE-OPEN-06 |
| JIT-08 | drop response after commit; refresh and reload; check authorized reconciliation; no new command blind | no new command blindly; server lookup/read/review according contract | T10; §4.1; FE-OPEN-06 |
| JIT-09 | R2/R5 verify deny; R4 verify, stale preview, forced DB fault and rollback | unauthorized denied; authorized transition with audit; stale impact blocks; atomic rollback | T06/T07/T05a; §4.1; FE-OPEN-07 |
| JIT-10 | theme A/B, draft preview portal/modal, publish, contrast on real surface and invalid fallback | published data changes only after save; fallback safe; contrast tested on rendered surface | T01/T09; QA-FR-02/03; FE-OPEN-09/12 |
| JIT-11 | DB disconnect in staging, readiness and UI 5xx/request_id, log redaction; restore | approved readiness route returns 503; no stack/SQL/PII | AC-IF-03; FE-OPEN-10 |
| JIT-12 | verify phase flags/UI/API disabled for later modules, run measured 4G/load and check signed NFR disposition | P2/3 unavailable until accepted, PWA/NFR disposition signed, actual 4G/500 user evidence | T04/T30; FE-OPEN-05/12 |

### 6.1 Security acceptance matrix [SRS §4/§8/§9.4]

- Exercise role×resource×action×tenant×lifecycle from approved RBAC/lifecycle matrix (5 roles, 23 permissions). Use both UI and direct API; check object ID independent from slug, no implicit Super Admin wildcard. DB-side RLS, composite FK, 4.5 Guards and transaction proof owned by BE. Frontend test cannot certify DB isolation.
- Auth tests: HTTPS, cookie flags (`HttpOnly`, `Secure`, `SameSite=Lax`), access 15 vs 15–30 minute conflict and MFA optional vs AC-SEC-03 resolved via FE-OPEN-02, refresh rotation 7 days, logout/family revoke, 5 bad attempts/15min + 15min lockout, password ≥10 chars, one-time activation/reset ≤24h; verify token never stored in localStorage nor exposed in logs. Check session bridge for protected SSR, CSRF, open redirect (reject external return URL), multi-tab and BFCache. Inspect actual headers/cookies and protected response caching at origin/proxy; do not infer from UI.
- XSS: synthetic test strings in news rich text and fields, ensure no execution and server sanitization; no arbitrary theme CSS/URL/font; uploaded forged MIME and prohibited SVG, wrong size and authorization. Public payload allowlist, no PII, no raw student code, token or internal identifiers beyond approved DTO. Verify image retrieval URLs obey access policy.
- SRS-ERR and SRS-AUTH/AUTHZ coverage in §10. For security test capture sanitized status, request ID, guard/audit/DB evidence; no secret values in issue. A failed security test blocks corresponding slice even if visual tests pass.

### INT-01 API Client & Contract Foundation

**Baseline and Git state.** The clean checkout on `feat/web-int01-api-foundation`
started at `034e8a1`, matching its local parent `dev/frontend` and the
`fe-v0.0.1` tag target. All three matched the accepted release tree
`fe9c5fce3b46e4775726b4f74f20340f3d8747c5`. The tag was verified locally.
The origin tag query returned no match. HEAD contains FE-09A
(`0f82fd4`) and the freshly fetched `origin/develop` (`eae6d42`).
Backend, worker, database, shared, infrastructure, and Backend documentation
paths match that Backend baseline. The INT-01 changes are uncommitted.

**Transport configuration.** Set `NEXT_PUBLIC_VERSPORT_TRANSPORT=mock` for
explicit development or test Mock Edition, or leave it unset for the same
behavior. An unset production mode leaves the transport disabled and serves
the neutral screens. Production rejects explicit `mock`. Set the public
variable to `real` before building the web app to enable the anonymous
client entry point. Existing screens stay neutral in Real mode. The new
public profile reader is available for contract smoke checks and future
adapters. The existing frontend domain contracts, mock adapters, session and
scoped caches retain their existing call sites.

- The browser uses the relative `/api/v1/public/e/:slug` route through the
  existing Caddy same-origin proxy. Compose routes `/api/*` and `/health`
  to `api:4000`. The checked-in Caddy site binds `:80`. Direct Next.js on
  port 3000 has no API proxy. The root
  `.env.example` still advertises the legacy cross-origin
  `NEXT_PUBLIC_API_URL`. INT-01 ignores that setting.
- Server-side calls require the server-only `VERSPORT_API_INTERNAL_ORIGIN`.
  Accepted exact origins are `http://api:4000` for Compose and, in
  development or test, `http://localhost:4000` or `http://127.0.0.1:4000`.
  Explicit invalid values in Real mode fail Next.js configuration. A missing
  value permits browser-only configuration and fails any server API call.
- Joint approval remains due for the deployment build-time switch, deployed
  HTTPS proxy and trusted upstream, proxy cache/privacy behavior, and the
  development browser proxy setup. The web Dockerfile uses Node 20 and the
  repository pins pnpm 11.1.1. The web image and deployed proxy were outside
  the local runtime verification. Protected transport requires the separate
  cookie, CSRF, bearer, refresh, SSR session and access scope decisions under
  FE-OPEN-02/04. The browser client omits credentials and rejects
  credential-bearing headers. Protected requests and mutation methods fail
  before dispatch.

**HTTP behavior.** The native fetch client uses a fixed path, disallows
redirects, and validates the profile before returning it. The HTTP layer
supports typed JSON request encoders, response decoders, explicit methods and
headers, and empty/204/205 handling through the endpoint's decoder. It
normalizes HTTP status and valid Backend error envelopes, reads `Retry-After`
on 429/503, and distinguishes network errors, cancellation and timeouts.
The timeout spans headers and body, defaults to 10 seconds and accepts
bounded overrides up to 30 seconds. An interrupted or unconfirmed mutation
can be marked uncertain. Opt-in idempotency uses the Backend's
1–128 character key convention. The transport makes one attempt per call,
with zero refresh attempts and zero fixture fallback.

| Area | Readiness | Evidence and remaining requirement |
|---|---|---|
| Public event profile | `CONTRACT_PENDING` | `GET /api/v1/public/e/:slug` agrees across OpenAPI, `PublicEventsController`, `PublicEventProfile` and `EventsService.getPublicEventBySlug`. The read takes a slug, has no request DTO or pagination, and returns one bare object. Public active/archived events are eligible, and missing or inaccessible events get `404 EVENT_NOT_FOUND`. OpenAPI lists 200/404 descriptions without response schemas. FE-OPEN-01/04/09/10 require signed DTO and visibility evidence. |
| Health and readiness | `BLOCKED` | `GET /health` is outside the global prefix. `HealthController` runs PostgreSQL and Redis indicators through Terminus. OpenAPI describes 200 with `status/info/error/details` and 503 on dependency failure. `GlobalExceptionFilter` indicates the 503 wire body will use the standard error envelope instead of the Swagger Terminus body. No separate liveness/readiness path appears in the export. FE-OPEN-10 needs live healthy and degraded responses and a joint decision. |
| Error, date and list conventions | `CONTRACT_PENDING` | The export identifies itself as OpenAPI 3.0.0. The global filter sends `error.{code,message,details,request_id,timestamp}` with UTC ISO timestamps. The public event service emits nullable `YYYY-MM-DD` dates, nullable UTC ISO registration timestamps and a separate timezone. Shared paginated results use `items` with `pagination.{page,limit,total,totalPages}` on endpoints that declare that contract. Each list needs its own FE-OPEN-10 evidence. |
| Mock directory and accepted screen flows | `MOCK_ONLY` | The mock directory, fixtures, session and mutation adapters remain development/test functionality. The selected public controller resolves a slug and provides no directory endpoint. |
| Public news, sports, teams, venues, and competition reads | `CONTRACT_PENDING` | Backend public controllers exist. FE-OPEN-01/04/10 require endpoint-specific DTO, pagination, ordering and visibility evidence before a screen uses them. |
| Login, protected reads/writes, score replay | `CONTRACT_PENDING` | The Backend score controller and idempotency service support `Idempotency-Key` and a `client_request_id` body alternative. Joint protected auth, tenant scope, replay, competition and reconciliation evidence remains due under FE-OPEN-02/04/06/07/08/10. Offline and realtime remain deferred under FE-OPEN-11. |

No selected contract has `REAL_API` runtime evidence in this run. All
FE-OPEN-01 through FE-OPEN-12 decisions remain open under FE Spec §18.2.

**Runtime verification.** The README local Quickstart uses a root `.env`,
Docker development dependencies, a provisioned database, and
`pnpm dev:api` on port 4000. The P3 report describes a separate provisioned
runtime. This checkout had no root `.env`, the Docker Desktop Linux engine
was unavailable, and no Backend listener responded. Neither probe received
an HTTP response, so body shape and validation are **BLOCKED**. Probes used
the documented loopback interface and a synthetic slug. No migrations,
seeds or infrastructure resets were run.

| Local anonymous probe | Result | Body and validation |
|---|---|---|
| `GET http://127.0.0.1:4000/health` | Connection refused (curl exit 7, HTTP status unavailable) | No response received. |
| `GET http://127.0.0.1:4000/api/v1/public/e/int01-transport-smoke` | Connection refused (curl exit 7, HTTP status unavailable) | No response received. |

**Controlled verification.** The focused Playwright transport spec passed
14/14 using controlled responses and a simulated browser context. The
production configuration also accepted the Compose origin and rejected
production Mock mode and a production loopback origin. Web lint and
typecheck passed. These checks provide frontend transport evidence only.

**Mock regression.** The full existing browser suite passed 228/228 across
mobile and desktop Chromium with the default development configuration.
The first attempt encountered stale Windows `.next` standalone output
during server startup. Moving that generated output aside restored a clean
development start before the full passing run.

**Production verification.** A fresh Next.js 14.2.35 production build passed
with `NEXT_PUBLIC_VERSPORT_TRANSPORT=real` and the Compose internal origin.
The existing production isolation suite passed 1/1 through `next start` on
port 3100, including its existing fixture and mutation assertions and the
added anonymous public API probe. The Next.js harness warned about
`output: standalone` and still served the built app through the test.
The packaged Docker runtime and the deployed proxy remain unverified.

**Changed files.** `apps/web/transport-config.mjs` and
`apps/web/next.config.mjs` validate configuration.
`apps/web/src/lib/api-client.ts` and `apps/web/src/lib/api-http.ts` implement
the transport. `apps/web/src/features/versport/public-event-api.ts` validates
the public wire contract, and `screen-entry.tsx` applies the mode selection.
`tests/e2e/specs/int-01-transport.spec.ts` adds controlled coverage and
`tests/e2e/production/fe-02.spec.ts` adds a public API isolation probe.
This QA entry records the INT-01 review.

#### INT-01B Live Runtime Verification

**Initial result — BLOCKED before provisioning.** The live Backend and browser transport were
reachable. The approved development database had zero application tables,
including no `public.events` or migration history. The documented public
demo event `versport-demo` was unavailable. A successful profile decode
and the expected `404 EVENT_NOT_FOUND` remain prerequisites for INT-01
acceptance.

**Checkpoint and readiness.** The working tree started clean at `2bd0f72`
on `feat/web-int01-api-foundation`, matching its tracking branch. The local
`fe-v0.0.1` tag at `034e8a1`, FE-09A at `0f82fd4`, and freshly fetched
`origin/develop` at `eae6d42` are ancestors. Backend and infrastructure
files match `eae6d42`. Docker Engine 29.6.2 was running the existing
`versport-dev` stack. PostgreSQL 16.16 accepted application-role
connections and Redis 7.4.12 returned an authenticated `PONG`.

The existing root `.env` was used without edits or disclosure of
secrets. The configured PostgreSQL port conflicted with a Windows
PostgreSQL listener. A temporary loopback relay on port 15432 targeted
only the Compose PostgreSQL service. The Backend database URL was
overridden for the verification process only. The documented Nest
startup initially reported seven type errors from a stale generated
Prisma client. Regenerating the client from the existing schema with
autoinstall disabled resolved those errors. The resulting local API
started on port 4000. No database migrations, seeds, volume removals
or infrastructure resets were run.

**Live HTTP evidence.** All listed responses used
`application/json; charset=utf-8` and carried no `Set-Cookie` header.
The temporary loopback Caddy proxy returned the same statuses and
response shapes as the direct Backend.

| Probe | Direct Backend at `127.0.0.1:4000` | Through local Caddy at `127.0.0.1:3111` |
|---|---|---|
| `GET /health` | **200** with `status: ok` and `info/error/details`. The database and Redis indicators in `details` were both `up`. | **200**, matching health shape and indicators. |
| `GET /api/v1/public/e/versport-demo` | **500** `INTERNAL_SERVER_ERROR`. The approved demo profile was unavailable because the schema was absent. | **500**. The real reader rejected the response as an HTTP error and decoded the Backend error envelope. No profile or fixture data was returned. |
| `GET /api/v1/public/e/int01b-missing` | **500** `INTERNAL_SERVER_ERROR`. Missing schema prevented an event lookup and verification of the expected 404. | **500**. The real reader rejected the response and decoded the error envelope without a fixture fallback. |

**Browser transport.** Chromium ran the checked-in `getPublicEventProfile`
from a temporary browser bundle with Real mode enabled. The harness
served the bundle and proxied API requests on the same Caddy origin.
Both calls used real HTTP with no response interception. The error
decoder accepted `error.{code,message,details,request_id,timestamp}`,
including the details array, request ID and UTC timestamp. A synthetic
same-origin cookie was available in the browser. Neither request
carried a cookie, Authorization header or CSRF header. A protected
request was rejected before dispatch. The profile success decoder had
no live 200 response to validate.

**Remaining gates and Git state.** Health has direct live 200 evidence.
Degraded readiness and the 503 envelope still require joint verification.
FE-OPEN-01/04/09/10 remain open for the public contract, visibility,
theme and wire evidence. The deployment switch, HTTPS proxy, trusted
upstream and cache policy remain joint configuration decisions. All
FE-OPEN-01 through FE-OPEN-12 decisions remain open. The local Caddy
harness provides browser transport evidence for this development run.
The production proxy and standalone deployment remain unverified.

The existing 14/14 controlled transport tests, 228/228 Mock Edition
regressions, web lint and typecheck, Real-mode build and 1/1 production
isolation are reused from INT-01. Frontend runtime code and assertions
are unchanged. This QA record is the sole tracked change and remains
uncommitted on `feat/web-int01-api-foundation` at `2bd0f72`.

##### INT-01B Final Runtime Verification

**INT-01 status — ACCEPTED.** All required local runtime checks passed on
`feat/web-int01-api-foundation` at `2bd0f72`, with Backend baseline
`eae6d42` and `fe-v0.0.1` in the branch ancestry. This acceptance covers
the anonymous event-profile transport foundation.

**Windows setup, migrations and seed.** Windows PostgreSQL 18 uses host
port 5432. Docker PostgreSQL 16 uses host port 5433 mapped to container
port 5432. Both `DATABASE_URL` and `DATABASE_MIGRATION_URL` target
`127.0.0.1:5433`. The Windows Prisma CLI wrapper was bypassed by invoking
the installed JavaScript CLI with Node. For this verification, the
following read-only command from `packages/database` reported six
migrations and an up-to-date schema.

```powershell
node --env-file=../../.env node_modules/prisma/build/index.js migrate status --schema prisma/schema.prisma
```

A read-only query confirmed all six migration records were finished
with no rollbacks. `versport-demo` was public and active, with one
active event-admin membership, one venue, one football sport and
division, and the two demo teams. The query confirmed the absence of
`int01b-missing`. The existing Backend on port 4000 used the provisioned
development runtime. This pass ran no migrations or seeds and kept
the existing API and development services running.

| Check | Direct Backend | Same-origin browser and local Caddy |
|---|---|---|
| `GET /health` | **200**. `status: ok`, with database and Redis both `up`. | **200** via Caddy, matching the direct status and body. |
| `GET /api/v1/public/e/versport-demo` | **200**. Bare 16-field public profile for the active demo event. | **200**. The Real-mode reader decoded the entire profile. It matched both the proxied wire body and the direct Backend profile. |
| `GET /api/v1/public/e/int01b-missing` | **404**. Standard error envelope with `EVENT_NOT_FOUND`, details array, request ID and UTC timestamp. | **404**. The reader normalized the live error envelope and rejected the request without returning fixture data. |

The checks received `application/json; charset=utf-8` without
`Set-Cookie`. Chromium ran a temporary Real-mode bundle of the
checked-in profile reader through the loopback Caddy proxy, with live
Backend responses. A synthetic same-origin cookie was present in the
browser. Both anonymous GETs carried zero cookie, Authorization,
API-key or CSRF headers. Attempts to use the protected audience or
supply an Authorization header were rejected before dispatch.

The prior 14/14 controlled transport tests, 228/228 Mock Edition
regression tests, web lint and typecheck, Real-mode production build,
and 1/1 production isolation result apply to the same frontend source.
This pass changed only this QA record. The working tree also contains
the pre-existing `.env.example` edit. Both files remain uncommitted.

All FE-OPEN-01 through FE-OPEN-12 gates remain open. The local smoke
does not resolve joint public contract, theme, visibility, degraded
readiness, HTTPS proxy, trusted upstream or cache decisions. Protected
transport remains disabled. Full Backend integration, standalone
deployment and Integrated MVP v1.0.0 acceptance remain outside this
verification.

### INT-02A Event Profile & Theme Integration

**Baseline.** `feat/web-int02-public-api` started clean at `07f14c4`, the
local `dev/frontend` tip. HEAD includes the INT-01 acceptance commit
`85413b8` and freshly fetched `origin/develop` at `eae6d42`. The local
Backend on port 4000 used the existing six-migration development
database on Docker PostgreSQL port 5433.

**Routes and scope.** The existing public event shell, Homepage
`/e/:slug` (UX-PUB-02) and About `/e/:slug/about` (UX-PUB-12) now
use the INT-01 decoder for `GET /api/v1/public/e/:slug`. The Backend
`PublicEventProfile` provides event ID, slug, name, institution,
description, team label, three branding URLs, theme config,
active/archived status, calendar dates, registration instants and
timezone. About retains the approved static developer attribution.
The implementation reused the hero, header, navigation and About
components reviewed against Figma Homepage `30:279` and About `33:1105`.

The Real page shell loads the public profile through the relative
same-origin API path. A missing or inaccessible event displays a
generic unavailable state. The Backend request carries the HTTP
404, while the client-rendered web shell is served with HTTP 200.
Loading, malformed or failed responses and explicit retry have
separate UI states. The client query and theme are scoped to the
slug, cancel obsolete reads, and remove the previous favicon when
the event changes. Calendar dates retain their calendar day in Thai
Buddhist Era. Registration instants use the event timezone.

**Theme compatibility.** The shared `themeConfigV1Schema` validates
the published version, five opaque colors and font identifier.
Invalid or unsupported configs use the local theme defaults while
retaining the validated event profile. Primary uses derived on-brand
ink. Secondary, accent, background and surface overrides are applied
when they preserve contrast with the existing components. The
Backend contract exposes no mode or preset. Real Mode uses Athletic
Light as a frontend fallback and Mock Mode retains its existing
light/dark and preview behavior. Noto Sans Thai is bundled. Prompt
and Sarabun resolve to the bundled fallback pending joint font
approval. Branding accepts event-scoped public storage paths from
the existing development MinIO origin or a build-time HTTPS
`NEXT_PUBLIC_VERSPORT_PUBLIC_ASSET_BASE`. Null, foreign-event,
untrusted and bare storage keys are omitted from presentation.
Publish-time storage origins and the complete theme policy remain
under FE-OPEN-09/10.

**Contract gaps.** UX-PUB-01 has no anonymous directory endpoint in
the Backend controller or OpenAPI export. The protected admin
events list is a separate contract. Real Mode instructs visitors to
open a direct event link. News, sports, teams, venues, schedule,
matches, results, brackets and medals remain pending integration.
Their pending states represent unrequested data. The shared shell
may read the same public profile for branding and visibility even
when a section has no integrated data. Real requests stay anonymous
and protected transport remains disabled. All FE-OPEN gates remain
open.

**Verification evidence.** The focused suite passed 6/6 controlled
checks. It exercised branding and nullable assets, theme version
fallback, Thai dates in two date conventions, loading and retry,
malformed profiles, stale slug navigation, and pending routes.
At 390 px it verified a 44 px minimum primary action, absence of
horizontal overflow, and zero findings from the tested axe WCAG
2.0/2.1 A/AA rules. The two live Chromium checks used the existing
Next.js app through temporary loopback Caddy at `127.0.0.1:3111`.
`versport-demo` returned HTTP 200 and rendered the mapped profile
on Homepage and About, including the seed primary color. The live
desktop viewport was 1280 px. `int02a-missing` returned HTTP 404
`EVENT_NOT_FOUND` and never rendered a fixture. The browser had
a synthetic same-origin cookie, and sent no cookie, bearer token,
API key or CSRF header on the captured anonymous event-profile GET.
The INT-01 controlled transport suite passed 14/14, including its
blocked protected-dispatch and credential-header assertions.

The affected Mock regression passed 34/34 across mobile and desktop
Chromium using `fe-01.spec.ts`, `fe-02.spec.ts` and
`versport.spec.ts`. Web lint and typecheck passed. The fresh
default-disabled production build passed, and the production Mock
isolation suite passed 1/1 through the existing `next start`
harness. Next.js still reported 143 kB first-load JavaScript for
public event pages, compared with roughly 97 kB in the previous
local artifact, after the Real component was made a conditional
dynamic import. The full 228-case Mock regression remains baseline
evidence from INT-01.

Run the focused config against a Real-mode web app served through
the local same-origin proxy on port 3111, or set `APP_BASE_URL` to
the approved proxy origin. The separate `profile.live.spec.ts`
requires `INT02A_LIVE=1` and the approved seed. The controlled
`profile.spec.ts` uses intercepted responses.

**Files and Git state.** The event mapping and Real shell are in
`public-event-profile.ts` and `real-public-event.tsx`. The change
extends the existing `public-event-api.ts`, `screen-entry.tsx`,
`contracts.ts`, `theme.ts`, `layouts.tsx`, `ui.tsx`, global
styles, and public-supporting styles and About component in
`apps/web/src`. Focused checks are under `tests/e2e/int02a` with
`tests/e2e/playwright.int02a.config.ts`. The QA update and frontend
changes are uncommitted on `feat/web-int02-public-api`.

### INT-02B Public Content & Master Data

**Baseline and scope.** `feat/web-int02-public-api` started clean at
`0ffd62c` with INT-01 acceptance `85413b8` and Backend baseline
`eae6d42` in its history. The existing development Backend ran on
port 4000 with Docker PostgreSQL on port 5433. INT-02B adds UX-PUB-03,
06, 07 and 08 to the previously integrated Homepage and About groups.
Schedule, results, brackets and medals remain pending. The public
directory still has no verified anonymous list endpoint. All
unresolved FE-OPEN gates remain open.

| Screen | Anonymous route under `GET /api/v1/public/e/:slug` | Payload and UI behavior |
|---|---|---|
| UX-PUB-03 news and detail | `/news?page=&limit=&category=`, `/news/:newsSlug` | Published-only news, pinned first. The list is `items` with `pagination`. The optional category is an exact server-side filter. The list URL preserves pagination and category across article navigation. Missing articles surface the Backend 404. |
| Homepage announcements | `/news?page=1&limit=3`, `/tickers` | First-page pinned preview and up to 10 Backend-selected ticker announcements. Expired ticker items are excluded during rendering. Reads use ordinary anonymous queries without push updates. |
| UX-PUB-06 sport list and detail | `/sports`, `/sports/:sportSlug`, `/divisions/:divisionId/entries` | Active sports and their divisions, optional description, cover and rules, and published rulebook link. Division participation loads on request. The UI displays active team entries only and projects their team ID and name. |
| UX-PUB-07 team list and detail | `/teams` | The detail is resolved from the validated event-scoped array by team ID. It shows the published name, optional abbreviation, color and logo. |
| UX-PUB-08 venue list and detail | `/venues` | The detail is resolved from the validated event-scoped array by venue ID. It shows optional notes, coordinates, public map image and map link. Share uses the public page URL. |

The OpenAPI 3.0 export lists these routes and response statuses.
Controllers, services and response interfaces supply the concrete shapes
where response descriptions omit schemas. There is no direct anonymous
Team or Venue detail endpoint in this integration. Missing authorized
records resolved from lists use an unavailable view inside the web
shell. Unrequested competition data stays pending and is never
represented as an empty competition collection.

**Safety and privacy.** Content queries use the existing event context,
scope validation, abort signals, and explicit retry through the same-origin
anonymous transport. The route allowlist rejects protected paths,
unverified detail paths, invalid identifiers and unexpected query keys.
Runtime projections discard unneeded fields before query data is cached.
Rich news and rules content is rendered as escaped text or reconstructed
allowlisted React nodes from an inert template. Event handlers, executable
markup and unsafe link schemes are not passed through. Nullable or unsafe
assets use existing fallback or omitted states.

The Backend response interfaces still expose news author IDs and author
metadata, sport contact information, venue `qrCodeToken`, and entry
`athleteId` and non-active rows. The live venue list confirmed the QR
field on the wire. INT-02B omits these values from cached and displayed
data and excludes athlete-linked and non-active entry rows from the
public team view. Verify Backend response minimization separately under
FE-OPEN-04/10. Public requests remain credential-free and protected
dispatch remains blocked.

**Development evidence.** Direct and local Caddy browser checks used
the existing `versport-demo` event. Sports, football detail, teams
and venues succeeded with one sport and division, two teams and one
venue. News, tickers and football division entries were genuinely empty
HTTP 200 responses. A nonexistent article returned HTTP 404
`NEWS_NOT_FOUND`. Populated articles, category and pagination
transitions, rich formatting, and populated participation were covered
with controlled responses. Live evidence for those populated cases
requires Backend coordination on an approved development fixture.

**UI references.** The mobile News, Sports, Teams and Venues contracts
reuse the section layout and supporting styles reviewed against Figma
`33:678`, `33:773`, `33:880` and `33:998`. The live views use the
published event theme and the existing public navigation.

**Verification.** The focused `playwright.int02b.config.ts` run passed
7/7 controlled and 2/2 live checks. Controlled coverage includes
pagination and category continuity, inert malicious HTML, nullable
assets, division and list-based detail mapping, scoped entry projection,
retry, rejected cross-event data and late response isolation. The mobile
news list had no horizontal overflow or findings in the tested axe
WCAG 2.0/2.1 A/AA tags, and its category field met the 44 px minimum.
The INT-02A regression passed 8/8, including its two live cases.
The expanded INT-01 transport regression passed 14/14. The affected
Mock suites passed 40/40 across the mobile and desktop Chromium
projects using `fe-02.spec.ts`, `fe-06a.spec.ts`, and
`versport.spec.ts`. Web lint and typecheck passed. Set `INT02B_LIVE=1` with
`APP_BASE_URL` pointing at the approved development proxy to include
the two live checks.

**Production and bundle comparison.** The fresh default-disabled
Next.js 14.2.35 build passed. The existing production Mock isolation
suite passed 1/1 through `next start`. The comparable event-page
first-load JavaScript fell from 143 kB in INT-02A to 97.8 kB in
INT-02B. Inspection of the two initial HTML script sets confirmed
that the earlier build loaded a 136,326-byte uncompressed Zod chunk
and that the current initial HTML no longer references a validator
chunk. Neither initial script set contained the checked Mock fixture
markers. The conditional browser entry defers the Real implementation
and its validators until Real Mode is mounted. This comparison covers
initial shell JavaScript. Broader Real-mode performance work remains
for INT-02D.

**Files and Git state.** The change extends `api-client.ts`,
`screen-entry.tsx`, `real-public-event.tsx`, shared public supporting
components, and the existing safe text renderer. New public projections,
query state, news, master-data, and rich-text views live under
`apps/web/src/features/versport/public-supporting/`. The event shell's
client entry is `real-public-entry.tsx`. Focused specs and config are
under `tests/e2e/int02b/` and `tests/e2e/playwright.int02b.config.ts`.
The INT-02A controlled Homepage stubs the newly integrated endpoints
and the INT-01 transport spec checks the expanded allowlist. The
changes and this QA record are uncommitted on `feat/web-int02-public-api`.

### INT-02S Synchronization & Compatibility

**Review snapshot.** `feat/web-int02-public-api` entered review at the
accepted INT-02B checkpoint `53a9f63` with `3e443c7` in `MERGE_HEAD`.
`screen-entry.tsx` was the sole unmerged path. `contracts.ts` had already
auto-merged the optional `mfaEnabled` and `isSuperAdmin` session metadata.
`layouts.tsx` had already auto-merged the mode-aware auth footer alongside
the existing public branding layout. The resolution keeps Mock routing,
the Real event shell and directory notice, and the upstream Real auth
screens and navigation links. Competition and admin routes still render
the gated shell. During verification, the branch advanced separately to
merge commit `5b362c0` with parents `53a9f63` and `3e443c7`. The review
issued no commit, push, rebase or reset. Backend source, contracts,
dependency declarations and lockfiles match the reviewed inputs.

**Bundle evidence.** The inherited INT-02B default-disabled baseline was
97.8 kB of first-load JavaScript for the event route. Combining the two
server entry branches initially produced 151 kB. Moving the upstream Real
auth import behind `real-auth-entry.tsx` restored deferred loading. Both
fresh Next.js 14.2.35 builds reported 98.0 kB, 0.2 kB above the recorded
baseline. The Real event HTML referenced seven scripts. None contained
the checked auth transport or Zod validator markers. Both production
modes passed their served fixture-isolation checks. The default-disabled
route never mounts the auth or public transport. The build may emit
async Real chunks even when those routes are disabled.

**Transport boundary.** The upstream Real auth client targets fixed
`/api/v1/auth/*` operations for login, MFA verification and management,
refresh, logout, password recovery/change and activation, plus the
defined self-account reads and update under `/api/v1/users/me` and the
self membership read at `/api/v1/users/me/memberships`. Public auth
entry points and protected self-account operations are distinct from
competition and admin endpoint families. Workspace membership and
super-admin metadata support navigation only. The Backend retains
authorization. The public client still allows only its reviewed event
GET paths, rejects credential headers and protected dispatch, and omits
cookies. Both clients use the same-origin `/api/v1` browser base and the
existing trusted server-origin rules. Auth requests use same-origin
cookies for session operations and explicit bearer headers for protected
self-account operations. Access and MFA challenge tokens stay in memory.
Refresh uses the Backend HttpOnly cookie and double-submit CSRF check.
Login and MFA inputs remain outside native form serialization.

**Local Docker and environment.** Both Compose files rendered successfully.
They default the published PostgreSQL port to 5432 and resolve it to 5433
with a process-local `POSTGRES_PORT=5433` override. The existing
`versport-dev` stack retained its four containers and its 5433-to-5432
mapping throughout. Both local database URLs resolve to `127.0.0.1:5433`.
The local `.env` hash matched before and after the run. Read-only Prisma
status reported all six migrations present and the schema current. The
live checks used a fresh local build of the existing Backend and a
temporary loopback HTTP proxy. No new Compose stack, migrations or seed
operations ran. Root Compose explicitly builds Real mode by default and
routes browser API traffic through Caddy. Its direct web port alone
does not provide the `/api/v1` proxy. Caddy's upstream forwards the API
namespace to Backend guards. The frontend allowlist applies to its own
dispatch and is independent of Caddy's routing.

**New verification.** Root lint and typecheck passed. INT-01 controlled
transport passed 28/28 and upstream auth-service integration passed
14/14 across the two Playwright projects. These include trusted-origin
and header restrictions, blocked protected requests, memory-only auth,
MFA challenge handling, CSRF refresh, single-flight session recovery and
disabled-mode failure. The four Backend auth, password/MFA and user
HTTP/service suites passed 33/33. INT-02A passed 8/8 in Real development, including
two live cases. Two controlled branding cases correctly rejected their
HTTP MinIO fixtures when tried against the Real production build and
passed with the supported development asset origin. INT-02B passed 9/9
against Real production, including two live cases. The affected Mock
specs covered 82 distinct mobile and desktop checks. The first pass
across `fe-01`, `fe-02`, `fe-06a` and `versport` passed 45/48. Two mobile
cases exceeded the cold-run timeout and a mobile scorekeeper navigation
timed out. All three passed on a warmed, single-worker rerun. FE-03 and
FE-04 passed 34/34, including login with delayed or failed hydration,
without JavaScript, and through the Mock MFA flow.

The default-disabled production isolation spec passed 1/1 through
`next start`. A separate Real production Chromium check intercepted
synthetic login/MFA and workspace responses, confirmed only the expected
auth and self-account API calls, and checked form serialization, token
storage, external return URL rejection and gated screens after auth.
It scanned every emitted client JavaScript file for the selected Mock
fixture markers and verified live anonymous requests carried no cookie,
bearer, API key or CSRF header even with a same-origin cookie present.
Direct live checks returned health 200 with DB and Redis up, profile 200,
missing profile 404 `EVENT_NOT_FOUND`, and unauthenticated 401 for
`/auth/me`, `/users/me/memberships` and `/admin/events` under `/api/v1`.

**Remaining gates.** Earlier full Mock Edition coverage, local Caddy
and earlier INT acceptance records remain inherited evidence. This
review does not grant INT-03 acceptance. Live signed-in authentication,
MFA enrollment/recovery, the HTTPS cookie and CSRF configuration, and
role/tenant authorization require joint validation. The full Compose
startup, MinIO bootstrap and production Caddy/standalone deployment
remain unverified. Compose's default HTTP MinIO origin is development
only for frontend branding. Production branded assets require an
approved HTTPS base supplied at build time. The upstream Compose web
build args currently carry transport, API and WebSocket settings and
omit `NEXT_PUBLIC_VERSPORT_PUBLIC_ASSET_BASE`. FE-OPEN decisions,
public response minimization and populated live news/entries remain
open. The public directory and protected competition/admin transport
remain gated. Schedule, results, brackets and medals retain their
pending public states. INT-02C and subsequent integration work remain
outside this review.

### INT-02C Public Competition Data

**Review baseline and scope.** `feat/web-int02-public-api` started at
`5b362c0` with `53a9f63` and `3e443c7` in its ancestry. The INT-02S QA
entry was the sole local edit and was retained. UX-PUB-04/05/09/10/11
now use the Real browser transport, bringing implementation coverage
to 11 of 12 public groups for review. The directory remains pending.
Homepage uses live/upcoming previews. Sport, Team and Venue details
link to the scoped Schedule and load a preview on request.

| Anonymous GET suffix under `/api/v1/public/e/{slug}` | Verified wire contract and use |
|---|---|
| `/matches` | `MatchItem[]` with `MatchEntryView[]`. Valid filters are UUID `sportId`, `divisionId`, `teamId`, `venueId`, match `status` and UTC `date=YYYY-MM-DD`. There is no pagination or result-status server filter. The main list uses the full scoped response and filters Bangkok dates and result status locally. Related previews send one validated scope filter. Match Detail resolves a UUID in the validated collection. |
| `/divisions/{divisionId}/bracket` | `MatchItem[]` for the requested event/division. Winner and loser links come from the wire. A link must target a visible later round in the same payload and have slot 1 or 2. Other graph configurations appear without unverified advancement links. |
| `/divisions/{divisionId}/standings` | `DivisionStandingsResponse` with `groups`, server ranks, statistics, unresolved tie indicators, `calculatedAt` and `cached`. UI shows the supplied tables for round robin and group knockout. |
| `/divisions/{divisionId}/entries` | Existing `EntryItem[]` projection for active team entries, excluding athlete-linked rows. Used by the division participation view. |
| `/divisions/{divisionId}/placements` | `PlacementItem[]` with the server rank, optional team name, medal and points. No rank or award derivation in the frontend. |
| `/medals` | `EventMedalTallyResponse` with server-ordered `standings`, ranks, counts, points, `calculatedAt` and `cached`. A team view preserves the original rank. Division placements remain a separate read. |

**Visibility and scope.** The anonymous controllers, services and
OpenAPI entries were checked. The match and bracket service requires a
public active/archived event and filters by event. It returns score
fields for all result statuses. The UI keeps match and result statuses
separate and uses the server's display string or numeric value, retaining
zero and null distinctly. The two-slot display supports points, formatted
sets, time and esports where the wire supplies them. Multi-entry and
duplicate/unsupported slots withhold the two-sided score. Group/round
robin standings use Backend rules for finished verified/official non-bye
matches. Ranking and esports bracket layouts remain unsupported.

The anonymous match mapper suppresses `obsOverlayToken`, but its
interface and implementation still include reporter, verifier and unlock
actor fields, entry IDs, raw score detail, versions and administrative
metadata. The frontend allowlist drops these fields before query caching.
Standings drop entry IDs and unused team metadata. Placements drop entry
IDs, and the existing entries projection drops athlete IDs. Empty live
match and placement arrays could not confirm populated wire minimization.
The Backend payload remains a separate privacy decision under FE-OPEN-04/06/10.
The existing public transport omits cookies and credential headers and
continues to reject protected competition and admin dispatch. Auth and
self-account boundaries from INT-02S remain in place.

**Live seed evidence.** A loopback Caddy instance proxied the existing
Backend build backed by the existing PostgreSQL on host 5433. No fixture,
migration or seed changes ran. `versport-demo` returned 200 with empty
match lists, bracket, standings groups, entries and placements. Medals
returned two teams with shared server rank 1 and all zero counts/points.
The returned standings and medal timestamps are real server calculations.
A missing bracket division returned 404. Chromium confirmed anonymous
request headers with a same-origin synthetic cookie present. These live
responses establish transport and empty/zero semantics only.

**New regression evidence.** INT-02C passed 6 controlled tests and 1
live test. Controlled cases cover combined filters, detail resolution,
formatted score display, null/zero and lifecycle states, bracket links,
standings and placements, ranking preservation, foreign event/division
rejection, delayed responses and explicit retry. At 390 px the detail
view had no horizontal overflow or axe findings in the tested A/AA
rules. Keyboard activation moved focus to the schedule filter heading.
INT-02A passed 8/8 and INT-02B 9/9, including their live cases. INT-01
transport passed 28/28 and auth integration 14/14 across both Chromium projects.
Affected Mock competition and route smoke checks passed 26/26 across
mobile and desktop Chromium. Web lint and typecheck passed.

**Initial shell and production isolation.** The comparable Next.js
14.2.35 default-disabled and Real builds reported 98.1 kB first-load JavaScript
for the event route, against 98.0 kB in INT-02S and 97.8 kB at INT-02B.
The seven initial scripts totaled 98,478 gzip bytes with the same local
measurement used for the archived INT-02S output at 98,419 bytes.
The initial files lacked the checked competition, auth, Zod and Mock
fixture markers. The default-disabled production isolation spec passed
1/1 through `next start`. The Real build passed the focused competition
suite through Caddy and the INT-02S browser boundary check with synthetic
login and MFA. That check confirmed the approved auth and self-account
dispatch, protected route shells, and absence of selected Mock fixture
markers across the emitted client scripts.

**INT-02D fixture request.** Backend coordination is still needed for an
approved public development event with a two-team knockout division,
linked winner/loser slots and a bye, a populated round-robin or group
division with an unresolved tie, all four published score displays, a
Bangkok midnight boundary, null/zero scores, provisional/submitted/
verified/official outcomes, postponed/cancelled matches, unresolved
participants, and nonzero placements and medals including shared ranks.
Include a second event and a foreign division for visibility/scope
checks plus a multi-entry match to confirm the unsupported display.
Joint visibility decisions, full cross-role regression and release
performance verification remain open. No protected write path, realtime
transport, offline flow or P2/P3 editor was added.

**Changed areas and Git state.** The implementation adds competition
readers, projections and views under `apps/web/src/features/versport/`
and extends the public route allowlist and existing screen components.
Focused coverage is under `tests/e2e/int02c/`. The INT-01 and INT-02A
assertions now cover the expanded allowlist and protected/directory
boundaries. Frontend, test and QA changes are uncommitted. Backend,
schemas, dependencies, lockfiles and local `.env` are unchanged.

### INT-02D1 Frontend Public Acceptance

Review started clean on `feat/web-int02-public-api` at `4e16fc2`.
Git confirmed both the checkpoint and develop baseline `3e443c7` in HEAD's
ancestry. Docker Desktop resumed the existing development containers.
The existing API build returned health 200 with PostgreSQL and Redis up.
Live reads used the approved `versport-demo` seed and a loopback same-origin
HTTP proxy on port 3111. No fixture, migration, or reseed operation ran.

| Group | Registered web routes | Frontend gate and evidence |
|---|---|---|
| UX-PUB-01 Directory | `/` | PASS. Direct-link notice and no directory request. Anonymous listing contract remains BLOCKED. |
| UX-PUB-02 Homepage | `/e/:slug` | PASS. Live profile and empty preview sections. Populated pinned news, tickers and match previews use controlled responses. |
| UX-PUB-03 News | `/news`, `/news/:newsSlug` | PASS. Controlled article, category and pagination. Live list empty and missing article 404. |
| UX-PUB-04 Schedule | `/schedule` | PASS. Controlled event filters and Bangkok dates. Live matches empty. |
| UX-PUB-05 Match Detail | `/matches/:matchId` | PASS. Controlled collection lookup, split statuses, score and missing detail. Live matches empty. |
| UX-PUB-06 Sports | `/sports`, `/sports/:sportSlug` | PASS. Live football and division. Live entries empty, with populated controlled team entries. |
| UX-PUB-07 Teams | `/teams`, `/teams/:teamId` | PASS. Two live teams and list-based detail. Controlled event isolation. |
| UX-PUB-08 Venues | `/venues`, `/venues/:venueId` | PASS. One live venue and list-based detail. Controlled public field projection. |
| UX-PUB-09 Results | `/results` | PASS. Controlled score formatting, null/zero distinction and result-status filtering. Live matches empty. |
| UX-PUB-10 Bracket | `/bracket`, `/bracket/:divisionId` | PASS. Controlled links, standings and placements preserve server values. Live bracket, standings groups and placements empty. |
| UX-PUB-11 Medals | `/medals` | PASS. Two live teams share server rank 1 at zero counts and points. Controlled nonzero tally preserves rank. |
| UX-PUB-12 About | `/about` | PASS. Live profile and static attribution. |

All section paths are relative to `/e/:slug`. Registered navigation also
includes `/more`. A missing profile or article can return 404 from the API
inside the HTTP 200 browser shell.

| Gate | Result | Evidence |
|---|---|---|
| Response handling and content safety | PASS | INT-02A/B/C cover loading, empty, unavailable, malformed, retry and not-found states, late responses across events and divisions, rich-text allowlisting, branding origin checks and theme fallback. |
| Transport, auth and gated dispatch | PASS | INT-01 transport 28/28 and auth integration 14/14. Anonymous browser reads omit cookies and credential headers. Auth and self-account dispatch remain scoped. Live anonymous probes of auth, self memberships and admin events returned 401. |
| Full Mock MVP regression | PASS | 228 passed, 0 failed, 0 skipped in 5.7 minutes across both Chromium projects. Startup and overlapping-build attempts were discarded after runtime failures. One complete run used an isolated copy of the same frontend source with the existing workspace dependencies. |
| Focused browser regression | PASS | INT-02A 8/8 in Real development. INT-02B 10/10 and INT-02C 7/7 on the served Real build. Across these three runs, 19 controlled and 6 live checks passed. INT-02B includes the new focus check. |
| Responsive and keyboard UX | PASS | Homepage, Schedule, Bracket detail, News, and Medals at 360, 390, 430, 768, 1280, and 1440 CSS px in Chromium. Across 30 route/width combinations, no document overflow, surveyed interactive target below 44×44 CSS px, or axe WCAG 2.0/2.1 A/AA violation. Tab focus remained visible and Enter opened Schedule at all six widths. Existing controlled tests exercise populated competition and news views. |
| Production isolation | PASS | Default-disabled isolation spec 1/1. Real browser check covered 18 public paths, 55 anonymous GETs, and six gated competition/admin paths. All 30 emitted client JS files passed the selected Mock fixture-marker scan. |
| Local production measurements | PASS | Both event shells are comparable to the 98.1 kB Next.js INT-02C baseline. Deferred JavaScript and local timings are recorded below. |
| Lint and typecheck | PASS | Web lint and typecheck exited 0 after the focus fix. |
| Directory contract | BLOCKED | Backend must approve an anonymous listing contract and visibility rules. |
| Populated live coverage and scope | BLOCKED | Approve populated news, tickers, division entries, competition fixtures, standings, placements and nonzero medals. Provide a second event and foreign division to verify Backend scope. The INT-02C fixture request above still applies. |
| Backend response minimization and visibility | BLOCKED | Live venue payload contains a QR token field. Agree field allowlists and visibility for content, entries and competition data, then verify populated public responses. Frontend projections establish only what the UI consumes and renders. |
| Physical devices, assistive technology and release performance | BLOCKED | Local Chromium evidence only. Field measurements and physical-device and assistive-technology coverage are unverified. |

The fixed event navigation covered the focused Homepage news link at some
viewport sizes. Real public pages now reserve the navigation's height and
safe-area offset when the browser scrolls focus into view. A focused live
keyboard regression covers the issue at 360 CSS px.

**Production measurements.** Next.js 14.2.35 reports 98.1 kB first-load JS
on the default-disabled and Real event routes, a 0.0 kB change at report precision. Independent
gzip sums for initial HTML scripts served to modern browsers were 98,295
bytes in default-disabled and 98,296 in Real, excluding the legacy
`nomodule` polyfill. Both modes were served via the local Next.js
production harness. Deployment through the packaged runtime remains
outside this measurement.

| Real page after deferred loads | JS files | JS transfer / encoded / decoded bytes | LCP median (range) | Content ready median (range) |
|---|---:|---|---:|---:|
| Homepage | 11 | 168,581 / 165,281 / 557,711 | 504 ms (480–524) | 1,240 ms (1,148–1,244) |
| Schedule | 11 | 168,581 / 165,281 / 557,711 | 780 ms (780–852) | 1,142 ms (1,063–1,182) |
| Bracket detail | 11 | 168,581 / 165,281 / 557,711 | 820 ms (816–928) | 1,154 ms (1,095–1,181) |

Three fresh browser contexts per page, headless Chromium 159, 1280×900 CSS px,
Windows i5-13420H, loopback HTTP, warm local services, no CPU or network
throttling. The Mock regression ran concurrently. Content ready is time from
navigation to the relevant live empty-state marker. Resource Timing totals
use distinct JS resources at network idle. A buffered browser performance
observer captured LCP. These samples describe the approved local seed and
provide no production or mobile performance certification.

**Disposition.** FRONTEND ACCEPTED for INT-02D1. Full INT-02 acceptance remains
pending the Backend gates above. All unresolved FE-OPEN items stay open.
HEAD remains `4e16fc2` with uncommitted frontend focus, test and QA edits.
Backend source, shared schemas, dependencies, lockfile and `.env` match
preflight. The review did not start INT-03.

### INT-03A Authentication Audit & Live Baseline

**Disposition.** Contract audit and anonymous live baseline complete.
Authenticated live acceptance is **BLOCKED**. After fetching origin,
`feat/web-int03-auth-rbac` was clean at `b47f90a`, the local
`dev/frontend` tip. HEAD includes INT-02D1 `cf9ab6f` and fetched
`origin/develop` `3e443c7`. Synchronization required no merge.
Contracts were checked against the Backend auth and self-account controllers,
DTOs, OpenAPI, cookie service and guards, and FE Spec §6 and §18.2.
API paths below are relative to `/api/v1`.

| Capability | Contract and implementation | Evidence and remaining gap |
|---|---|---|
| Login and MFA challenge | `POST /auth/login` accepts an identifier and password. The decoder accepts a session or MFA challenge. `POST /auth/mfa/verify` exchanges the short-lived challenge and TOTP for a session. Bearer and challenge stay in client memory. | Controlled success, challenge, lockout and 429 mapping passed. Live login and MFA BLOCKED. Required MFA policy remains open. |
| Activation and recovery | `POST /auth/activate` and `/auth/reset-password` redeem one-time tokens. `/auth/forgot-password` uses the generic acknowledgement. Backend returns 410 for invalid redemption. | Implemented in Real. Mock browser flow passed. Live delivery and redemption BLOCKED. |
| Bootstrap and refresh | Auth shell starts anonymous on SSR. Client bootstrap checks for the readable CSRF cookie and calls `POST /auth/refresh`. A decoded profile and memberships are required before publishing a grant. | Controlled store bootstrap coalesces in-flight work and rejects stale grants. Live rotation and reload restoration BLOCKED. |
| CSRF and cookies | Refresh and cookie-backed logout require the CSRF header/cookie match and validate Origin when present. Refresh cookie is HttpOnly at `/api/v1/auth`; readable CSRF cookie uses `/`. Secure and SameSite are configured server-side. Auth fetches use fixed same-origin paths, refuse redirects and bypass the fetch cache. | Controlled header/credentials checks passed. Local config reports Lax, Secure off for HTTP, and excludes the port 3111 browser origin from the Backend allowlist. Browser cookie attributes and rotation on an authenticated response remain BLOCKED. |
| Logout and logout-all | `POST /auth/logout` revokes the presented refresh token and clears cookies. It clears client state immediately and the already-issued access token follows its original lifetime unless otherwise revoked. Bearer-gated `/auth/logout-all` invalidates all refresh sessions and advances the Backend access-token cutoff. | Controlled current-session logout passed. Mock cross-tab logout-all passed. Live logout, refresh invalidation and all-session revocation BLOCKED. Missing-bearer behavior is defective as described below. |
| Required password change | Session flag forces the password form. Backend guard restricts protected routes and explicitly allows current-user reads, memberships, password change and logout-all. `POST /auth/change-password` validates the old password and the 10–128-character policy, rejects reuse and revokes sessions on success. | Implemented. Mock forced-change routing passed. Real forced-change fixture and authorized password-change exercise BLOCKED. |
| MFA management and self account | Fixed bearer calls cover MFA setup, enable and disable, plus display-name PATCH at `/users/me`. Disable requires current password and TOTP. The two profile GET wrappers exist, and the UI gets its initial profile from the session response. | Real management wiring inspected. Anonymous GET guards confirmed live. Signed-in reads and management operations BLOCKED. |
| Membership and workspace mapping | `GET /users/me/memberships` supplies typed role, lifecycle, team and assigned-sport fields. Client filters inactive memberships and maps active rows by event and role. Super-admin metadata creates a navigation link. | Controlled mapping passed. Event lifecycle and sport/team grant enforcement remain Backend responsibilities. Live role/capability mapping BLOCKED. Protected competition and admin dispatch stay gated. |
| Token expiry, revocation and reuse | Configured access lifetime is 15 minutes and refresh lifetime is seven days. Backend refresh rotates the token, revokes its family on reuse and uses the active-user guard and cutoff for bearer revocation. | Controlled expiry, one retry and reuse mapping passed. Live reuse, revocation and lockout testing BLOCKED pending disposable sessions. |
| Concurrency and stale responses | Session store shares an in-flight bootstrap/recovery promise and checks epochs. Adapter uses Web Locks where available and separate generation checks around refresh/grant installation. | **Defective.** Controlled audit observed two sequential rotations for two expired self-account calls with a simulated lock, and a stale self-account completion resolving after invalidation. |
| Return paths | Only canonical internal routes are eligible. A protected return target requires a matching event and role in the current grant. Password change takes precedence. | Implemented. Mock malicious-return regression passed. The route check governs navigation while Backend remains the authorization authority. |
| Cross-tab invalidation and private cache | Mounted auth providers broadcast logout/invalidation, clear the grant and cancel/remove private queries and clear mutations on epoch changes or recovery. | Mock two-tab regression passed. Active-tab lifecycle, resume/BFCache and browsers without BroadcastChannel remain unverified. Provider subscription covers mounted auth routes. |

**Security findings.** Medium priority for INT-03B unless noted.

- **Refresh coordination.** Adapter locking serializes work without sharing
  it. There is no adapter-level single-flight fallback without Web Locks.
  The Backend concurrent-rotation path can revoke the session family.
  Establish adapter-wide coordination for bootstrap and bearer retries.
- **Stale operation and logout ordering.** The bearer wrapper can return an
  old operation result after invalidation. The expiration retry can recover
  and replay under a later generation. Cookie writes from in-flight HTTP
  responses are handled by the browser independently of JavaScript guards. Bind
  requests and retries to session identity and review cookie ordering with Backend.
- **Logout-all contract.** With a missing bearer, `revoke(true)` falls
  through to current-session logout and can report completion without
  all-session revocation. Preserve the requested scope and surface uncertainty.
- **Local origin configuration.** Align the approved proxy origin with the
  Backend CSRF allowlist before signed-in rotation/logout verification.
  Verify HTTPS cookie flags at the deployment proxy. No live account was used
  to exercise either condition.

**Live baseline.** Existing Backend build, PostgreSQL port 5433, Redis and
loopback Caddy on port 3111. Health returned 200 with both dependencies up.
Read-only Prisma status found all six migrations applied. The approved
`versport-demo` event returned 200; the missing event profile returned 404.
Chromium verified credential-free public GETs with a synthetic same-origin
cookie present. Caddy returned 200 for the Real login shell and 401
`UNAUTHORIZED` for anonymous GETs to `/auth/me`, `/users/me`,
`/users/me/memberships` and `/admin/events`. No authorized credentials were
available, so zero signed-in live checks ran. Required fixtures include an
ordinary disposable account, MFA-enabled account, forced-password-change
account, and approved event admin, scorekeeper, team manager and platform
admin role fixtures with cross-event and inactive assignments. No account,
MFA, email, password or database writes were performed.

**Verification and scope.** Auth integration 14/14 and INT-01 transport 28/28
controlled, two temporary controlled adapter diagnostics, 40/40 Mock auth
and public smoke, and 2/2 live public browser cases. Web lint and typecheck
passed. INT-02D1's 228/228 full Mock regression, production fixture isolation,
11/12 public Real groups and 98.1 kB initial-shell measurement are inherited.
This review changes only this QA record. HEAD remains `b47f90a` and the
record is uncommitted. Backend, schemas, lockfile and `.env` match preflight.

**Next gates.** INT-03B owns session coordination, stale completion handling,
logout confirmation and joint live cookie/session verification. INT-03C
owns capability and lifecycle authorization with approved role fixtures.
INT-02D2 remains blocked on the anonymous directory, populated fixtures,
cross-event scope and public response minimization/visibility decisions.
All unresolved FE-OPEN gates stay open, especially FE-OPEN-02/04/10.

### Service Auth Integration (Real Auth Client & Seeded Accounts)

**Scope and transport.** On `feat/service-auth-integration`, the authentication
screens (`/login`, `/activate`, `/forgot-password`, `/reset-password`,
`/account`, `/workspace`) connect to the live NestJS Auth and Self-Account
endpoints (`/api/v1/auth/*` and `/api/v1/users/me*`) when
`NEXT_PUBLIC_VERSPORT_TRANSPORT=real`. Access tokens remain in memory only
(zero `localStorage`/`sessionStorage`/`IndexedDB` persistence), refresh relies
on the Backend HttpOnly `versport_refresh_token` cookie with
`versport_csrf_token` → `X-CSRF-Token` double-submit validation and Web Locks
serialization, and `apps/web/src/app/api/v1/[...path]/route.ts` forwards
same-origin `/api/v1/*` requests to the validated `VERSPORT_API_INTERNAL_ORIGIN`
only in Real mode (failing closed with `404` otherwise).

**Seeded system accounts (`packages/database/prisma/seed.ts`, event `versport-demo`).**
Default development credentials can be overridden with `SEED_ADMIN_PASSWORD` and
`SEED_STAFF_PASSWORD`:

| Role | Username | Email | Password | Scope |
|---|---|---|---|---|
| Super Admin | `superadmin` | `admin@versport.local` | `Admin@Versport2026!` | Platform Super Admin + Event Admin (`versport-demo`) |
| Event Admin | `eventadmin` | `eventadmin@versport.local` | `Staff@Versport2026!` | Event Admin (`versport-demo`) |
| Scorekeeper | `scorekeeper` | `scorekeeper@versport.local` | `Staff@Versport2026!` | Scorekeeper (`versport-demo`, sport `football`) |
| Team Manager | `teammanager` | `teammanager@versport.local` | `Staff@Versport2026!` | Team Manager (`versport-demo`, `ทีมสีแดง`) |

**Verification.** Controlled transport tests (`auth-service-integration.spec.ts`
and `int-01-transport.spec.ts`) passed **21/21**. Existing Mock Edition auth
regression (`fe-04.spec.ts`) passed **12/12**. Live browser verification against
the Docker Compose stack passed **8/8** on both `http://localhost` (Caddy) and
`http://localhost:3000` (Next.js proxy), and all four seeded accounts verified
against live `POST /api/v1/auth/login` and `GET /api/v1/users/me/memberships`.

### V2.0 BL-01 / BL-02 Baseline Recovery

**Local baseline.** `fix/web-v2-baseline-recovery` started at `dev/frontend` merge `7af65bb`, with working-tree changes from the startup repair and an empty index. The merge parents are `83807a2` (frontend INT-03 baseline) and `5d8b025` (develop Admin integration). Their merge base is `3e443c7`. The repository-wide tracked-text audit found 16 conflict hunks in nine files. Each separator was inside a matching conflict pair, including the one in this QA record. A repeat scan of the working tree found no standalone markers.

| Conflicted file | Resolution |
| --- | --- |
| `apps/web/src/features/versport/screen-entry.tsx` | Retains environment-gated development fixtures and the Mock bracket route constraint. Real event routes go to the published renderer. The Real landing, authentication, Super Admin, Event Admin and Team Manager go through the existing guarded Real app. |
| `apps/web/src/features/versport/real-public-event.tsx` | Uses the event-keyed INT-02 query boundary and scoped published profile. The Home, news, sports, teams, venues, schedule, match detail, results, bracket, medals, More and About all retain their published renderers. Home uses the existing pinned news, ticker and match preview. |
| `apps/web/src/features/versport/layouts.tsx` | Combines the published theme and focus class with the develop header and optional navigation. Published logo requests retain the no-referrer policy. |
| `apps/web/src/features/versport/ui.tsx` | Combines the published hero image and match status presentation with the shared profile and compact preview props used by Theme Studio and Team Manager. |
| `apps/web/src/features/versport/public-event-api.ts` | Keeps the event-slug and lifecycle checks and timezone validation. Public news and competition requests use the existing dedicated readers that validate event scope and project public fields. |
| `apps/web/src/lib/api-client.ts` | Keeps anonymous GET, header restrictions, and path and query validation for the current public controllers. News pagination uses the validated query path already used by the published reader. |
| `apps/web/src/features/versport/public-supporting/news-content.tsx` | Reconciles plain-text/HTTPS-only rendering with Admin rich-text previews. Published news continues to use its dedicated element allowlist and safe URL renderer. |
| `apps/web/src/app/globals.css` | Retains the published bottom navigation, focus spacing and accessibility fallbacks. |
| `docs/documentation/frontend/VERSPORT_FE_QA.md` | Preserves the historical QA entries from both parents and records this recovery. |

Four tests were updated to match the recovered entry points. `tests/e2e/int02a/profile.spec.ts` checks that the Real landing and signed-out management do not fetch public event data, while About reads only the profile. `tests/e2e/specs/int-01-transport.spec.ts` exercises the active readers, retains draft rejection and asserts that author information is stripped. `tests/e2e/specs/fe-03.spec.ts` targets the exact file-input label. `tests/e2e/production/fe-02.spec.ts` scans the configured build output. Its full static scan distinguishes fixture values and the Mock banner from shared Real adapter method names. The original disabled-mode route, loaded-script and HTTP mutation assertions remain.

**Transport evidence.** Development Mock uses fixtures through the development entry. Real Public uses the anonymous, same-origin client and validates event scope and response shape before rendering. Real staff screens reuse the existing memory-only authorization and session recovery, with account and workspace checks. The production default is disabled and the transport contract rejects production Mock. Production builds used `VERSPORT_NEXT_DIST_DIR=.next/baseline-disabled-verified` with transport unset and `VERSPORT_NEXT_DIST_DIR=.next/baseline-real-verified` with `NEXT_PUBLIC_VERSPORT_TRANSPORT=real` and `VERSPORT_API_INTERNAL_ORIGIN=http://api:4000`. Fresh output directories avoided a Windows `EPERM` error when reusing an existing standalone output. The builds used the existing locked dependencies.

| Verification | Result |
| --- | --- |
| `pnpm --filter @versport/web lint`, `pnpm --filter @versport/web typecheck`, `pnpm --filter @versport/web build` | PASS for lint, typecheck and both production build configurations. |
| `pnpm --filter @versport/e2e test --project=desktop-chromium --workers=2 fe-02.spec.ts fe-03.spec.ts fe-04.spec.ts fe-05.spec.ts fe-06a.spec.ts fe-08.spec.ts layout-navigation.spec.ts auth-service-integration.spec.ts admin-service-integration.spec.ts int-01-transport.spec.ts` | 92/92 on the complete rerun after matching the FE-03 file-input label exactly and updating INT-01 to cover the active published-news readers. |
| `pnpm --filter @versport/e2e test --project=mobile-chrome --workers=2 fe-02.spec.ts fe-03.spec.ts fe-04.spec.ts fe-08.spec.ts` | 43/43, including public navigation, Mock authentication, Team Manager and read-only theme. |
| `pnpm --filter @versport/e2e test -c playwright.int02a.config.ts profile.spec.ts --workers=2`, `-c playwright.int02b.config.ts content.spec.ts --workers=1`, `-c playwright.int02c.config.ts --grep-invert live --workers=2` | Controlled Real profile 6/6, content 7/7, competition 6/6. A delayed team-list test timed out in the initial concurrent run and passed in the complete content rerun. |
| `pnpm --filter @versport/e2e test -c playwright.int02a.config.ts .live.spec.ts --workers=1`, then the same command with `playwright.int02b.config.ts` and `playwright.int02c.config.ts`. Set `INT02A_LIVE=1`, `INT02B_LIVE=1` and `INT02C_LIVE=1`. | Live profile 2/2, content 3/3, competition 1/1 against the local Next proxy at `http://localhost:3001`. Caddy parity was not run. |
| Chromium login smoke with the local seed | Super Admin and Event Admin loaded their guarded data. Team Manager loaded its assigned event's read-only theme. This smoke did not perform administrative writes. |
| `pnpm --filter @versport/e2e test -c playwright.production.config.ts --workers=1` | 1/1 against the disabled build. Route and bundle assertions found no private fixture values or development UI, and disabled API requests failed closed. The Real static bundle also passed a fixture-marker scan. |
| Tracked conflict marker search and `git diff --check` | PASS. |

**Remaining integration limits.** Real Team Manager verification covers the existing read-only theme endpoint. Full live Team Manager competition workflows, scorekeeper activation, production Real runtime and deployment parity were not run. The anonymous event directory API remains an open integration gate. The live public smoke used local seed data and the controlled suites supplied filtered and published states. Prior blocked integration gates retain their status.

**Suggested staging.** Stage the eight recovered Web source files above, this QA record and the four named tests. Suggested commit message is `fix(web): resolve committed merge conflicts and restore frontend baseline`.

### V2.0 BL-03 / BL-04 Develop Sync and Regression Acceptance

**References.** Local recovery `1115be4e32ab647363e351261efecb958fbaccfc` on `fix/web-v2-baseline-recovery`. Incoming fetched `origin/develop` and `MERGE_HEAD` were both `4dbaf4808fe82cd2bc3108d7beec2c688c86c613`. The common base was `5d8b025`. The incoming PR #23 included `57b10e1` (shared event identity in Public Web and Theme Studio) and its root image asset.

**Merge resolution.** The initial index had zero unmerged entries, and its tree matched the recovery commit. The merge message recorded a conflict in `layouts.tsx`. Comparing the incoming commit to the common base showed that the prior resolution omitted all four incoming file changes. The staged resolution includes the following files.

| File | Resolution |
| --- | --- |
| `apps/web/src/features/versport/layouts.tsx` | Uses upstream `EventIdentity` for the event-home link. Preserves the platform landing link, optional navigation, published focus spacing, and scoped theme and favicon handling. |
| `apps/web/src/features/versport/ui.tsx` | Includes upstream `EventIdentity` with its title fallback and logo sizing. Applies the recovered no-referrer policy to that logo. Retains both published and preview Hero behavior. |
| `apps/web/src/features/versport/event-admin/theme-studio.tsx` | Adopts the upstream identity header in the existing device preview. The draft state, permission checks, save flow and preview controls continue to use the existing implementation. |
| `image.png` | Retains the image included upstream without adding a runtime reference. |
| `tests/e2e/int02a/profile.spec.ts` | Checks that the shared identity links home, uses the published logo with no-referrer, and retains the platform landing link. |
| `docs/documentation/frontend/VERSPORT_FE_QA.md` | Records the merge and acceptance evidence. |

#### Route inventory and readiness

| Surface | Routes and states | Readiness |
| --- | --- | --- |
| Public landing | `/` | **MOCK_ONLY** for the fixture event directory. Real renders the existing landing and signed-in workspace entry. An anonymous Real event directory remains **CONTRACT_PENDING**. |
| Public event | `/e/:slug`, `/more` and `/about` under that event | **REAL_API** for the published profile, permitted theme and Home feeds. More and About navigation render within the verified event scope. Development Mock uses fixtures. |
| Public content | Event-relative `/news[/:article]`, `/sports[/:sport]`, `/teams[/:team]`, `/venues[/:venue]` | **REAL_API** for published content and active master data. Team and venue detail use scoped lists. Development Mock uses fixtures. |
| Public competition | Event-relative `/schedule`, `/matches/:match`, `/results`, `/bracket[/:division]`, `/medals` | **REAL_API** for the existing published projections and filters. Mock bracket uses a division detail route. |
| Team Manager | `/workspace` to `/e/:slug/team-manager` | **REAL_API** for assigned-event access and read-only theme via the settings contract. **MOCK_ONLY** for the team dashboard, match list, match detail, team-scoped medals and team selection demonstrated in FE-08C. Real parity for those workspace views remains **CONTRACT_PENDING**. |
| Super Admin and Event Admin | `/super-admin/*`, `/e/:slug/manage/*`, including `/manage/theme` | **REAL_API** on existing protected contracts. Seeded sign-in verified representative read screens. Administrative writes were covered by controlled regressions and were not exercised against the live seed. |

Real Public requests use the anonymous same-origin client. Real staff screens rely on the existing session, role and event assignment gates. Production defaults to disabled when transport is unset, and production Mock is rejected. Real failures do not use fixture fallback.

#### Verification and evidence

| Check | Result |
| --- | --- |
| `pnpm --filter @versport/web lint` and `pnpm --filter @versport/web typecheck` | PASS. Existing installed, locked dependencies were used. |
| `pnpm --filter @versport/web build` | PASS in disabled production with `VERSPORT_NEXT_DIST_DIR=.next/bl04-disabled` and transport unset, and in Real production with `VERSPORT_NEXT_DIST_DIR=.next/bl04-real`, `NEXT_PUBLIC_VERSPORT_TRANSPORT=real` and `VERSPORT_API_INTERNAL_ORIGIN=http://api:4000`. |
| Desktop Playwright command from BL-01/02, covering FE-02/03/04/05/06A/08, layout navigation, authentication, Admin and INT-01 transport | 92/92. |
| `pnpm --filter @versport/e2e test --project=mobile-chrome --workers=1 fe-08.spec.ts -g 'renders the workspace'` | 1/1. Checked 360, 390, 430, 768, 1280 and 1440 pixels, 44px targets, axe, keyboard and touch navigation, no editable theme controls, and team isolation. |
| `pnpm --filter @versport/e2e test -c playwright.int02a.config.ts --workers=1` and equivalent commands for INT-02B/C | 8/8 profile, 10/10 content, 7/7 competition, including all six live tests against the local Next proxy at `http://localhost:3001` with the matching live flags. The strengthened branding assertion passed separately with `-g 'maps branding'`. |
| Public and staff browser smoke | Public event Home → More → About passed in both Mock (`npru-games`) and Real (`versport-demo`) at 390 and 1280 pixels. The seeded Super Admin and Event Admin loaded scoped data. Real Team Manager opened its read-only theme, returned to `/workspace` and reopened the assigned event. |
| `pnpm --filter @versport/e2e test -c playwright.production.config.ts --workers=1` with the disabled build, plus a Real static fixture-marker scan | PASS. Disabled-mode isolation 1/1. The Real static client chunks contained no known private fixture markers. |
| Repository-wide tracked marker scan, `git ls-files -u`, `git diff --check`, `git diff --cached --check` | PASS. No conflict markers, unresolved index entries or whitespace errors. |

Local captures are in `%TEMP%/versport-bl04-evidence`, outside the staged changes. They include Public Home in each transport at 390 and 1280 pixels, About, Mock Team Manager workspace/matches/theme, and the Real read-only team theme at 390 pixels.

**Recommendation.** GO for manual review of the recovery PR. Live Admin writes, Real Team Manager competition workspace parity, Real scorekeeper activation, Caddy parity and the production Real runtime were not exercised. Existing integration gates retain their status. The local merge remains open.

### V2.0 BL-05 Incremental Develop Sync and Regression

`fix/web-v2-baseline-recovery` started at `f54732f8334364f6d3a62abc3ce91c2e2836390c`, matching its remote-tracking ref. The worktree had four unmerged files and incoming changes already staged. The previous integrated develop and merge base was `4dbaf4808fe82cd2bc3108d7beec2c688c86c613`. `git fetch origin develop` confirmed `origin/develop` and the existing `MERGE_HEAD` at `58a5129f2a5ae6b3eddc84345912a563a0b97691` (PR #24, `218643c` and `cb52fc4`).

The incoming change adds the Real Scorekeeper workspace, assigned-match reads, score save and submission, responsive match and score screens, shared scoring controls, and service and browser tests. The merge retains those changes in both transport modes. `screen-entry.tsx` keeps all recovered Real Public routes and adds Scorekeeper to the existing authenticated dispatch. `ui.tsx` combines published bye labels with Scorekeeper read-only actions. `public-event-api.ts` keeps the recovered profile and adds the event-scoped sport reader for scoring metadata. Scorekeeper reuses the projected public venue reader, which drops QR tokens. `api-client.ts` keeps the recovered anonymous path, query and header validation, which already supports both metadata routes. The cross-role smoke checks version 5 on Scorekeeper, checks the submitted state on Event Admin, and targets the current Super Admin accounts heading and account-panel logout.

Commands below use `pnpm.cmd` on Windows. Mock browser runs used `APP_BASE_URL=http://127.0.0.1:3120` with `NEXT_PUBLIC_VERSPORT_TRANSPORT=mock` and `VERSPORT_NEXT_DIST_DIR=.next/bl05-mock-dev`. Real controlled browser runs used `APP_BASE_URL` or `SCOREKEEPER_REAL_BASE_URL` set to `http://127.0.0.1:3121` with transport `real` and `VERSPORT_NEXT_DIST_DIR=.next/bl05-real-dev`. Each dev server used `pnpm.cmd --filter @versport/web exec next dev -H 127.0.0.1 -p <port>`.

| Command and configuration | Outcome |
| --- | --- |
| `pnpm.cmd --filter @versport/web lint` and `pnpm.cmd --filter @versport/web typecheck` | PASS. |
| `pnpm.cmd --filter @versport/web build` with `NODE_ENV=production` | PASS twice. Disabled used transport unset and `VERSPORT_NEXT_DIST_DIR=.next/bl05-disabled`. Real used `NEXT_PUBLIC_VERSPORT_TRANSPORT=real`, `VERSPORT_API_INTERNAL_ORIGIN=http://api:4000` and `VERSPORT_NEXT_DIST_DIR=.next/bl05-real`. |
| `pnpm.cmd --filter @versport/e2e test -c playwright.int02a.config.ts --workers=1 --reporter=list`, then the same command with `playwright.int02b.config.ts` and `playwright.int02c.config.ts` | PASS, controlled profile 6/6, content 7/7 and competition 6/6. Profile passed on rerun after a cold-start navigation timeout. Six live cases skipped. |
| `pnpm.cmd --filter @versport/e2e test --project=desktop-chromium --workers=2 --reporter=list --output=test-results/bl05-mock-rerun fe-02.spec.ts fe-03.spec.ts fe-04.spec.ts fe-05.spec.ts fe-06a.spec.ts fe-08.spec.ts layout-navigation.spec.ts versport.spec.ts` | 69 passed and two failed before the final targeted reruns. One login navigation timed out under load, and the account journey found two logout controls. |
| `pnpm.cmd --filter @versport/e2e test --project=desktop-chromium --workers=1 --reporter=list --output=test-results/bl05-mock-final versport.spec.ts` and `pnpm.cmd --filter @versport/e2e test --project=desktop-chromium --workers=1 --reporter=list --output=test-results/bl05-elapsed-time fe-08.spec.ts -g 'enters elapsed time'` | PASS 8/8 journeys and 1/1 elapsed-time flow. The final Mock evidence covers all 71 distinct desktop cases across the broad run and targeted reruns. |
| `pnpm.cmd --filter @versport/e2e test --project=desktop-chromium --workers=1 --reporter=list --output=test-results/bl05-admin-results fe-07.spec.ts -g 'FE-07[CE]'` | PASS 9/9 for shared Admin scoring, result verification and Controlled Unlock. |
| `pnpm.cmd --filter @versport/e2e test --project=mobile-chrome --workers=1 --reporter=list --output=test-results/bl05-team-mobile fe-08.spec.ts -g 'renders the workspace'` | PASS 1/1 for Team Manager workspace, matches, read-only theme and touch. |
| `pnpm.cmd --filter @versport/e2e test --project=desktop-chromium --workers=2 --reporter=list --output=test-results/bl05-desktop scorekeeper-real-ui.spec.ts scorekeeper-reference-ui.spec.ts scorekeeper-responsive.spec.ts scorekeeper-service-integration.spec.ts auth-service-integration.spec.ts admin-service-integration.spec.ts int-01-transport.spec.ts` | PASS 73/73 applicable, including assigned-sport filtering, stale and uncertain score writes, auth/session handling, Admin, and transport isolation. The desktop touch skip was covered by the next run. |
| `pnpm.cmd --filter @versport/e2e test --project=mobile-chrome --workers=1 --reporter=list --output=test-results/bl05-sk-mobile scorekeeper-responsive.spec.ts -g 'touch controls'` | PASS 1/1. |
| `pnpm.cmd --filter @versport/e2e test -c playwright.production.config.ts --workers=1 --reporter=list` with `.next/bl05-disabled`. `rg --no-ignore -l -g '*.js' $fixturePattern apps/web/.next/bl05-real/static` used `privateFixtures` from `tests/e2e/production/fe-02.spec.ts`. | PASS 1/1 for disabled runtime isolation. The Real scan found zero fixture matches in 31 JavaScript files. |
| `git ls-files -u`, `git diff --check` and `git diff --cached --check` | PASS. No unmerged entries or whitespace errors. Staged changes are confined to Web, frontend tests and this record. |

`git grep -n -I -E '^(<{7} |\|{7} |={7}$|>{7} )' -- .` returned no conflict markers across tracked files.

**BL-05 recommendation — NO-GO for final acceptance.** The server-side assigned-sport read authorization and match-payload review in §14.2 remain open. Private-event Scorekeeper metadata still needs an approved contract. Live Public, Auth, Admin, Team Manager and Scorekeeper checks through the seeded API and Caddy are **BLOCKED** because the local integration stack was unavailable. The separate production Real runtime smoke is **NOT RUN** because the command runner rejected its `next start` launch. Real Team Manager competition parity remains **CONTRACT_PENDING**. The resolved merge is staged locally for manual review.

## 7. UX / Design System / Accessibility QA

### 7.1 Theme and visual verification

Use DS §3–7 as token and component authority. Check every preset light/dark (10 modes), black/white/high-saturation/invalid custom inputs, event-specific font/logo/team label, actual rendered overlays and portal scope. Use DS §11 formula and composited foreground/background; numeric result ≥4.5:1 for SRS text/buttons/status (no rounding pass below threshold). WCAG 2.1 AA requires more than selected pair calculations; check relevant non-text contrast, focus, semantics, zoom/reflow, keyboard/assistive tech as well. Figma screenshot regression uses approved node, theme/viewport, font and fixture; browser screenshot baseline must be taken from reviewed actual implementation, not simply copied from Figma. Disable nondeterministic animation/time in screenshot tests, mask only intentional dynamic data, review diff manually. No arbitrary pixel-diff tolerance without team approval. Check Liquid Glass fixed/scroll safe areas, selected state all four tabs, no-blur/solid fallback, forced colors/reduced motion and mobile keyboard; use actual backdrop rather than assuming token foreground contrast. Management portal uses solid controls as appropriate.

### 7.2 Device and coverage matrix (minimum sampling proposal, full supported matrix remains SRS)

| Set | Test |
|---|---|
| 360 / 390 / 430 CSS px | critical screens + every applicable route smoke, no unintended horizontal scroll; text wrapping, touch ≥44×44, nav safe area, score entry |
| 768 / 1280+ CSS px | management tables/forms, sidebar/drawer, bracket 32 teams, orientation, resizing; no clipped actions |
| iOS 16+ Safari physical | score keypad/focus, safe area, browser back, QR map/share, PWA when phase approved; VoiceOver |
| Android 11+ Chrome 110+ physical | touch, field glare/weak network, QR/share/PWA as applicable; TalkBack |
| Desktop latest two Chrome, Edge, Firefox | keyboard, dialogs, tables/filters, forms, zoom, download; screen reader via NVDA or equivalent |
| OBS Studio 29+ | P2 only, transparent overlay and actual WS timing |

Record actual OS/browser/version (Playwright WebKit ≠ physical Safari). Emulation tests useful but cannot replace real device evidence. Test 200% text resize and reflow (incl. 320 CSS px as WCAG check distinct from SRS 360–430 product widths); intentional bracket/table overflow only if accessible alternative and controls remain usable. Verify focus visible, logical order, escape/return focus, labels/name/role/value, live-region announcements for actionable changes without spam, errors announced, no color-only states, tab selection/aria-current. Test headings, keyboard navigation, skip/landmarks, modal focus, alt text and page language Thai. Lighthouse accessibility ≥90 and axe/WAVE evidence; no unresolved applicable AA violation; manual tests necessary. No claim certification.

### 7.3 UX task / field validation — reuse UX-T01..08

Use UX §11.5 task script; initial 5–8 participants as formative round, recruit actual organizer/scorekeeper not only peers. Consent and anonymized IDs; avoid coaching, record assisted/unassisted separately. Define success before test, start/end time, errors and steps. Score flow: select match → adjust/input score → save (≤3 workflow steps; record taps separately). For NFR-01 ≥95% calculate unassisted successes / valid attempts ×100; report numerator, denominator, roles/devices and sampling limits, not population guarantee. Example 19/20 =95% illustrative only, not actual result; repeated tasks by same person not independent. Agree sufficient sample and acceptance with PO/QA; small formative round cannot alone certify NFR. Re-test after change; report prototype separately from real implementation.

| UX Task | Screen / flow | Expected | Trace |
|---|---|---|---|
| UX-T01 | PUB-04/05, UF-01 | หาคิวทีมและสนามจากลิงก์งาน, กรองแล้วแชร์แมตช์; ไม่ต้อง login | AC-FR-15/27, T19,T24 |
| UX-T02 | PUB-05/09 | เปรียบเทียบแมตช์จบแล้วแต่ยังไม่ official กับผล official และแมตช์เลื่อน; ผู้ใช้แยกสถานะได้ | BR-006/007, T04,T28 |
| UX-T03 | EA-02, UF-03 | เปลี่ยนสี/ชื่อ/คำเรียกทีม, ตรวจ preview และ save, ทดสอบ theme A/B ไม่รั่ว | AC-FR-02/03, T01,T09 |
| UX-T04 | EA-08, UF-04/06 | จัดตารางที่ชนสนามหรือทีม; ระบุคู่ที่ชนและแก้เวลาได้ | AC-FR-13/40, T03a,T28 |
| UX-T05 | SK-01/02, UF-05 | กรอกคะแนนตามกีฬาที่มอบหมาย ≤3 ขั้นตอน, จำลอง locked/409; ไม่บันทึกซ้ำ | AC-FR-17, NFR-01, T04,T20,T07 |
| UX-T06 | EA-10, UF-05/07 | ตรวจผลและปลดล็อกพร้อม impact/reason/ยืนยันสองชั้น; เข้าใจสิ่งที่จะกระทบ | AC-FR-21/39, T05a,T07 |
| UX-T07 | AUT-03, EA-12, SA-02 | สลับงานและถอนสิทธิ์ membership; ไม่สับสนกับ global account | AC-FR-33/35, T06 |
| UX-T08 | PUB-10/11, EA-11, UF-09 | อ่าน Bye/ทีมรอคู่แข่ง, อันดับสามร่วม และเหรียญรวม | AC-FR-21/23/38, T05a,T03a |

### 7.4 DS test index — no duplicate procedures

Use original DS-T IDs and link corresponding QA evidence; all runtime NOT RUN. Existing Figma evidence is historical, not executed again in this round.

| DS Test | Reference | Verification (DS §10) | Previous evidence (not runtime) |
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

Historical DS §13: 90/90 selected contrast pairs pass (69/90 prior), min 4.6909:1; 10/10 original top-level bounds and 2/2 responsive samples, 48px CTA/44px header hit wrappers. Only DS-A01/A02/A04/A06 scoped pass; A03/A05/A07/A08/A11 partial; A09/A10/A12 open. For G1/G3, close DS-A03 all actual nav states/glass; A05 long text/zoom/tablet/desktop; A07 variants/binding coverage; A08 all status states/server permission; A09 runtime theme; A10 a11y/device; A11 text/type; A12 management/domain components. Link actual evidence by finding ID in GitHub issue, no duplicate backlog.

## 8. Non-functional acceptance & measurement (14 NFR)

All NFR remain requirements; P2/P3 components of mixed criteria must be separately dispositioned via FE-OPEN-05 rather than marked full PASS. Owner is FE/BE/Infra/QA role, not necessarily different people. Each test group QA-NFR-xx maps to AC-NFR-xx. All NOT RUN.

| QA-NFR / AC | Owner | Procedure | Threshold (SRS §4/§9) | Evidence |
|---|---|---|---|---|
| QA-NFR-01 / AC-NFR-01 | FE+UX/QA | Measure actual DOM touch area, viewports, score tasks; physical PWA install per target platform when approved | 360–430/768/1280+; ≥44px; ≤3 steps; ≥95% task success; installable PWA (FE-OPEN-05 phase gate) | DOM/UX results, device recording, install evidence |
| QA-NFR-02 / AC-NFR-02 | FE+BE | Cold-load home staging with agreed 4G profile; measure approved load metric, compare actual assets; k6 at 500 users; WS latency P2 | home ≤2s; REST p95≤500ms, p99≤1000ms; WS≤1s; source≤2MB and display WebP≤300KB | Lighthouse/trace, k6 report, byte counts, correlated WS timing |
| QA-NFR-03 / AC-NFR-03 | FE+BE/Security | §6 JIT, auth/role/tenant/RLS, XSS, rate limit, magic bytes; verify settings in BE | 0 unauthorized success; HTTPS, Argon2id, Guard/RLS, token/cookie/password/lockout/MFA policy as SRS + approved decision | negative API/DB/header/audit evidence |
| QA-NFR-04 / AC-NFR-04 | FE+BE | §4.1 concurrent/lost-response, transaction fault; P2 offline TTL/retries/reconnect | 0 duplicate/lost score; 100% defined transaction rollback; P2 24h queue, max 5 retries | DB diffs/trace/idempotency and queue snapshots |
| QA-NFR-05 / AC-NFR-05 | UX+FE/QA | §7 actual themes, keyboard/reader, focus, reflow, axe/WAVE/Lighthouse | WCAG 2.1 AA, contrast ≥4.5:1 per SRS, accessibility ≥90, text/icon with color | contrast table + accessibility reports/manual results |
| QA-NFR-06 / AC-NFR-06 | BE+FE | 5 active events, 500 users, 32 teams; P2 up to 20 live matches and ≥100 WS connections/match, reconcile load mix | error rate <1%; WS≤1s; query plan per SRS; 500 concurrent users total (agree workload, do not multiply all maxima blindly) | k6, browser trace, EXPLAIN ANALYZE |
| QA-NFR-07 / AC-NFR-07 | FE+BE/Infra | Fresh machine compose pull/build, .env, migration+seed, smoke; 2 independent clean runs | each ≤15 min on 2 vCPU/4GB/≥50Mbps; 1 event, 4–6 teams, 3 sports, 10 matches, 2 admins | timed logs and hardware/network evidence |
| QA-NFR-08 / AC-NFR-08 | Infra+FE | monitor public and readiness during event window; simulate outage/recovery and approved maintenance | ≥99.5% uptime 07:00–21:00; maintenance only 01:00–05:00; 0 planned event downtime; health contract FE-OPEN-10 | monitoring time-series, incident logs |
| QA-NFR-09 / AC-NFR-09 | Infra+BE/FE | backup/WAL and isolated restore drill on staging; compare scores/audit/medals, UI after restart | RPO≤15 min, RTO≤60 min, off-site 30 days, daily WAL archiving, ≥1 drill before event | restore timestamps, verified data checks |
| QA-NFR-10 / AC-NFR-10 | BE+FE/Security | public DTO audit, consent when registration enabled; anonymize after closure, certificate whitelist P3 | 365 days retention, 0 PII outside whitelist, medals unchanged 100%, consent before athlete save | payload/audit/worker DB snapshots |
| QA-NFR-11 / AC-NFR-11 | Infra+BE/FE | trigger staging 5xx and slow API; check redaction, correlation, alert channel and response | logs 90 days, alert 5xx>2% or p95>1s for 5min; response ≤15min event; 0 secret/PII in logs | metrics/alert timestamps, redacted samples |
| QA-NFR-12 / AC-NFR-12 | FE+QA | §7 device/browser matrix; P2 QR/offline/live/OBS | iOS16+, Android11+/Chrome110+, desktop latest 2 Chrome/Edge/Firefox; OBS29+ P2; supported matrix passes | browser/device/version matrix |
| QA-NFR-13 / AC-NFR-13 | FE+BE | CI lint/Prettier/tsc/tests + OpenAPI actual routes + core coverage | 0 CI errors; ≥70% Core Logic (Bracket/RBAC/Tenant Isolation); OpenAPI 3.1 complete | CI URL/coverage + spec hash |
| QA-NFR-14 / AC-NFR-14 | FE+BE | date roundtrip UTC→Asia/Bangkok/Thai BE display including midnight/day change; P3 provider fault sandbox | ISO-8601 UTC storage, Thai พ.ศ.; provider timeout 5s/retry 3, 0 duplicate delivery, no LINE Notify | UI/date assertions, worker delivery log (P3) |

### 8.1 Reproducible performance and reliability measurement [QA]

Before running agree FE-OPEN-05/10 metric for “home load ≤2s” (e.g. LCP candidate, not redefined without sign-off), exact 4G bandwidth/RTT/CPU profile, build/proxy/region/device, cache state, and workload. Record both LCP and navigation/usable-content timing; proposed 5 cold repetitions per selected home/theme with raw samples and warm comparison; no cherry-picking; acceptance uses agreed statistic. Measure displayed WebP bytes from response, original max 2MB from upload contract; resolve contradictory text (AC-NFR-02/AC-IF-02 mention 2MB) against NFR-02 through decision, not silently override. Use consistent KB/MB unit definition with BE. For k6 proposed ramp→steady 500 concurrent users→ramp-down; define duration, endpoint mix, fixtures, thresholds before run; collect p95/p99/error rate per relevant endpoint and aggregate, exclude expected negative responses only with documented separate workload. Load generator must not saturate; measure API and browser separately; do not use mock data to certify NFR. For 100+ WS/match and 20 live matches reconcile realistic aggregate workload with 500 concurrent overall; do not equate connection counts with unique users. For uptime report actual observation window and failed duration; RPO measured last recoverable timestamp vs incident, RTO recovery start to restored usable service. These are planned, no performance measurements in this round.

## 9. Phase 2–3 extension register (20 FR)

Keep FR/AC/T trace for future implementation and prevent early UI/API exposure. All rows DEFERRED from working P1 unless approved phase change; mixed ACs still tracked. On enabling phase, add role, seed, positive/negative tests and G0–G3 to existing test suite; no need a new document.

| Extension case | Phase | FR | AC | T (SRS) | Scope | Future assertions |
|---|---|---|---|---|---|---|
| QA-EXT-05 | P2 | FR-02.2 | AC-FR-05 | `T13` | แถบประกาศข่าวด่วน (Live Ticker) และคลังภาพการแข่งขัน | ticker active/expired, gallery upload/render, file invalid, tenant isolation |
| QA-EXT-10 | P2 | FR-04.2 | AC-FR-10 | `T02` | การลงทะเบียนนักกีฬา การตรวจโควตา และการป้องกันรายชื่อซ้ำ | valid registration, duplicate across team, quota race, cutoff, consent |
| QA-EXT-11 | P2 | FR-04.3 | AC-FR-11 | `T02` | การออกบัตรประจำตัวนักกีฬาอิเล็กทรอนิกส์ (Digital E-ID QR) | approved athlete E-ID; tamper/expired/revoked token; contract signed JWT vs CSPRNG |
| QA-EXT-16 | P2 | FR-06.1 | AC-FR-16 | `T04` | การสแกน QR เช็กอินนักกีฬาหน้าสนามแข่งขัน | QR valid/invalid/wrong team/unverified/duplicate, manual fallback, camera denied |
| QA-EXT-18 | P2 | FR-06.3 | AC-FR-18 | `T10` | คิวบันทึกผลคะแนนโหมดออฟไลน์และการซิงค์อัตโนมัติ (PWA) | offline durable queue, reload, TTL24h, max5 retries, re-auth, conflict/revoke, 0 lost/duplicate |
| QA-EXT-19 | P2 | FR-07.1 | AC-FR-19 | `T04` | กระดานผลคะแนนสดแบบเวลาจริง (Real-Time Live Scoreboard) | WebSocket reconnect/full snapshot, stale/out-of-order, latency ≤1s, tenant scoped |
| QA-EXT-20 | P2 | FR-07.2 | AC-FR-20 | `T04` | หน้าซ้อนทับถ่ายทอดสดพื้นหลังโปร่งใสสำหรับ OBS Studio | OBS transparent, rotate/deny token, ≤1s, no PII |
| QA-EXT-25 | P2 | FR-09.1 | AC-FR-25 | `T22` | โหมดติดตามทีมโปรดสำหรับผู้ชมโดยไม่ต้องเข้าสู่ระบบ (Fan Mode) | zero-login favorites per event, upcoming match, clear preference, privacy |
| QA-EXT-37 | P2 | FR-14.1 | AC-FR-37 | `T02` | การควบคุมช่วงเวลารับสมัครและการอนุมัติสิทธิ์นักกีฬา | approve/reject athletes, E-ID only verified; revoked/cross-team denied |
| QA-EXT-14 | P3 | FR-05.3 | AC-FR-14 | `T03b` | ระบบจัดสายและตารางการแข่งขันอัตโนมัติ (Auto-Scheduler) | automatic schedule 4–6/32, Bye, no overlaps, impossible constraints |
| QA-EXT-22 | P3 | FR-08.2 | AC-FR-22 | `T21` | การคำนวณตารางคะแนนแบบพบกันหมดและเกณฑ์ตัดสินกรณีคะแนนเท่ากัน | standings from match_entries, 3/1/0 configurable, H2H/tie-breaks, no client authority |
| QA-EXT-24 | P3 | FR-08.4 | AC-FR-24 | `T05b` | การออกเกียรติบัตรออนไลน์ (E-Certificate) และหน้าตรวจสอบ QR | Thai PDF, correct QR/whitelist, only eligible/official, revoke |
| QA-EXT-26 | P3 | FR-09.2 | AC-FR-26 | `T23` | การสร้างการ์ดสรุปผลและตารางเหรียญสำหรับสื่อสังคมออนไลน์ (PNG) | PNG social card correct data, long Thai names, missing asset and error |
| QA-EXT-28 | P3 | FR-10.1 | AC-FR-28 | `T25` | ระบบแจ้งเตือนหลายช่องทาง (Web Push และ LINE Messaging API) | LINE Messaging/Web Push consent/dedupe, sandbox timeout/retry, no LINE Notify |
| QA-EXT-29 | P3 | FR-11.1 | AC-FR-29 | `T07` | บันทึกประวัติการแก้ไขข้อมูลแบบเพิ่มอย่างเดียว (Append-Only Audit Log) | audit viewer scoped and read-only; append-only BE evidence; P1 mandatory audit writes remain |
| QA-EXT-30 | P3 | FR-11.2 | AC-FR-30 | `T26` | การยื่นคำร้องทักท้วงผลการแข่งขันโดยผู้จัดการทีม | team-scope dispute, window/duplicate/attachments, deny cross-team |
| QA-EXT-32 | P3 | FR-12.2 | AC-FR-32 | `T27` | การส่งออกรายงานสรุปผลการแข่งขันและตารางเหรียญ (PDF/XLSX) | PDF/XLSX authorized scope, values 100% DB, export errors |
| QA-EXT-41 | P3 | FR-15.3 | AC-FR-41 | `T26` | การพิจารณาและตัดสินคำร้องทักท้วงผลการแข่งขันโดยแอดมินสถาบัน | dispute resolution reason, window/hold/advance according approved contract |
| QA-EXT-42 | P3 | FR-15.4 | AC-FR-42 | `T05b` | การเพิกถอนเกียรติบัตรออนไลน์และแสดงสถานะถูกเพิกถอนผ่าน QR | verify valid/revoked, minimal whitelist, rotate/rate-limit; no full student ID |
| QA-EXT-43 | P3 | FR-16.1 | AC-FR-43 | `T29` | รายงานภาพรวมระดับแพลตฟอร์มข้ามสถาบันสำหรับแอดมินกลาง | platform aggregate R5-only, cross-event scope and no excess PII |

## 10. Acceptance traceability — supporting rules, data, security, interfaces, errors

FR 43 covered by §4 (23) + §9 (20); NFR 14 by §8; this section indexes remaining 40 AC (12 BR + 28 SEC/DAT/IF/ERR) so all 97 SRS AC are addressable. Column “SRS pass criterion” preserves source wording; cross-phase criteria require signed disposition and actual evidence from owner. Status NOT RUN/BLOCKED for relevant P1 scope, deferred portions not silently counted as PASS. Some tests are BE-only or joint, not an FE task. Use AC-ID in test name, split subcases where necessary. Source procedure/expected details: SRS §9.3–9.4, not repeated as separate specifications.

| AC | Requirement | SRS T | Execution reference / phase boundary | SRS pass criterion (source) | Owner |
|---|---|---|---|---|---|
| AC-BR-01 | `RULE-01` | `T06` | JIT-04 / BE RLS | ปฏิเสธข้าม Tenant 100% ทั้ง API และ DB (ตาม Option ที่อนุมัติใน `DEC-DB-001`) | Joint FE/BE |
| AC-BR-02 | `RULE-02` | `T05a`, `T21` | QA-FR-23; QA-EXT-22 (P3) | ตรงกับ DB 100% (0 Discrepancy) — **CONFIRMED** | Joint FE/BE |
| AC-BR-03 | `RULE-03` | `T07` | QA-FR-21 / JIT-09; E-Cert P3 | บล็อก Scorekeeper 100% และปฏิบัติตาม `DEC-BIZ-009` ใน Transaction เดียว | Joint FE/BE |
| AC-BR-04 | `RULE-04` | `T10` | QA-FR-17 / JIT-07/08; offline P2 | 0 Duplicate Score และ 0 Lost Update (`DEC-TECH-003`) | Joint FE/BE |
| AC-BR-05 | `BR-001` | `T11` | QA-FR-36 / JIT-05 | สอดคล้อง Access Matrix §3.5.2 100% (`DEC-BIZ-010`) | Joint FE/BE |
| AC-BR-06 | `BR-002` | `T16`, `T20` | QA-FR-08/17; ranking P2 | ตัดสินผู้ชนะถูก 100% ทั้งสองชนิดกีฬา (`DEC-BIZ-001`, `DEC-BIZ-002`) | Joint FE/BE |
| AC-BR-07 | `BR-003` | `T21` | QA-EXT-22 (P3) | ลำดับอันดับและการไขว้สายตรงกติกาที่อนุมัติ (`DEC-BIZ-003`) | Joint FE/BE |
| AC-BR-08 | `BR-004` | `T05a`, `T28` | QA-FR-21/23/38/40 | ผ่านครบทั้ง KO Draw, Walkover/DQ และ Medal Ordering (`DEC-BIZ-004`) | Joint FE/BE |
| AC-BR-09 | `BR-005` | `T02` | QA-EXT-10/37 (P2) | ปฏิเสธเงื่อนไขผิดกฎ 100% (`DEC-BIZ-005`, `DEC-DB-004`) | Joint FE/BE |
| AC-BR-10 | `BR-006` | `T03a`, `T28` | QA-FR-13/40 | จับชนเวลาสนามและทีมได้ 100% (`DEC-BIZ-006`) | Joint FE/BE |
| AC-BR-11 | `BR-007` | `T05b`, `T07` | QA-FR-21/39 / JIT-09; cert P3 | 0 Data Inconsistency หลัง Unlock Cascade (`DEC-BIZ-007`, `DEC-BIZ-009`) | Joint FE/BE |
| AC-BR-12 | `BR-008` | `T26` | QA-EXT-30/41 (P3; status/window conflict verify) | ระงับได้ 100% ระหว่างข้อพิพาทและบันทึก `reviewed_by`/`resolved_at` ครบ (`DEC-BIZ-011`) | Joint FE/BE |
| AC-SEC-01 | `SRS-AUTH-01` | `T06` | QA-FR-31 / JIT-03 | ผ่านครบทั้ง 3 เคส (`DEC-SEC-003`) | Joint FE/BE |
| AC-SEC-02 | `SRS-AUTH-02` | `T06` | QA-FR-33/35 / JIT-02/05 | ตัดสิทธิ์ทันที 100% (`DEC-SEC-003`) | Joint FE/BE |
| AC-SEC-03 | `SRS-AUTH-03` | `T06` | QA-FR-31 / FE-OPEN-02 MFA | Lockout และ MFA ทำงาน 100% (`DEC-SEC-004`) | Joint FE/BE |
| AC-SEC-04 | `SRS-AUTH-04` | `T04`, `T05b` | QA-FR-12; E-ID/OBS P2, verify P3 | UNIQUE 100%, Rotate มีผลทันที, Rate Limit คืน 429 (`DEC-SEC-005`) | Joint FE/BE |
| AC-SEC-05 | `SRS-AUTHZ-01` | `T06` | QA-FR-33 / JIT-04 | 0 Cross-Tenant Account Impact (`DEC-SEC-001` CRITICAL) | Joint FE/BE |
| AC-SEC-06 | `SRS-AUTHZ-02` | `T06` | QA-FR-39 / JIT-09 | ปฏิบัติตาม Option ที่อนุมัติใน `DEC-SEC-002` 100% | Joint FE/BE |
| AC-SEC-07 | `SRS-AUTHZ-03` | `T06` | JIT-04 | ปฏิเสธ Cross-Tenant IDOR 100% (`DEC-SEC-006`, `DEC-DB-001`) | Joint FE/BE |
| AC-SEC-08 | `SRS-AUTHZ-04` | `T06`, `T26` | QA-EXT-30/37/24 (P2/3); P1 R3 scope JIT-04 | ปิด Conflict `RBA-02`, `RBA-03`, `RBA-04` 100% | Joint FE/BE |
| AC-SEC-09 | `SRS-AUTHZ-05` | `T11` | QA-FR-36 / JIT-05 | 100% Matrix Compliance (`DEC-BIZ-010`) | Joint FE/BE |
| AC-DAT-01 | `SRS-DATA-01` | `T06` | BE SQL isolated cross-tenant constraint / JIT-04 | 0 Cross-Tenant Row Accepted (`DEC-DB-001` CRITICAL) | BE/Infra + FE where visible |
| AC-DAT-02 | `SRS-DATA-02` | `T30` | BE DDL/query plans / QA-NFR-06 | ผ่านครบ PK Standard, 6+ CHECK/UNIQUE และ 9+ FK Indexes (`DEC-DB-002`) | BE/Infra + FE where visible |
| AC-DAT-03 | `SRS-DATA-03` | `T30` | BE restrict delete / QA-FR-07 | 0 Orphaned/Lost Historical Records (`DEC-DB-003`) | BE/Infra + FE where visible |
| AC-DAT-04 | `SRS-DATA-04` | `T02` | QA-FR-02, JIT-06; registration P2 QA-EXT-10 | ผ่านครบ JSONB Schema, Multi-Institution ID และ Upload Magic Bytes (`DEC-DB-004`, `DEC-TECH-005`) | BE/Infra + FE where visible |
| AC-DAT-05 | `SRS-DATA-05` | `T07`, `T30` | BE append-only P1; purge when applicable QA-NFR-10 | 0 Audit Mutation และ 0 Medal Discrepancy (`DEC-BIZ-014`) | BE/Infra + FE where visible |
| AC-DAT-06 | `SRS-DATA-06` | `T08` | QA-NFR-07 / migration idempotency BE | 0 Migration Error และผ่านเกณฑ์ `<= 15 นาที` (`NFR-07`) | BE/Infra + FE where visible |
| AC-IF-01 | `SRS-IF-UI-01..05` | `T01`, `T04`, `T05b`, `T09`, `T18` | QA-NFR-01/05, QA-FR-12; OBS P2 / Verify P3 | ผ่านครบทั้ง 5 UI Surfaces (`T01`, `T04`, `T05b`, `T09`, `T18`) | Joint FE/BE |
| AC-IF-02 | `SRS-IF-SW-01..04` | `T04`, `T05b`, `T27` | BE software interfaces, QA-NFR-02; PDF/Excel P3 | ผ่านครบ 4 Software Interfaces (`T04`, `T05b`, `T27`) | Joint FE/BE |
| AC-IF-03 | `SRS-IF-API-01..05` | `T06`, `T10` | JIT-06/11/07, FE-OPEN-01/10 | ผ่าน OpenAPI Contract 100% (`T06`, `T10`) | Joint FE/BE |
| AC-IF-04 | `SRS-IF-COM-01..03` | `T04`, `T10`, `T30` | HTTPS QA-NFR-03; offline/WS P2 | Latency <= 1s และ 0 Dropped State (`DEC-TECH-002/003`) | Joint FE/BE |
| AC-IF-05 | `SRS-IF-INT-01..02` | `T25` | QA-EXT-28 (P3) | 0 Duplicate Notification และ 0 LINE Notify Call (`DEC-TECH-004`) | Joint FE/BE |
| AC-IF-06 | `SRS-IF-INT-03` | `T18` | QA-FR-12 | แสดงพิกัด/แผนที่ถูกต้องไม่ Error (`DEC-BIZ-013`, `DEC-BIZ-015`) | Joint FE/BE |
| AC-IF-07 | `SRS-IF-INT-04` | `T06` | QA-FR-33/34 | 100% Single-Use Token Enforcement (`DEC-SEC-001`, `DEC-SEC-004`) | Joint FE/BE |
| AC-ERR-01 | `SRS-ERR-01..02` | `T02`, `T03a` | QA-FR-13 / JIT-06; registration P2 | 0 Partial Write และ Error Code ตรงมาตรฐาน | Joint FE/BE |
| AC-ERR-02 | `SRS-ERR-03..04` | `T06` | JIT-02/04 | 100% Safe Rejection + Audit Event Logged | Joint FE/BE |
| AC-ERR-03 | `SRS-ERR-05..06` | `T10` | JIT-07; quota race P2 | 0 Race Condition Anomaly (`DEC-TECH-003`) | Joint FE/BE |
| AC-ERR-04 | `SRS-ERR-07..08` | `T05a`, `T07` | JIT-09 / QA-FR-21 | 100% ACID Atomicity (`DEC-BIZ-009`, `DEC-DB-003`) | Joint FE/BE |
| AC-ERR-05 | `SRS-ERR-09..10` | `T25` | QA-FR-02 (storage fault); notification/PDF P3 | Core Match Flow ไม่ล่ม และ Retry ทำงานปลอดภัย | Joint FE/BE |
| AC-ERR-06 | `SRS-ERR-11..12` | `T04`, `T10`, `T30` | QA-EXT-18/19 (P2) | 0 Lost Offline Queue และ 100% State Consistency | Joint FE/BE |

### 10.1 Original T-suite coverage policy

T01–T10 retain original workbook wording and intent; T03a/b and T05a/b split by phase. T04/T10/T30 are mixed suites: P1 online score, responsive, integrity, capacity subsets cannot satisfy P2 QR/offline/OBS/WS. T11–T29 and T30 from SRS §9.5 remain valid references. Tests T13/T02 etc only run when respective features enabled. Use §4/8/9/10 for mapping; do not invent T31 or rewrite approved T cases. Static verification below confirms union of T references (including a/b) appears in QA file; does not certify behavior.

## 11. Decision gate / risk register linkage

Use FE §16/18 as single decision register. All gates pending team approval per FE RC. The following are QA impact rules, not new decisions. Close by evidence from approved artifact/commit and reviewer; do not mark gates closed in this file alone.

| Gate | Test impact / readiness evidence |
|---|---|
| FE-OPEN-01 | public API canonical prefix, actual route+OpenAPI; no fallback probing; public integration G2 blocked |
| FE-OPEN-02 | auth delivery/cookie/CSRF/MFA/token life/SSR/rotation race; JIT-02/03, T06 |
| FE-OPEN-03 | CR-001 sign-off, exact versions+lockfile, CI repeatability; freeze/build gate |
| FE-OPEN-04 | scope/lifecycle/permission/public whitelist, workspace/Break-Glass; JIT-01/04/05 |
| FE-OPEN-05 | P1 Score/Fan/Audit, PWA/offline/WS NFR, gallery/media and P3 dependencies; signed phase disposition, JIT-12 |
| FE-OPEN-06 | score types, conflict policy, version/key/reconcile; QA-FR-13/17, JIT-07/08 |
| FE-OPEN-07 | official/advance, Maker-Checker, stale preview, cascade, exception enums and P3 dependency; JIT-09 |
| FE-OPEN-08 | Round Robin P1 display/config vs auto standings P3; format tests and approved oracle |
| FE-OPEN-09 | versioned theme DTO, preview/published, custom fonts/assets/tokens; JIT-10 |
| FE-OPEN-10 | actual OpenAPI, response/error/schema/health path incl /health vs /healthz,/readyz; JIT-06/11 |
| FE-OPEN-11 | E-ID format, WS, offline/revoke and OBS contracts; P2 only except auth shared |
| FE-OPEN-12 | DS audit remaining, real DOM, visual/field validation and component coverage; G1/G3 |

Additional source inconsistency for review: BR-008 states 30 min after verified; AC-BR-12 precondition says submitted. Keep QA-EXT-30/41 blocked until Sports owner confirms trigger via CR; do not infer a different dispute window. QA also retains original T04/T10 broad scope and AC-NFR-01 PWA as written; phase cut is not acceptance waiver. AC-BR-03/11 references E-Cert cascade in P1 flow; evidence only for enabled parts until signed disposition. Source SRS §9.5 T03/T05 originals retained, split tests used for working scope. No new SRS changes authorized here.

## 12. Implementation roadmap & lightweight test code organization

| Wave (FE §14.1) | QA deliverable / exit |
|---|---|
| W0 Planning | approve gate(s), freeze fixture/schema/metrics, review QA cases; document-only static baseline |
| W1 Foundation | unit token/route/query/error, theme shell, responsive/a11y smoke, CI and mock contract; auth real only after G2 |
| W2 Management | event/team/sport/venue/news/membership CRUD, validation, auth/tenant tests, seed management |
| W3 Scheduling | schedule filter/collision/bracket seeds/Bye/cycle, QR/share, cross-role |
| W4 Score/results | online score 4 types, idempotency, lock/verify/cascade/fault, placements/medals |
| W5 Public & QA | public zero-login/role smoke, 10 modes, full critical E2E and supported devices, UAT/performance/deployment/restore |

Proposed repo layout (not existing code):

```text
apps/web/
  src/features/**/          # unit tests co-located as appropriate
  tests/
    fixtures/               # synthetic roles/events/scores, approved contract fixtures
    e2e/                    # smoke, public, admin, score, auth/tenant, visual/a11y
    contract/               # actual OpenAPI/schema checks; shared with BE when possible
    helpers/                # isolated session/seed, evidence redaction
apps/api/                    # BE guard/transaction/worker integration in appropriate package
.github/workflows/           # CI as agreed
 documentation/frontend/VERSPORT_FE_QA.md
```

Name tests with existing IDs (e.g. `QA-FR-17-a [AC-FR-17][T20]` and `JIT-07 [RULE-04]`); FE-T01–10, DS-T and UX-T are grouping references, not duplicate separate test execution. Examples use pseudo-procedure, not runnable code against unknown endpoints. Generate test code only after actual repository scripts and contracts available. Commit tests with feature, use PR for review. Avoid brittle CSS/text-only selectors; use accessible role/name and stable test ID where required. Use condition-based waits (not fixed sleep) and deterministic clocks; real network tests must assert actual requests and outcome, not mocked success. Parallel runs use distinct event IDs. Regression includes prior bug case ID.

### 12.1 FE test-group mapping (FE §14.3)

| FE group | Expected evidence (FE §14.3) | SRS IDs |
|---|---|---|
| FE-T01 Tenant/theme | A→B→A, same slug visibility change, SSR/hydration, preview isolation, custom color and glass contrast | T01/T06/T09 |
| FE-T02 Auth/access | refresh race, revoked role, direct route/API, logout across tabs, CSRF, reset expiry/MFA policy | T06 |
| FE-T03 Public read | zero-login, filters, no results, deep links/QR, stale/zero/provisional labels, public whitelist | T14/T18/T19/T24 |
| FE-T04 Setup/CMS | forms, upload invalid file, soft delete, duplicates, venue/sport/team constraints, lifecycle | T11/T12/T15/T16/T17/T18 |
| FE-T05 Score & conflict | four types, 3 steps, >=44px, version 409, duplicate submit/replay, lost response, no unauthorized edit | T04/T20/T10 (online subset) |
| FE-T06 Result transaction | verification denied R2, lock, impact changed, double confirm/audit reason, rollback, shared third | T05a/T07/T28 |
| FE-T07 A11y/responsive | all critical screens, mobile/tablet/desktop, focus, labels, zoom, screen reader, actual glass backgrounds, custom theme | T04/T09 |
| FE-T08 Performance/compat | 4G homepage, bundle & API timing with BE, device/browser and 32-team view, errors | T04/T30 |
| FE-T09 Delivery | clean compose + smoke with team, reproducible build, no env secrets | T08/NFR-13 |
| FE-T10 Extension | P2 queue/auth reconnect and OBS, P3 dispute/cert/export only when enabled | T10/T25/T26/T27/T30 |

## 13. Defect, evidence and release acceptance

### 13.1 Severity and triage

| Severity | Definition | Treatment |
|---|---|---|
| Blocker | cross-tenant/privacy/auth failure, wrong official result, duplicate/lost score, broken primary flow, data corruption | stop release/slice, immediate fix & independent retest; no waiver by FE alone |
| Major | primary task degraded, accessibility/NFR failure, incorrect state, unsupported target device issue, cannot recover errors | fix and retest before affected AC/G3; if scope change needs formal CR |
| Minor | non-blocking cosmetic/copy, no AC/NFR/security impact | record/approve disposition with owner and follow-up; cannot hide failed requirement |

Use GitHub issue once per defect: title `[QA-FR-17][JIT-07] stale version overwrites score` (example only); environment/build, role/event, data fixture, precondition, steps, expected/actual, severity, evidence sanitized, owner, source ID, fix PR, retest date/build/result. Lifecycle Open → Triaged → Fixing → Ready for retest → Closed/Reopened. No duplicate tracker; use existing UX/FE decision or DS finding IDs. Retest original scenario and neighboring negative/positive regression. Severity separate from priority. No real bug findings inferred from test plan.

### 13.2 Run record template (copy per CI run or issue; no invented result)

```text
Run ID / UTC timestamp:
Release commit + lockfile hash / environment / config / seed:
OpenAPI hash / approved decision references:
Test ID / FR / AC / T / screen / DS component / UX task:
Role / event / viewport / browser + OS / theme / network:
Preconditions / actions:
Expected / actual / measured raw values + units:
Status: NOT RUN | BLOCKED | FAIL | PASS | DEFERRED | N/A
Evidence URL (sanitized screenshot, trace, API, BE DB/audit, CI):
Defect / FE-OPEN / DS-A / owner / reviewer:
Retest commit / actual / result:
```

Store generated artifacts in CI or agreed secure staging evidence storage; avoid committing sensitive traces, tokens or test passwords. Link sanitized evidence in issue or release record. Record tests that were not run and reason. Test data anonymized; screenshots remove student info. Distinguish design audit screenshots, mock fixtures and actual integration evidence.

### 13.3 Release checklist / UAT (team sign-off required)

- [ ] G0–G3 for each released slice, approved scope and OpenAPI; unresolved blockers identified.
- [ ] All 23 working P1 FR applicable cases and screen smoke verified, AC/T evidence; 20 later FR explicitly excluded per approved plan; mixed NFR/AC disposition signed.
- [ ] JIT-01..12 applicable negative/positive cases, zero unauthorized writes/leaks and zero duplicate/lost scores, rollback evidence.
- [ ] Role/lifecycle matrix and direct API verified; BE RLS/Guards/DB/worker evidence.
- [ ] 10 modes plus custom, actual DOM and accessibility, supported devices, field usability; DS residuals closed for released modules.
- [ ] 4G/API/load/backup/restore/uptime/monitoring/deployment and CI requirements verified or formal approved disposition; no fabricated evidence.
- [ ] User/installation manual updated from actual flows; release notes, rollback plan and seeded staging UAT.
- [ ] No Blocker/Major affecting AC/NFR open; Minor disposition recorded; review by second team member where practical.
- [ ] UAT: organizer creates/configures event, sets up sports/team/venue/schedule, scorekeeper reports, admin verifies, anonymous user finds/reads/shares result, all using actual approved flow; record task feedback and sign-off.

| Review role | Status | Name / date / commit / evidence |
|---|---|---|
| AI document reviewer | Static traceability reviewed; test plan proposed | 2026-12-07, §14; not team signature |
| UX/UI & FE owner | PENDING | — |
| BE owner | PENDING | — |
| Security / Infra / QA (team roles) | PENDING | — |
| PO / Sports owner / actual user acceptance | PENDING | — |

The joint sign-off above remains pending. FE-09A records the separate Mock
Edition release review. Formal approval of the FE Spec remains governed by
FE §18.5, and mandatory NFRs still require signed disposition and evidence.

## 14. Executed static audit & reproducibility [TEST]

2026-12-07: Read five input files from working directory. Parsed SRS FR headers/row phases and AC tables; compared original workbook FR ID/phase, FE trace rows and UX/FE routes. Re-used test IDs in this document and validated unique coverage. This is document validation ONLY. No application repository, dependency installation, build, OpenAPI endpoint probe, Figma live inspection, browser, load, security, user or database tests performed in this round. DS historical contrast results not re-executed.

| Static check | Actual result | Scope |
|---|---|---|
| SRS FR phase counts | PASS 43 = 23/9/11 | Row detail; roadmap conflict remains |
| Excel FR ID+phase | PASS 32/32 | FR!A4:C35 |
| FE P1 trace | PASS 23/23 | Unique exact ID, AC, primary T inclusion |
| UX/FE screen route text | PASS 32/32 | Exact first-column strings |
| Functional cases and deferred registry | PASS 23+20=43 | One unique group per FR |
| SRS AC register | PASS 97/97 | FR 43 + NFR 14 + BR 12 + SEC 9 + DAT 6 + IF 7 + ERR 6 |
| Joint scenarios and DS/FE group counts | PASS 12 JIT / 11 DS / 10 FE | Source rows reused |
| Runtime integration, WCAG, security, load, UAT | NOT RUN | No running app/contract/evidence |

Input SHA-256 (actual bytes, not signature):

- `Versport_SRS_Final_v1.1.0_TH.md`: `fe721e85d145926f7d3bf76383aff3b28329f05ae1fc3068b20495468f539432`

- `Final Core Spec (FR _ NFR _ RBAC _ Database) - ระบบจัดการแข่งขันกีฬาส่วนกลาง.xlsx`: `c34559a50a239092a6e6e526762ffa69e49c007aba9167e5a128f854fd1f4228`

- `VERSPORT_UX_SPEC_v0.2.0.md`: `9b4d28377d56cc54f40c985fef1f174b504fee77f66f887a03767ce12d7432be`

- `VERSPORT_DESIGN_SYSTEM.md`: `db5fe056d8c977fd50b6741dea0ed279c5763bcd7d83114d4b6ceef920da4997`

- `VERSPORT_FE_SPEC.md`: `820e25e51e415cd85d1d0acac2986aa419f2b880799c5a935eee06b962cc8409`

### 14.1 Minimal repeatable static check (Python standard library; example for repo root)

```python
from pathlib import Path
import re
root = Path('.')
s = (root / 'SRS_BASELINE_v1.1.0/Versport_SRS_Final_v1.1.0_TH.md').read_text(encoding='utf-8')
q = (root / 'documentation/frontend/VERSPORT_FE_QA.md').read_text(encoding='utf-8')
source = set(re.findall(r'^\| `(AC-(?:FR|NFR|BR|SEC|DAT|IF|ERR)-\d{2})` \|', s, re.M))
assert len(source) == 97
assert source <= set(re.findall(r'AC-(?:FR|NFR|BR|SEC|DAT|IF|ERR)-\d{2}', q))
assert len(set(re.findall(r'^\| QA-FR-\d{2} \|', q, re.M))) == 23
assert len(set(re.findall(r'^\| QA-EXT-\d{2} \|', q, re.M))) == 20
assert len(set(re.findall(r'^\| QA-SM-(?:PUB|AUT|SK|TM|EA|SA)-\d{2} \|', q, re.M))) == 32
print('Static QA IDs present; no runtime claims')
```

Path assumes the repository layout agreed previously. Full source ID/phase/route checks performed during generation are summarized above. Actual CI integration remains proposed. Re-run static comparison whenever SRS/UX/FE changes; do not auto-update requirements to make tests pass.

Revision v0.1.0-RC — consolidated test strategy, 23 P1 functional case groups, 32 screen smoke groups, 20 deferred FR, 14 NFR, 40 supporting AC, 12 joint scenarios and UX/DS/FE reuse, static evidence and release gate. SRS, Excel, UX, DS, FE, Figma and repository unchanged.

### 14.2 Scorekeeper UX and service integration — 2026-12-19

Scope: UX-SK-01/02, UF-05, FR-06.2/13.3/15.1. The user requested an easier Scorekeeper journey and existing-service integration, with Tailwind and shadcn/ui instead of new custom CSS. This request is the reason for refining the existing screens. No stylesheet or dependency changes are included. Figma MCP was unavailable; implementation followed the repository UX specification and semantic design tokens. Pixel comparison with Figma remains NOT RUN.

- Implemented a responsive Scorekeeper workspace, assigned-sport navigation, next-match action, search, status groups, filters, refresh, live-first ordering, separate match/result labels, large score controls, desktop score-entry panels, submission review and success/readonly/loading/error screens. shadcn dialogs protect unsaved navigation and logout. Drafts stay in component memory; this does not enable the Phase 2 offline queue.
- REAL_API: current-user memberships, matches filtered by assigned sport, match-detail reads, provisional-score PATCH and result-submission POST. Existing bearer-token transport, version and idempotency contracts are reused. Private queries are scoped by event, session epoch and match. Conflicting/uncertain writes require reconciliation and are never retried automatically.
- CONTRACT_PENDING: Scorekeeper-scoped event branding, sport/division scoring configuration and venue reads for private, pending or suspended events. The existing tenant metadata endpoints are restricted to other roles. Public event/sport/venue GET contracts support published public events; unavailable metadata produces an explicit error, with no mock fallback or inferred scoring type. Backend changes remain outside the authorization granted in this run.
- Client/service audit fixes: downstream match `live`/`finished` states now inform the readonly UI; absent, invalid or inconsistent set periods preserve the service totals and prevent Scorekeeper edits; malformed match IDs fail before match requests; the final-score validator rejects esports-format draws even without `best_of`. Matches with more than two participants or partial scores show an explicit readonly reason.
- Complete-journey refinement: Scorekeeper list UI is now isolated in `scorekeeper/match-list.tsx`, with a compatibility export from `competition-screens.tsx`. Added a completed-results view, in-memory filters scoped by transport/event/session epoch, and one shared `ScoreReadout` for submission review, success, readonly results and side-by-side conflict comparison. Readonly totals come directly from service numeric values (`Match.scoreSummary`, a frontend-only view field); missing set periods are never synthesized. Result progress distinguishes submitted, verified and official states, with separate pending labels.
- Detail reads now first confirm that the match ID occurs in the currently assigned sport-filtered lists, then fetch and validate the latest detail's match/event/sport identity. An unknown/unassigned match ID does not trigger a detail GET. This adds client-side defense, but does not resolve the backend direct-API authorization gate below. The list no longer imports administrative setup screens for date formatting. Offline list copy does not claim an unsaved draft exists; validation errors receive focus.

Service contract audit (actual controllers, DTOs, domain validators and checked-in OpenAPI):

| Client operation | Verified service contract | Integration / remaining gap |
|---|---|---|
| Workspace assignment | `GET /api/v1/users/me/memberships` | REAL_API; active Scorekeeper membership and assigned sport IDs |
| Match list | `GET /api/v1/e/:slug/matches?sportId=...` | REAL_API; client requests assigned sports and filters event/sport IDs |
| Match details and downstream locks | `GET /api/v1/e/:slug/matches/:matchId` | REAL_API; client checks the current assigned lists before detail GET, validates the returned identity, and reads linked match states before exposing editable controls |
| In-progress scores | `PATCH .../matches/:matchId/score` | REAL_API; `version`, `client_request_id`, entry UUIDs, numeric values and JSONB score detail; bearer and Idempotency-Key headers |
| Final submission | `POST .../matches/:matchId/submit` | REAL_API; same score payload, followed by a fresh read; only the server changes match/result status |
| Event/sport/division/venue metadata | Public event, sports and venues GET routes | REAL_API for published public events; private/non-public Scorekeeper metadata remains CONTRACT_PENDING |
| Read authorization by assigned sport | `TenantMatchesController` GET handlers, `EventRoleGuard`, `MatchesScoringService.listTenantMatches/getTenantMatchById` | BLOCKED release/security gate: current backend reads enforce event role/tenant, but do not receive or enforce the caller's assigned sport IDs. A supplied `sportId` is a filter, not authorization. Frontend filtering/hiding does not secure direct API requests. Backend owner must enforce assignment scope on both GET routes and review secret-bearing match fields. No backend files were changed. |

Executed verification on Windows with installed Microsoft Edge through Playwright:

| Check | Result / evidence |
|---|---|
| Frontend lint and TypeScript | PASS: `pnpm --filter @versport/web lint`, `typecheck` |
| Verified API transport | PASS: 15 controlled-transport tests in `tests/e2e/specs/scorekeeper-service-integration.spec.ts`; assigned UI scope, empty/revoked membership, payload/idempotency, sets/time/esports round trips, downstream locks, malformed IDs, legacy/invalid set detail and 409/lost responses |
| Real-mode client journey at `/e/versport-demo/scorekeeper` | PASS: 18 browser tests in `tests/e2e/specs/scorekeeper-real-ui.spec.ts` (9 mobile + 9 desktop), with controlled API responses matching the verified contracts; real auth/adapter/query/UI wiring, save/submit versions 3→4→5, review, persisted list filters on return, completed/official result views, per-set readonly table, unassigned detail hiding, legacy readonly totals, cancelled logout, side-by-side 409 comparison and lost-response reconciliation |
| Existing assigned-match and scoring regressions | PASS: 10 selected desktop FE-08A/B cases; empty/read-only states, scoping, filters, protected links, points/sets/time entry |
| Mobile field journey | PASS: 5 selected mobile FE-08A/B/search cases after the responsive redesign; checks at 320–1440px, 64px score controls, keyboard/touch, offline draft retention, review/cancel and submitted state |
| Search/review/cancel navigation | PASS: dedicated Scorekeeper search/review case on mobile and desktop |
| Accessibility | PASS for the exercised list, score-entry and review-dialog axe checks; this is not a full WCAG certification |
| Production build, real transport | Compile, lint/type validation and static generation passed; standalone packaging BLOCKED by Windows `EPERM` creating dependency symlinks |
| Live backend/DB end-to-end, private-event integration, Figma comparison and field task-success study | NOT RUN / CONTRACT_PENDING; no claim of production readiness or measured 95% task success |

Latest browser evidence is generated under `tests/e2e/test-results/scorekeeper-complete-journey` and `scorekeeper-complete-regressions`; controlled-transport evidence is under `scorekeeper-client-audit-final`. Earlier desktop regression evidence is under `scorekeeper-desktop`. Screenshots of both light and dark views were inspected, including the new submitted-result score readout and progress. These are local, ignored test artifacts. The browser tests use controlled responses; live API/DB verification and the backend read-authorization gate remain outstanding.

### 14.3 Scorekeeper screenshot reference redesign — 2026-12-20

The user explicitly requested a redesign of `/e/versport-demo/scorekeeper` using their attached screenshot, retaining Tailwind and shadcn/ui and supporting desktop/mobile. This is the documented reason for changing the existing list design. Figma MCP remains unavailable; visual comparison used the supplied screenshot and repository semantic tokens. No new dependencies, stylesheets, backend routes or shared contract changes were introduced.

- Reworked the assigned-match list into a green three-step welcome panel, joined status tabs with real counts, assigned-sport sidebar, responsive toolbar and distinct assignment/filter empty states. Search, status/date/sport filters, refresh and live/time/sport sorting operate on the existing query data. List choices remain scoped to transport/event/session when returning from a match.
- Added a header refresh action, actual query-update time, network indicator, authenticated account disclosure with outside-click/Escape handling and existing logout actions. The help dialog explains checking the fixture, recording scores and reviewing before submission. Mobile moves the sidebar into the content flow and replaces the long guide with a help action.
- Retained the real adapter, draft protection, review/submission, readonly and conflict flows. The client/service audit and backend authorization/private-event metadata limitations in §14.2 remain applicable. Controlled responses verify client integration; they do not establish live backend/DB correctness.

Executed locally with installed Microsoft Edge through Playwright:

| Check | Result / evidence |
|---|---|
| Frontend lint, TypeScript and changed-source formatting | PASS; ESLint, `tsc --noEmit` and Prettier |
| Service contract regressions | PASS: 15 tests, `scorekeeper-service-integration.spec.ts`; output `scorekeeper-reference-contracts` |
| Client journey and reference UI | PASS: 22 tests (11 mobile + 11 desktop), `scorekeeper-real-ui.spec.ts` and `scorekeeper-reference-ui.spec.ts`; output `scorekeeper-reference-journey`; includes refresh reads, account/help interaction, sorting/filter reset, score save/review/submit, conflict/uncertain-response reconciliation and exercised axe checks |
| Responsive journey | PASS: 17 desktop-engine tests; 15 viewport sizes from 280×653 to 2560×1080 including landscape/tablet, 200% text and reduced viewport height, plus readonly set tables; output `scorekeeper-reference-responsive-final` |
| Mobile touch journey | PASS: 1 mobile-engine test, scoring/review with touch; output `scorekeeper-reference-touch` |
| Visual inspection | Desktop and mobile list/empty screenshots inspected against the user reference; images are in `scorekeeper-reference-journey` under ignored `tests/e2e/test-results/` |
| Production build, real transport | Compilation, lint/type validation and static generation PASS; standalone packaging remains BLOCKED by Windows `EPERM` when creating dependency symlinks; output `.next/scorekeeper-reference-production` |

The 55 automated cases above use controlled API responses. Physical-device/browser coverage, live backend/DB end-to-end and user task-success measurement remain NOT RUN. This record does not close the release gates in §14.2.

### TM-03 Team Manager mobile navigation

- At widths below 768px, the floating dock follows the [Public Web More design](https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform?node-id=30-707). It uses the existing glass treatment, Lucide icons matching the Public Web tab meanings, and a selected pill tinted by the event accent. Tablet and desktop retain their existing navigation.
- Overview, Matches, Results, and More are the mobile destinations. Results opens the existing Match Center results filter. A match detail keeps the originating filter selected and its Back action returns to that filter.
- More groups the existing sports and divisions, placement and medal summaries, team selection when multiple teams are assigned, public event link for published events, read-only theme preview, display mode, Workspace, My Account, and logout. The mobile display toggle affects the workspace only. The preview reads the saved event theme.
- The competition workspace remains **MOCK_ONLY**. Real Team Manager competition parity remains **CONTRACT_PENDING**.
- Verification covered mobile tab selection, contextual Back, authorized team switching, Workspace and My Account navigation, logout, an emulated safe area, and content clearance above the dock. Playwright exercised both themes, reduced motion and transparency, forced colors, keyboard and touch, and layout widths from 320 to 1440px. Light and Dark More screenshots are in the ignored test artifacts under `tests/e2e/test-results/tm-03-icons`.
### 14.4 Public journey corrections — 2026-12-22

User-authorized fixes cover failed public reads, division medal ties and the public directory's 100-item pagination boundary. Existing public endpoints are REAL_API; the new regression evidence uses controlled responses and does not establish live API/DB readiness.

- Public event loading now rejects failed child reads, including division entries and placements, instead of treating them as successful empty collections. The existing error view announces the failure and offers retry. Only a failed event-profile request can classify the event as missing; a child endpoint's 403/404 reaches retry. Failed background reads also surface the error instead of silently retaining an apparently current page. The loader requires all of its public reads to succeed before displaying event data; this includes ticker and gallery reads.
- Division-scoped medal presentation uses the backend's existing Olympic ordering and competition ranks: equal gold, silver, bronze and points share a rank, with subsequent positions skipped (for example `1, 2, 3, 3, 5`). Thai team-name ordering stabilizes equal rows. Backend placements and overall-event standings remain authoritative.
- The real directory requests the selected API page, exposes previous/next controls and page status, disables pagination during loading/search debounce and resets to page one when search or status changes. Error retry retains the selected page. Mock directory behavior remains unchanged.

Validation: frontend TypeScript and ESLint PASS; `public-journey-regressions.spec.ts` PASS **24/24** (12 mobile and 12 desktop cases), using installed Microsoft Edge through Playwright. Tests cover ten child-endpoint failures and recovery, child 404 classification, shared medal ranks, navigation beyond the first 100 events, directory read failure/retry and page resets after search/status changes. Axe audits of the directory PASS in both browser projects. Mobile and desktop pagination screenshots were inspected under ignored `tests/e2e/test-results/public-journey-regressions/`.

Real-transport production build passed compilation, lint/type validation and static page generation. Standalone packaging is BLOCKED by Windows `EPERM` while creating dependency symlinks under `.next/public-journey-production/standalone`; the complete build command therefore exited unsuccessfully. No packaging configuration was changed.

Figma MCP and connected document sessions were unavailable. Pagination reuses existing buttons and layout; no Figma parity claim or full-public-journey production acceptance is made. Live backend/DB verification remains NOT RUN.

### 14.5 Public Home usability and resilience — 2026-12-22

The user explicitly authorized correcting the five Home review findings and improving the public journey. This is the documented reason for making competition actions more prominent within the existing newsroom layout. Existing public contracts remain REAL_API; no backend, database, dependency or infrastructure changes were made. Figma MCP and connected document sessions were unavailable, so this is not a Figma parity sign-off.

This slice supersedes the all-or-nothing loader behavior recorded in §14.4. Failed public child reads are recorded as unavailable sections. Home preserves successful content, identifies the affected sections and offers retry; unavailable content is not presented as a successful empty state or a zero count. Dependent detail/list routes show an unavailable state while other routes remain usable. An event-profile 403/404 still removes event content. A temporary failed profile refresh preserves previously loaded content with an explicit stale-data warning.

Active events poll every 30 seconds even when the initial match list has no live match; focus refetch and manual refresh are supported. Archived events do not poll. The page displays the latest successful load time. Score ribbon and sidebar identify official versus provisional results and retain the backend result status. Shared medal ranks from §14.4 remain covered.

Home now prioritizes the schedule/live action, provides four direct competition shortcuts, elevates live matches ahead of news and gives actionable sport/venue links for an empty schedule. The match count opens the schedule. News category and ticker controls and sidebar sport links meet the 44px target. Share naming includes the visible label, closing the share dialog restores trigger focus, match-card names retain their visible content and the score ribbon is a named landmark.

| Check | Evidence |
|---|---|
| Frontend TypeScript and ESLint | PASS |
| `public-journey-regressions.spec.ts` | PASS **34/34**, 17 mobile and 17 desktop, installed Microsoft Edge through Playwright; output `tests/e2e/test-results/public-home-friendly-final/` |
| Controlled public journey | Ten child-read failures/recovery, preserved Home and usable schedule during news failure, failed matches versus empty schedule, scheduled-to-live polling with browser clock, stale refresh warning, access revocation, shared medal ranks, directory paging/filter resets, news category selection, share URL/focus and Home → Schedule → Match → Schedule |
| Accessibility and layout | Axe audits PASS for rich Home and directory in both projects; exercised Home links/buttons ≥44px and no horizontal overflow |
| Screenshots | Mobile and desktop Home captures under ignored `tests/e2e/test-results/public-home-friendly-screenshots/`; no Figma comparison claim |
| Real-transport production build | Compilation, lint/type validation and static generation PASS; standalone packaging BLOCKED by Windows symlink `EPERM` under `.next/public-home-production/standalone`; overall build command exits unsuccessfully |

Evidence uses controlled API responses and does not establish live backend/DB interoperability, physical-device coverage, measured task success or the 4G load-time acceptance criterion. Those release gates remain open.

### 14.6 Root public directory usability — 2026-12-23

The user explicitly requested improving the root homepage `/` after reviewing the event-directory journey. The directory now reads search, status and page from URL parameters. Search changes replace the current history entry with a 250ms request debounce; filter and page changes add history entries. Back, forward and reload restore the selected view. Search/status changes reset pagination and a shared URL beyond the final page is corrected to an available page. Reset clears all three parameters together.

Directory cards distinguish entering the event homepage from direct Schedule and Results links, with sibling links rather than nested anchors. A sole event spans the results width with a larger desktop identity panel. The mobile staff action includes visible text. Filter labels use “งานปัจจุบัน” and “ดูย้อนหลัง”, with counts from the verified existing public-directory response; this does not infer that a match is live. Archived-empty, current-empty and search-empty messages are distinct. Error/loading counts do not imply a successful zero result, API errors use recovery copy and successful result counts are announced accessibly. Mock directory counts are computed only from authorized synthetic public events.

| Check | Result |
|---|---|
| Frontend lint, TypeScript, changed-source formatting and diff whitespace | PASS |
| `public-journey-regressions.spec.ts` | PASS **44/44**, 22 mobile + 22 desktop, Microsoft Edge through Playwright; `tests/e2e/test-results/public-directory-final/` |
| New directory coverage | URL state across reload, event entry and Back/Forward; direct Schedule/Results and return; counts, archive/search empty states and reset; invalid-page recovery; API error announcements without a zero count; single/multiple cards, long title, staff label and axe checks |
| Responsive geometry | No horizontal overflow and visible targets ≥44px at 360, 390, 430, 768, 1280 and 1440px |
| Visual inspection | Featured-card mobile/desktop captures inspected under ignored `tests/e2e/test-results/public-directory-friendly/` |
| Real API smoke | The local preview at `http://localhost:3102/` successfully read the existing directory and rendered the current event and counts; broader automated evidence uses controlled responses |
| Production build | Compilation, lint/types and static generation PASS; standalone packaging remains BLOCKED by Windows symlink `EPERM` under `.next/public-directory-production/standalone`; complete build exits unsuccessfully |

The original `localhost:3000` listener belongs to Docker Desktop. Docker CLI access to the engine is denied in this session, so its container was not rebuilt or replaced. A separate development preview runs on port 3102. Figma MCP/document sessions were unavailable; the user-authorized presentation changes reuse existing components and are not a Figma parity sign-off. No backend, database, dependencies or infrastructure configuration was changed.

### BRAND-01 Platform logo assets

- Verified all 60 lossless WebPs against the supplied PNG masters. Checks covered
  intrinsic dimensions, cropped alpha, neutral colors, and the absence of lime
  pixels in the blue, purple, and orange variants. Repeat generation produced
  the same files, and the original and compatibility PNGs matched the checkpoint.
- Microsoft Edge covered the preview, missing-image fallbacks, and the personal
  workspace, account, and Team Manager headers after Mock sign-in at 390, 768,
  and 1440 px in light and dark modes. The Team Manager check also rendered an
  existing faculty crest.
- Web ESLint, TypeScript, and the Linux Docker production build passed.
  The production image served the new and legacy assets and returned 404 for
  the development preview.

### DEV-01 Real Team Manager

**Scope.** The Real route resolved to a standalone theme preview. It now mounts
the existing Team Workspace with the same responsive navigation and Light/Dark
controls. Active memberships supply the team IDs for selection and the guarded
event settings supply the saved theme. The workspace shows team identity,
competition summaries, the Match Center and match detail, sports and divisions,
supported standings, official placements, and medals. It uses the existing
session gate and shows loading, empty, error, retry, and unavailable states.

| Workspace data | Verified backend reads |
|---|---|
| Event, assigned teams, read-only theme | Bearer-authenticated `GET /users/me/memberships` and `GET /e/:slug/settings` |
| Match Center and team metadata | Published `GET /public/e/:slug/matches?teamId=…`, `/teams`, `/venues`, `/sports`, and `/divisions/:divisionId/entries` |
| Competition results | Published `/divisions/:divisionId/standings` for round-robin and group-knockout, `/divisions/:divisionId/placements`, and `/medals` |

| Verification | Result |
|---|---|
| `team-manager-real.spec.ts`, Edge, Real Mode on port 3001 | PASS 1/1 against the existing PostgreSQL seed. Verified assigned identity, dashboard counts, a completed match score with opponent and venue, sports, entries, standings, medals, read-only theme, refresh, 390/768/1440 px, and dark mode. An unassigned team's protected athlete read returned 403. An unknown event was rejected. Controlled HTTP 503 and expired refresh responses verified retry and session gating. No tenant match calls were issued. |
| `fe-04.spec.ts`, `fe-08.spec.ts`, `auth-service-integration.spec.ts`, `scorekeeper-service-integration.spec.ts` | PASS 60/60. Includes Mock Team Manager and second-team selection, authentication, Personal Workspace, and controlled Scorekeeper transport. Updated stale exact-label selectors and the Mock preview projection allowlist. |
| `tenant-context.guards.spec.ts` | PASS 9/9, including event role, team scope, and tenant guards. |
| Real neighboring routes on port 3001 | Public event rendered. Seeded Event Admin and Scorekeeper signed in through Personal Workspace and loaded their backend reads. |
| Web lint, TypeScript, Real production build | Passed. Production build used the Compose upstream configuration. |
| Mock Public Web `fe-02.spec.ts` | FAIL 5/5 on both this branch and the unchanged `origin/dev/frontend` baseline at the same assertions. Evidence is in `test-results/dev01-regression` and `test-results/dev01-baseline-warm`. |

**Remaining limits.** The single seeded event and single active Team Manager
assignment prevent live verification against a second existing event or with a
second assigned team. Athlete and roster writes are outside the approved Phase 1
frontend scope in the FE and UX specifications. The Team Manager athlete and
entry-roster APIs exist, but private entry discovery is Event Admin-only.
Private competition parity requires approved team-scoped reads for team metadata,
entries/divisions and matches. The current tenant match list and detail checks
are event-role based and return OBS overlay tokens, so this workspace uses the
published competition endpoints. Private or unpublished events can still show
authenticated team identity and the saved theme. No schema, authorization policy,
or shared API contract change was required for the published-event integration.

**Security review and backend handoff for Phoom.** Source review confirmed the
following paths on `origin/develop` (`acf58b5`) and `origin/dev/frontend`
(`dcce8e8`). SRS `PERM-OBS-01` and `DEC-BIZ-012` reserve token management for
Event Admins and grant the OBS crew read-only overlay access. Team Manager and
Scorekeeper memberships do not grant OBS token access. A token holder can read
and subscribe to a match's live overlay without signing in, including
provisional scores and match metadata for private active or archived events.

| Confirmed disclosure path | Source behavior |
|---|---|
| `GET /e/:slug/matches` and `GET /e/:slug/matches/:matchId` | Both handlers admit Team Managers and Scorekeepers. The service serializes `obsOverlayToken` under the event role check without a separate OBS permission check. |
| `PATCH /e/:slug/matches/:matchId/score` and `POST /e/:slug/matches/:matchId/submit` | Scorekeeper responses include the token-bearing match. The same response is stored and returned on idempotent replay. |
| `POST /e/:slug/matches/:matchId/score/sync-batch` | The nested `latestMatch` can carry the token from a score operation or from the fallback tenant detail read. |
| Live score, match status, and result verification broadcasts | `RealtimePublisherService` uses the token to select the OBS room and then emits the same token-bearing payload to the event and match rooms. Ordinary subscribers, including public subscribers where permitted, can receive it. |

**Proposed remediation, pending Phoom's approval.**

1. Gate credential disclosure server-side using the approved OBS permissions.
   Preserve Event Admin management and existing score and match behavior. Apply
   the response filter to fresh and replayed scoring responses and nested batch
   results. Keep credentials out of newly stored score replay bodies.
2. Keep the OBS token internal to realtime routing and omit it from emitted
   payloads. Preserve read-only overlay subscriptions and score updates.
3. Decide explicitly whether to retain the existing Super Admin rotation
   override. Removing it changes authorization policy and requires Phoom's
   approval. Review affected events for prior exposure and coordinate rotation
   and OBS source updates after the fix. Production rotation requires separate
   approval.

**Backend acceptance criteria.**

- Team Managers and Scorekeepers receive no OBS credential in tenant list or
  detail responses. Scorekeeper save, submit, replay of a previously stored
  response, and batch success and fallback responses omit credentials.
- Public match and bracket responses and realtime score, status, and verification
  events contain no OBS credentials. Include a public event subscriber in
  realtime coverage.
- Authorized Event Admin management and credential delivery remain functional.
  Assert the approved Super Admin behavior. OBS clients can read and receive
  live updates for the intended match. A local rotation test verifies that
  the old credential and its subscription are revoked.
- Private event and cross-tenant checks preserve existing authorization.
  Existing match and scorekeeper operations still work. Run focused match,
  realtime, and tenant security tests plus backend lint, typecheck, and build.
  Use local test accounts and report credential presence or absence without
  logging token values.

**Decision.** NO-GO for merge pending backend remediation. The published-event
read-only workspace remains conditionally accepted and uses published HTTP reads
that omit the token. Private competition data, athlete and roster mutations,
live multi-team switching, and isolation against a second seeded event remain
deferred.

### DEV-02 School Sports seed and Mock parity

DEV-02 starts at `2d192c9`. The remote-tracking reflog records that
`dev/frontend` advanced to that commit by push, and its first-parent history
contains DEV-01. This is the approved local DEV-02 baseline. The DEV-01 OBS
token disclosure remains a separate merge and deployment blocker.

The School Sports fixture uses one deterministic source under
`packages/database/prisma/`. The opt-in Prisma path inserts a separate tenant,
and the offline generator projects the same source into Mock data and standings.
The Mock standings are the initial fixture snapshot. Generated data contains no
real credentials or OBS tokens. The runtime uses the selected transport.
See the [development guide](../development/VERSPORT_DEV_ENV_GUIDE.md#dev-02-school-sports-fixture)
for seed commands, asset upload, and account usage.

| Verification | Result |
|---|---|
| Local database identity | The public API on port 4000 and the Real proxy on port 3001 returned the same university event ID as PostgreSQL. The API connected to `postgres:5432/versport` on `versport_default`. The active `versport_postgres_data` cluster differs from ENV-03, which uses `versport-local_postgres_dev_data`. Ran the opt-in seed against the verified active cluster through the local migrate image. |
| Real data and public UI | School directory, home, teams, schedule, results, and medals loaded. PostgreSQL contains 4 teams, 4 venues, 4 sports, 7 divisions, 64 athletes, 28 entries, 28 matches (14 finished, 1 live, 13 scheduled), 12 placements, 2 announcements, and 5 memberships. Public cover and four team logos returned 200. |
| Rerun and edit preservation | A School Event Admin description update persisted through a new request and a reseed. Restored the original description. Verified unchanged entity counts in both events, including 44 university athletes and 13 university matches. |
| Real role and tenant checks | Event Admin, Scorekeeper, and single-team Team Manager loaded their assigned workspace. The school-only manager switched between Blue and Green in-session. An unassigned school team's protected athlete read returned 403, and the existing university event settings were denied. Session restore after hard reload returned 403 because the active API's allowed origins omit port 3001. Switching across reload remains unverified. |
| Mock and parity | The school event opens offline with API routes blocked. Verified Mock standings and second-team selection, and compared live Real and Mock event metadata, teams and logo bytes, sports, divisions, entries, venues, fixtures and scores, standings, placements, medals, and announcements. |
| Seed validation | Prisma schema validation passed via the direct CLI on Windows, the seed entry compiled, and regenerating the Mock fixture produced identical bytes. |
| Focused regressions | PASS 63/63 in the final Playwright run covering School Sports parity and Mock, FE-04, FE-08, Auth service integration, and Scorekeeper service integration. Tenant guards passed 9/9. |
| Web checks | Lint, TypeScript, and the standalone Real production build passed. The compiled Real JavaScript contained no generated School Sports fixture markers. |

**Decision.** CONDITIONAL GO for local DEV-02 use. No schema, backend API,
authorization policy, or DEV-01 security remediation is included. Management
outside the approved Team Manager scope remains deferred.

<a id="prelaunch-competition"></a>

### ผลทดสอบก่อนเปิดใช้งาน วันที่ 28 ธันวาคม 2569

ทดสอบบน branch `fix/prelaunch-private-events-obs-access` ที่แยกจาก `develop` ณ `eef1798` บันทึกนี้อัปเดตประเด็นการอ่านแมตช์ของ Scorekeeper ใน BL-05 และการเปิดเผย OBS Token กับ Private Event ใน DEV-01 ผลเดิมด้านบนเป็นประวัติของรุ่นก่อนแก้ไข

**สถานะ** ผ่านการทดสอบทางเทคนิคในเครื่อง ยังไม่ได้ deploy หรือรับรองการใช้งานจริงร่วมกับผู้ใช้

| จุดตรวจ | ผลที่ยืนยันได้ |
|---|---|
| Scorekeeper | API จำกัดรายการและรายละเอียดแมตช์ตามกีฬาที่ได้รับมอบหมาย การระบุตัวกรองเองไม่ขยายสิทธิ์ หลังถอนกีฬาแล้วรายการว่าง รายละเอียดคืน 404 และการขอผลบันทึกเดิมซ้ำคืน 403 |
| Team Manager | เข้าถึงทีมที่ได้รับมอบหมาย รวมคู่แข่งในแมตช์เดียวกัน รุ่น สนาม รายการสมัคร ผล อันดับและเหรียญของทีม การขอพื้นที่ของอีกทีมคืน 403 |
| งานส่วนตัว | เว็บอ่าน `GET /api/v1/e/:slug/competition/scorekeeper` และ `GET /api/v1/e/:slug/competition/teams/:teamId` ด้วยบัญชีที่มีสิทธิ์ ทั้งสองบทบาทโหลดหน้าใหม่ได้โดยไม่เรียกข้อมูลสาธารณะของงานนั้น ผู้ชมทั่วไปเปิดแมตช์ไม่ได้ และแคชตารางคะแนนของงานหนึ่งไม่ให้ข้อมูลผ่าน slug อีกงาน |
| OBS | ไม่พบ Token ในรายการหรือรายละเอียดที่ส่งให้ผู้บันทึกคะแนนและผู้จัดการทีม รวมถึงผลบันทึก ส่งผล เรียกซ้ำ ข้อมูลซ้อนใน batch และข้อความสดที่ผู้ชมรับ ระบบตัดการเชื่อมต่อเดิมหลังหมุน Token และปฏิเสธ Token เก่าทั้ง HTTP และ WebSocket |
| การเผยแพร่ผล | Super Admin สร้างงานและกำหนด Event Admin ผู้จัดสร้างกีฬา สนาม ทีม และแมตช์ จากนั้นมอบหมายสิทธิ์ บันทึกคะแนนระหว่างงานส่วนตัว เปิดเผยงาน ส่งผล ตรวจผล และประกาศผลทางการได้ ผู้ชมอ่านผลที่เผยแพร่ได้ เมื่อปิดการเผยแพร่ระบบตัดผู้ชมที่เชื่อมต่อทั้งระดับงานและแมตช์ |

#### หลักฐานและวิธีทดสอบซ้ำ

- ใช้ PostgreSQL 16 ที่ลง migration และ seed ของโครงการในฐานข้อมูลทดสอบแยก ใช้ Redis 7, API ของ branch นี้ และเว็บ standalone โหมด Real ผ่าน reverse proxy ในเครื่อง
- [ชุดทดสอบ API และ WebSocket](../../../tests/verification/private-competition.mjs) ใช้บัญชีตัวอย่างของสี่บทบาทและผู้ชมแบบไม่เข้าสู่ระบบ รวมการสมัครรับข้อมูล OBS สร้างงานใหม่ทุกครั้งและเปลี่ยนสถานะการเผยแพร่เฉพาะงานทดสอบนั้น ตั้ง `API_BASE_URL` เป็น HTTP loopback ของ API และใช้ `SEED_ADMIN_PASSWORD` กับ `SEED_STAFF_PASSWORD` ของฐานทดสอบผ่าน environment จากนั้นรัน `ALLOW_LOCAL_COMPETITION_TEST=1 node tests/verification/private-competition.mjs` ในโฟลเดอร์หลัก
- [ชุดทดสอบเว็บงานส่วนตัว](../../../tests/e2e/specs/private-competition-real.spec.ts) ใช้ `PRIVATE_COMPETITION_SLUG` จากผลรันขั้นก่อนหน้าและ `PRIVATE_COMPETITION_WEB_URL` ของเว็บโหมด Real พร้อม `SEED_STAFF_PASSWORD` แล้วรัน `pnpm --filter @versport/e2e test private-competition-real.spec.ts` ตรวจว่าทั้ง 4 กรณีทำงานจริง หากขาดค่าตั้งต้น Playwright จะข้ามชุดนี้
- Jest ฝั่ง API ผ่าน 148/148 ใน 26 ชุด รวมการตอบกลับที่จัดเก็บไว้ก่อนแก้ การมอบหมายหลายบทบาท และการปกปิด URL ของ OBS ทั้ง API และเว็บผ่าน lint, typecheck และ build เว็บใช้โฟลเดอร์ build แยกเนื่องจาก Next.js อ่านไฟล์เก่าใน `.next/standalone` ไม่ได้
- Playwright ผ่าน 62/62 บน Brave โดยจำลองจอมือถือและเดสก์ท็อป มี 4 กรณีงานส่วนตัวและ 2 กรณี Team Manager งานสาธารณะที่เชื่อม API จริงในเครื่อง อีก 56 กรณีทดสอบบริการและหน้าจอ Scorekeeper ด้วยข้อมูลตอบกลับที่ควบคุมได้
- หน้า Team Manager รุ่นปัจจุบันใช้ตัวอย่างธีมแบบอ่านอย่างเดียว ชุดทดสอบตรวจการเปลี่ยนขนาดตัวอย่าง ไม่มีการยืนยันปุ่มสลับโหมดมืดแบบเดิม การทดสอบนี้ยังไม่ครอบคลุมมือถือจริง, Caddy ของระบบปลายทาง, Sentry ภายนอก หรือ OBS Studio ที่ใช้ถ่ายทอดจริง

#### รายการตรวจรับร่วมบนระบบปลายทาง

บันทึก URL สภาพแวดล้อม รุ่นที่ติดตั้ง วันเวลา ผู้ตรวจแต่ละบทบาท ผลที่พบ และลิงก์หลักฐานที่ปิดบังข้อมูลลับแล้ว ห้ามแนบ URL ของ Browser Source หรือ Token ลงในรายงาน

| ผู้ตรวจ | ขั้นตอนที่ต้องยืนยันร่วมกัน | ผล / ผู้ลงนาม / หลักฐาน |
|---|---|---|
| Super Admin | สร้างงานส่วนตัว แต่งตั้งผู้จัด เปิดใช้งาน และยืนยันขอบเขตสิทธิ์หมุน Token ที่คงไว้ตามระบบเดิม | รอตรวจรับ |
| Event Admin | ตั้งกีฬา รุ่น สนาม ทีม ตารางแข่ง มอบหมายและถอนสิทธิ์ ตรวจคะแนนที่ส่งมาและประกาศผล | รอตรวจรับ |
| Scorekeeper | เปิดงานบนมือถือ บันทึก ส่งผล ตรวจผลหลังโหลดใหม่ และยืนยันว่าข้ามกีฬาไม่ได้ | รอตรวจรับ |
| Team Manager | ตรวจรายการสมัคร คู่แข่ง สนาม ผล และอันดับ สลับทีมที่ได้รับมอบหมายและทดสอบการปฏิเสธทีมอื่น | รอตรวจรับ |
| ผู้ควบคุม OBS | รับลิงก์ผ่านช่องทางที่ปลอดภัย ตรวจคะแนนสด หมุน Token ของแมตช์ทดสอบและยืนยันว่าลิงก์เดิมใช้ไม่ได้ | รอตรวจรับ |
| ผู้ชมทั่วไป | ค้นหาและแชร์ผลทางการได้เฉพาะเมื่อเปิดเผยงาน ตรวจว่าหลังปิดการเผยแพร่ลิงก์และการรับข้อมูลสดเดิมหยุดทำงาน | รอตรวจรับ |
| QA และผู้ดูแลระบบ | ตรวจการแยกงานผ่าน HTTP และ WebSocket ตรวจ log ของ proxy และระบบติดตามข้อผิดพลาด รวมถึงทดสอบซ้ำหลังติดตั้งครบทุก instance | รอตรวจรับ |

ก่อนเปิดจริง ให้ผู้ดูแลทบทวนแมตช์ที่อาจเคยเปิดเผย Token และประสานการหมุน Token พร้อมปรับ Browser Source เมื่อได้รับอนุมัติ การเปลี่ยนชื่อห้อง OBS ใช้ค่าที่ผ่านการแฮชแล้ว จึงควรติดตั้ง API ทุก instance ให้ครบและเชื่อมต่อ OBS ใหม่ก่อนตรวจรับ การแก้โค้ดไม่เพิกถอน Token ที่ใช้อยู่ใน production โดยอัตโนมัติ

<a id="event-experience"></a>

### ผลทดสอบฟีเจอร์วันแข่งขัน วันที่ 29 ธันวาคม 2569

ทดสอบ branch `feat/live-offline-and-event-experience` บนฐาน `1dc58f7` ด้วยเว็บ production build ใน Real Mode และ Nest API บนเครื่องเดียวกัน ใช้ฐานข้อมูล PostgreSQL และ Redis แยกสำหรับทดสอบ พร้อมตัวกลาง HTTP และ WebSocket บน localhost

| ฟีเจอร์ | การเชื่อมต่อและผลที่ตรวจได้ | ขอบเขตที่ยังต้องยืนยัน |
|---|---|---|
| Live Score | REAL_API ผ่าน Socket.IO ห้องงานสาธารณะ รองรับเชื่อมต่อใหม่และข้ามข้อมูลเวอร์ชันเก่า ในการทดสอบหนึ่งรอบใช้เวลา 214 มิลลิวินาทีตั้งแต่เปิดเครือข่ายจนผู้ชมเห็นคะแนนหลังซิงค์ 2 รายการ | วัดซ้ำภายใต้โหลดจริงและเครือข่ายสนามก่อนรับรองเป้าหมาย 1 วินาที เมื่อเชื่อมต่อสดไม่ได้ เว็บจะอ่านซ้ำทุก 10 วินาที |
| Offline Score | REAL_API บันทึกหรือส่งผลจากแมตช์ที่เปิดไว้ เก็บคิว IndexedDB แยกตามสมาชิก งาน และแมตช์ สูงสุด 50 รายการต่อแมตช์ อายุ 24 ชั่วโมง ซิงค์ตามลำดับเมื่อกลับมาออนไลน์ในแมตช์เดิม หยุดให้เทียบคะแนนเมื่อขัดแย้งหรือไม่ทราบผล | เปิดแมตช์ครั้งแรกและยืนยันสิทธิ์ผ่านเครือข่าย หากปิดหน้าให้กลับเข้าด้วยบัญชีเดิมก่อนหมดอายุ ทดสอบการปิดหน้าและแยกสมาชิกด้วยข้อมูลควบคุมแล้ว |
| QR Check-in | REAL_API อ่าน QR จริงจากภาพกล้องจำลอง ตรวจการหยุดกล้องและการยืนยันด้วยผู้ใช้ก่อนเช็กชื่อ การวางรหัสและเช็กชื่อด้วยมือยังผ่าน | ทดสอบกล้องหลังและการอนุญาตบนมือถือจริงผ่าน HTTPS |
| OBS Overlay | REAL_API ช่องเฉพาะ OBS แสดงผลชั่วคราวและล้างคะแนนเมื่อหมุนโทเคน วัดจากการเริ่มส่งคะแนนถึง Browser Source ในเบราว์เซอร์ได้ 46 และ 97 มิลลิวินาทีในสองรอบ | ทดสอบ OBS Studio และ reverse proxy ปลายทาง หลีกเลี่ยงการบันทึกลิงก์หรือโทเคนลงในหลักฐาน |
| ตรวจเกียรติบัตร | REAL_API หน้าเว็บอ่านข้อมูลจาก API ภายในแบบไม่แคช ทดสอบรหัสถูกต้อง เพิกถอน และไม่พบด้วยผลตอบกลับที่ควบคุม ตรวจว่าไม่ส่งรหัสนักศึกษาไปหน้าเว็บ | สแกน QR จาก PDF ที่ออกจริงและทวนผลหลังเพิกถอน |
| PWA | Serwist เก็บไฟล์คงที่และหน้าสำรองออฟไลน์ ตรวจ Cache Storage แล้วไม่พบข้อมูล API หน้าแมตช์ส่วนตัว ลิงก์ OBS หรือผลตรวจเกียรติบัตร | ตรวจการติดตั้งและอัปเดตบนอุปกรณ์จริง |
| Web Push และ LINE | REAL_API เลือกทีมและหัวข้อ สมัครและยกเลิกเฉพาะงานได้ ทดสอบ LINE ด้วยรหัสทดสอบผ่าน API จริงในเครื่อง ทดสอบ Push ด้วยเบราว์เซอร์และ API จำลอง | ตั้งค่า VAPID_PUBLIC_KEY ฝั่งเว็บให้ตรงกับ Worker และตั้งค่า LINE OA ผู้สมัครใช้ LINE User ID ของช่องทางนั้น ตรวจการนำส่งจริงทั้งสองช่องทาง |
| Fan Mode | ใช้ข้อมูลสาธารณะจาก REAL_API บันทึกเฉพาะรหัสทีมโปรดแยกตามงานในเบราว์เซอร์ ปักหมุดแมตช์สดหรือถัดไปให้โดยอัตโนมัติ ทดสอบหลังโหลดใหม่ | การตั้งค่าใช้เฉพาะเบราว์เซอร์ที่เลือกทีม |
| Team Manager | REAL_API ทดสอบเปิดผลและรายชื่อตามรุ่นในงานส่วนตัวหลังเข้าสู่ระบบและโหลดใหม่ ไม่พบการเรียกข้อมูลการแข่งขันผ่าน API สาธารณะ | ตรวจรับร่วมตามตารางบทบาทด้านบน |

เว็บผ่าน lint, typecheck, production build และการตรวจรูปแบบไฟล์ที่แก้ไข Playwright บน Brave จำลองหน้าจอ Pixel 7 และเดสก์ท็อป ผ่านรวม 170 กรณี จากการรัน 168 กรณีแรกผ่าน 162 กรณี อีก 6 กรณีเบราว์เซอร์ปิดระหว่างรันและผ่านเมื่อรันซ้ำทีละกรณี จากนั้นเพิ่มการทดสอบกู้คิวเมื่อปิดหน้าอีก 2 กรณีและผ่านทั้งคู่

ชุดทดสอบอยู่ใน `tests/e2e/specs` ครอบคลุม `athletes-journey`, `production-pwa`, `public-journey-regressions`, `scorekeeper-real-ui`, `scorekeeper-reference-ui`, `scorekeeper-service-integration`, `private-competition-real` และ `team-manager-real` กำหนด `PWA_REAL_BASE_URL` ให้ชี้ไปยัง production build ที่เปิดใช้ Service Worker เพื่อรันกรณีออฟไลน์

ยังไม่มีผลเทียบกับ Figma MCP หรือผลตรวจรับร่วมบนระบบปลายทาง

<a id="event-acceptance"></a>

### ผลตรวจรับ 13 ระบบ วันที่ 29 ธันวาคม 2569

**ยังไม่ผ่านการตรวจรับรวม** ผ่านตามกรณีที่ทดสอบ 12 กลุ่ม อีก 1 กลุ่มผ่านเฉพาะ Audit Log ส่วนรายงานแพลตฟอร์มแสดงยอดเป็นศูนย์ทั้งหน้าเว็บ API และ CSV

ทดสอบบนสาขา `test/end-to-end-acceptance` จาก `23b01dc` ด้วยข้อมูลสมมติในเครื่องแยกจากฐานข้อมูลใช้งาน ใช้ Next.js production build, NestJS, Worker, PostgreSQL 16 ที่เปิด RLS, Redis 7 และ MinIO จริง ผ่านพร็อกซีในเครื่อง ใช้ Playwright กับ Brave บนเดสก์ท็อปและจำลอง Pixel 7 หลักฐานรวมการเรียก API และการตรวจหน้าจอเฉพาะขั้นตอนที่ระบุ ยังไม่ได้ตรวจทุกปุ่มบนอุปกรณ์จริงหรือให้เจ้าของบทบาทลงนามรับรองในระบบปลายทาง

| กลุ่ม | ผล | หลักฐานจากการรัน |
|---|---|---|
| 1. เข้าสู่ระบบและบัญชี | ผ่าน | เข้าระบบด้วย 4 บทบาท เปลี่ยนชื่อบัญชีผ่าน API อ่านกลับและคืนค่าเดิม |
| 2. Super Admin และงานกีฬา | ผ่าน | สร้างงานส่วนตัว กำหนดผู้ดูแล เปิดใช้งาน ผู้ชมได้รับ 404 ก่อนเผยแพร่ และระบบปฏิเสธ Event Admin ที่ขออ่านรายงานแพลตฟอร์มด้วย 403 |
| 3. Event Admin และ Theme Studio | ผ่าน | ล็อกอินหน้าเว็บ บันทึกสีหลัก ตรวจค่าใน API การตั้งค่าและ API สาธารณะหลังเผยแพร่ |
| 4. กีฬาและทักษะวิชาการ | ผ่าน | สมัครฟุตบอลแบบทีมและวิชาการแบบบุคคล รับรองคะแนน 98.125 และ 81.25 ได้อันดับ 1 และ 2 ตามลำดับ ผู้บันทึกคะแนนที่รับผิดชอบเฉพาะฟุตบอลได้รับ 404 เมื่อขออ่านแมตช์วิชาการ |
| 5. ทีม นักกีฬา และ Digital E-ID | ผ่าน | สร้าง 4 ทีม ยืนยันนักกีฬา 2 คน จัดรายชื่อ ตรวจ QR ของ E-ID ผ่าน API เช็กชื่อซ้ำได้ 409 ยอดเช็กชื่อยังเป็น 1 |
| 6. สนามและตาราง | ผ่าน | สร้างสนาม กำหนดสนามประจำกีฬา ตรวจรหัสสนามและเวลาเริ่มจากตารางที่บันทึก ตรวจ QR สนามผ่าน API |
| 7. จัดสายและสร้างตารางอัตโนมัติ | ผ่าน | ตรวจตัวอย่างและบันทึกแบบพบกันหมด 2 ทีมกับแพ้คัดออก 4 ทีม ตรวจสายสาธารณะและผู้ชนะรอบรองทั้งสองทีมเลื่อนเข้าชิง |
| 8. คะแนนและรับรองผล | ผ่าน | บันทึก 3–1 ส่งคำขอซ้ำแล้วเวอร์ชันคงเดิม ส่งผล ตรวจสอบ และประกาศผลทางการหลังปิดคำร้อง |
| 9. อันดับและเหรียญ | ผ่าน | ทีมชนะขึ้นอันดับ 1 ตาม API บันทึกทองและเงิน ตรวจตารางเหรียญสาธารณะและชื่อทีมบนหน้าเว็บ |
| 10. ข่าวและสื่อ | ผ่าน | ข่าวร่างได้ 404 หลังเผยแพร่อ่านได้จาก API และหน้าเว็บ อัปโหลด PNG 7,479 ไบต์ ผ่าน Worker ได้ WebP 2,952 ไบต์ |
| 11. คำร้องคัดค้าน | ผ่าน | ผู้จัดการทีมยื่นคำร้อง ระบบกันการประกาศผลด้วย 409 จนผู้ดูแลรับพิจารณาและยกคำร้องพร้อมเหตุผล สถานะกลับเป็น verified |
| 12. เกียรติบัตรและการส่งออกรายงาน | ผ่าน | ออกซ้ำไม่เพิ่มจำนวน ผู้จัดการทีมดาวน์โหลด PDF หน้าเว็บแสดง VALID แล้วเปลี่ยนเป็น REVOKED หลังเพิกถอน คำขอดาวน์โหลดใหม่ได้รับ 410 เปิดอ่านรายงานประจำงานทั้ง PDF และ XLSX และตรวจสถานะฉบับร่าง |
| 13. Audit Log และรายงานแพลตฟอร์ม | ไม่ผ่าน | อ่านบันทึกระดับแพลตฟอร์มได้ บันทึกระดับงานมีเฉพาะงานเป้าหมายและพบรายการคำร้อง ส่วนยอดสรุปรายงานผิดตามตารางด้านล่าง |

#### ข้อบกพร่องที่ต้องแก้ก่อนตรวจรับรายงานแพลตฟอร์ม

ตรวจทันทีหลังรับรองผลลีกและก่อนเพิ่มแมตช์วิชาการหรือรับรองผลรอบรองชนะเลิศ ค้นหาแถวของงานใหม่ด้วย slug ใน `/super-admin/reports` และเทียบ event ID ใน `GET /api/v1/admin/reports/overview` กับ `POST /api/v1/admin/reports/export` รูปแบบ CSV

| ข้อมูลของงานเดียวกัน | ทีม | นักกีฬา | แมตช์ | ผลทางการ | ความคืบหน้า |
|---|---:|---:|---:|---:|---:|
| ข้อมูลที่สร้างและนับได้ในขอบเขตงาน | 4 | 2 | 4 | 1 | 25% |
| หน้าเว็บ Super Admin, API และ CSV | 0 | 0 | 0 | 0 | 0% |

ตรวจด้วยบัญชีฐานข้อมูลของแอปในธุรกรรมอ่านอย่างเดียว เมื่อไม่มี `app.current_event_id` จะนับข้อมูลภายใต้ RLS ได้ศูนย์ เมื่อกำหนดรหัสงานภายในธุรกรรมเดิมจะนับได้ตรงกับข้อมูลทดสอบ ใน `apps/api/src/modules/events/services/platform-reports.service.ts` เมธอด `getOverviewReport` ใช้ `prisma.platform` นับข้อมูลลูกและจัดกลุ่มผลทางการโดยไม่ได้กำหนดขอบเขตงาน

เกณฑ์ตรวจซ้ำหลังแก้ Backend คือให้ยอดทั้งสามช่องทางตรงกันและตรงกับข้อมูลของแต่ละงาน ตรวจยอดรวมและตัวกรองข้ามหลายงานโดยยังเปิด RLS และยืนยันว่า Event Admin ยังคงได้รับ 403

#### หลักฐานและวิธีทดสอบซ้ำ

- `tests/e2e/specs/event-acceptance-real.spec.ts` รัน 2 รูปแบบหน้าจอ ไม่ผ่านทั้งคู่ที่ยอดรายงาน 3 ช่องทาง ใช้ soft assertions เพื่อให้ตรวจขั้นตอนถัดไปได้ครบและคงผลล้มเหลวไว้
- `tests/verification/p3-live-e2e-smoke.mjs` ผ่าน 9/9 หลังแก้ให้เลือกกีฬาประเภททีมที่เปิดใช้งาน ได้การส่งคะแนนผ่าน Socket.IO ใน 26 มิลลิวินาทีในการวัดครั้งนี้ ตรวจเพิ่มแยกจากสคริปต์โดยอ่าน QR จากภาพที่เรนเดอร์จาก PDF จริง เปิดลิงก์แล้วได้ HTTP 200 และ VALID
- `tests/verification/private-competition.mjs` ผ่าน 5 กลุ่ม ตามด้วย `private-competition-real.spec.ts` และ `team-manager-real.spec.ts` ผ่าน 6/6 รวมการโหลดหน้าใหม่และตรวจสิทธิ์
- `school-sports-seed.spec.ts` กรณี Seeded Real ผ่าน 1/1 หลังสร้าง[ชุดข้อมูล DEV-02](../development/VERSPORT_DEV_ENV_GUIDE.md#dev-02-school-sports-fixture) เปรียบเทียบ API สาธารณะกับข้อมูลอ้างอิง 4 กีฬา 7 รุ่น และ 28 แมตช์

เตรียมฐานข้อมูลทดสอบชั่วคราวที่ migrate และ seed แล้ว รันเว็บใน Real Mode ให้เข้าถึง API และ Worker ชุดเดียวกัน พร้อมที่เก็บไฟล์ในเครื่อง ตั้ง `SEED_ADMIN_PASSWORD` และ `SEED_STAFF_PASSWORD` ผ่านสภาพแวดล้อมให้ตรงกับบัญชีทดสอบ ใช้พอร์ตเว็บจริงของชุดทดสอบแทน 54101 และรันทีละ worker เพราะใช้บัญชีชุดเดียวกัน แต่ละรอบสร้างงานใหม่และเผยแพร่ข้อมูลสมมติ ห้ามใช้กับฐานข้อมูลใช้งานจริง

```sh
ALLOW_LOCAL_COMPETITION_TEST=1 ACCEPTANCE_WEB_URL=http://127.0.0.1:54101 \
  pnpm --filter @versport/e2e test --workers=1 event-acceptance-real.spec.ts
```
