# syntax=docker/dockerfile:1
# Multi-stage build — final `runner` image uses a minimal Alpine 3.21 + system
# Node 22 runtime (no npm/yarn/corepack/headers) with Next.js standalone output.

FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV CI=true
RUN corepack enable

FROM base AS builder
WORKDIR /app
COPY pnpm-workspace.yaml pnpm-lock.yaml package.json turbo.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/web/package.json apps/web/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir /pnpm/store

COPY packages/shared packages/shared
COPY apps/web apps/web

ARG NEXT_PUBLIC_VERSPORT_TRANSPORT=real
ARG NEXT_PUBLIC_API_URL=/api/v1
ARG NEXT_PUBLIC_WS_URL=http://localhost
ENV NEXT_PUBLIC_VERSPORT_TRANSPORT=$NEXT_PUBLIC_VERSPORT_TRANSPORT
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_WS_URL=$NEXT_PUBLIC_WS_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm turbo run build --filter=@versport/web...
# Remove debugging artifacts, declarations, and docs before copying into the final layer.
RUN find apps/web/.next/standalone apps/web/.next/static -type f \( \
      -name '*.map' -o -name '*.d.ts' -o -name '*.d.mts' -o -name '*.d.cts' \
      -o -iname 'README*' -o -iname 'CHANGELOG*' \
    \) -delete

FROM alpine:3.21 AS runner
RUN apk add --no-cache nodejs \
    && addgroup -g 1000 node \
    && adduser -u 1000 -G node -s /sbin/nologin -D node
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
COPY --from=builder --chown=node:node /app/apps/web/public ./apps/web/public
COPY --from=builder --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=builder --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
