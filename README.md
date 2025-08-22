# Full‑Stack 1‑Hour Exercise — Mini Habits

Tech: Next.js (Node.js), PostgreSQL, React Native (Expo stub), Vercel

## What you’ll build
- Web (Next.js) page to list/add/toggle habits.
- API routes: `GET /api/habits`, `POST /api/habits`, `PATCH /api/habits/:id/toggle`.
- Optional RN (Expo) stub that consumes the same API.

## Quick Start

### 1) Web (Next.js)
```bash
# in one terminal
cd apps/web
pnpm i
pnpm dev
# or: npm i && npm run dev
```

The app runs on http://localhost:3000.

### 2) Database
Set `DATABASE_URL` in `.env.local` for PostgreSQL (Vercel Postgres/Neon/local).  
If short on time, set `USE_IN_MEMORY=true` — the API will use an in‑memory store.

#### Prisma (optional but recommended)
```bash
pnpm prisma:generate
pnpm prisma:push
pnpm seed
```

### 3) Mobile (Expo stub)
```bash
# in another terminal
cd apps/mobile
pnpm i
pnpm start
```
- The stub fetches from `WEB_BASE_URL` in `apps/mobile/.env` (default `http://localhost:3000`).

## Deploy to Vercel
- Push to GitHub, import the `apps/web` project into Vercel.
- Add env vars in Vercel: `DATABASE_URL` (and optionally `USE_IN_MEMORY`).

## API Contracts
- `GET /api/habits` → `[{ id, title, doneToday }]`
- `POST /api/habits` body `{ title }` → `201 Created` with created habit
- `PATCH /api/habits/:id/toggle` → `{ doneToday: true|false }`

## Notes
- Keep code simple; include loading/error states on the page.
- Add comments in code to explain trade‑offs if you use in‑memory mode.
