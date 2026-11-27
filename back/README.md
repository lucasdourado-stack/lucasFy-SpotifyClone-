# Lucasfy API

Laravel 11, PHP 8.3, MySQL 8.4 and Sanctum. The React application uses this API when VITE_API_URL is configured.

## Native Windows environment

PHP 8.3, Composer and MySQL 8.4 run directly on Windows. Docker is not required. PHP and MySQL were installed from the official packages through WinGet. Composer uses its verified official installer. Mailpit is a native local email testing executable.

Installed paths on this machine:

- PHP: %LOCALAPPDATA%/Microsoft/WinGet/Packages/PHP.PHP.8.3_Microsoft.Winget.Source_8wekyb3d8bbwe/php.exe
- Composer: %LOCALAPPDATA%/Lucasfy/tools/composer.cmd
- MySQL: C:/Program Files/MySQL/MySQL Server 8.4/bin
- MySQL data and configuration: %LOCALAPPDATA%/Lucasfy/mysql
- Mailpit: %LOCALAPPDATA%/Lucasfy/tools/mailpit/mailpit.exe

Open a new terminal to pick up PATH changes. From the repository root:

```powershell
./back/scripts/Start-Backend.ps1
cd front
npm run dev
```

The script starts the native MySQL server, local inbox, Laravel API and queue worker without opening extra windows. It applies pending migrations without clearing data. Logs are in the ignored back/.local folder. Close the development servers or stop their processes when finished. No Windows service or automatic startup task is installed.

- Front end: http://127.0.0.1:5173
- API: http://127.0.0.1:8000/api
- Health: http://127.0.0.1:8000/api/health
- Local email inbox: http://127.0.0.1:8025
- MySQL: 127.0.0.1:3306, database lucasfy; private credentials are in back/.env.

Local seed accounts: lucas@lucasfy.test / Lucasfy123! (administrator), alex@lucasfy.test / Lucasfy123! (regular user). Newly registered accounts have empty libraries. Browser mock accounts do not exist on the server: register again or use a seed account. Restart Vite after changing environment variables.

For another Windows machine, install PHP.PHP.8.3 and Oracle.MySQL with WinGet and Composer from getcomposer.org. Enable curl, fileinfo, gd, intl, mbstring, openssl, pdo_mysql and zip in php.ini. Set upload_max_filesize=50M and post_max_size=55M. Configure a local MySQL instance bound to 127.0.0.1, create lucasfy and lucasfy_testing databases, and grant an application account access to those databases. Tables are created exclusively by Laravel migrations.

Copy back/.env.example to back/.env. Configure APP_ENV=local, APP_URL=http://127.0.0.1:8000, FRONTEND_URL=http://127.0.0.1:5173,http://localhost:5173, DB_HOST=127.0.0.1, DB_PORT=3306 and your database credentials. Set SEED_MEDIA_ROOT to the absolute front/public/mock directory. Use a native Mailpit SMTP server at 127.0.0.1:1025 or configure Mailtrap. Generate APP_KEY with php artisan key:generate from back.

On a new clone, review the Laravel 11 exception below and run ./back/scripts/Start-Backend.ps1 -AllowLegacyLaravel11Local to create the exact project-local Composer exceptions and install dependencies. With the database configured, run php artisan migrate --seed from back. The local startup script expects the MySQL config and Mailpit in the paths above; otherwise start those services manually and use php artisan serve --host=127.0.0.1 --port=8000 and php artisan queue:work.

## Architecture and access

Models define Users, Artists, Albums, Songs and Playlists. All tables and foreign keys come from migrations. Artists own albums; albums own songs; playlist_song stores song membership and position. artist_song supports collaborations. Playlists use soft deletes. FormRequests validate writes, Resources shape JSON, and services handle registration, storage and playlist order.

Catalog reads are public. Sanctum protects personal libraries, favorites, uploads and account changes. Users can change their own playlists and profile. Only administrators can write artists, albums and songs or list users. Registration cannot grant administrator rights. Passwords and tokens are never returned in user resources. Logout revokes the current token; tokens expire after seven days.

List routes accept q, per_page (default 15, maximum 100) and page. Queries eager load relationships. Duration is stored as seconds and exposed as durationFormatted. Song name, album title and playlist title filters use LIKE. API errors always return JSON with message, status and errors.

## Routes and Postman

Import docs/Lucasfy.postman_collection.json. Set baseUrl and run Login; its test saves the token automatically. Select actual local files for multipart examples. Run catalog deletion requests after child records have been removed.

- POST /register, /login, /logout; GET /me; PUT /me
- CRUD /users, /artists, /albums, /songs, /playlists
- GET /catalog (front-end bootstrap), /search, /tracks, /health
- GET /library; PUT or DELETE /me/library/playlists/{playlist}
- PUT or DELETE /me/liked-songs/{song}
- POST /playlists/{playlist}/songs; DELETE /playlists/{playlist}/songs/{song}
- PUT /playlists/{playlist}/order with every current song ID in track_ids
- GET /me/playlists/trash; POST /playlists/{id}/restore
- POST or DELETE /me/photo and /playlists/{playlist}/cover
- GET /media/{path} supports byte ranges and front-end CORS for audio

Uploads use the public Storage disk and storage:link. Accepted images: JPG, PNG and WebP, at most 5 MB. Audio uploads support MP3/WAV up to 50 MB. For multipart updates, send POST with _method=PUT. Resource image URLs use /storage; audio URLs use /api/media to support cross-origin analysis and seeking. External audio_url values must provide their own CORS headers.

## Tests and formatting

```sh
cd back
php vendor/bin/phpunit
php vendor/bin/pint app bootstrap config database routes tests
cd ../front
npm test
npm run lint
npm run build
```

A separate lucasfy_testing database is configured for tests. TestCase fixes the connection to that database before RefreshDatabase runs; tests never target the development database. Tests cover authentication, ownership, uploads, relationships, pagination, soft deletes, ordering, favorites, CORS and JSON failures.

Factories use FakerPHP. DatabaseSeeder imports audio fixtures from back/resources/media/audio. Runtime audio is served from back/storage/app/public/seed/audio. The songs table stores metadata and the audio_path string, not MP3 binary data. Artwork fixtures use front/public/mock through SEED_MEDIA_ROOT. migrate:fresh --seed is supported for disposable databases but erases their contents. Production seeding requires SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least 12 characters); it never creates default demo credentials.

## Mailtrap and deployment status

Local registration queues a WelcomeMail and the worker delivers it to Mailpit. For the required Mailtrap test, create a Mailtrap Email Sandbox and copy its SMTP settings into back/.env: MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD and MAIL_ENCRYPTION. Then restart the Laravel server and queue worker. Do not commit .env. Actual Mailtrap delivery remains unverified until those credentials exist.

For production, use a PHP 8.3 Laravel host and a managed MySQL database. Configure APP_KEY, APP_URL, FRONTEND_URL, database and SMTP credentials in the hosting environment, set APP_DEBUG=false, persist storage/app/public, run php artisan storage:link, apply migrations and configure a queue worker. Use HTTPS and strong production credentials. Set VITE_API_URL in the front-end host and rebuild. Run composer audit --no-dev before publishing.

No cloud API, remote database or GitHub push has been performed. Public deployment and real Mailtrap delivery remain delivery requirements.

## Laravel 11 security exception

The requested Laravel 11 is 11.57.2. Composer identified framework advisories and blocked installation. The owner authorized only the nine identified advisory IDs for this local environment. The ignored back/.local/composer/config.json scopes those exceptions to this project when COMPOSER_HOME points to back/.local/composer. No global Composer setting disables security checks, and production does not receive this file.

Production deployment remains blocked by unresolved advisories; do not copy the local exception file to production. Before publishing, resolve the dependency advisories or agree on an acceptable supported Laravel version with the instructor. Local authorization does not authorize a production bypass.
