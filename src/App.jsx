import "./components/CinematicIntro.css";
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from '@/components/ScrollToTop';
// Add page imports here
import MainMenu from '@/pages/MainMenu';
import DifficultySelect from '@/pages/DifficultySelect';
import Rules from '@/pages/Rules';
import Leaderboard from '@/pages/Leaderboard';
import Settings from '@/pages/Settings';
import ConnectWallet from '@/pages/ConnectWallet';
import Game from '@/pages/Game';
import HeistParticles from '@/components/HeistParticles';
import CinematicIntro from '@/components/CinematicIntro';

function App() {
  return (
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <HeistParticles />
          <CinematicIntro />
          <Routes>
            <Route path="/" element={<MainMenu />} />
            <Route path="/difficulty" element={<DifficultySelect />} />
            <Route path="/rules" element={<Rules />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/wallet" element={<ConnectWallet />} />
            <Route path="/game" element={<Game />} />
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </Router>
        <Toaster />
      </QueryClientProvider>
  )
}

export default App
