import mongoose, { Document, Schema } from 'mongoose';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Topic = 'Arrays' | 'Strings' | 'HashMap' | 'Trees' | 'Graphs' | 'DP' | 'Greedy' | 'Binary Search' | 'Linked List' | 'Recursion';

export interface ITestCase {
  input: string;
  output: string;
  hidden: boolean;
}

export interface IProblem extends Document {
  title: string;
  slug: string;
  description: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  testCases: ITestCase[];
  difficulty: Difficulty;
  topic: Topic;
  timeLimit: number;
  memoryLimit: number;
  starterCode: Record<string, string>;
  createdAt: Date;
}

const problemSchema = new Schema<IProblem>({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  constraints: [{ type: String }],
  examples: [{
    input: String,
    output: String,
    explanation: String,
  }],
  testCases: [{
    input: { type: String, required: true },
    output: { type: String, required: true },
    hidden: { type: Boolean, default: false },
  }],
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  topic: { type: String, required: true },
  timeLimit: { type: Number, default: 2000 },
  memoryLimit: { type: Number, default: 256 },
  starterCode: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });

export default mongoose.model<IProblem>('Problem', problemSchema);
