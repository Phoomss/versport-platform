# syntax=docker/dockerfile:1
# Note (Guardrail #1): NO Puppeteer / Chromium installed here — uses pdf-lib + sharp
# to stay well within 2 vCPU / 4 GB RAM target (NFR-07).
# Multi-stage build — uses a minimal Alpine 3.21 + system Node 22 runtime and strips
# Prisma CLI/WASM/TypeScript peer-dep bloat from production node_modules.

FROM alpine:3.21 AS runtime
RUN apk add --no-cache nodejs openssl \
    && addgroup -g 1000 node \
    && adduser -u 1000 -G node -s /sbin/nologin -D node
WORKDIR /app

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

# Prod deps: clean production install + prune unused Prisma CLI/WASM bloat
FROM base AS prod-deps
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/worker/package.json apps/worker/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile --filter "@versport/worker..." --store-dir /pnpm/store
RUN --mount=type=bind,from=builder,source=/prisma-client,target=/tmp/prisma-client \
    PRISMA_PKG="$(realpath packages/database/node_modules/@prisma/client)" \
    && PRISMA_DOT="$(dirname "$(dirname "$PRISMA_PKG")")/.prisma" \
    && mkdir -p "$PRISMA_DOT" \
    && cp -r /tmp/prisma-client/. "$PRISMA_DOT/" \
    # Keep only the native Node library engine in .prisma/client (drop wasm/edge/d.ts)
    && rm -f "$PRISMA_DOT/client/"*.d.ts "$PRISMA_DOT/client/"*.wasm \
             "$PRISMA_DOT/client/edge.js" "$PRISMA_DOT/client/wasm.js" \
             "$PRISMA_DOT/client/"wasm-*.mjs "$PRISMA_DOT/client/query_engine_bg.js" \
             "$PRISMA_DOT/client/index-browser.js" \
    # Keep only native library runtime in @prisma/client/runtime (~58 MB of WASM dropped)
    && rm -rf "$PRISMA_PKG/generator-build" \
    && rm -f "$PRISMA_PKG/runtime/"*.wasm-base64.* \
             "$PRISMA_PKG/runtime/query_compiler_bg."* \
             "$PRISMA_PKG/runtime/query_engine_bg."* \
             "$PRISMA_PKG/runtime/edge"* \
             "$PRISMA_PKG/runtime/wasm-"* \
             "$PRISMA_PKG/runtime/binary."* \
             "$PRISMA_PKG/runtime/react-native."* \
             "$PRISMA_PKG/runtime/index-browser."* \
    # Remove Prisma CLI / TypeScript optional peer-dep tree (~135 MB not used at runtime)
    && rm -rf \
       /app/node_modules/.pnpm/prisma@* \
       /app/node_modules/.pnpm/@prisma+engines@* \
       /app/node_modules/.pnpm/@prisma+engines-version@* \
       /app/node_modules/.pnpm/@prisma+fetch-engine@* \
       /app/node_modules/.pnpm/@prisma+get-platform@* \
       /app/node_modules/.pnpm/@prisma+config@* \
       /app/node_modules/.pnpm/@prisma+debug@* \
       /app/node_modules/.pnpm/effect@* \
       /app/node_modules/.pnpm/fast-check@* \
       /app/node_modules/.pnpm/c12@* \
       /app/node_modules/.pnpm/jiti@* \
       /app/node_modules/.pnpm/typescript@* \
       /app/node_modules/.pnpm/@types+* \
       /app/node_modules/.cache \
       /app/node_modules/.pnpm/lock.yaml \
       /app/pnpm-lock.yaml \
    && rm -f \
       /app/node_modules/.pnpm/@prisma+client*/node_modules/prisma \
       /app/node_modules/.pnpm/@prisma+client*/node_modules/typescript \
       /app/node_modules/.pnpm/node_modules/prisma \
       /app/node_modules/.pnpm/node_modules/typescript \
       /app/node_modules/.pnpm/node_modules/.bin/prisma \
    # Remove source maps, type declarations, and docs from production node_modules
    && find /app/node_modules -type f \( \
         -name '*.map' -o -name '*.d.ts' -o -name '*.d.mts' -o -name '*.d.cts' \
         -o -name '*.tsbuildinfo' -o -iname 'README*' -o -iname 'CHANGELOG*' -o -iname 'HISTORY*' \
       \) -delete

FROM runtime AS runner
ENV NODE_ENV=production

# node_modules + package.json files (workspace symlinks preserved)
COPY --from=prod-deps --chown=node:node /app ./
COPY --from=builder --chown=node:node /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=node:node /app/packages/database/dist ./packages/database/dist
COPY --from=builder --chown=node:node /app/apps/worker/dist ./apps/worker/dist
COPY --from=builder --chown=node:node /app/apps/worker/assets ./apps/worker/assets

USER node
CMD ["node", "apps/worker/dist/main.js"]
