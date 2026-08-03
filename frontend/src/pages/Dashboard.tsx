import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Trophy, Activity, Target, Star, TrendingUp, X, Swords, Users, Lock, Globe, ChevronRight, Loader2, Code2, ClipboardPaste, Zap, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { api } from '../lib/api';

// ─── Problem Parser ─────────────────────────────────────────────────────────
function parseProblemText(raw: string) {
  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean);
  let title = '';
  let difficulty: 'Easy' | 'Medium' | 'Hard' = 'Medium';
  let description = '';

  // Try to detect title on first content line
  if (lines.length > 0) title = lines[0].replace(/^\d+\.\s*/, '').trim();

  // Detect difficulty keywords
  const diffMatch = raw.match(/\b(Easy|Medium|Hard)\b/i);
  if (diffMatch) difficulty = diffMatch[1] as 'Easy' | 'Medium' | 'Hard';

  // Everything after the first line is the description
  description = lines.slice(1).join('\n');

  return { title, difficulty, description };
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuthStore();

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [joinModal, setJoinModal] = useState(false);

  // Create battle form state
  const [step, setStep] = useState<'paste' | 'config'>('paste');
  const [pasteValue, setPasteValue] = useState('');
  const [parsedProblem, setParsedProblem] = useState<{ title: string; difficulty: string; description: string } | null>(null);
  const [language, setLanguage] = useState('JavaScript');
  const [roomType, setRoomType] = useState('private');

  // Join state
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const displayUser = {
    username: user?.username ?? 'Developer',
    rating: user?.rating ?? 1420,
    rank: user?.rank ?? 'Specialist',
    wins: user?.wins ?? 0,
    losses: user?.losses ?? 0,
    xp: user?.xp ?? 0,
    streak: user?.streak ?? 0,
    achievements: user?.achievements ?? [],
  };
  const winRate = displayUser.wins + displayUser.losses > 0
    ? Math.round((displayUser.wins / (displayUser.wins + displayUser.losses)) * 100) : 68;

  const getRankColor = (rank: string) => ({
    'Beginner': 'text-gray-400', 'Pupil': 'text-green-400', 'Specialist': 'text-cyan-400',
    'Expert': 'text-blue-500', 'Master': 'text-purple-500', 'Grandmaster': 'text-red-500',
  }[rank] || 'text-gray-400');

  // ─── Parse Problem ───────────────────────────────────────────────────────
  const handleParseProblem = useCallback(() => {
    if (!pasteValue.trim()) return;
    const parsed = parseProblemText(pasteValue);
    setParsedProblem(parsed);
    setStep('config');
  }, [pasteValue]);

  const resetModal = () => {
    setIsModalOpen(false);
    setStep('paste');
    setPasteValue('');
    setParsedProblem(null);
    setError('');
  };

  // ─── Create Room ─────────────────────────────────────────────────────────
  const handleCreateBattle = async () => {
    setLoading(true);
    setError('');
    try {
      const problemPayload = parsedProblem ?? {
        title: 'Custom Problem',
        difficulty: 'Medium',
        description: pasteValue || 'No description provided.',
      };

      // Store problem in sessionStorage so BattleArena can read it
      sessionStorage.setItem('battleProblem', JSON.stringify(problemPayload));

      let roomCode: string;
      if (token) {
        const data = await api.createRoom(token, {
          difficulty: problemPayload.difficulty,
          topic: 'Custom',
          language,
          type: roomType,
        });
        roomCode = data.roomCode || Math.random().toString(36).substring(2, 8).toUpperCase();
      } else {
        roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      }

      resetModal();
      navigate(`/battle/${roomCode}`);
    } catch {
      const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      resetModal();
      navigate(`/battle/${roomCode}`);
    } finally {
      setLoading(false);
    }
  };

  // ─── Join Room ───────────────────────────────────────────────────────────
  const handleJoinBattle = async () => {
    if (!joinCode.trim()) return;
    setLoading(true);
    setError('');
    try {
      if (token) {
        const data = await api.joinRoom(token, joinCode.trim());
        if (data.roomCode) {
          navigate(`/battle/${data.roomCode}`);
          return;
        }
      }
      navigate(`/battle/${joinCode.trim().toUpperCase()}`);
    } catch {
      navigate(`/battle/${joinCode.trim().toUpperCase()}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <div className="absolute top-0 w-full h-[300px] bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            <Code2 className="w-5 h-5 text-primary" /> CodeDuel AI
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/leaderboard" className="text-sm text-gray-400 hover:text-white transition-colors">Leaderboard</Link>
            {user ? (
              <>
                <span className={`text-sm font-bold ${getRankColor(user.rank)}`}>{user.rank}</span>
                <button onClick={logout} className="text-sm text-gray-400 hover:text-red-400 transition-colors">Sign Out</button>
              </>
            ) : (
              <Link to="/auth" className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-bold transition-all">Sign In</Link>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 pt-24 pb-12">
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold mb-1">Welcome back, {displayUser.username}!</h1>
            <p className="text-gray-400 flex items-center gap-2 text-sm">
              <span className={`font-bold ${getRankColor(displayUser.rank)}`}>{displayUser.rank}</span>
              <span>•</span>
              <span>{displayUser.rating.toLocaleString()} ELO</span>
              <span>•</span>
              <span className="text-yellow-500">🔥 {displayUser.streak} day streak</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setJoinModal(true)} className="glass border border-white/10 text-white px-5 py-3 rounded-xl font-bold transition-all flex items-center gap-2 hover:bg-white/10">
              <Users className="w-5 h-5" /> Join Battle
            </button>
            <button onClick={() => setIsModalOpen(true)} className="bg-primary hover:bg-primary-hover text-white px-5 py-3 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center gap-2">
              <Swords className="w-5 h-5" /> Create Battle
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {[
            { label: 'Current Rating', value: displayUser.rating.toLocaleString(), icon: Trophy, color: 'text-yellow-500', bg: 'bg-yellow-500/10', suffix: 'ELO' },
            { label: 'Matches Won', value: String(displayUser.wins), icon: Target, color: 'text-green-500', bg: 'bg-green-500/10', suffix: 'wins' },
            { label: 'Win Rate', value: `${winRate}%`, icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10', suffix: 'of battles' },
            { label: 'Total XP', value: displayUser.xp.toLocaleString(), icon: Star, color: 'text-purple-500', bg: 'bg-purple-500/10', suffix: 'XP' },
          ].map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="glass p-6 rounded-2xl flex items-center gap-4 hover:bg-white/[0.03] transition-all">
              <div className={`w-14 h-14 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                <stat.icon className={`w-7 h-7 ${stat.color}`} />
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.suffix}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-10">
          <button onClick={() => setIsModalOpen(true)} className="glass p-5 rounded-2xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all text-left flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform"><Swords className="w-6 h-6 text-primary" /></div>
            <div><p className="font-bold">Create Battle</p><p className="text-xs text-gray-400">Paste any problem, share room code</p></div>
            <ChevronRight className="w-5 h-5 text-gray-400 ml-auto" />
          </button>
          <button onClick={() => setJoinModal(true)} className="glass p-5 rounded-2xl border border-secondary/20 bg-secondary/5 hover:bg-secondary/10 transition-all text-left flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform"><Users className="w-6 h-6 text-secondary" /></div>
            <div><p className="font-bold">Join Battle</p><p className="text-xs text-gray-400">Enter room code from friend</p></div>
            <ChevronRight className="w-5 h-5 text-gray-400 ml-auto" />
          </button>
          <Link to="/leaderboard" className="glass p-5 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10 transition-all text-left flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center group-hover:scale-110 transition-transform"><Trophy className="w-6 h-6 text-yellow-500" /></div>
            <div><p className="font-bold">Leaderboard</p><p className="text-xs text-gray-400">Your current rank: #42</p></div>
            <ChevronRight className="w-5 h-5 text-gray-400 ml-auto" />
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Battles */}
          <div className="lg:col-span-2 glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2"><Activity className="w-5 h-5 text-primary" /> Recent Battles</h2>
              <button className="text-primary text-sm font-medium hover:underline">View All</button>
            </div>
            <div className="space-y-3">
              {[
                { opponent: 'alex_dev', result: 'Won', points: '+15', time: '2 hours ago', diff: 'Medium', problem: 'Two Sum' },
                { opponent: 'sarah_codes', result: 'Lost', points: '-8', time: 'Yesterday', diff: 'Hard', problem: 'Coin Change' },
                { opponent: 'byte_ninja', result: 'Won', points: '+12', time: '2 days ago', diff: 'Easy', problem: 'Valid Parentheses' },
              ].map((battle, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold text-sm shrink-0">
                      {battle.opponent[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold">{battle.opponent}</p>
                      <p className="text-xs text-gray-500">{battle.time} • {battle.problem}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs px-2 py-1 rounded-md font-bold ${battle.diff === 'Easy' ? 'bg-green-500/10 text-green-400' : battle.diff === 'Medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}`}>{battle.diff}</span>
                    <div className={`font-bold text-sm ${battle.result === 'Won' ? 'text-green-500' : 'text-red-500'}`}>{battle.result} ({battle.points})</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="glass rounded-2xl p-6">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-6"><Star className="w-5 h-5 text-yellow-500" /> Achievements</h2>
            <div className="space-y-3">
              {[
                { title: 'First Blood', desc: 'Win your first battle', unlocked: true, emoji: '⚔️' },
                { title: 'Speed Demon', desc: 'Solve a medium in < 5 mins', unlocked: true, emoji: '⚡' },
                { title: 'On Fire', desc: '7-day win streak', unlocked: true, emoji: '🔥' },
                { title: 'Unstoppable', desc: 'Win 10 battles in a row', unlocked: false, emoji: '🏆' },
                { title: 'Algorithm Master', desc: 'Solve 50 DP problems', unlocked: false, emoji: '💎' },
              ].map((ach, i) => (
                <div key={i} className={`p-3.5 rounded-xl border flex items-center gap-3 transition-all ${ach.unlocked ? 'bg-primary/10 border-primary/20' : 'bg-white/5 border-white/5 opacity-40'}`}>
                  <span className="text-xl">{ach.emoji}</span>
                  <div><h3 className="font-semibold text-sm">{ach.title}</h3><p className="text-xs text-gray-400">{ach.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ─── CREATE BATTLE MODAL ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass max-w-lg w-full rounded-2xl border border-white/10 relative overflow-hidden">
              
              {/* Progress Steps */}
              <div className="flex border-b border-white/10">
                {[{ label: '1. Paste Problem', key: 'paste' }, { label: '2. Configure', key: 'config' }].map((s, _i) => (
                  <div key={s.key} className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider transition-colors ${step === s.key ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}>
                    {s.label}
                  </div>
                ))}
              </div>

              <button onClick={resetModal} className="absolute top-3 right-4 text-gray-400 hover:text-white z-10"><X className="w-5 h-5" /></button>

              <div className="p-6">
                <AnimatePresence mode="wait">
                  {/* STEP 1: Paste Problem */}
                  {step === 'paste' && (
                    <motion.div key="paste" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
                      <div className="flex items-center gap-2 mb-2">
                        <ClipboardPaste className="w-5 h-5 text-primary" />
                        <h2 className="text-xl font-bold">Paste a Coding Problem</h2>
                      </div>
                      <p className="text-gray-400 text-sm mb-4">
                        Paste any problem — from LeetCode, HackerRank, or even write your own. We'll extract the details automatically.
                      </p>

                      <textarea
                        value={pasteValue}
                        onChange={(e) => setPasteValue(e.target.value)}
                        placeholder={`Paste the full problem here...\n\nExample:\nTwo Sum\nEasy\n\nGiven an array of integers nums and an integer target, return indices of the two numbers such that they add up to target...\n\nExample 1:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]`}
                        rows={10}
                        className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm font-mono outline-none focus:border-primary transition-colors resize-none"
                      />

                      <button onClick={handleParseProblem} disabled={!pasteValue.trim()}
                        className="w-full mt-4 bg-primary hover:bg-primary-hover disabled:opacity-40 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                        <Zap className="w-5 h-5" /> Extract & Continue
                      </button>
                    </motion.div>
                  )}

                  {/* STEP 2: Configure & Launch */}
                  {step === 'config' && parsedProblem && (
                    <motion.div key="config" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-5">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="w-5 h-5 text-green-400" />
                          <h2 className="text-xl font-bold">Problem Extracted!</h2>
                        </div>
                        {/* Parsed preview */}
                        <div className="bg-black/30 border border-white/10 rounded-xl p-4 mb-4">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-bold text-white">{parsedProblem.title || 'Custom Problem'}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${parsedProblem.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' : parsedProblem.difficulty === 'Hard' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                              {parsedProblem.difficulty}
                            </span>
                          </div>
                          <p className="text-gray-400 text-xs line-clamp-3">{parsedProblem.description}</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Language</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['JavaScript', 'Python', 'Java', 'C++', 'Go', 'Rust'].map(l => (
                            <button key={l} onClick={() => setLanguage(l)}
                              className={`py-2 rounded-lg text-sm font-semibold border transition-colors ${language === l ? 'bg-primary text-white border-primary' : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10'}`}>
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Room Type</label>
                        <div className="flex gap-2">
                          <button onClick={() => setRoomType('private')} className={`flex-1 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${roomType === 'private' ? 'bg-primary text-white border-primary' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                            <Lock className="w-4 h-4" /> Private
                          </button>
                          <button onClick={() => setRoomType('public')} className={`flex-1 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-sm font-semibold transition-colors ${roomType === 'public' ? 'bg-primary text-white border-primary' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}>
                            <Globe className="w-4 h-4" /> Public
                          </button>
                        </div>
                      </div>

                      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" />{error}</div>}

                      <div className="flex gap-3">
                        <button onClick={() => { setStep('paste'); setError(''); }} className="px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-colors text-sm font-bold">
                          ← Back
                        </button>
                        <button onClick={handleCreateBattle} disabled={loading}
                          className="flex-1 bg-primary hover:bg-primary-hover disabled:opacity-60 text-white py-3 rounded-xl font-bold transition-all shadow-[0_0_20px_rgba(99,102,241,0.3)] flex items-center justify-center gap-2">
                          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Swords className="w-5 h-5" /> Generate Room & Battle</>}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── JOIN BATTLE MODAL ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {joinModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="glass max-w-sm w-full rounded-2xl p-6 border border-white/10 relative">
              <button onClick={() => { setJoinModal(false); setError(''); }} className="absolute top-4 right-4 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2"><Users className="w-6 h-6 text-primary" /> Join a Battle</h2>
              <p className="text-gray-400 text-sm mb-5">Enter the 6-character room code your friend shared.</p>
              <input type="text" value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="X8K2P1"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white placeholder-gray-600 outline-none focus:border-primary transition-colors text-center text-2xl font-mono tracking-[0.5em] mb-4"
                maxLength={6} />
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">{error}</div>}
              <button onClick={handleJoinBattle} disabled={loading || !joinCode.trim()}
                className="w-full bg-primary hover:bg-primary-hover disabled:opacity-60 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><ChevronRight className="w-5 h-5" /> Join Battle</>}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
