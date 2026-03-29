FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json tsconfig.json ./
COPY artifacts/studysync-ai/package.json ./artifacts/studysync-ai/
COPY lib/api-client-react/package.json ./lib/api-client-react/
COPY lib/auth-web/package.json ./lib/auth-web/
RUN pnpm install --frozen-lockfile

FROM deps AS build
COPY artifacts/studysync-ai ./artifacts/studysync-ai
COPY lib/api-client-react ./lib/api-client-react
COPY lib/auth-web ./lib/auth-web
ARG BASE_PATH=/
ENV BASE_PATH=$BASE_PATH
RUN pnpm --filter @workspace/studysync-ai run build

FROM nginx:alpine AS runner
COPY --from=build /app/artifacts/studysync-ai/dist/public /usr/share/nginx/html
COPY artifacts/studysync-ai/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 5173
