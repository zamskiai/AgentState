# Multi-stage Dockerfile for AgentState CLI
# Optimized for size and security

# Stage 1: Builder
FROM node:18-alpine AS builder

# Install pnpm
RUN npm install -g pnpm

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/schema/package.json ./packages/schema/
COPY packages/core/package.json ./packages/core/
COPY packages/cli/package.json ./packages/cli/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy source code
COPY tsconfig.base.json ./
COPY packages/schema ./packages/schema
COPY packages/core ./packages/core
COPY packages/cli ./packages/cli

# Build all packages
RUN pnpm build

# Stage 2: Runtime
FROM node:18-alpine AS runtime

# Install build tools for native modules (better-sqlite3)
RUN apk add --no-cache python3 make g++

# Install pnpm
RUN npm install -g pnpm

# Create app user for security
RUN addgroup -g 1001 -S agentstate && \
    adduser -S agentstate -u 1001

# Set working directory
WORKDIR /app

# Copy built packages from builder
COPY --from=builder --chown=agentstate:agentstate /app/package.json ./
COPY --from=builder --chown=agentstate:agentstate /app/pnpm-workspace.yaml ./
COPY --from=builder --chown=agentstate:agentstate /app/pnpm-lock.yaml ./
COPY --from=builder --chown=agentstate:agentstate /app/packages/schema/package.json ./packages/schema/
COPY --from=builder --chown=agentstate:agentstate /app/packages/schema/dist ./packages/schema/dist
COPY --from=builder --chown=agentstate:agentstate /app/packages/schema/v1 ./packages/schema/v1
COPY --from=builder --chown=agentstate:agentstate /app/packages/core/package.json ./packages/core/
COPY --from=builder --chown=agentstate:agentstate /app/packages/core/dist ./packages/core/dist
COPY --from=builder --chown=agentstate:agentstate /app/packages/cli/package.json ./packages/cli/
COPY --from=builder --chown=agentstate:agentstate /app/packages/cli/dist ./packages/cli/dist

# Copy templates and examples
COPY --chown=agentstate:agentstate templates ./templates
COPY --chown=agentstate:agentstate examples ./examples

# Install production dependencies and approve better-sqlite3 build script
RUN echo "better-sqlite3" > .pnpm-approvals.json || true
RUN pnpm config set enable-pre-post-scripts true
RUN pnpm install --prod --frozen-lockfile || pnpm install --prod
# Manually rebuild better-sqlite3 if it was skipped
RUN if [ ! -f "node_modules/.pnpm/better-sqlite3@*/node_modules/better-sqlite3/build/Release/better_sqlite3.node" ]; then \
        find node_modules -name better-sqlite3 -type d | head -1 | xargs -I {} sh -c 'cd {} && npm run build-release'; \
    fi

# Link CLI globally
RUN cd packages/cli && npm link

# Create volume mount points
RUN mkdir -p /workspace/.agentstate /workspace/agentstate

# Set working directory to workspace
WORKDIR /workspace

# Note: We don't switch to agentstate user here by default
# The --user flag in docker run will handle permissions
# This allows files to be created with the host user's UID/GID

# Default command
ENTRYPOINT ["agentstate"]
CMD ["--help"]
