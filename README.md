# Neon Rush

A 3D synthwave endless runner built with **Three.js**, **Vite**, **Express**, and **MongoDB**.

**Live Demo:** [neon-rush-five.vercel.app](https://neon-rush-five.vercel.app)

## Features

- **3D Synthwave Visuals:** Wireframe track grid, neon crystal ship, smooth camera follow, idle main-menu camera orbit, and a dense **45,000-star** multi-color starfield.
- **Two Distinct Rock Obstacle Types:**
  - **Orange Full-Width Rock Barriers (Jump-Only):** Low jagged rock ridges spanning the entire track width that must be cleared by jumping.
  - **Red Tall Rock Pillars (Dodge-Only):** Tall monolithic rock structures placed in lanes (with at least one guaranteed open lane) that must be dodged laterally.
- **Responsive Physics & Controls:** Jump buffering, gravity, pitch/bank animations, adjustable steering sensitivity, and forgiving hitboxes.
- **Collectibles & Score Multiplier:** Floating glowing octahedrons increase your score multiplier and grant bonus points (placed above jump barriers and in open lanes).
- **Pause & 1-Hit KO:** Pause/resume via the HUD button or `Esc`, and instant restart on collision.
- **Accounts & Global Leaderboard:** Optional JWT-based registration/login and score persistence via Express + MongoDB (guests can also play and submit scores).

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Dodge Left | `A` or `←` | Tap left half of screen |
| Dodge Right | `D` or `→` | Tap right half of screen |
| Jump | `W`, `↑`, or `Space` | Swipe up |
| Pause / Resume | `Esc` | HUD `PAUSE` button |

## Tech Stack

- **Frontend (`client/`):** Vite, Three.js, vanilla JS, CSS
- **Backend (`server/`):** Node.js, Express 5, Mongoose (MongoDB), bcrypt, JSON Web Tokens (JWT), CORS
- **Deployment:** Vercel (`@vercel/static-build` for the Vite client and `@vercel/node` for the Express API)

## Project Structure

```text
neon-rush/
├── client/
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── main.js
│       ├── api/index.js
│       └── game/
│           ├── Game.js          # Three.js scene, starfield, loop, collisions
│           ├── Input.js         # Keyboard & touch controls (dodge + jump)
│           ├── Player.js        # Ship mesh, lateral dodging, jump physics
│           ├── Track.js         # Procedural segments, rock obstacles, collectibles
│           └── Performance.js   # Frame-rate/performance monitor
├── server/
│   ├── package.json
│   └── src/
│       ├── index.js             # Express app & cached serverless MongoDB connection
│       ├── middleware/auth.js   # JWT verification middleware
│       ├── models/
│       │   ├── User.js
│       │   └── Score.js
│       └── routes/
│           ├── auth.js          # /api/auth/register, /login, /me
│           └── scores.js        # /api/scores, /api/scores/leaderboard
└── vercel.json                  # Vercel build & routing configuration
```

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & database connectivity check |
| `POST` | `/api/auth/register` | Public | Register a new user and return a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return a JWT |
| `GET` | `/api/auth/me` | Private | Return the authenticated user |
| `POST` | `/api/scores` | Public / Optional JWT | Submit a score |
| `GET` | `/api/scores/leaderboard` | Public | Fetch top scores (`?limit=10`) |

## Local Development

### Prerequisites

- Node.js 18+
- A MongoDB database (local or MongoDB Atlas)

### 1. Clone the repository

```bash
git clone https://github.com/parul-nehra/neon-rush.git
cd neon-rush
```

### 2. Configure and start the backend

Create `server/.env`:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=3000
```

Install dependencies and run:

```bash
cd server
npm install
node src/index.js
```

### 3. Start the frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

In development, the client automatically calls `http://localhost:3000/api`. In production builds (`vite build`), it calls `/api`.

## Deployment (Vercel)

`vercel.json` builds `client/package.json` with `@vercel/static-build` (serving from `/client`) and `server/src/index.js` with `@vercel/node`, routing:

- `/api/*` → `/server/src/index.js`
- `/*.*` (static assets) → `/client/$1`
- `/*` (SPA fallback) → `/client/index.html`

### Required Vercel Environment Variables

Set these in **Vercel → Project Settings → Environment Variables**:

- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Secret used to sign and verify JWT tokens

If using **MongoDB Atlas**, make sure your cluster is active (not paused) and **Network Access** allows `0.0.0.0/0` so Vercel serverless functions can connect.
