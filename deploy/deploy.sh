#!/usr/bin/env bash
# Сборка и выкладка на VPS с nginx:
#   DEPLOY_HOST=user@203.0.113.10 SITE_URL=https://mania.example.ru ./deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."

: "${DEPLOY_HOST:?Укажите DEPLOY_HOST, например user@203.0.113.10}"
DEPLOY_PATH="${DEPLOY_PATH:-/var/www/otp-mania}"

node scripts/build.js

if command -v rsync >/dev/null 2>&1; then
  rsync -az --delete dist/ "$DEPLOY_HOST:$DEPLOY_PATH/"
else
  # В Git Bash на Windows rsync обычно нет — передаём архивом через ssh
  tar -C dist -czf - . | ssh "$DEPLOY_HOST" "mkdir -p '$DEPLOY_PATH' && find '$DEPLOY_PATH' -mindepth 1 -delete && tar -C '$DEPLOY_PATH' -xzf -"
fi

echo "Готово: сборка выложена в $DEPLOY_HOST:$DEPLOY_PATH"
