import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import BattleArena from './pages/BattleArena';
import BattleResult from './pages/BattleResult';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-background text-foreground selection:bg-primary/30">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/login" element={<Navigate to="/auth" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/battle/:id" element={<BattleArena />} />
            <Route path="/result/:id" element={<BattleResult />} />
          </Routes>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
