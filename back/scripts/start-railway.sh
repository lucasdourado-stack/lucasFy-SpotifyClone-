#!/bin/sh
set -eu
: "${APP_KEY:?APP_KEY must be configured}"
: "${APP_URL:?APP_URL must be configured}"
if [ "${APP_ENV:-}" != production ] || [ "${APP_DEBUG:-false}" != false ]; then
  echo 'Set APP_ENV=production and APP_DEBUG=false.' >&2
  exit 1
fi
mkdir -p storage/app/public storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs
php artisan config:clear
php artisan migrate --force
php artisan optimize:clear
php artisan storage:link --force
if [ "${SEED_CATALOG:-false}" = true ] && [ ! -f storage/app/public/.catalog-seeded ]; then
  php artisan db:seed --force
  touch storage/app/public/.catalog-seeded
fi
php artisan config:cache
php artisan route:cache
exec frankenphp run --config /Caddyfile --adapter caddyfile
