# syntax=docker/dockerfile:1
# Note (Guardrail #1): NO Puppeteer / Chromium installed here — uses pdf-lib + sharp
# to stay well within 2 vCPU / 4 GB RAM target (NFR-07).
# Multi-stage build — the final image ships only compiled output, assets and
# production node_modules (no TypeScript, Nest CLI, Turbo, Prisma CLI, pnpm).

FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV CI=true
RUN apk add --no-cache openssl && corepack enable
WORKDIR /app

FROM base AS builder
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/worker/package.json apps/worker/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store

COPY packages/shared packages/shared
COPY packages/database packages/database
COPY apps/worker apps/worker
RUN pnpm --filter @versport/database db:generate
RUN pnpm turbo run build --filter=@versport/worker...
# Runtime does not consume TypeScript declarations or source maps.
RUN find apps/worker/dist packages/shared/dist packages/database/dist -type f \
    \( -name '*.map' -o -name '*.d.ts' -o -name '*.tsbuildinfo' \) -delete

# Stash the generated Prisma client so the prod-deps stage can reuse it
RUN cp -r "$(realpath packages/database/node_modules/@prisma/client)/../../.prisma" /prisma-client

# Prod deps: clean install of production dependencies only (worker + workspace deps)
FROM base AS prod-deps
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/worker/package.json apps/worker/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile --filter "@versport/worker..." --store-dir /pnpm/store
# Mount the generated client instead of adding a temporary copy to an image layer.
RUN --mount=type=bind,from=builder,source=/prisma-client,target=/tmp/prisma-client \
    mkdir -p "$(realpath packages/database/node_modules/@prisma/client)/../../.prisma" \
    && cp -r /tmp/prisma-client/. "$(realpath packages/database/node_modules/@prisma/client)/../../.prisma/" \
    && find /app -type f \
    \( -name '*.js.map' -o -name '*.mjs.map' -o -name '*.cjs.map' -o -name '*.d.ts.map' \) -delete

FROM node:22-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production

# node_modules + package.json files (workspace symlinks preserved)
COPY --from=prod-deps --chown=node:node /app ./
COPY --from=builder --chown=node:node /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=node:node /app/packages/database/dist ./packages/database/dist
COPY --from=builder --chown=node:node /app/apps/worker/dist ./apps/worker/dist
COPY --from=builder --chown=node:node /app/apps/worker/assets ./apps/worker/assets

USER node
CMD ["node", "apps/worker/dist/main.js"]
