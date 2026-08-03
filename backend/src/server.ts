import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import roomRoutes from './routes/roomRoutes';
import { setupSockets } from './socket/socketHandler';

dotenv.config();

const app = express();
const server = http.createServer(app);
const CORS_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175',
  // Production frontend URL from environment variable (e.g. https://algo-arena.vercel.app)
  ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];

const io = new Server(server, {
  cors: { origin: CORS_ORIGINS, methods: ['GET', 'POST'], credentials: true },
});

app.use(cors({ origin: CORS_ORIGINS, credentials: true }));
app.use(express.json());

// ─── Connect Database ─────────────────────────────────────────────────────────
connectDB();

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date() }));

// ─── Socket.IO ────────────────────────────────────────────────────────────────
setupSockets(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 CodeDuel AI Server running on http://localhost:${PORT}`);
});
