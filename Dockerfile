FROM node:24-bookworm-slim AS builder
WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g "pnpm@$(node -p "require('./package.json').packageManager.split('@')[1].split('+')[0]")" \
    && pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

FROM node:24-bookworm-slim AS runner
ENV NODE_ENV=production
WORKDIR /app

RUN npm install -g serve@14
COPY --from=builder /app/out ./out

USER node
EXPOSE 3000
CMD ["serve", "--listen", "3000", "out"]
