# ⚡ scrim.sh Backend API

High-performance **Fastify + TypeScript + Drizzle ORM + PostgreSQL** backend powering **`scrim.sh`**.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Set your PostgreSQL connection string in `.env`:
```ini
DATABASE_URL=postgres://username:password@your-postgres-host:5432/scrimsh
PORT=4000
JWT_SECRET=your_jwt_secret_key
```

### 3. Push Database Schema (Drizzle ORM)
Push the tables directly to your PostgreSQL database:
```bash
npm run db:push
```

To visually inspect and manage your database via Drizzle Studio:
```bash
npm run db:studio
```

### 4. Start the Dev Server
```bash
npm run dev
```
The server will boot up at `http://localhost:4000`.

---

## 📡 API Endpoints Overview

### 🔐 Authentication (`/api/auth`)
- `GET /api/auth/check-username?username=alex` — Real-time availability check
- `POST /api/auth/signup` — 4-field sign up (`name`, `email`, `username`, `password`)
- `POST /api/auth/login` — Sign in with email or username + password
- `GET /api/auth/me` — Current user profile & XP stats (Protected)

### 🚀 Projects (`/api/projects`)
- `GET /api/projects` — Filter by category, collection type, search, and sort order
- `GET /api/projects/:id` — Live preview inspector metadata & GitHub links
- `POST /api/projects` — Upload new project or draft (Calculates verified contest XP)
- `POST /api/projects/:id/upvote` — Interactive community click & score upvote

### 🏆 Contests & Standings (`/api/contests`)
- `GET /api/contests` — List active, upcoming, and ended scrims
- `GET /api/contests/:slug/standings` — Dynamic leaderboard & top 3 podium rankings
- `POST /api/contests` — Create a new contest

### 🗳️ Peer Evaluation Polls (`/api/polls`)
- `GET /api/polls/active` — Active community choice polls
- `POST /api/polls/:id/vote` — Cast vote for a project entrant

---

## ☁️ Deployment (Render.com / Neon.tech)

1. **Database**: Create a free PostgreSQL instance on [Neon.tech](https://neon.tech), [Supabase](https://supabase.com), or [Render.com](https://render.com).
2. **Web Service**: Deploy the `/server` directory to **Render Web Service** with:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment Variable**: `DATABASE_URL` set to your cloud PostgreSQL connection string.
