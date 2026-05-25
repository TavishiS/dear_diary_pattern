# Dear Diary

A small full-stack journaling app: write entries, track per-habit streaks, see your mood trend. Works on **web** and on **iOS/Android via Expo Go**, backed by a single shared Postgres database so both clients see the same data.

---

## Tech stack — what each piece does

| Layer | Tech | Why it's here / what it does |
|---|---|---|
| **Database** | PostgreSQL 16 (local, Homebrew) | Source of truth for users, entries, habits, check-ins. Multi-device sync only works because the DB is shared. |
| **DB driver** | psycopg2-binary | The Python library that lets SQLAlchemy talk to Postgres over TCP. |
| **ORM** | SQLAlchemy 2.x | Defines tables as Python classes (`backend/app/models.py`), translates Python objects to SQL. Tables are auto-created on backend startup via `Base.metadata.create_all`. |
| **Backend** | FastAPI + Uvicorn (Python) | HTTP API on port 8000. Endpoints under `/auth`, `/entries`, `/habits`, `/stats`. Computes streaks and mood averages server-side. |
| **Validation** | Pydantic v2 | Request/response schemas in `backend/app/schemas.py`. Rejects malformed input before it reaches the DB. |
| **Auth** | passlib + bcrypt + python-jose (JWT) | Passwords hashed with bcrypt; sessions are stateless JWTs in the `Authorization: Bearer …` header. |
| **Web frontend** | React 18 + TypeScript | UI lives in `web/src/`. Three-pane experience: Today, Habits, Stats, plus an Archive and per-entry editor. |
| **Web build tool** | Vite | Dev server on port 5173 with hot reload, builds production bundles. |
| **Web routing** | react-router-dom v6 | `/login`, `/`, `/archive`, `/entry/:id`, `/habits`, `/stats`. |
| **Web HTTP** | axios | Single client (`web/src/api/client.ts`) with token interceptor + auto-redirect on 401. |
| **Web chart** | recharts | The mood-of-the-week bar chart on the Stats page. |
| **Mobile frontend** | React Native 0.81 + TypeScript | Code in `mobile/src/`. Same business logic as web, native UI primitives (`View`, `Text`, `Pressable`, etc.). |
| **Mobile runner** | Expo (SDK 54) + Expo Go | No Xcode/Android Studio needed — `npx expo start`, scan QR with Expo Go on your phone. |
| **Mobile nav** | react-navigation v7 (bottom tabs + native stack) | Tabs: Today, Habits, Stats. The Today tab has a nested stack so the "+" FAB can push a modal Compose screen. |
| **Mobile HTTP** | axios | Same shape as web's. |
| **Mobile secure storage** | expo-secure-store | JWT token persisted in iOS Keychain / Android Keystore — survives app restarts. |

---

## Feature → code map

| Feature | Where in the code |
|---|---|
| Signup / login / JWT issuance | `backend/app/routers/auth.py` |
| Create a diary entry (multiple per day allowed) | `backend/app/routers/entries.py` → `POST /entries` |
| List today's entries | `backend/app/routers/entries.py` → `GET /entries/today` |
| Edit / delete a past entry | `backend/app/routers/entries.py` (`PUT`, `DELETE`) |
| Writing streak (consecutive days) | `backend/app/streaks.py` (shared algorithm) |
| Habit CRUD + daily check-in | `backend/app/routers/habits.py` |
| Per-habit streak | computed on every `GET /habits` using the same `streaks.py` helper |
| Mood trend (last 7 days) | `backend/app/routers/stats.py` → `GET /stats/mood-week` (averages multiple entries per day) |
| "+ New entry" FAB on mobile | `mobile/src/screens/TodayScreen.tsx` + `ComposeScreen.tsx`, nested stack in `App.tsx` |
| "+ New entry" button on web | `web/src/pages/Today.tsx` (toggles inline composer) |
| Mood chart on web | `web/src/pages/Stats.tsx` (recharts BarChart) |
| Mood chart on mobile | `mobile/src/screens/StatsScreen.tsx` (custom bar layout in pure RN — no chart library) |

---

## What you must install once

```bash
# Node + npm (gives you Node 22 + npm 10)
brew install node

# Postgres 16 + create the database
brew install postgresql@16
brew services start postgresql@16
createdb diary
```

Install **Expo Go** on your phone from the App Store / Play Store to run the mobile app on a real device.

---

## First-time setup

```bash
# Backend
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env       # then edit DATABASE_URL and JWT_SECRET if needed

# Web
cd ../web
npm install

# Mobile
cd ../mobile
npm install
```

### `backend/.env`

The default `DATABASE_URL` works if you ran `createdb diary` as your shell user. Generate a real `JWT_SECRET`:

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
```

### `mobile/src/api/client.ts`

Your phone can't reach `localhost` — that means *itself*. Set `API_BASE` to your laptop's LAN IP:

```bash
ipconfig getifaddr en0    # macOS Wi-Fi
```

Edit line 5 of `mobile/src/api/client.ts`:
```ts
export const API_BASE = "http://10.228.8.67:8000";
```

The IP changes when you switch Wi-Fi networks — update this file each time.

---

## Running (three terminals)

```bash
# Terminal 1 — backend (CRITICAL: --host 0.0.0.0 so your phone can reach it)
cd backend && source .venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 — web
cd web && npm run dev    # http://localhost:5173

# Terminal 3 — mobile
cd mobile && npx expo start --clear    # scan QR with Expo Go
```

Sanity check from your phone's browser: open `http://<your-laptop-ip>:8000/healthz`. If you see `{"status":"ok"}`, the phone can reach the backend.

---

## Database — how to inspect it

You have one Postgres server on `localhost:5432`. Inside it, one database called `diary` with 4 tables:

| Table | What it stores |
|---|---|
| `users` | One row per signup |
| `entries` | One row per diary note (multiple per day allowed) |
| `habits` | One row per habit definition |
| `habit_checkins` | One row per habit-tick-per-day (unique on `habit_id + checkin_date`) |

Quick peek:
```bash
psql diary -c "\dt"                                   # list tables
psql diary -c "TABLE users;"                          # all users
psql diary -c "TABLE habits;"
psql diary -c "SELECT id, title, mood, entry_date, created_at FROM entries ORDER BY created_at DESC;"
```

Interactive shell:
```bash
psql diary
# inside:
\d entries        # schema of one table
\dt+              # tables with size info
\q                # quit
```

Friendlier: install **TablePlus** or **DBeaver** (free) and connect with `host=localhost db=diary user=<your-mac-username>` (no password).

Back up everything:
```bash
pg_dump diary > diary-backup.sql
```

---

## Smoke test

1. Open http://localhost:5173 → sign up.
2. Click "+ New entry", pick a mood, save.
3. Click "+ New entry" again → save a second one for today (multiple per day works).
4. Go to `/habits` → add "Drink water". Check it off.
5. Go to `/stats` → see streak tiles + mood chart.
6. On phone: scan Expo QR, log in with same account → today's entries and habits show up. Tap "+" FAB → write a third entry → goes back to list, shows three cards.

---

## Out of scope (intentionally)

- **Encryption at rest** — diary text is plaintext in Postgres. Fine for learning, not for real secrets.
- Password reset, email verification, refresh tokens.
- Alembic migrations — schema is created on backend startup via `Base.metadata.create_all`. Changes to `models.py` need a manual `ALTER TABLE` against the existing DB (or drop the table and let it re-create).
- Habit *creation* on mobile — habits are created on web; mobile only checks them off.
- Public deployment — backend runs on your LAN. To share with a friend you'd deploy the backend (Railway/Render/Fly) and rebuild the mobile app with `eas build`.

---

## Project layout

```
backend/                          # FastAPI service
├── app/
│   ├── main.py                   # FastAPI app, CORS, router includes
│   ├── config.py                 # pydantic-settings reads .env
│   ├── database.py               # SQLAlchemy engine + session
│   ├── models.py                 # ORM tables
│   ├── schemas.py                # Pydantic request/response models
│   ├── auth.py                   # JWT + bcrypt + current_user dep
│   ├── streaks.py                # Shared streak math
│   └── routers/
│       ├── auth.py               # /auth/{signup,login,me}
│       ├── entries.py            # /entries CRUD + /entries/today + /entries/streak
│       ├── habits.py             # /habits CRUD + /habits/{id}/checkin
│       └── stats.py              # /stats/{mood-week,overview}
├── requirements.txt
└── .env.example

web/                              # React + Vite + TypeScript
└── src/
    ├── api/                      # axios client + per-resource endpoints
    ├── auth/                     # AuthContext + ProtectedRoute
    ├── components/               # Layout, MoodPicker
    └── pages/                    # Login, Signup, Today, Archive, EntryView, Habits, Stats

mobile/                           # Expo + React Native + TypeScript
├── App.tsx                       # Navigation root (auth gate + tabs + nested Today stack)
├── index.ts                      # registerRootComponent + gesture-handler import
└── src/
    ├── api/                      # axios client + endpoints + error formatter
    ├── auth/                     # AuthContext using expo-secure-store
    ├── components/               # MoodPicker
    └── screens/                  # Login, Signup, Today, Compose, Habits, Stats
```
