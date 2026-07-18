# CodeDuel AI — The Chess.com of Competitive Programming

**CodeDuel AI** is a production-quality, real-time competitive coding platform where developers battle live, get AI-powered insights, and track their progress with Chess.com-style analytics.

[![Tech Stack](https://img.shields.io/badge/React-19-blue?style=for-the-badge)](https://react.dev)
[![Tech Stack](https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge)](https://nodejs.org)
[![Tech Stack](https://img.shields.io/badge/Socket.IO-v4-purple?style=for-the-badge)](https://socket.io)
[![Tech Stack](https://img.shields.io/badge/MongoDB-Mongoose-green?style=for-the-badge)](https://mongoosejs.com)
[![Tech Stack](https://img.shields.io/badge/TailwindCSS-v4-teal?style=for-the-badge)](https://tailwindcss.com)

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🥊 **Live 1v1 Battles** | Real-time coding duels with Socket.IO. See opponent status (Typing, Compiling, Submitted) live. |
| 🤖 **AI Code Comparison** | Post-match AI analysis comparing your approach (O(n) HashMap) vs opponent (O(n²) loops). |
| 📊 **AI Coach** | Identifies your weakest topic, recommends specific problems, and projects your ELO increase. |
| 🕒 **AI Timeline** | Git-style milestone tracker: Brute Force → Optimization → Bug Fix → Submitted. |
| 📈 **ELO Rating System** | Codeforces-style progression: Beginner → Pupil → Specialist → Expert → Master → Grandmaster. |
| 🏆 **Achievements** | First Blood, Speed Demon, 7-Day Streak, Perfect Submission and more. |
| 📅 **Daily Challenge** | One synchronized global problem every day with a separate leaderboard. |
| 🔐 **JWT Auth** | Secure registration, login, and protected routes with persistent sessions. |

---

## 🗂️ Project Architecture

```
codeduel-ai/
├── frontend/                    # Vite + React 19 + TypeScript
│   └── src/
│       ├── pages/               # Home, Dashboard, BattleArena, Auth
│       ├── store/               # Zustand state (auth)
│       ├── lib/                 # API client, Socket.IO client
│       └── ...
├── backend/                     # Node.js + Express + TypeScript
│   └── src/
│       ├── models/              # Mongoose schemas (User, Problem, Room, Battle)
│       ├── controllers/         # Auth, Room controllers
│       ├── middleware/          # JWT auth middleware
│       ├── routes/              # API routes
│       ├── socket/              # Socket.IO matchmaking engine
│       └── scripts/            # Database seed script
└── docker-compose.yml           # MongoDB + Redis for local dev
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Docker Desktop (for MongoDB & Redis)

### 1. Clone & Install

```bash
git clone https://github.com/yourname/codeduel-ai.git
cd codeduel-ai

# Install frontend deps
cd frontend && npm install && cd ..

# Install backend deps
cd backend && npm install && cd ..
```

### 2. Start Infrastructure (Docker)

```bash
# From project root
docker-compose up -d
```

This starts MongoDB on port 27017 and Redis on port 6379.

### 3. Seed the Database

```bash
cd backend
npm run seed
# ✅ Seeded 10 problems!
```

### 4. Start Backend

```bash
cd backend
npm run dev
# 🚀 CodeDuel AI Server running on http://localhost:5000
```

### 5. Start Frontend

```bash
cd frontend
npm run dev
# ➜ Local: http://localhost:5173/
```

---

## 🔌 API Reference

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login and receive JWT | No |
| GET | `/api/auth/profile` | Get current user profile | JWT |
| POST | `/api/rooms/create` | Create a new battle room | JWT |
| POST | `/api/rooms/join/:code` | Join a room by code | JWT |
| GET | `/api/rooms/:code` | Get room details | JWT |
| GET | `/api/health` | Health check | No |

---

## 🔌 Socket.IO Events

| Event (Client → Server) | Description |
|---|---|
| `join_room` | Join a battle room with username |
| `status_update` | Broadcast typing/compiling status |
| `compile_attempt` | Increment your compile counter |
| `run_attempt` | Increment your run counter |
| `player_submitted` | Notify opponent of submission |
| `timeline_event` | Log a milestone to the replay |

| Event (Server → Client) | Description |
|---|---|
| `players_updated` | Full player list update |
| `countdown_start` | Countdown begins (3, 2, 1) |
| `battle_start` | Battle is live |
| `opponent_status` | Real-time opponent status |
| `opponent_compile` | Opponent compile count |
| `opponent_submitted` | Opponent has submitted |
| `opponent_disconnected` | Opponent left the room |

---

## 🧠 Post-Battle AI Features

After a battle concludes, the AI Judge runs a comprehensive review:

1. **AI Code Comparison** — Time/Space complexity, approach quality
2. **AI Verdict** — Natural language explanation of why you won/lost
3. **AI Timeline** — Milestone-based replay of the battle
4. **AI Coach** — Identifies your weakest topic and recommends practice
5. **Battle Statistics** — Thinking time, typing speed, compile count

---

## 🎯 Rating System

| Rank | ELO Range | Badge |
|---|---|---|
| Beginner | 0 – 999 | ⬜ |
| Pupil | 1000 – 1199 | 🟩 |
| Specialist | 1200 – 1399 | 🟦 |
| Expert | 1400 – 1599 | 🔵 |
| Master | 1600 – 1899 | 🟣 |
| Grandmaster | 1900+ | 🔴 |

---

## 🐳 Docker Deployment

```yaml
# docker-compose.yml
services:
  mongodb:
    image: mongo:6
    ports: ["27017:27017"]

  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
```

---

## 🔮 Future Roadmap

- [ ] Spectator mode with live chat and voting
- [ ] Tournament bracket (single elimination)
- [ ] GitHub-style contribution heatmap
- [ ] WebRTC voice chat during battles
- [ ] Judge0 API integration for real code execution
- [ ] Gemini AI for real-time post-battle analysis
- [ ] Interview mode with private rooms

---

## 🏗️ Built With

- **Frontend**: React 19, TypeScript, Vite, TailwindCSS v4, Framer Motion, Zustand, React Router, Monaco Editor, Socket.IO Client
- **Backend**: Node.js, Express, TypeScript, Socket.IO, Mongoose, JWT, Bcrypt
- **Database**: MongoDB, Redis
- **Infra**: Docker, Docker Compose
