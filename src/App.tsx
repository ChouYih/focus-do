import { useState } from 'react';
import NavBar from './components/NavBar';
import Today from './components/Today';
import Launcher from './components/Launcher';
import Stats from './components/Stats';
import Settings from './components/Settings';

export default function App() {
  const [tab, setTab] = useState<'today' | 'launcher' | 'stats' | 'settings'>('today');

  return (
    <div className="min-h-screen bg-dark">
      <main>
        {tab === 'today' && <Today />}
        {tab === 'launcher' && <Launcher />}
        {tab === 'stats' && <Stats />}
        {tab === 'settings' && <Settings />}
      </main>
      <NavBar active={tab} onChange={setTab} />
    </div>
  );
}
