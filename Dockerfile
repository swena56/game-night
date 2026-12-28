# The games' larger scripts and styles, packed ahead of time as x.js.br: a fifth smaller than the gzip server.py makes by
# itself, which is what a first visit on a phone waits for (Torchworn, TW-603). Level 11 saves 2% more and takes twice as long.
FROM node:22-slim AS packed
COPY static/games/ /games/
RUN node -e 'const fs = require("fs"), { brotliCompressSync: pack, constants: c } = require("zlib"); \
  for (const f of fs.readdirSync("/games")) { \
    const p = "/games/" + f; \
    if (!/\.(js|css)$/.test(f) || fs.statSync(p).size < 100000) continue; \
    fs.writeFileSync(p + ".br", pack(fs.readFileSync(p), { params: { [c.BROTLI_PARAM_QUALITY]: 10, [c.BROTLI_PARAM_LGWIN]: 22 } })); \
  }'

FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1 \
    PORT=8000 \
    SSL=0

WORKDIR /app

COPY server.py ./
COPY games/ ./games/
COPY static/ ./static/
COPY --from=packed /games/ ./static/games/

EXPOSE 8000

CMD ["python", "-u", "server.py"]
