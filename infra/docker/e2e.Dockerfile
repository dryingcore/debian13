# syntax=docker/dockerfile:1
# Playwright runner with the e2e workspace dependencies (browsers come with the base image).
FROM mcr.microsoft.com/playwright:v1.66.1-noble
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH
# Node 25+ no longer bundles corepack, so pnpm is pinned through npm.
RUN npm install --global pnpm@11.28.8
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY e2e/package.json e2e/package.json
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter @portfolio/e2e... --ignore-scripts
COPY tsconfig.base.json ./
COPY e2e e2e
WORKDIR /repo/e2e
# Runs as root (as the Playwright image recommends) and hands the artifacts back to the host user.
ENTRYPOINT ["sh", "-c", "./node_modules/.bin/playwright test \"$@\"; status=$?; chown -R \"${HOST_OWNER:-0:0}\" artifacts 2>/dev/null; exit $status", "playwright"]
