# syntax=docker/dockerfile:1
# SmartCart AI - backend image (multi-stage). Build context = repository root.

# ---- Stage 1: install production dependencies only ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

# ---- Stage 2: small runtime image (no npm cache, no dev tools) ----
FROM node:22-alpine AS runtime
ENV NODE_ENV=production \
    PORT=5000
WORKDIR /app
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node backend/package.json ./package.json
COPY --chown=node:node backend/src ./src
# app.js reads ../../documents/openapi.json -> /documents/openapi.json inside the container
COPY documents/openapi.json /documents/openapi.json

# Run as the unprivileged "node" user instead of root
USER node
EXPOSE 5000
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=5 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health" || exit 1
CMD ["node", "src/server.js"]
