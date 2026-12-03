FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

FROM base AS migration
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN DATABASE_URL=postgresql://build:build@localhost:5432/build npm run db:generate
USER node
CMD ["npm", "run", "db:migrate"]

FROM migration AS production-dependencies
USER root
RUN npm prune --omit=dev --omit=peer --omit=optional --ignore-scripts --offline \
    && test ! -d node_modules/prisma \
    && test ! -d node_modules/nodemon

FROM base AS runtime
COPY package.json ./
COPY --from=production-dependencies /app/node_modules ./node_modules
COPY --from=migration /app/generated ./generated
COPY src ./src
COPY server.js ./
ENV NODE_ENV=production
USER node
EXPOSE 5000
CMD ["node", "server.js"]
