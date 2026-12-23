
# syntax=docker/dockerfile:1.7

FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
    npm ci --omit=dev --no-audit --no-fund


FROM node:22-alpine AS runner

ENV NODE_ENV=production
ENV PORT=3000

WORKDIR /app

COPY --from=deps --chown=node:node /app/node_modules ./node_modules

COPY --chown=node:node package.json ./
COPY --chown=node:node src ./src
COPY --chown=node:node knexfile.js ./

# Create writable application log directory
RUN mkdir -p /app/logs \
    && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["node", "src/server.js"]

