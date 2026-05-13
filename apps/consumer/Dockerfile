FROM node:20-bookworm-slim AS deps
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/contracts/package.json ./packages/contracts/
COPY apps/consumer/package.json ./apps/consumer/
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY packages/contracts ./packages/contracts
COPY apps/consumer ./apps/consumer
COPY tsconfig.base.json ./
RUN pnpm --filter @repo/contracts build
RUN pnpm --filter consumer build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY packages/contracts/package.json ./packages/contracts/
COPY apps/consumer/package.json ./apps/consumer/
RUN pnpm install --frozen-lockfile --prod
COPY --from=build /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=build /app/packages/contracts/package.json ./packages/contracts/package.json
COPY --from=build /app/apps/consumer/dist ./apps/consumer/dist
EXPOSE 3002
CMD ["node", "apps/consumer/dist/main.js"]
