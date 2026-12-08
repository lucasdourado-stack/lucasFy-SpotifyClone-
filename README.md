# Lucasfy

A Spotify-inspired music app built with React and Laravel. Browse the catalog, create playlists and manage playback across pages, with a personal library for each account.

[Open Lucasfy](https://lucasfy.up.railway.app) · [API health](https://api-production-89e0045d.up.railway.app/api/health) · [Postman collection](back/docs/Lucasfy.postman_collection.json)

## Features

- Account registration, login and profile photos.
- Search for songs, artists and playlists.
- Artist pages with biographies and available tracks.
- Personal playlists with custom covers, ordered tracks and liked songs.
- Audio playback with seeking, volume, shuffle, repeat and an editable queue.
- Full-screen player, lyrics and an audio spectrum for the active track.
- Resizable desktop panels and an expandable library.
- Responsive layouts, loading skeletons, notifications and a 404 page that keeps playback running.

## Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, JavaScript, Vite 8, Tailwind CSS 4, React Router |
| Audio | HTML5 Audio, WaveSurfer.js, AudioMotion Analyzer |
| Backend | PHP 8.3, Laravel 11, Sanctum, Eloquent |
| Database | MySQL, migrations, factories and seeders |
| Email | Laravel Mailables, database queue, Mailtrap Sandbox |
| Hosting | Railway: frontend, API, MySQL and queue worker |

React Context keeps playback and catalog state available across routes. Domain classes and services handle catalog relationships, account data and playback rules. The API uses FormRequests for validation, Resources for JSON responses and Sanctum tokens for authenticated requests.

## Repository

```text
lucasfy/
├── front/                  React application
│   ├── src/components/     Shared interface components
│   └── public/mock/        Local development fixtures
├── back/                   Laravel API
│   ├── app/                Models, controllers, requests, resources and services
│   ├── database/           Migrations, factories and seeders
│   ├── resources/media/    Catalog audio fixtures
│   ├── tests/              API and mail transport tests
│   └── docs/               Postman collection and deployment guide
└── README.md
```

Song metadata is stored in MySQL. Audio and uploaded images are served from Laravel storage; MP3 files are not stored as database blobs.

## Local development

Use Node.js 24, PHP 8.3, Composer and MySQL. Follow the [backend setup](back/README.md#native-windows-environment) to configure the database, PHP extensions and local mail service.

### Backend

From the repository root, copy the environment template:

```powershell
Copy-Item back/.env.example back/.env
```

Configure the database and media paths in `back/.env`, then install and initialize the API:

```sh
cd back
composer install
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Run the mail queue in a separate terminal:

```sh
cd back
php artisan queue:work
```

On the configured Windows environment, `./back/scripts/Start-Backend.ps1` starts MySQL, Mailpit, the API and the queue worker together.

### Frontend

Copy `front/.env.example` to `front/.env` and set:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
```

Then start the application:

```sh
cd front
npm install
npm run dev
```

Open [localhost:5173](http://127.0.0.1:5173). Restart Vite after changing environment variables.

The frontend supports local mock data when the API URL is empty. Production connects to Laravel and MySQL. Register through **Sign up** to create an account; local demo credentials do not apply to production.

## Checks

Frontend:

```sh
cd front
npm test
npm run lint
npm run build
```

Backend:

```sh
cd back
php vendor/bin/phpunit
```

Backend tests use a separate `lucasfy_testing` database. See the [backend guide](back/README.md#tests-and-formatting) before running them.

## API and deployment

Import the [Postman collection](back/docs/Lucasfy.postman_collection.json), set `baseUrl` and run **Login** to save the bearer token. The collection includes authentication, catalog, playlist, upload and account requests.

The [Railway guide](back/docs/RAILWAY.md) documents service configuration, persistent storage, environment variables and the queue worker. Private environment files, dependencies and generated builds are excluded from Git.

Welcome emails are queued and captured in Mailtrap Sandbox for testing. They are not delivered to recipients' real inboxes.

Laravel 11 is retained for the course requirement. The project's documented [security exceptions](back/README.md#laravel-11-security-exceptions) remain in place; Composer audit is enabled.

## About

Developed for the Programming Languages III and IV final projects in the Technical Informatics course, covering a React frontend and a Laravel REST API. Lucasfy is an independent educational project and is not affiliated with Spotify.
