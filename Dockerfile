# syntax=docker/dockerfile:1

# Debian, not Alpine: pnpm-workspace.yaml switches sharp's build script off, so it relies on its
# prebuilt glibc binaries to resize the page's photos.
FROM node:24-bookworm-slim AS builder
WORKDIR /app

# corepack reads package.json's packageManager field, so the image, CI and developers all run the
# same pnpm. Without the prompt variable corepack can stop to ask before downloading it.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

# Manifests first so a source-only change does not reinstall.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# No build args: the hosted addresses follow the host the visitor is on
# (src/lib/tenant/destinations.ts), so one image works for any environment.
ENV NEXT_TELEMETRY_DISABLED=1
# Then drop the build-only packages, which the running server does not need.
RUN pnpm build && CI=true pnpm prune --prod

FROM node:24-bookworm-slim AS runner
WORKDIR /app

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3005 \
    HOSTNAME=0.0.0.0

COPY --from=builder /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml ./
COPY --from=builder /app/node_modules ./node_modules
# Owned by the server's user: it caches resized images and pages under .next.
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder /app/public ./public
# Read at runtime too: cacheComponents, the redirects and the headers.
COPY --from=builder /app/next.config.ts ./

USER node
EXPOSE 3005
# next directly, not `pnpm start`: corepack would download pnpm on every start.
CMD ["node_modules/.bin/next", "start"]
