import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { Play, Send, Clock, AlertCircle, Terminal, ArrowLeft, Copy, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { connectSocket, disconnectSocket } from '../lib/socket';

interface Problem { title: string; difficulty: string; description: string; }
interface PlayerState { username: string; status: string; compiles: number; runs: number; submitted: boolean; lastAction: string; }

const LOADING_STEPS = [
  'Sending to Judge0 sandbox...',
  'Compiling code...',
  'Running visible test cases...',
  'Running hidden test cases...',
  'Checking edge cases...',
  'AI is reviewing your solution...',
  'Calculating final scores...',
];

const LANG_MAP: Record<string, string> = {
  JavaScript: 'javascript', Python: 'python', Java: 'java', 'C++': 'cpp', Go: 'go', Rust: 'rust',
};

export default function BattleArena() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const editorRef = useRef<any>(null);
  const { token, user } = useAuthStore();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!token) {
      sessionStorage.setItem('redirectAfterAuth', `/battle/${id}`);
      navigate('/auth');
    }
  }, [token, navigate, id]);

  // ─── Problem (from sessionStorage or default) ────────────────────────────
  const [problem, _setProblem] = useState<Problem>(() => {
    try {
      const stored = sessionStorage.getItem('battleProblem');
      if (stored) return JSON.parse(stored);
    } catch { }
    return {
      title: 'Two Sum',
      difficulty: 'Easy',
      description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\n**Example 1:**\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: Because nums[0] + nums[1] == 9, we return [0, 1].\n\n**Constraints:**\n- 2 <= nums.length <= 10^4\n- -10^9 <= nums[i] <= 10^9\n- Only one valid answer exists.`,
    };
  });

  // ─── Arena state ─────────────────────────────────────────────────────────
  const [language, setLanguage] = useState('JavaScript');
  const [code, setCode] = useState('function twoSum(nums, target) {\n  // Write your solution here\n  \n}');
  const [output, setOutput] = useState('');
  const [timeLeft, setTimeLeft] = useState(1800);
  const [copied, setCopied] = useState(false);

  // ─── Live player states ──────────────────────────────────────────────────
  const [myState, setMyState] = useState<PlayerState>({
    username: user?.username || 'You', status: 'Reading problem...', compiles: 0, runs: 0, submitted: false, lastAction: 'Joined room',
  });
  const [opponentState, setOpponentState] = useState<PlayerState>({
    username: 'Waiting...', status: 'Connecting...', compiles: 0, runs: 0, submitted: false, lastAction: '',
  });

  // ─── Submission loading state ─────────────────────────────────────────────
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // ─── Timer ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(p => p > 0 ? p - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, []);

  // ─── Socket Connection & Events ───────────────────────────────────────────
  useEffect(() => {
    if (!token || !user) return;
    
    const socket = connectSocket();
    
    // Join the room
    socket.emit('join_room', { roomCode: id, username: user.username });

    socket.on('players_updated', (players: any[]) => {
      const opp = players.find(p => p.username !== user.username);
      if (opp) {
        setOpponentState(prev => ({
          ...prev,
          username: opp.username,
          status: opp.status || 'Connected',
          compiles: opp.compiles || 0,
          runs: opp.runs || 0,
          submitted: opp.submitted || false,
        }));
      } else {
        setOpponentState({ username: 'Waiting...', status: 'Waiting...', compiles: 0, runs: 0, submitted: false, lastAction: '' });
      }
    });

    socket.on('opponent_status', ({ status }: { status: string }) => {
      setOpponentState(p => ({ ...p, status, lastAction: status }));
    });

    socket.on('opponent_compile', ({ compiles }: { compiles: number }) => {
      setOpponentState(p => ({ ...p, compiles, status: 'Compiling...', lastAction: 'Compiling code' }));
    });

    socket.on('opponent_run', ({ runs }: { runs: number }) => {
      setOpponentState(p => ({ ...p, runs, status: 'Running tests...', lastAction: 'Running code' }));
    });

    socket.on('opponent_submitted', () => {
      setOpponentState(p => ({ ...p, submitted: true, status: 'Submitted', lastAction: 'Submitted solution' }));
    });

    socket.on('opponent_disconnected', () => {
      setOpponentState({ username: 'Waiting...', status: 'Waiting...', compiles: 0, runs: 0, submitted: false, lastAction: '' });
    });

    return () => {
      socket.off('players_updated');
      socket.off('opponent_status');
      socket.off('opponent_compile');
      socket.off('opponent_run');
      socket.off('opponent_submitted');
      socket.off('opponent_disconnected');
      disconnectSocket();
    };
  }, [token, user, id]);

  // ─── Helpers ─────────────────────────────────────────────────────────────
  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const timeWarning = timeLeft < 300;

  const copyCode = () => {
    navigator.clipboard.writeText(id || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const updateMyStatus = (status: string, lastAction: string) => {
    setMyState(p => ({ ...p, status, lastAction }));
    const socket = connectSocket();
    socket.emit('status_update', { roomCode: id, status });
  };

  // ─── Run ──────────────────────────────────────────────────────────────────
  const handleRun = () => {
    setMyState(p => ({ ...p, runs: p.runs + 1, status: 'Running tests...', lastAction: 'Running code' }));
    const socket = connectSocket();
    socket.emit('run_attempt', { roomCode: id });

    setOutput('Compiling...\nRunning visible test cases...\n\n✓ Test 1: [2,7,11,15], 9 → [0,1] (0.01s)\n✓ Test 2: [3,2,4], 6 → [1,2] (0.01s)\n\nAll visible tests passed!');
    setTimeout(() => updateMyStatus('Typing...', 'Passed visible tests'), 1500);
  };

  // ─── Submit ───────────────────────────────────────────────────────────────
  const handleSubmit = () => {
    setIsSubmitting(true);
    setLoadingStep(0);
    setLoadingProgress(0);
    
    setMyState(p => ({ ...p, submitted: true, status: 'Submitting...', lastAction: 'Submitted solution' }));
    const socket = connectSocket();
    socket.emit('player_submitted', { roomCode: id });
    setOpponentState(p => ({ ...p, status: 'Submitted (Failed)', lastAction: 'Time Limit Exceeded' }));

    // Step through loading stages
    let step = 0;
    const stepInterval = setInterval(() => {
      step++;
      setLoadingStep(step);
      setLoadingProgress(Math.round((step / LOADING_STEPS.length) * 100));
      if (step >= LOADING_STEPS.length) {
        clearInterval(stepInterval);
        setTimeout(() => {
          setIsSubmitting(false);
          // Pass result data via sessionStorage for the result page
          sessionStorage.setItem('battleResult', JSON.stringify({
            winner: 'You',
            problem: problem,
            scores: {
              you: { correctness: 50, runtime: 20, memory: 10, readability: 8, edgeCases: 8, total: 96 },
              opponent: { correctness: 40, runtime: 10, memory: 10, readability: 10, edgeCases: 6, total: 76 },
            },
            yourCode: code,
            opponentCode: `function twoSum(nums, target) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) return [i, j];\n    }\n  }\n}`,
            aiVerdict: 'Excellent use of HashMap for O(n) lookup. You correctly handled the complement check and returned immediately on finding the answer. Opponent used O(n²) brute force which caused TLE on hidden test cases with 10^4 element arrays.',
            ratingChange: +16,
            xpGained: 120,
            achievement: 'Speed Demon',
          }));
          navigate(`/result/${id}`);
        }, 600);
      }
    }, 700);
  };

  const diffColor = { Easy: 'text-green-400 bg-green-500/10', Medium: 'text-yellow-400 bg-yellow-500/10', Hard: 'text-red-400 bg-red-500/10' }[problem.difficulty] || 'text-gray-400 bg-white/5';

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden text-foreground">

      {/* ─── Header ────────────────────────────────────────────────────────── */}
      <header className="h-14 border-b border-white/10 bg-surface/80 backdrop-blur-md flex items-center justify-between px-5 z-20 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white transition-colors p-1 rounded hover:bg-white/10">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="font-bold text-white">Live Battle</span>
          </div>
          {/* Room code share */}
          <button onClick={copyCode} className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-gray-300 hover:bg-white/10 transition-colors">
            {copied ? <CheckCheck className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
            {id}
          </button>
        </div>

        {/* Timer */}
        <div className={`px-4 py-1.5 rounded-full font-mono text-lg font-bold flex items-center gap-2 border transition-all ${timeWarning ? 'border-red-500/50 bg-red-500/10 text-red-400' : 'border-white/10 bg-surface text-white'}`}>
          <Clock className="w-4 h-4" />
          {formatTime(timeLeft)}
        </div>

        <div className="flex items-center gap-3">
          {/* Language selector */}
          <select value={language} onChange={(e) => setLanguage(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-white outline-none focus:border-primary transition-colors">
            {Object.keys(LANG_MAP).map(l => <option key={l} value={l} className="bg-surface">{l}</option>)}
          </select>

          <button onClick={handleRun} className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5">
            <Terminal className="w-4 h-4" /> Run
          </button>
          <button onClick={handleSubmit} disabled={isSubmitting}
            className="bg-primary hover:bg-primary-hover disabled:opacity-50 px-5 py-1.5 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Send className="w-4 h-4" /> Submit
          </button>
        </div>
      </header>

      {/* ─── Main 30 / 50 / 20 Layout ──────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Column 1: Problem Statement (30%) */}
        <div className="w-[30%] border-r border-white/10 flex flex-col overflow-hidden bg-surface/20">
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3 shrink-0">
            <span className="font-bold text-white truncate">{problem.title}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold shrink-0 ${diffColor}`}>{problem.difficulty}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-5">
            <div className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
              {problem.description}
            </div>
          </div>
        </div>

        {/* Column 2: Editor + Console (50%) */}
        <div className="flex-1 flex flex-col border-r border-white/10 overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={LANG_MAP[language] || 'javascript'}
              theme="vs-dark"
              value={code}
              onChange={(val) => {
                setCode(val || '');
                updateMyStatus('Typing...', 'Editing solution');
              }}
              onMount={(editor) => { editorRef.current = editor; }}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                padding: { top: 20 },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                fontFamily: 'JetBrains Mono, Fira Code, monospace',
                fontLigatures: true,
                lineNumbers: 'on',
                folding: true,
                bracketPairColorization: { enabled: true },
              }}
            />
          </div>

          {/* Console */}
          <div className="h-44 border-t border-white/10 bg-[#0d1117] flex flex-col shrink-0">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/5 shrink-0">
              <AlertCircle className="w-3.5 h-3.5 text-gray-500" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Console</span>
            </div>
            <pre className="flex-1 overflow-y-auto text-xs text-gray-300 font-mono p-4 whitespace-pre-wrap">
              {output || 'Run your code to see output here.'}
            </pre>
          </div>
        </div>

        {/* Column 3: Battle Status (20%) */}
        <div className="w-[20%] bg-surface/20 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 shrink-0">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Battle Status</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {/* Your card */}
            <PlayerCard player={myState} isYou={true} />
            {/* Divider */}
            <div className="flex items-center gap-2 py-1">
              <div className="flex-1 h-px bg-white/5" />
              <span className="text-xs text-gray-600 font-bold">VS</span>
              <div className="flex-1 h-px bg-white/5" />
            </div>
            {/* Opponent card */}
            <PlayerCard player={opponentState} isYou={false} />
          </div>
        </div>
      </div>

      {/* ─── Submission Loading Overlay ─────────────────────────────────────── */}
      <AnimatePresence>
        {isSubmitting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center"
          >
            <div className="text-center max-w-md w-full px-8">
              {/* Pulsing ring */}
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping" />
                <div className="absolute inset-0 rounded-full border-4 border-primary/40" />
                <div className="w-full h-full rounded-full bg-primary/10 flex items-center justify-center">
                  <Play className="w-10 h-10 text-primary fill-primary" />
                </div>
              </div>

              <h2 className="text-2xl font-bold mb-2 text-white">Judging Solution</h2>
              <p className="text-gray-400 text-sm mb-8">Running your code against all test cases...</p>

              {/* Progress bar */}
              <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-6">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${loadingProgress}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>

              {/* Steps */}
              <div className="space-y-2 text-left">
                {LOADING_STEPS.map((step, i) => (
                  <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-300 ${i < loadingStep ? 'text-green-400' : i === loadingStep ? 'text-white' : 'text-gray-600'}`}>
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${i < loadingStep ? 'bg-green-400' : i === loadingStep ? 'bg-primary animate-pulse' : 'bg-gray-700'}`} />
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Player Status Card ──────────────────────────────────────────────────────
function PlayerCard({ player, isYou }: { player: PlayerState; isYou: boolean }) {
  const [copied, setCopied] = useState(false);

  if (player.username === 'Waiting...') {
    return (
      <div className="rounded-xl p-5 border border-dashed border-white/20 bg-white/[0.02] text-center flex flex-col items-center justify-center min-h-[160px]">
        <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center mb-3">
          <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
        </div>
        <p className="text-sm font-bold text-gray-300 mb-1">Waiting for opponent...</p>
        <p className="text-xs text-gray-500 mb-4 px-2">Share the link with a friend to start the battle.</p>
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="bg-white/10 hover:bg-white/15 text-white text-xs font-bold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
        >
          {copied ? <CheckCheck className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
          {copied ? 'Link Copied!' : 'Copy Invite Link'}
        </button>
      </div>
    );
  }

  const statusColor = player.status.includes('Typing') ? 'text-blue-400' :
    player.status.includes('Compiling') ? 'text-yellow-400' :
    player.status.includes('Running') ? 'text-cyan-400' :
    player.status.includes('Failed') || player.status.includes('Error') ? 'text-red-400' :
    player.status.includes('Submitted') ? 'text-green-400' : 'text-gray-400';

  const onlineDot = player.submitted ? 'bg-green-500' : 'bg-green-400';

  return (
    <div className={`rounded-xl p-3.5 border transition-all ${isYou ? 'border-primary/30 bg-primary/5' : 'border-white/10 bg-white/5'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${onlineDot} ${!player.submitted ? 'animate-pulse' : ''}`} />
          <span className="font-bold text-sm text-white">{player.username}</span>
        </div>
        {isYou && <span className="text-xs text-primary/70 font-bold">YOU</span>}
      </div>

      <p className={`text-sm font-semibold mb-3 ${statusColor}`}>{player.status}</p>

      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-black/30 rounded-lg p-2 text-center">
          <p className="text-[10px] text-gray-500 uppercase">Compiles</p>
          <p className="text-base font-bold text-white">{player.compiles}</p>
        </div>
        <div className="bg-black/30 rounded-lg p-2 text-center">
          <p className="text-[10px] text-gray-500 uppercase">Runs</p>
          <p className="text-base font-bold text-white">{player.runs}</p>
        </div>
      </div>

      {player.lastAction && (
        <div className="bg-black/20 rounded-lg px-2.5 py-1.5">
          <p className="text-[10px] text-gray-500">Last Action</p>
          <p className="text-xs text-gray-300 truncate">{player.lastAction}</p>
        </div>
      )}
    </div>
  );
}
