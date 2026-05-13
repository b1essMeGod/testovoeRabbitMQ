FROM node:20-bookworm-slim AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/contracts/package.json ./packages/contracts/
COPY apps/producer/package.json ./apps/producer/
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY packages/contracts ./packages/contracts
COPY apps/producer ./apps/producer
COPY tsconfig.base.json ./
RUN pnpm --filter @repo/contracts build
RUN pnpm --filter producer build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/contracts/package.json ./packages/contracts/
COPY apps/producer/package.json ./apps/producer/
RUN pnpm install --frozen-lockfile --prod
COPY --from=build /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=build /app/packages/contracts/package.json ./packages/contracts/package.json
COPY --from=build /app/apps/producer/dist ./apps/producer/dist
EXPOSE 3001
CMD ["node", "apps/producer/dist/main.js"]
