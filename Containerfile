FROM docker.io/oven/bun:1.4.5 AS bun-runtime
FROM docker.io/library/node:22-bookworm-slim

COPY --from=bun-runtime /usr/local/bin/bun /usr/local/bin/bun
RUN install -d -o node -g node /home/node/app
WORKDIR /home/node/app
USER node

COPY --chown=node:node package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY --chown=node:node index.html tsconfig.json tsconfig.tests.json vite.config.ts ./
COPY --chown=node:node build ./build
COPY --chown=node:node src ./src
COPY --chown=node:node public ./public
COPY --chown=node:node tests ./tests

ENV DONKE_API_PROXY=http://host.containers.internal:8000
EXPOSE 5173
CMD ["bun", "run", "dev", "--host", "0.0.0.0"]
