# syntax=docker/dockerfile:1
# Multi-stage build — the final `runner` image ships only compiled output and
# production node_modules (no TypeScript, Nest CLI, Jest, Turbo, Prisma CLI, pnpm).
# The `migrate` target keeps the Prisma CLI + tsx for `prisma migrate deploy` + seed.

# ---------------------------------------------------------------------------
# Toolchain base (pnpm via corepack)
# ---------------------------------------------------------------------------
FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV CI=true
RUN apk add --no-cache openssl && corepack enable
WORKDIR /app

# ---------------------------------------------------------------------------
# Builder: full install + build, then strip devDependencies in place
# ---------------------------------------------------------------------------
FROM base AS builder
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/api/package.json apps/api/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile || pnpm install

COPY packages/shared packages/shared
COPY packages/database packages/database
COPY apps/api apps/api
RUN pnpm --filter @versport/database db:generate
RUN pnpm turbo run build --filter=@versport/api...

# Stash the generated Prisma client so the prod-deps stage can reuse it
RUN cp -r "$(realpath packages/database/node_modules/@prisma/client)/../../.prisma" /prisma-client

# ---------------------------------------------------------------------------
# Prod deps: clean install of production dependencies only (api + workspace deps)
# ---------------------------------------------------------------------------
FROM base AS prod-deps
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/database/package.json packages/database/
COPY apps/api/package.json apps/api/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile --filter "@versport/api..." || \
    pnpm install --prod --filter "@versport/api..."
COPY --from=builder /prisma-client /tmp/prisma-client
RUN cp -r /tmp/prisma-client "$(realpath packages/database/node_modules/@prisma/client)/../../.prisma" \
    && rm -rf /tmp/prisma-client

# ---------------------------------------------------------------------------
# Migrate target: Prisma CLI + tsx seed (used by the compose `migrate` service)
# ---------------------------------------------------------------------------
FROM base AS migrate
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY packages/database/package.json packages/database/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter @versport/database || \
    pnpm install --filter @versport/database
COPY packages/database packages/database
RUN pnpm --filter @versport/database db:generate
CMD ["pnpm", "--filter", "@versport/database", "db:migrate:deploy"]

# ---------------------------------------------------------------------------
# Runner (default target): minimal runtime image
# ---------------------------------------------------------------------------
FROM node:22-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app
ENV NODE_ENV=production

# node_modules + package.json files (workspace symlinks preserved)
COPY --from=prod-deps --chown=node:node /app ./
COPY --from=builder --chown=node:node /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=node:node /app/packages/database/dist ./packages/database/dist
COPY --from=builder --chown=node:node /app/apps/api/dist ./apps/api/dist

USER node
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]
