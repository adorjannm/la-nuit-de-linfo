# syntax=docker/dockerfile:1

# MUSEUM 2046 is a Next.js static export (`output: 'export'` → out/), so the image is just
# the exported files behind an unprivileged nginx. No Node runtime ships in the final image.

# --- build: install the locked dependencies and export the site ---------------------------
FROM --platform=$BUILDPLATFORM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

COPY . .
RUN npm run build

# --- runtime: serve out/ on port 8080 as a non-root user ------------------------------------
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/out /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
