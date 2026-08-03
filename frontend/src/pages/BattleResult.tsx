import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, ArrowLeft, Bot, Send, Play, Loader2, Zap, Star, Code2, TrendingUp, RotateCcw } from 'lucide-react';

interface Result {
  winner: string;
  problem: { title: string; difficulty: string; description: string };
  scores: {
    you: { correctness: number; runtime: number; memory: number; readability: number; edgeCases: number; total: number };
    opponent: { correctness: number; runtime: number; memory: number; readability: number; edgeCases: number; total: number };
  };
  yourCode: string;
  opponentCode: string;
  aiVerdict: string;
  ratingChange: number;
  xpGained: number;
  achievement?: string;
}

interface Message { id: number; role: 'user' | 'assistant'; text: string; }

const MOCK_AI_REPLIES: Record<string, string> = {
  default: "Great question! Based on your battle, the HashMap approach excels here because it reduces the time complexity from O(n²) to O(n) by trading memory for speed. For each element, instead of scanning the entire array, you look up its complement in O(1) time.",
  'why did i lose': "You won this battle! But in future battles, the most common cause of losing is using a brute-force nested loop when a more efficient data structure (like a HashMap or Set) can solve it in a single pass.",
  'explain': "Your solution works by iterating through the array once. For each number `x`, you check if `target - x` exists in the HashMap. If it does, you've found your pair. If not, you store `x` and its index. This guarantees a single O(n) pass.",
  'binary search': "Binary search requires a sorted array and finds a single target, not a pair. For Two Sum, you'd need to sort first (O(n log n)), then for each element binary-search for the complement. This is O(n log n) — worse than the O(n) HashMap approach.",
  'harder': "Try **3Sum** (Medium): given an array, find all unique triplets that sum to zero. It requires sorting + two-pointer technique. Or try **Subarray Sum Equals K** (Medium) which uses a prefix sum + HashMap.",
  'java': "```java\npublic int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> map = new HashMap<>();\n    for (int i = 0; i < nums.length; i++) {\n        int complement = target - nums[i];\n        if (map.containsKey(complement)) {\n            return new int[]{map.get(complement), i};\n        }\n        map.put(nums[i], i);\n    }\n    return new int[]{}; // no solution\n}\n```",
};

function getMockReply(msg: string): string {
  const lower = msg.toLowerCase();
  for (const key of Object.keys(MOCK_AI_REPLIES)) {
    if (key !== 'default' && lower.includes(key)) return MOCK_AI_REPLIES[key];
  }
  return MOCK_AI_REPLIES.default;
}

export default function BattleResult() {
  const { id: _id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [result, setResult] = useState<Result | null>(null);
  const [activeTab, setActiveTab] = useState<'summary' | 'code' | 'chat'>('summary');
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'assistant', text: "Battle complete! 🎉 I've analyzed both solutions. Ask me anything — why you won, how to improve, explain the optimal approach, or generate a harder problem!" },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem('battleResult');
      if (stored) setResult(JSON.parse(stored));
    } catch {
      // Use demo data
    }
    if (!result) {
      setResult({
        winner: 'You',
        problem: { title: 'Two Sum', difficulty: 'Easy', description: '' },
        scores: {
          you: { correctness: 50, runtime: 20, memory: 10, readability: 8, edgeCases: 8, total: 96 },
          opponent: { correctness: 40, runtime: 10, memory: 10, readability: 10, edgeCases: 6, total: 76 },
        },
        yourCode: `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const comp = target - nums[i];\n    if (map.has(comp)) return [map.get(comp), i];\n    map.set(nums[i], i);\n  }\n}`,
        opponentCode: `function twoSum(nums, target) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) return [i, j];\n    }\n  }\n}`,
        aiVerdict: 'Excellent use of HashMap for O(n) lookup. You correctly handled the complement check and returned immediately on finding the answer. Opponent used O(n²) brute force which caused TLE on hidden test cases.',
        ratingChange: 16,
        xpGained: 120,
        achievement: 'Speed Demon',
      });
    }
  }, []);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const sendMessage = async () => {
    if (!chatInput.trim() || aiThinking) return;
    const userMsg: Message = { id: Date.now(), role: 'user', text: chatInput };
    setMessages(p => [...p, userMsg]);
    setChatInput('');
    setAiThinking(true);
    await new Promise(r => setTimeout(r, 1200));
    const reply = getMockReply(chatInput);
    setMessages(p => [...p, { id: Date.now() + 1, role: 'assistant', text: reply }]);
    setAiThinking(false);
  };

  if (!result) return (
    <div className="h-screen bg-background flex items-center justify-center">
      <Loader2 className="w-8 h-8 text-primary animate-spin" />
    </div>
  );

  const { you, opponent } = result.scores;
  const isWin = result.winner === 'You';

  const scoreRows = [
    { label: 'Correctness', max: 50, you: you.correctness, opp: opponent.correctness },
    { label: 'Runtime', max: 20, you: you.runtime, opp: opponent.runtime },
    { label: 'Memory', max: 10, you: you.memory, opp: opponent.memory },
    { label: 'Readability', max: 10, you: you.readability, opp: opponent.readability },
    { label: 'Edge Cases', max: 10, you: you.edgeCases, opp: opponent.edgeCases },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ─── Header ──────────────────────────────────────────────────────────── */}
      <header className="border-b border-white/10 bg-surface/80 backdrop-blur-md px-6 h-14 flex items-center justify-between sticky top-0 z-20">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" /> Dashboard
        </button>
        <div className="flex items-center gap-2 font-bold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          <Code2 className="w-5 h-5 text-primary" /> CodeDuel AI
        </div>
        <button onClick={() => navigate('/dashboard')} className="bg-primary hover:bg-primary-hover text-white px-4 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2">
          <RotateCcw className="w-4 h-4" /> Rematch
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* ─── Victory Banner ───────────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className={`rounded-2xl p-8 text-center mb-8 border relative overflow-hidden ${isWin ? 'bg-gradient-to-br from-yellow-500/10 via-surface to-primary/10 border-yellow-500/20' : 'bg-gradient-to-br from-red-500/10 via-surface to-surface border-red-500/20'}`}>
          <Trophy className={`w-16 h-16 mx-auto mb-3 ${isWin ? 'text-yellow-400' : 'text-gray-500'}`} />
          <h1 className="text-4xl font-extrabold mb-2">{isWin ? '🏆 VICTORY' : '💔 DEFEAT'}</h1>
          <p className="text-xl text-gray-300 mb-4">{result.problem.title}</p>

          <div className="flex items-center justify-center gap-6 flex-wrap">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${isWin ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
              <TrendingUp className="w-4 h-4" />
              Rating {isWin ? '+' : ''}{result.ratingChange}
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
              <Star className="w-4 h-4" />
              +{result.xpGained} XP
            </div>
            {result.achievement && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30">
                <Zap className="w-4 h-4" />
                {result.achievement} Unlocked!
              </div>
            )}
          </div>
        </motion.div>

        {/* ─── Tabs ─────────────────────────────────────────────────────────── */}
        <div className="flex gap-1 bg-white/5 rounded-xl p-1 border border-white/10 mb-6">
          {[
            { key: 'summary', label: '📊 Score Breakdown' },
            { key: 'code', label: '💻 Code Comparison' },
            { key: 'chat', label: '🤖 Ask AI' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${activeTab === tab.key ? 'bg-primary text-white shadow' : 'text-gray-400 hover:text-white'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* ─── Summary Tab ────────────────────────────────────────────────── */}
          {activeTab === 'summary' && (
            <motion.div key="summary" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {/* Score totals */}
              <div className="flex gap-4 mb-6">
                <div className="flex-1 glass rounded-2xl p-6 text-center border border-green-500/20 bg-green-500/5">
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Your Score</p>
                  <p className="text-5xl font-extrabold text-green-400">{you.total}</p>
                </div>
                <div className="flex items-center text-gray-500 text-2xl font-bold">VS</div>
                <div className="flex-1 glass rounded-2xl p-6 text-center border border-gray-700/50">
                  <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Opponent</p>
                  <p className="text-5xl font-extrabold text-gray-400">{opponent.total}</p>
                </div>
              </div>

              {/* Score rows */}
              <div className="glass rounded-2xl overflow-hidden border border-white/10 mb-6">
                <div className="grid grid-cols-3 text-xs font-bold uppercase tracking-wider text-gray-500 px-6 py-3 border-b border-white/10">
                  <span>You</span><span className="text-center">Category</span><span className="text-right">Opponent</span>
                </div>
                {scoreRows.map((row, i) => {
                  const youPct = (row.you / row.max) * 100;
                  const oppPct = (row.opp / row.max) * 100;
                  return (
                    <div key={i} className="px-6 py-4 border-b border-white/5 last:border-0">
                      <div className="grid grid-cols-3 items-center mb-2">
                        <span className={`font-bold text-lg ${row.you >= row.opp ? 'text-green-400' : 'text-yellow-400'}`}>{row.you} <span className="text-xs text-gray-500">/ {row.max}</span></span>
                        <span className="text-center text-sm text-gray-400 font-medium">{row.label}</span>
                        <span className={`font-bold text-lg text-right ${row.opp >= row.you ? 'text-green-400' : 'text-red-400'}`}>{row.opp} <span className="text-xs text-gray-500">/ {row.max}</span></span>
                      </div>
                      <div className="flex h-1.5 rounded-full overflow-hidden bg-white/5 gap-px">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${youPct}%` }} transition={{ delay: i * 0.1, duration: 0.6 }}
                          className={`rounded-l-full ${row.you >= row.opp ? 'bg-green-500' : 'bg-yellow-500'}`} />
                        <motion.div initial={{ width: 0 }} animate={{ width: `${oppPct}%` }} transition={{ delay: i * 0.1 + 0.1, duration: 0.6 }}
                          className={`rounded-r-full ${row.opp >= row.you ? 'bg-green-500' : 'bg-red-500'}`} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* AI Verdict */}
              <div className="glass rounded-2xl p-6 border border-primary/20 bg-primary/5">
                <h3 className="font-bold text-primary flex items-center gap-2 mb-3"><Bot className="w-5 h-5" /> AI Verdict</h3>
                <p className="text-gray-300 leading-relaxed">{result.aiVerdict}</p>
              </div>
            </motion.div>
          )}

          {/* ─── Code Comparison Tab ────────────────────────────────────────── */}
          {activeTab === 'code' && (
            <motion.div key="code" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-2 gap-4">
              <div className="glass rounded-2xl overflow-hidden border border-green-500/20">
                <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center">
                  <span className="font-bold text-green-400">✅ Your Solution</span>
                  <div className="flex gap-3 text-xs text-gray-400 font-mono">
                    <span className="text-green-400">O(n)</span>
                    <span>HashMap</span>
                  </div>
                </div>
                <pre className="p-4 text-xs text-gray-300 font-mono overflow-auto bg-black/30 max-h-96">{result.yourCode}</pre>
                <div className="px-4 py-2 bg-green-500/5 border-t border-green-500/20 text-xs text-green-400 font-semibold">
                  ✔ O(n) Time · O(n) Space · All test cases passed
                </div>
              </div>

              <div className="glass rounded-2xl overflow-hidden border border-red-500/20">
                <div className="px-4 py-3 border-b border-white/10 flex justify-between items-center">
                  <span className="font-bold text-yellow-400">❌ Opponent Solution</span>
                  <div className="flex gap-3 text-xs text-gray-400 font-mono">
                    <span className="text-red-400">O(n²)</span>
                    <span>Brute Force</span>
                  </div>
                </div>
                <pre className="p-4 text-xs text-gray-300 font-mono overflow-auto bg-black/30 max-h-96">{result.opponentCode}</pre>
                <div className="px-4 py-2 bg-red-500/5 border-t border-red-500/20 text-xs text-red-400 font-semibold">
                  ❌ Time Limit Exceeded on hidden test cases
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── AI Chat Tab ─────────────────────────────────────────────────── */}
          {activeTab === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="glass rounded-2xl border border-white/10 overflow-hidden flex flex-col" style={{ height: '520px' }}>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${msg.role === 'assistant' ? 'bg-primary/20 text-primary' : 'bg-white/10 text-white'}`}>
                      {msg.role === 'assistant' ? <Bot className="w-4 h-4" /> : 'You'}
                    </div>
                    <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'assistant' ? 'bg-white/5 border border-white/10 text-gray-200' : 'bg-primary text-white'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {aiThinking && (
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center"><Bot className="w-4 h-4 text-primary" /></div>
                    <div className="bg-white/5 border border-white/10 px-4 py-3 rounded-2xl flex items-center gap-2">
                      <Loader2 className="w-4 h-4 text-primary animate-spin" />
                      <span className="text-sm text-gray-400">Analyzing...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Quick prompts */}
              <div className="px-4 pt-2 flex gap-2 flex-wrap border-t border-white/5">
                {['Why did I win?', 'Explain the optimal approach', 'Generate a harder problem', 'Show Java solution'].map(p => (
                  <button key={p} onClick={() => { setChatInput(p); }}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                    {p}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="p-4 flex gap-3">
                <input value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Ask anything about this battle..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-primary transition-colors" />
                <button onClick={sendMessage} disabled={aiThinking || !chatInput.trim()}
                  className="bg-primary hover:bg-primary-hover disabled:opacity-50 p-2.5 rounded-xl transition-all">
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ─── Bottom Actions ───────────────────────────────────────────────── */}
        <div className="flex gap-4 mt-8 justify-center">
          <button onClick={() => navigate('/dashboard')} className="glass border border-white/10 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" /> Dashboard
          </button>
          <button onClick={() => navigate('/dashboard')} className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center gap-2">
            <Play className="w-5 h-5 fill-current" /> Battle Again
          </button>
        </div>
      </div>
    </div>
  );
}
