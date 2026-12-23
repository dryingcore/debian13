# syntax=docker/dockerfile:1
# Multi-stage image for the SPA: dependency layer, dev server, production build and the Caddy runtime.

FROM node:26-bookworm-slim AS base
ENV PNPM_HOME=/pnpm \
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0
ENV PATH=$PNPM_HOME:$PATH
RUN corepack enable
WORKDIR /repo

# Dependencies only: cached until the lockfile changes.
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm fetch
COPY . .
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store pnpm install --frozen-lockfile --offline

# Vite dev server with HMR; the repository is bind-mounted over /repo in compose.dev.yaml.
FROM deps AS dev
EXPOSE 5173
CMD ["pnpm", "-F", "@portfolio/web", "exec", "vite"]

FROM deps AS build
ARG GIT_COMMIT=dev
ARG VITE_MODE=production
ENV GIT_COMMIT=$GIT_COMMIT
RUN pnpm -F @portfolio/web exec vite build --mode "$VITE_MODE"

# Static files served by Caddy (no Node.js at runtime).
FROM caddy:2.11.7-alpine AS runtime
COPY infra/caddy /etc/caddy
COPY --from=build /repo/apps/web/dist /srv/os
