# Lucasfy

A music application with a React front end and a Laravel REST API.

## Structure

- [front](front/README.md): React, Vite, Tailwind, reusable components and development mocks.
- [back](back/README.md): Laravel, MySQL migrations, authentication, uploads, tests and API documentation.

## Start locally

Start the native API from the repository root:

```powershell
./back/scripts/Start-Backend.ps1
```

Start the front end in another terminal:

```powershell
cd front
npm run dev
```

The front end opens at http://127.0.0.1:5173 and the API at http://127.0.0.1:8000/api.

Private configuration lives in front/.env and back/.env. Dependencies, generated builds, logs and uploaded media are ignored by Git. For Vercel or Netlify, set the project root directory to front.
