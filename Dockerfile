FROM node:24-alpine

ENV PORT=8080
WORKDIR /app

RUN npm install -g pnpm@12.14.0 && chown node:node /app

USER node

COPY --chown=node:node package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node apps/api/package.json ./apps/api/
COPY --chown=node:node apps/bot/package.json ./apps/bot/
COPY --chown=node:node packages/shared/package.json ./packages/shared/
RUN pnpm install --frozen-lockfile

COPY --chown=node:node tsconfig.json turbo.json ./
COPY --chown=node:node apps ./apps
COPY --chown=node:node packages ./packages

ARG COMMIT_HASH=unknown
ENV COMMIT_HASH=$COMMIT_HASH

EXPOSE 8080
CMD ["pnpm", "start"]
