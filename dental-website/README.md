# Nivedita Dental Clinic — Website and API

This folder contains the Next.js patient website and shared API. The Expo admin app is in `../dental-admin`.

## Requirements
- Node.js 20.9+ (use a currently supported LTS version if possible)
- MongoDB Community Server running locally, or a MongoDB connection string
- Expo Go on a phone for the mobile app

## Setup
1. Copy `.env.example` to `.env.local`.
2. Set `MONGODB_URI=mongodb://127.0.0.1:27017/nivedita_dental` if using local MongoDB.
3. Set `ADMIN_EMAIL` to the admin email you want.
4. Generate a bcrypt hash (replace the sample password with your own; don't share it):
   `node -e "require('bcryptjs').hash('ReplaceWithYourOwnStrongPassword!', 12).then(console.log)"`
   Put the printed hash in `ADMIN_PASSWORD_HASH`.
5. Generate a random JWT secret:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   Put the output in `JWT_SECRET`.
6. Install and run:
   `npm install`
   `npm run dev -- --hostname 0.0.0.0`
7. Visit `http://localhost:3000` and book a test appointment.

## API
- `POST /api/appointments` — public appointment request; creates a pending appointment.
- `POST /api/admin/login` — accepts `{ "email": "...", "password": "..." }`, returns a short-lived bearer token.
- `GET /api/appointments` — requires `Authorization: Bearer <token>`.
- `PATCH /api/appointments/:id` — requires the same token and `{ "status": "confirmed" | "cancelled" | "completed" }`.

## Security before real use
This is a learning project starter, not a clinical production system. Add rate limiting, audit logging, appointment conflict/availability checks, HTTPS, database backups, and appropriate privacy controls before handling real patient information. Protect secrets and never commit `.env.local`.
