import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';
import User from '../models/User';

const generateToken = (userId: string) =>
  jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: '7d' });

export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password)
      return res.status(400).json({ message: 'All fields are required.' });

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing)
      return res.status(400).json({ message: 'Email or username already exists.' });

    const user = await User.create({ username, email, password });
    const token = generateToken(user._id.toString());
    res.status(201).json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        rating: user.rating,
        rank: user.rank,
        wins: user.wins,
        losses: user.losses,
        xp: user.xp,
        streak: user.streak,
        achievements: user.achievements,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials.' });

    const token = generateToken(user._id.toString());
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        rating: user.rating,
        rank: user.rank,
        wins: user.wins,
        losses: user.losses,
        xp: user.xp,
        streak: user.streak,
        achievements: user.achievements,
      },
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findById((req as any).userId).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
