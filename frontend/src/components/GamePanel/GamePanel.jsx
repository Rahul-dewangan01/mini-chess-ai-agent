import React, { useState } from 'react';
import { useGame } from '../../store/GameContext';
import ChessBoard from '../Board/ChessBoard';
import PlayerInfo from './PlayerInfo';
import GameControls from './GameControls';
import SenseThinkAct from '../AIPanel/SenseThinkAct';
import AIThinking from '../AIPanel/AIThinking';
import MoveExplanation from '../AIPanel/MoveExplanation';
import HintPanel from '../AIPanel/HintPanel';
import MoveHistory from '../History/MoveHistory';
import './GamePanel.css';

export default function GamePanel() {
  const { hint, isAIThinking } = useGame();
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="game-panel">
      <div className="game-layout">
        <div className="left-col">
          <PlayerInfo player={flipped ? 'white' : 'black'} />
          <div style={{ position: 'relative', paddingLeft: 24 }}>
            <ChessBoard flipped={flipped} />
            {isAIThinking && (
              <div className="loading-overlay">
                <div className="spinner" />
                <p>AI is thinking...</p>
              </div>
            )}
          </div>
          <PlayerInfo player={flipped ? 'black' : 'white'} />
          <GameControls flipped={flipped} onToggleFlip={() => setFlipped(f => !f)} />
        </div>
        <div className="right-col">
          <SenseThinkAct />
          <AIThinking />
          <MoveExplanation />
          {hint && <HintPanel />}
        </div>
      </div>
      <div className="bottom-row">
        <MoveHistory />
      </div>
    </div>
  );
}
