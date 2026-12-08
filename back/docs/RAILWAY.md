# Railway deployment

Create one project with Frontend, API, MySQL and Mail worker services. No mock authentication or local database is deployed.

## API

Root directory: /back. Configure the service directly in the Railway dashboard: build command composer audit --locked --no-dev; start command sh scripts/start-railway.sh; healthcheck /api/health (180 seconds); restart on failure (3 attempts). Railpack installs PHP and FrankenPHP; no local Docker installation is used.

Attach a persistent volume at /app/storage/app/public before starting. Set APP_ENV=production, APP_DEBUG=false, a new APP_KEY and the generated HTTPS APP_URL. Set FRONTEND_URL to the exact generated front-end HTTPS origin. Set DB_CONNECTION=mysql and reference the private MySQL service variables in DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME and DB_PASSWORD. Use FILESYSTEM_DISK=public, SESSION_DRIVER=database, CACHE_STORE=database, QUEUE_CONNECTION=database and LOG_CHANNEL=stderr. Set RAILPACK_PHP_EXTENSIONS=pdo_mysql,mbstring,intl,zip,gd and RAILPACK_SKIP_MIGRATIONS=true; the application startup script controls migrations.

For first-time catalog import, set SEED_CATALOG=true, SEED_MEDIA_ROOT=/app/resources/media, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least 12 characters). Audio and artwork are imported into the real database and storage volume. No default demo account is created in production. Set SEED_CATALOG=false after the first successful import. Keep admin secrets in Railway variables, never in Git.

Railway Trial, Free and Hobby block outbound SMTP. Use the HTTPS sandbox transport instead: MAIL_MAILER=mailtrap, MAILTRAP_INBOX_ID and MAILTRAP_API_TOKEN. Store the dedicated sandbox token only in Railway variables. Give the mail worker references to the API service variables, including the two MAILTRAP values. Captured messages appear in the Mailtrap sandbox rather than real recipient inboxes.

The build runs Composer audit with only the 27 Laravel framework advisories explicitly accepted by the owner on 2026-12-07. Exceptions are stored in this project composer.json and never disable audit globally. New advisories still fail the audit.

## Frontend

Root directory: /front. Keep the Railpack builder, npm run build and automatic Vite SPA detection. Set healthcheck /login (120 seconds). Set VITE_API_URL to the API public HTTPS URL followed by /api before the build. Railway builds the Vite SPA and serves it with Caddy. The build rejects missing and localhost API addresses on Railway. Rebuild after changing the API URL.

## Mail worker

Use /back as its root with the same database, APP_KEY, APP_URL and mail settings as the API. Override the start command with sh -c "php artisan config:clear && exec php artisan queue:work --sleep=3 --tries=3 --backoff=10". Disable its healthcheck and public domain. The worker does not need the upload volume.

## Verification

Confirm /api/health and /login respond, register an account, log in, create a playlist, upload a photo and play/seek a song. Confirm uploads survive a restart and welcome mail reaches Mailtrap. Export the final base URL into the Postman collection. Billing and account authorization must be completed by the owner when required.

Railway no longer accepts railway.json for new services. Configure settings in the dashboard rather than adding legacy service configuration files.
