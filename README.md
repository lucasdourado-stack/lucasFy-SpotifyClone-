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

**Studio Sessions** contains three original instrumental demos with local WAV files. These exercise actual audio playback without using unrelated recordings for commercial song titles. Existing commercial tracks retain their simulated clock until the backend supplies their audio URLs. No commercial recordings are bundled.

## Backend configuration

Copy `.env.example` to `.env` and set:

```env
VITE_API_URL=
```

An empty value fetches `/mock/catalog.json`. Set the value to the Laravel API base URL, including `/api` if applicable, when that service is ready. Restart Vite after changing the value. `VITE_API_URL` is the primary setting. The previously requested `LUCASFY_API_URL` remains supported as a fallback alias.

The prepared repository expects:

- `GET /tracks`
- `GET /artists`
- `GET /playlists`

Responses may be arrays or Laravel `{ "data": [...] }` envelopes. Reference records are in `public/mock/catalog.json`. Snake-case aliases are supported for audio URLs, cover URLs, track IDs, artist IDs and dates. Track durations are seconds; audio URLs must point to playable media.

`AuthService` supports future `POST /login` and `POST /register` integration when an API URL is configured. Without a backend, `MockAuthService` verifies local demo credentials and `SessionStore` persists the resulting mock session. These local sessions are for development, not server-enforced authentication.

## Deployment

`vercel.json` and `netlify.toml` provide SPA fallback routing. Build command: `npm run build`. Output directory: `dist`. Configure `VITE_API_URL` in the hosting environment when connecting Laravel.

The source repository already has a GitHub remote. No push or hosted deployment has been performed by these changes. `node_modules`, `dist` and private environment files are excluded by `.gitignore`.

## Verification

`npm test` checks artist collaborations, playlist membership, fixed section order, WAV durations, repository mapping, connection/cancellation errors, guest session separation, formatting and playback transitions. Browser checks cover navigation, direct-link refresh, mock account login, account switching, library persistence, responsive layouts and real audio transport.

## Formatting

Run `npm run format` to apply Prettier to the project, or `npm run format:check` to verify formatting without changing files. Source files use two-space indentation and consistent line wrapping. Generated bundles, dependencies and binary assets are excluded.

## Demo accounts and personal libraries

| Account | Email              | Password    | Initial library                |
| ------- | ------------------ | ----------- | ------------------------------ |
| Lucas   | lucas@lucasfy.test | Lucasfy123! | Relax, Rap 90's, BoomBap, Trap |
| Alex    | alex@lucasfy.test  | Lucasfy123! | Studio Sessions                |

Demo credentials are documented here only. Seeded records live in `public/mock/accounts.json`. Signup creates a new local account with an empty library. `MockAccountRepository` stores new account records with a salted password hash.

`LibraryRepository` stores each account under its own `lucasfy.library.<userId>` key. Saved playlists, created playlists and liked tracks remain separate when switching accounts and survive reloads. Private playlist URLs are resolved only against the current account’s library. Creating a playlist lets users name it, add a description and choose songs. Public catalog playlists can also be saved to or removed from the account library.

## Profile photos and navigation

Open the account menu and select **Change profile photo** to choose, preview, save or remove a photo. JPG, PNG and WebP files up to 5 MB are accepted. Images are cropped and resized to 256 pixels before being stored with the account. Photos persist after refresh and login and remain separate between accounts.

`ScrollArea` provides a consistent thin, rounded scrollbar with a transparent track. `Carousel` and `CarouselArrow` are shared by song sections and playlist shelves; navigation controls sit outside the masked content so clipped cards fade smoothly at either edge.

Context declarations remain in their four original files. Related account services are grouped in `AccountService.js`; the unnecessary palette JavaScript module was removed. Colors remain in `style.css`. Dates use `Intl.DateTimeFormat('pt-BR')` and raw seconds are formatted by `formatTime` with zero-padded seconds.
