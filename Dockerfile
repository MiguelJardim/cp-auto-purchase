# ── Stage 1: Build Angular client ─────────────────────────────────────────────
FROM node:22-bookworm-slim AS client-build
WORKDIR /build
COPY client/package*.json ./
RUN npm install
COPY client/ .
RUN node node_modules/.bin/ng build

# ── Stage 2: Compile TypeScript server ────────────────────────────────────────
FROM node:22-bookworm-slim AS server-build
WORKDIR /build
COPY package*.json tsconfig.json ./
RUN npm install
COPY server/ ./server/
RUN node node_modules/.bin/tsc --outDir dist --noEmit false

# ── Stage 3: Runtime ──────────────────────────────────────────────────────────
FROM node:22-bookworm
WORKDIR /app

COPY package*.json ./
RUN npm install

# Install Chromium browser + all required OS libraries
RUN node node_modules/.bin/playwright install chromium --with-deps

# Copy compiled Angular app
COPY --from=client-build /build/dist ./client/dist

# Copy compiled server
COPY --from=server-build /build/dist ./server

EXPOSE 3000

# Browser must be headless inside a container (no display)
ENV HEADLESS=true

CMD ["node", "server/server.js"]
