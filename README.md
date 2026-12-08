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

## Production

- [Lucasfy](https://frontend-production-8e0128fe.up.railway.app)
- [API health](https://api-production-89e0045d.up.railway.app/api/health)
- [Railway setup](back/docs/RAILWAY.md)

Production uses the real Laravel API and MySQL. Create an account through Sign up. Queued welcome emails use the Mailtrap Sandbox HTTPS API. Delivery from the production registration flow was verified on 2026-12-08. Test messages are captured in Mailtrap instead of real recipient inboxes.
