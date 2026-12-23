# VERSPORT — Frontend Engineering Instructions

## Project context

Versport is a multi-tenant sports competition management platform.

The frontend is developed on `dev/frontend`, based on `develop`. Backend development is owned by another developer.

The B6 Figma design is a conditionally accepted working design baseline. D01–D10 are accepted in principle by the frontend owner. Joint technology and backend contract approvals remain pending.

## Sources of truth

Read and follow the actual files in the repository:

- `docs/SRS_BASELINE_v1.1.0/`
- `docs/documentation/design/VERSPORT_UX_SPEC_v0.2.0.md`
- `docs/documentation/design/VERSPORT_DESIGN_SYSTEM.md`
- `docs/documentation/frontend/VERSPORT_FE_SPEC.md`
- `docs/documentation/frontend/VERSPORT_FE_QA.md`

If the UX specification has been renamed, locate its current canonical filename.

Figma Design:

https://www.figma.com/design/rgZn6FF1zMgVDyNVvrBz8j/versport---Design-platform

MVP Prototype: node 29:278

Design System: node 0:1

Developer Handoff: node 101:632

Use Figma MCP to inspect the relevant screen, component, variables, assets and screenshot before implementing visual work.

Never redesign an approved screen without a documented reason.

## Scope and ownership

- Own `apps/web/` and frontend-specific tests.
- Read backend source, Prisma schemas, controllers, services and shared schemas to understand existing contracts.
- Do not modify `apps/api/`, `apps/worker/`, `packages/database/`, shared schemas, root infrastructure or SRS without explicit approval.
- Dependency and lockfile changes must be justified and reviewed.
- Never commit, push, merge or modify remote branches without explicit permission.

## Technology

Extend the existing monorepo and Next.js application.

Do not initialize a replacement application.

Use the installed stack and lockfile unless a separate dependency migration is explicitly approved. Node 24, Next 16, React 19 and Tailwind 4 are proposed candidates, not a frozen production baseline.

Use TypeScript strict mode, App Router, Tailwind, existing shared packages, TanStack Query, Zustand, React Hook Form and Zod as appropriate.

## Architecture

Follow FE Spec feature-based architecture.

- Keep route files thin.
- Reuse UI and domain components.
- Use semantic CSS variables.
- Keep server data in TanStack Query when client-side server-state management is needed.
- Use Zustand only for appropriate scoped client state.
- Never import the database package into the frontend.
- Do not implement a duplicate backend in Next.js.

## Backend integration

Inspect actual routes, DTOs, guards, services and OpenAPI evidence before calling an API.

Classify each feature as REAL_API, MOCK_ONLY, CONTRACT_PENDING or BLOCKED.

Connect only verified and approved backend contracts.

For missing APIs, implement typed frontend interfaces and isolated synthetic fixtures. Clearly identify provisional contracts.

Never invent working API endpoints or silently fall back to mock data after an API failure.

Mock authentication, private data and mutation success must never be exposed in production.

## Security and competition rules

Backend is the authority for authentication, RBAC, tenant authorization, scoring, official results, bracket advancement and placements.

Do not store tokens in localStorage.

Do not leak private data between events, teams, memberships or users.

Preserve separate match status and result status.

Do not implement client-side official result transitions, cascade resets or authorization.

Do not automatically retry uncertain score mutations.

## Design requirements

Implement the existing Versport design system:

- Five theme presets and ten light/dark modes.
- Dynamic event theme and isolated draft preview.
- Semantic tokens instead of hardcoded component colors.
- Noto Sans Thai, Barlow Condensed and Inter according to the design system.
- Mobile-first public and scorekeeper experiences.
- Responsive management layouts.
- Minimum interactive target of 44px; score controls target 64px.
- Accessible contrast, labels, focus and error states.
- Thai language and Buddhist Era date presentation; UTC/ISO contract values.

Support loading, empty, error, forbidden, readonly and relevant conflict states.

## Implementation workflow

Work in small vertical slices using UX screen IDs.

For every batch:

1. Inspect relevant specifications and source code.
2. Inspect Figma nodes and design tokens.
3. Confirm backend readiness and contract boundaries.
4. Implement the selected screens and reusable components.
5. Run relevant lint, typecheck, build and tests.
6. Compare the rendered UI against Figma.
7. Report changed files, test evidence, limitations and remaining gates.

Do not mark a feature complete merely because a page renders.

Track implementation and integration readiness separately. Do not activate Phase 2 or Phase 3 features before approval.

Reuse existing documentation and QA records instead of creating redundant specifications.
