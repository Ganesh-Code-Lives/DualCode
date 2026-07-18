const BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const getHeaders = (token?: string | null) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

export const api = {
  register: async (data: { username: string; email: string; password: string }) => {
    const res = await fetch(`${BASE}/api/auth/register`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  login: async (data: { email: string; password: string }) => {
    const res = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  createRoom: async (token: string, data: { difficulty: string; topic: string; language: string; type: string }) => {
    const res = await fetch(`${BASE}/api/rooms/create`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(data),
    });
    return res.json();
  },

  joinRoom: async (token: string, roomCode: string) => {
    const res = await fetch(`${BASE}/api/rooms/join/${roomCode}`, {
      method: 'POST',
      headers: getHeaders(token),
    });
    return res.json();
  },

  getRoom: async (token: string, roomCode: string) => {
    const res = await fetch(`${BASE}/api/rooms/${roomCode}`, {
      headers: getHeaders(token),
    });
    return res.json();
  },
};
