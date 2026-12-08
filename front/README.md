# Lucasfy

Spotify-inspired front end built with React, JavaScript, Vite and Tailwind CSS.

## Run locally

```sh
npm install
npm run dev
npm run build
npm run lint
npm run format:check
npm test
```

## Current behavior

- The initial route opens `/login`. `/signup` provides the registration screen.
- Both account forms are controlled and prevent page reloads. With an empty API URL, login and signup use local mock accounts. Successful sessions are saved in localStorage; passwords are stored only as salted PBKDF2 hashes.
- **Continue as guest** opens `/preview`, a public discovery home with trending songs, popular artists, an empty personal library and a signup banner. Signed-in users see their own playlist grid, playlist shelf, liked songs and player. The `/` home requires an account session in localStorage; guest access cannot bypass it.
- Artists have their own pages with biographies, profile information and every available credited track, including collaborations. Profiles represent recording artists, not verified songwriting credits.
- Playlists have dedicated pages with covers, descriptions, owners, total duration, creation dates and ordered track lists.
- Home sections use a fixed, once-arranged order from the catalog. Reloading or navigating does not reshuffle them. The player's Shuffle control remains independent.
- The library can collapse to covers or expand over the current content. Desktop dividers can be dragged or adjusted using arrow keys.
- All navigation uses React Router. Artist, playlist and track URLs work after refresh.

## Architecture

Domain classes `Track`, `Artist`, `Playlist` and `Catalog` own identity, relationships and catalog queries. `ApiClient`, `CatalogRepository`, `AuthService`, `SessionStore`, `PlaybackEngine` encapsulate transport, persistence and playback rules.

React components use hooks and Context API. `CatalogProvider` fetches the catalog once per mount, cancels abandoned requests and exposes loading, error and retry states. `PlaybackProvider` keeps the active track and queue available across pages without prop drilling. Repeated cards, rows, fields, controls, loading skeletons, empty states and collection headers are components under `src/components`.

Styling uses Tailwind utilities. `style.css` is the single source of color tokens, defined through Tailwind’s `@theme`. Controls, text and notifications use that palette. Music and playlist headers retain their individual catalog colors. Runtime CSS variables carry column widths, range percentages and validated palette tokens. `ActionButton.module.css` provides the required CSS Modules example using Tailwind `@apply`.

## Audio

The player uses an HTML5 `<audio>` element controlled through `useRef`. It supports play/pause, seeking, volume, mute, previous/next, shuffle, repeat and queue selection.

**Studio Sessions** contains three original instrumental demos with WAV files stored in the back end. These exercise actual audio playback without using unrelated recordings for commercial song titles. The 21 other catalog tracks now reference user-supplied MP3 files in `../back/resources/media/audio/Songs`. Their durations are read from the MPEG audio frames. The extra MP4 file is not used.

## Backend configuration

The Laravel API is implemented in [back](../back/README.md), with native PHP, MySQL, Sanctum, uploads, welcome emails, factories, seeders and a Postman collection. Follow that guide to start it.

Set VITE_API_URL=http://127.0.0.1:8000/api in .env and restart Vite. LUCASFY_API_URL remains a fallback alias. An empty API URL keeps the mock catalog and accounts; audio still comes from the back end. Server mode uses GET /catalog for bootstrap data and authenticated requests for account-specific libraries, favorites, covers and profile photos. Existing local mock sessions are not valid server tokens.

## Deployment

`vercel.json` and `netlify.toml` provide SPA fallback routing. Build command: `npm run build`. Output directory: `dist`. Configure `VITE_API_URL` in the hosting environment when connecting Laravel.

The application is deployed at [lucasfy.up.railway.app](https://lucasfy.up.railway.app), with the Laravel API, MySQL and a mail worker on Railway. Production uses the real API. `node_modules`, `dist` and private environment files are excluded by `.gitignore`.

## Verification

`npm test` checks artist collaborations, playlist membership, fixed section order, repository mapping, connection/cancellation errors, guest session separation, formatting and playback transitions. Browser checks cover navigation, direct-link refresh, mock account login, account switching, library persistence, responsive layouts and real audio transport.

## Formatting

Run `npm run format` to apply Prettier to the project, or `npm run format:check` to verify formatting without changing files. Source files use two-space indentation and consistent line wrapping. Generated bundles, dependencies and binary assets are excluded.

## Demo accounts and personal libraries

| Account | Email              | Password    | Initial library                |
| ------- | ------------------ | ----------- | ------------------------------ |
| Lucas   | lucas@lucasfy.test | Lucasfy123! | Relax, Rap 90's, BoomBap, Trap |
| Alex    | alex@lucasfy.test  | Lucasfy123! | Studio Sessions                |

Demo credentials are documented here only. Seeded records live in `front/public/mock/accounts.json`. Signup creates a new local account with an empty library. `MockAccountRepository` stores new account records with a salted password hash.

`LibraryRepository` stores each account under its own `lucasfy.library.<userId>` key. Saved playlists, created playlists and liked tracks remain separate when switching accounts and survive reloads. Private playlist URLs are resolved only against the current account’s library. Creating a playlist lets users name it, add a description and choose songs. Public catalog playlists can also be saved to or removed from the account library.

## Profile photos and navigation

Open the account menu and select **Change profile photo** to choose, preview, save or remove a photo. JPG, PNG and WebP files up to 5 MB are accepted. Images are cropped and resized to 256 pixels before being stored with the account. Photos persist after refresh and login and remain separate between accounts.

`ScrollArea` provides a consistent thin, rounded scrollbar with a transparent track. `Carousel` and `CarouselArrow` are shared by song sections and playlist shelves; navigation controls sit outside the masked content so clipped cards fade smoothly at either edge.

Context declarations remain in their four original files. Related account services are grouped in `AccountService.js`; the unnecessary palette JavaScript module was removed. Colors remain in `style.css`. Dates use `Intl.DateTimeFormat('pt-BR')` and raw seconds are formatted by `formatTime` with zero-padded minutes and seconds (for example, 03:35).

## Session expiry and missing pages

Authenticated API requests returning HTTP 401 clear the matching session and redirect to login. Unauthenticated login failures display an invalid-credentials message. Unknown routes show a 404 page with the same animated WaveSurfer background as login, a back button and a mini player. The audio element and playback context stay mounted across music pages and the 404 route, so navigation does not interrupt playback.
