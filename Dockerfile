# Use specific Node.js version for consistency
ARG NODE_VERSION=lithium
ARG PNPM_VERSION=12.23.0

# ==============================================================================
# Base stage - Common dependencies
# ==============================================================================
FROM node:${NODE_VERSION}-bookworm-slim AS base

# arm64 is built under QEMU, whose default CPU breaks Node 26's WebAssembly.
# Emulate a real core instead; real ARM hardware ignores this, and the runtime
# stage does not inherit it.
ENV QEMU_CPU=cortex-a76

# One fixed pnpm store and metadata path, so the cache mounts below match
ENV pnpm_config_store_dir=/pnpm/store \
  pnpm_config_cache_dir=/pnpm/cache

# Install pnpm with caching
RUN --mount=type=cache,target=/root/.npm \
  npm install -g pnpm@${PNPM_VERSION}

# ==============================================================================
# Dependencies stage - Install and cache dependencies
# ==============================================================================
FROM base AS dependencies

# Set working directory
WORKDIR /app

# Stop `pnpm <script>` from reinstalling once sources are copied: later stages
# must reuse the cached install.
ENV pnpm_config_verify_deps_before_run=false

# Copy package files first for better layer caching
COPY --chown=node:node package.json pnpm-lock.yaml ./

# Install dependencies with caching
RUN --mount=type=cache,id=pnpm,target=/pnpm \
  pnpm install --frozen-lockfile --ignore-scripts

# ==============================================================================
# Build stage - Build the application
# ==============================================================================
FROM dependencies AS builder

# Copy source code (use .dockerignore to exclude unnecessary files)
COPY --chown=node:node . .

# Build the application
RUN pnpm build

# ==============================================================================
# Production dependencies stage - Optimized production install
# ==============================================================================
FROM base AS prod-deps

# Set working directory
WORKDIR /app

# Copy package files
COPY --chown=node:node package.json pnpm-lock.yaml ./

# A fresh install, not `pnpm prune`: prune leaves unused packages in node_modules/.pnpm
RUN --mount=type=cache,id=pnpm,target=/pnpm \
  pnpm install --prod --frozen-lockfile --ignore-scripts

# ==============================================================================
# Runtime stage - Final production image
# ==============================================================================
FROM node:${NODE_VERSION}-bookworm-slim AS runtime

# Install runtime dependencies
# Cache mounts keep apt lists and .debs between builds; docker-clean is removed
# because it deletes downloaded packages after every apt run.
RUN --mount=type=cache,target=/var/cache/apt,sharing=locked \
  --mount=type=cache,target=/var/lib/apt,sharing=locked \
  rm -f /etc/apt/apt.conf.d/docker-clean && \
  apt-get update && \
  apt-get upgrade -y && \
  apt-get install -y --no-install-recommends \
  ca-certificates \
  dumb-init \
  libatomic1 && \
  apt-get autoremove -y

# Set environment variables
ENV NODE_ENV=production \
  NODE_OPTIONS="--max-old-space-size=512"

# The app lives in `/` with no `USER` or `WORKDIR` on purpose: GitHub overrides
# the working directory and requires Docker actions to run as root.

# Copy production dependencies
COPY --from=prod-deps --chown=node:node /app/node_modules /node_modules/

# Copy package files (`type: module` is what makes dist load as ESM)
COPY --from=prod-deps --chown=node:node /app/package.json /app/pnpm-lock.yaml /

# Copy built application
COPY --from=builder --chown=node:node /app/dist /

# Start the application. All in ENTRYPOINT because action.yml `args` replace
# CMD; dumb-init handles signals.
ENTRYPOINT ["dumb-init", "--", "node", "/index"]
