import mongoose, { Document, Schema } from 'mongoose';

export interface ISubmission {
  userId: mongoose.Types.ObjectId;
  code: string;
  language: string;
  runtime: number;
  memory: number;
  passedCases: number;
  totalCases: number;
  status: 'pending' | 'passed' | 'failed' | 'tle' | 'mle';
  scores: {
    correctness: number;
    runtime: number;
    memory: number;
    readability: number;
    edgeCases: number;
    total: number;
  };
  aiVerdict?: string;
  timelineEvents: { time: number; event: string }[];
  submittedAt: Date;
}

export interface IBattle extends Document {
  roomId: mongoose.Types.ObjectId;
  problemId: mongoose.Types.ObjectId;
  participants: mongoose.Types.ObjectId[];
  submissions: ISubmission[];
  winnerId?: mongoose.Types.ObjectId;
  startTime: Date;
  endTime?: Date;
  status: 'active' | 'completed';
  aiReport?: {
    winnerVerdict: string;
    codeComparison: string;
    coachingTips: Record<string, string>;
  };
  createdAt: Date;
}

const battleSchema = new Schema<IBattle>({
  roomId: { type: Schema.Types.ObjectId, ref: 'Room', required: true },
  problemId: { type: Schema.Types.ObjectId, ref: 'Problem', required: true },
  participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  submissions: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    code: String,
    language: String,
    runtime: Number,
    memory: Number,
    passedCases: Number,
    totalCases: Number,
    status: { type: String, enum: ['pending', 'passed', 'failed', 'tle', 'mle'], default: 'pending' },
    scores: {
      correctness: { type: Number, default: 0 },
      runtime: { type: Number, default: 0 },
      memory: { type: Number, default: 0 },
      readability: { type: Number, default: 0 },
      edgeCases: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    aiVerdict: String,
    timelineEvents: [{ time: Number, event: String }],
    submittedAt: { type: Date, default: Date.now },
  }],
  winnerId: { type: Schema.Types.ObjectId, ref: 'User' },
  startTime: { type: Date, default: Date.now },
  endTime: Date,
  status: { type: String, enum: ['active', 'completed'], default: 'active' },
  aiReport: {
    winnerVerdict: String,
    codeComparison: String,
    coachingTips: Schema.Types.Mixed,
  },
}, { timestamps: true });

export default mongoose.model<IBattle>('Battle', battleSchema);
