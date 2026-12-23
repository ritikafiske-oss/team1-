
# Stage 1: Production dependencies
FROM node:22-alpine AS deps

WORKDIR /app

COPY package*.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --no-audit --no-fund


# Stage 2: Production runtime
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3005
ENV NEXT_TELEMETRY_DISABLED=1

# Copy production dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy application files
COPY --chown=node:node . .

# Create writable log directory
RUN mkdir -p /app/logs \
    && chown -R node:node /app

# Run as non-root user
USER node

EXPOSE 3005

CMD ["node", "src/server.js"]
