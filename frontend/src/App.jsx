import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navigation/Navbar';
import PlayGame from './pages/PlayGame';
import AgentArchitecture from './pages/AgentArchitecture';
import AIThinkingPage from './pages/AIThinkingPage';
import ComparisonPage from './pages/ComparisonPage';
import AIvsAIPage from './pages/AIvsAIPage';
import PerformanceDashboard from './pages/PerformanceDashboard';
import GameHistoryPage from './pages/GameHistoryPage';
import AboutPage from './pages/AboutPage';
import { GameProvider } from './store/GameContext';
import './styles/global.css';

function App() {
  return (
    <GameProvider>
      <BrowserRouter>
        <div className="app">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<PlayGame />} />
              <Route path="/architecture" element={<AgentArchitecture />} />
              <Route path="/thinking" element={<AIThinkingPage />} />
              <Route path="/comparison" element={<ComparisonPage />} />
              <Route path="/aivai" element={<AIvsAIPage />} />
              <Route path="/performance" element={<PerformanceDashboard />} />
              <Route path="/history" element={<GameHistoryPage />} />
              <Route path="/about" element={<AboutPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </GameProvider>
  );
}

export default App;
