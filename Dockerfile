# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# Zoolander 2.0 — Next.js (standalone) in a Turborepo / pnpm monorepo
# ---------------------------------------------------------------------------
ARG NODE_VERSION=22-alpine

FROM node:${NODE_VERSION} AS base
RUN apk add --no-cache libc6-compat
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NEXT_TELEMETRY_DISABLED=1
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# 1) Prune the monorepo to only what `web` needs -----------------------------
FROM base AS pruner
RUN npm install -g turbo@2.11.16
COPY . .
RUN turbo prune web --docker

# 2) Install dependencies (cached layer) and build ---------------------------
FROM base AS builder
# Lockfile + package.json files only, so installs are cached between code changes.
COPY --from=pruner /app/out/json/ .
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile
# Full source of the pruned workspace.
COPY --from=pruner /app/out/full/ .
RUN pnpm turbo run build --filter=web

# 3) Minimal runtime image -----------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# Standalone server (includes the traced node_modules), static assets and public files.
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public
RUN mkdir -p apps/web/.next/cache && chown -R nextjs:nodejs apps/web/.next/cache

USER nextjs
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
