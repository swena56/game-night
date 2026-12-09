# Shattered Dungeon co-op server (Socket.IO on COOP_PORT). Game Night's server.py proxies /coop-io/ to it.
# Built ahead of time (polish plan phase 7): the image runs plain `node dist/server.mjs`, no TypeScript loader at runtime.
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY server/ ./server/
COPY src/ ./src/
RUN npm run build:server

FROM node:22-slim
ENV NODE_ENV=production \
    COOP_PORT=8001
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY --from=build /app/dist/ ./dist/

EXPOSE 8001

CMD ["node", "--enable-source-maps", "dist/server.mjs"]
