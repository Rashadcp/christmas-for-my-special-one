import { useState } from 'react';
import { SceneOneIntro } from './components/SceneOneIntro.jsx';
import { SceneTwoGifts } from './components/SceneTwoGifts.jsx';
import { SceneThreeQuestion } from './components/SceneThreeQuestion.jsx';

export default function App() {
  const [stage, setStage] = useState('intro'); // 'intro' | 'gifts' | 'question'
  const [runKey, setRunKey] = useState(0);

  const handleReplay = () => {
    setRunKey((k) => k + 1);
    setStage('intro');
  };

  return (
    <main className="h-[100dvh] w-full overflow-hidden">
      {stage === 'intro' && (
        <SceneOneIntro key={runKey} onComplete={() => setStage('gifts')} />
      )}
      {stage === 'gifts' && (
        <SceneTwoGifts onNext={() => setStage('question')} />
      )}
      {stage === 'question' && (
        <SceneThreeQuestion onReplay={handleReplay} />
      )}
    </main>
  );
}
