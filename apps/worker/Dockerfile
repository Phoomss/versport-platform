# syntax=docker/dockerfile:1
# Note (Guardrail #1): NO Puppeteer / Chromium installed here — uses pdf-lib + sharp
# to stay well within 2 vCPU / 4 GB RAM target (NFR-07).
FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN apk add --no-cache openssl && corepack enable

FROM base AS builder
WORKDIR /app
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/worker/package.json apps/worker/
RUN pnpm install --frozen-lockfile || pnpm install

COPY packages/shared packages/shared
COPY packages/database packages/database
COPY apps/worker apps/worker
RUN pnpm --filter @versport/database db:generate
RUN pnpm turbo run build --filter=@versport/worker...

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app ./
CMD ["node", "apps/worker/dist/main.js"]
