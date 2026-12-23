
# syntax=docker/dockerfile:1.7

# Stage 1: Production dependencies
FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --no-audit --no-fund


# Stage 2: Production runtime
FROM node:22-alpine AS runner

ENV NODE_ENV=production
ENV PORT=3005

WORKDIR /app

# Install wget for container health checks
RUN apk add --no-cache wget

# Copy production dependencies
COPY --from=deps --chown=node:node \
    /app/node_modules ./node_modules

# Copy application files
COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node knexfile.js ./

# Create writable log directory
RUN mkdir -p /app/logs \
    && chown -R node:node /app

# Run as non-root user
USER node

EXPOSE 3005

# Health check
HEALTHCHECK --interval=30s --timeout=5s \
    --start-period=30s --retries=3 \
    CMD wget -q -O /dev/null \
    http://127.0.0.1:3005/health || exit 1

# Start application
CMD ["node", "src/server.js"]

