# 1. Сборка статики — без npm-зависимостей
FROM node:20-alpine AS build
WORKDIR /app
ARG SITE_URL=""
ENV SITE_URL=${SITE_URL}
COPY package.json ./
COPY scripts ./scripts
COPY src ./src
COPY public ./public
RUN node scripts/build.js

# 2. Отдача через Caddy: HTTPS-сертификаты выпускаются и продлеваются автоматически
FROM caddy:2-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 80 443 443/udp
