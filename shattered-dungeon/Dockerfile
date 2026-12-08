# Shattered Dungeon co-op server (Socket.IO on COOP_PORT). Game Night's server.py proxies /coop-io/ to it.
FROM node:22-slim

ENV NODE_ENV=production \
    COOP_PORT=8001

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force

COPY tsconfig.json ./
COPY server/ ./server/
COPY src/ ./src/

EXPOSE 8001

CMD ["node_modules/.bin/tsx", "server/index.ts"]
