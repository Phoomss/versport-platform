# syntax=docker/dockerfile:1
# Multi-stage build — final `runner` and `migrate` images use a minimal
# Alpine 3.21 + system Node 22 runtime (no npm/yarn/corepack/headers) and strip
# Prisma CLI/WASM/TypeScript peer-dep bloat from production node_modules.

# ---------------------------------------------------------------------------
# Minimal Alpine + Node.js 22 runtime (shared base layer for runner & migrate)
# ---------------------------------------------------------------------------
FROM alpine:3.21 AS runtime
RUN apk add --no-cache nodejs openssl \
    && addgroup -g 1000 node \
    && adduser -u 1000 -G node -s /sbin/nologin -D node
WORKDIR /app

# ---------------------------------------------------------------------------
# Toolchain base for build stages (pnpm via corepack)
# ---------------------------------------------------------------------------
FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV CI=true
RUN apk add --no-cache openssl && corepack enable
WORKDIR /app

# ---------------------------------------------------------------------------
# Builder: full install + build + compiled seed script
# ---------------------------------------------------------------------------
FROM base AS builder
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/api/package.json apps/api/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store

COPY packages/shared packages/shared
COPY packages/database packages/database
COPY apps/api apps/api
RUN pnpm --filter @versport/database db:generate
RUN pnpm turbo run build --filter=@versport/api...
# Pre-compile seed.ts so the `migrate` image runs plain Node.js without tsx/esbuild/typescript.
RUN pnpm --filter @versport/database exec tsc \
    --target ES2022 --module NodeNext --moduleResolution NodeNext \
    --esModuleInterop --skipLibCheck --declaration false --declarationMap false --sourceMap false \
    --rootDir . --outDir dist/seed prisma/seed.ts
# Runtime does not consume TypeScript declarations or source maps.
RUN find apps/api/dist packages/shared/dist packages/database/dist -type f \
    \( -name '*.map' -o -name '*.d.ts' -o -name '*.tsbuildinfo' \) -delete

# Stash the generated Prisma client so prod-deps and migrate-deps can reuse it
RUN cp -r "$(realpath packages/database/node_modules/@prisma/client)/../../.prisma" /prisma-client

# ---------------------------------------------------------------------------
# Prod deps: clean production install + prune unused Prisma CLI/WASM/prebuilds
# ---------------------------------------------------------------------------
FROM base AS prod-deps
ARG TARGETARCH
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/api/package.json apps/api/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile --filter "@versport/api..." --store-dir /pnpm/store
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
       /app/node_modules/.pnpm/@nestjs+terminus*/node_modules/prisma \
       /app/node_modules/.pnpm/@nestjs+terminus*/node_modules/typescript \
       /app/node_modules/.pnpm/node_modules/prisma \
       /app/node_modules/.pnpm/node_modules/typescript \
       /app/node_modules/.pnpm/node_modules/.bin/prisma \
    # Keep only the matching Linux musl prebuild for argon2
    && ARGON_DIR="$(find /app/node_modules/.pnpm -type d -path '*/argon2/prebuilds' | head -n 1)" \
    && if [ -n "$ARGON_DIR" ]; then \
         KEEP_ARCH="$( [ "$TARGETARCH" = "arm64" ] && echo "linux-arm64" || echo "linux-x64" )"; \
         find "$ARGON_DIR" -mindepth 1 -maxdepth 1 ! -name "$KEEP_ARCH" -exec rm -rf {} +; \
         find "$ARGON_DIR/$KEEP_ARCH" -type f ! -name '*musl*' -delete; \
       fi \
    # Remove source maps, type declarations, and docs from production node_modules
    && find /app/node_modules -type f \( \
         -name '*.map' -o -name '*.d.ts' -o -name '*.d.mts' -o -name '*.d.cts' \
         -o -name '*.tsbuildinfo' -o -iname 'README*' -o -iname 'CHANGELOG*' -o -iname 'HISTORY*' \
       \) -delete

# ---------------------------------------------------------------------------
# Migrate deps: Prisma CLI + generated client + argon2 (no turbo/eslint/tsx/esbuild)
# ---------------------------------------------------------------------------
FROM base AS migrate-deps
ARG TARGETARCH
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/database/package.json packages/database/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter @versport/database --store-dir /pnpm/store
RUN --mount=type=bind,from=builder,source=/prisma-client,target=/tmp/prisma-client \
    PRISMA_PKG="$(realpath packages/database/node_modules/@prisma/client)" \
    && PRISMA_DOT="$(dirname "$(dirname "$PRISMA_PKG")")/.prisma" \
    && mkdir -p "$PRISMA_DOT" \
    && cp -r /tmp/prisma-client/. "$PRISMA_DOT/" \
    && rm -f "$PRISMA_DOT/client/"*.d.ts "$PRISMA_DOT/client/"*.wasm \
             "$PRISMA_DOT/client/edge.js" "$PRISMA_DOT/client/wasm.js" \
             "$PRISMA_DOT/client/"wasm-*.mjs "$PRISMA_DOT/client/query_engine_bg.js" \
             "$PRISMA_DOT/client/index-browser.js" \
    && rm -rf "$PRISMA_PKG/generator-build" \
    && rm -f "$PRISMA_PKG/runtime/"*.wasm-base64.* \
             "$PRISMA_PKG/runtime/query_compiler_bg."* \
             "$PRISMA_PKG/runtime/query_engine_bg."* \
             "$PRISMA_PKG/runtime/edge"* \
             "$PRISMA_PKG/runtime/wasm-"* \
             "$PRISMA_PKG/runtime/binary."* \
             "$PRISMA_PKG/runtime/react-native."* \
             "$PRISMA_PKG/runtime/index-browser."* \
    # Deduplicate libquery_engine in @prisma/engines via symlink to .prisma/client (0 extra bytes, works offline)
    && for qe in /app/node_modules/.pnpm/@prisma+engines@*/node_modules/@prisma/engines/libquery_engine-*; do \
         [ -e "$qe" ] && ln -sf "$PRISMA_DOT/client/$(basename "$qe")" "$qe"; \
       done \
    # Remove root dev tools & TypeScript/tsx runtime (seed is pre-compiled to JS)
    && rm -rf \
       /app/node_modules/.pnpm/@turbo+* \
       /app/node_modules/.pnpm/turbo@* \
       /app/node_modules/.pnpm/prettier@* \
       /app/node_modules/.pnpm/eslint@* \
       /app/node_modules/.pnpm/@eslint* \
       /app/node_modules/.pnpm/@typescript-eslint+* \
       /app/node_modules/.pnpm/typescript@* \
       /app/node_modules/.pnpm/tsx@* \
       /app/node_modules/.pnpm/esbuild@* \
       /app/node_modules/.pnpm/@esbuild+* \
       /app/node_modules/.pnpm/@types+* \
       /app/node_modules/.cache \
       /app/node_modules/.pnpm/lock.yaml \
       /app/pnpm-lock.yaml \
    && ARGON_DIR="$(find /app/node_modules/.pnpm -type d -path '*/argon2/prebuilds' | head -n 1)" \
    && if [ -n "$ARGON_DIR" ]; then \
         KEEP_ARCH="$( [ "$TARGETARCH" = "arm64" ] && echo "linux-arm64" || echo "linux-x64" )"; \
         find "$ARGON_DIR" -mindepth 1 -maxdepth 1 ! -name "$KEEP_ARCH" -exec rm -rf {} +; \
         find "$ARGON_DIR/$KEEP_ARCH" -type f ! -name '*musl*' -delete; \
       fi \
    && find /app/node_modules -type f \( \
         -name '*.map' -o -name '*.d.ts' -o -name '*.d.mts' -o -name '*.d.cts' \
         -o -name '*.tsbuildinfo' -o -iname 'README*' -o -iname 'CHANGELOG*' -o -iname 'HISTORY*' \
       \) -delete

# ---------------------------------------------------------------------------
# Migrate target: slim Alpine + Node.js runtime for `prisma migrate deploy` + compiled seed
# ---------------------------------------------------------------------------
FROM runtime AS migrate
ENV NODE_ENV=production
ENV CHECKPOINT_DISABLE=1
ENV PRISMA_HIDE_UPDATE_MESSAGE=1
COPY --from=migrate-deps --chown=node:node /app ./
COPY --from=builder --chown=node:node /app/packages/database/prisma/schema.prisma ./packages/database/prisma/schema.prisma
COPY --from=builder --chown=node:node /app/packages/database/prisma/migrations ./packages/database/prisma/migrations
COPY --from=builder --chown=node:node /app/packages/database/dist/seed ./packages/database/dist/seed
USER node
CMD ["node", "packages/database/node_modules/prisma/build/index.js", "migrate", "deploy", "--schema=packages/database/prisma/schema.prisma"]

# ---------------------------------------------------------------------------
# Runner (default target): minimal runtime image
# ---------------------------------------------------------------------------
FROM runtime AS runner
ENV NODE_ENV=production

# node_modules + package.json files (workspace symlinks preserved)
COPY --from=prod-deps --chown=node:node /app ./
COPY --from=builder --chown=node:node /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=node:node /app/packages/database/dist ./packages/database/dist
COPY --from=builder --chown=node:node /app/apps/api/dist ./apps/api/dist
COPY --chown=node:node apps/worker/assets/fonts/Sarabun-*.ttf apps/worker/assets/fonts/Sarabun-OFL.txt ./apps/worker/assets/fonts/

USER node
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]
