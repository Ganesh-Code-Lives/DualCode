import mongoose, { Document, Schema } from 'mongoose';

export interface IRoom extends Document {
  roomCode: string;
  hostId: mongoose.Types.ObjectId;
  participants: mongoose.Types.ObjectId[];
  problemId?: mongoose.Types.ObjectId;
  difficulty: string;
  topic: string;
  language: string;
  type: 'public' | 'private';
  status: 'waiting' | 'countdown' | 'active' | 'completed';
  maxParticipants: number;
  createdAt: Date;
}

const roomSchema = new Schema<IRoom>({
  roomCode: { type: String, required: true, unique: true, uppercase: true },
  hostId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  problemId: { type: Schema.Types.ObjectId, ref: 'Problem' },
  difficulty: { type: String, default: 'Medium' },
  topic: { type: String, default: 'Arrays' },
  language: { type: String, default: 'JavaScript' },
  type: { type: String, enum: ['public', 'private'], default: 'private' },
  status: { type: String, enum: ['waiting', 'countdown', 'active', 'completed'], default: 'waiting' },
  maxParticipants: { type: Number, default: 2 },
}, { timestamps: true });

export default mongoose.model<IRoom>('Room', roomSchema);
