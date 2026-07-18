import { Server, Socket } from 'socket.io';
import Room from '../models/Room';

// roomCode -> { socketId -> { username, status, compiles, runs, submitted } }
const liveRooms = new Map<string, Map<string, any>>();
// roomCode -> countdown interval
const countdowns = new Map<string, NodeJS.Timeout>();

export const setupSockets = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // ─── Join Room ───────────────────────────────────────────────────────────
    socket.on('join_room', ({ roomCode, username }: { roomCode: string; username: string }) => {
      socket.join(roomCode);

      if (!liveRooms.has(roomCode)) liveRooms.set(roomCode, new Map());
      const room = liveRooms.get(roomCode)!;
      room.set(socket.id, { username, status: 'Connected', compiles: 0, runs: 0, submitted: false });

      io.to(roomCode).emit('players_updated', Array.from(room.values()));
      console.log(`[Socket] ${username} joined room ${roomCode}`);

      // Auto-start when 2 players join
      if (room.size === 2 && !countdowns.has(roomCode)) {
        io.to(roomCode).emit('countdown_start', 3);
        let count = 3;
        const interval = setInterval(() => {
          count--;
          if (count > 0) {
            io.to(roomCode).emit('countdown_tick', count);
          } else {
            clearInterval(interval);
            countdowns.delete(roomCode);
            io.to(roomCode).emit('battle_start');
          }
        }, 1000);
        countdowns.set(roomCode, interval);
      }
    });

    // ─── Live Status Events ──────────────────────────────────────────────────
    socket.on('status_update', ({ roomCode, status }: { roomCode: string; status: string }) => {
      const room = liveRooms.get(roomCode);
      if (!room) return;
      const player = room.get(socket.id);
      if (player) player.status = status;
      socket.to(roomCode).emit('opponent_status', { socketId: socket.id, status });
    });

    socket.on('compile_attempt', ({ roomCode }: { roomCode: string }) => {
      const room = liveRooms.get(roomCode);
      if (!room) return;
      const player = room.get(socket.id);
      if (player) player.compiles++;
      socket.to(roomCode).emit('opponent_compile', { socketId: socket.id, compiles: player?.compiles });
    });

    socket.on('run_attempt', ({ roomCode }: { roomCode: string }) => {
      const room = liveRooms.get(roomCode);
      if (!room) return;
      const player = room.get(socket.id);
      if (player) player.runs++;
      socket.to(roomCode).emit('opponent_run', { socketId: socket.id, runs: player?.runs });
    });

    socket.on('player_submitted', ({ roomCode }: { roomCode: string }) => {
      const room = liveRooms.get(roomCode);
      if (!room) return;
      const player = room.get(socket.id);
      if (player) player.submitted = true;
      socket.to(roomCode).emit('opponent_submitted', { socketId: socket.id });
    });

    // ─── Chat / Timeline Events ──────────────────────────────────────────────
    socket.on('timeline_event', ({ roomCode, event }: { roomCode: string; event: string }) => {
      const room = liveRooms.get(roomCode);
      if (!room) return;
      const player = room.get(socket.id);
      if (player) {
        if (!player.timeline) player.timeline = [];
        player.timeline.push({ time: Date.now(), event });
      }
    });

    // ─── Disconnect ──────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      liveRooms.forEach((room, roomCode) => {
        if (room.has(socket.id)) {
          room.delete(socket.id);
          io.to(roomCode).emit('players_updated', Array.from(room.values()));
          io.to(roomCode).emit('opponent_disconnected');
          if (room.size === 0) liveRooms.delete(roomCode);
        }
      });
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });
};
