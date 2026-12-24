## Base
# daiwascarlet: upstream pinned node:24.13.1-alpine, but the lockfile now pulls
# jsdom@30.0.1 which requires ^24.15.0, so `pnpm fetch` fails with
# ERR_PNPM_UNSUPPORTED_ENGINE. 24.18.0 also satisfies the repo's own
# package.json devEngines (^24.18.0). Revert if upstream catches up.
FROM --platform=$BUILDPLATFORM node:24.18.0-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
RUN apk add --no-cache git

## Builder
FROM base AS builder

WORKDIR /src

ARG VITE_BUILD_HASH
ARG MARETRIX_BUILD_FLAVOR=stable
ENV VITE_BUILD_HASH=$VITE_BUILD_HASH
ENV MARETRIX_BUILD_FLAVOR=$MARETRIX_BUILD_FLAVOR
COPY pnpm-lock.yaml pnpm-workspace.yaml /src/
RUN pnpm fetch
COPY . /src/
RUN pnpm install --offline --frozen-lockfile
ENV NODE_OPTIONS=--max_old_space_size=4096
RUN pnpm run build

## Dist
FROM scratch AS site-dist
COPY --from=builder /src/dist /

## App
FROM caddy:2.11.9-alpine

# Strip the file capability set by the base image (cap_net_bind_service=+ep).
# With --cap-drop=ALL the bounding set is empty, and the kernel refuses to exec
# any binary that has file capabilities not present in the bounding set — even
# if those capabilities aren't actually needed at runtime (we listen on :8080).
RUN setcap -r /usr/bin/caddy

COPY --from=site-dist / /app
COPY Caddyfile /etc/caddy/Caddyfile
