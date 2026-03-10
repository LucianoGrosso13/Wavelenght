import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useGameStore } from './store/gameStore';
import HomeScreen from './screens/HomeScreen';
import GameScreen from './screens/GameScreen';
import ResultsScreen from './screens/ResultsScreen';

function App() {
  const screen = useGameStore((s) => s.screen);
  const theme = useGameStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="w-full h-full theme-bg" style={{ transition: 'background-color 0.3s ease' }}>
      <AnimatePresence mode="wait">
        {screen === 'home' && <HomeScreen key="home" />}
        {screen === 'game' && <GameScreen key="game" />}
        {screen === 'results' && <ResultsScreen key="results" />}
      </AnimatePresence>
    </div>
  );
}

export default App;
