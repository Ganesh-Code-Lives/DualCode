import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Code2, Zap, Trophy, Users, ChevronRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="glass fixed top-0 w-full z-50 border-b border-white/5 bg-background/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            <Code2 className="w-6 h-6 text-primary" />
            CodeDuel AI
          </div>
          <div className="flex items-center gap-6 text-sm font-medium">
            <Link to="/features" className="hover:text-primary transition-colors">Features</Link>
            <Link to="/leaderboard" className="hover:text-primary transition-colors">Leaderboard</Link>
            <Link to="/login" className="hover:text-white text-gray-300 transition-colors">Sign In</Link>
            <Link to="/dashboard" className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              Play Now
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-40 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm mb-8 text-gray-300">
            <Zap className="w-4 h-4 text-secondary" />
            AI-Powered Competitive Coding
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
            Code against the world.<br/>
            <span className="bg-gradient-to-r from-primary via-secondary to-pink-500 bg-clip-text text-transparent">
              Judged by AI.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
            Experience real-time coding battles, AI-generated challenges, and instant expert feedback. Master your skills and climb the global leaderboard.
          </p>
          
          <div className="flex items-center justify-center gap-4">
            <Link to="/dashboard" className="bg-white text-black hover:bg-gray-100 px-8 py-4 rounded-xl font-bold transition-all flex items-center gap-2">
              Start Battling <ChevronRight className="w-5 h-5" />
            </Link>
            <button className="glass px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-all flex items-center gap-2">
              <Users className="w-5 h-5" />
              Practice with AI
            </button>
          </div>
        </motion.div>

        {/* Features Preview */}
        <div className="mt-32 grid md:grid-cols-3 gap-6 text-left">
          {[
            { title: "Real-time Multiplayer", desc: "See cursors, typing, and submissions instantly via WebSockets.", icon: Users },
            { title: "AI Problem Generator", desc: "Never run out of challenges. AI generates unique problems on demand.", icon: Zap },
            { title: "Instant AI Judge", desc: "Get detailed analysis on time/space complexity and code readability.", icon: Trophy },
          ].map((f, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }}
              className="glass p-6 rounded-2xl hover:bg-white/[0.03] transition-all cursor-default"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                <f.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">{f.title}</h3>
              <p className="text-gray-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
