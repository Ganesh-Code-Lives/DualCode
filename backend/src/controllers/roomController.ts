import { Request, Response } from 'express';
import Room from '../models/Room';
import Problem from '../models/Problem';

const generateRoomCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

export const createRoom = async (req: Request, res: Response) => {
  try {
    const { difficulty, topic, language, type } = req.body;
    const hostId = (req as any).userId;
    let roomCode = generateRoomCode();
    // Ensure unique
    while (await Room.findOne({ roomCode })) roomCode = generateRoomCode();

    const room = await Room.create({ roomCode, hostId, participants: [hostId], difficulty, topic, language, type });
    res.status(201).json(room);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const joinRoom = async (req: Request, res: Response) => {
  try {
    const { roomCode } = req.params;
    const userId = (req as any).userId;
    const room = await Room.findOne({ roomCode: roomCode.toUpperCase() });
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    if (room.status !== 'waiting') return res.status(400).json({ message: 'Battle already started.' });
    if (room.participants.length >= room.maxParticipants) return res.status(400).json({ message: 'Room is full.' });
    if (!room.participants.some(p => p.equals(userId as string))) {
      room.participants.push(userId);
      await room.save();
    }
    res.json(room);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getRoom = async (req: Request, res: Response) => {
  try {
    const room = await Room.findOne({ roomCode: req.params.roomCode.toUpperCase() }).populate('hostId participants', 'username rating rank');
    if (!room) return res.status(404).json({ message: 'Room not found.' });
    res.json(room);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
