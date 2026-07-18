import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  username: string;
  email: string;
  password: string;
  rating: number;
  wins: number;
  losses: number;
  matchesPlayed: number;
  rank: string;
  xp: number;
  streak: number;
  achievements: string[];
  weakestTopic: string;
  topicStats: Record<string, { played: number; won: number }>;
  avatar?: string;
  createdAt: Date;
  comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  rating: { type: Number, default: 1200 },
  wins: { type: Number, default: 0 },
  losses: { type: Number, default: 0 },
  matchesPlayed: { type: Number, default: 0 },
  rank: { type: String, default: 'Beginner' },
  xp: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  achievements: [{ type: String }],
  weakestTopic: { type: String, default: '' },
  topicStats: { type: Schema.Types.Mixed, default: {} },
  avatar: { type: String },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(password: string): Promise<boolean> {
  return bcrypt.compare(password, this.password);
};

export default mongoose.model<IUser>('User', userSchema);
