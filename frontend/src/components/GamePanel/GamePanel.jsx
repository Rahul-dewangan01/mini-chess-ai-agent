import React, { useState } from 'react';
import { useGame } from '../../store/GameContext';
import ChessBoard from '../Board/ChessBoard';
import PlayerInfo from './PlayerInfo';
import GameControls from './GameControls';
import SenseThinkAct from '../AIPanel/SenseThinkAct';
import ASIPanel from '../AIPanel/ASIPanel';
import AIThinking from '../AIPanel/AIThinking';
import MoveExplanation from '../AIPanel/MoveExplanation';
import HintPanel from '../AIPanel/HintPanel';
import MoveHistory from '../History/MoveHistory';
import './GamePanel.css';

export default function GamePanel() {
  const { gameState, hint, isAIThinking } = useGame();
  const [flipped, setFlipped] = useState(false);

  const turn = gameState?.current_turn || 'white';
  const status = gameState?.game_status;
  const isOver = ['checkmate', 'stalemate', 'draw', 'resigned', 'timeout'].includes(status);

  return (
    <div className="game-panel">
      <div className="game-layout">
        <div className="left-col">
          <div className={`turn-banner ${turn}`}>
            <span>
              {isOver
                ? `GAME OVER — ${(gameState?.end_reason || status || '').toUpperCase()}`
                : turn === 'white'
                ? '⚪ WHITE TO MOVE'
                : '⚫ BLACK TO MOVE'}
            </span>
            {isAIThinking && (
              <span style={{ fontSize: '0.72rem', color: 'var(--accent-secondary)', fontWeight: 600 }}>
                AI Thinking...
              </span>
            )}
          </div>

          <PlayerInfo player={flipped ? 'white' : 'black'} />

          <ChessBoard flipped={flipped} />

          <PlayerInfo player={flipped ? 'black' : 'white'} />
        </div>

        <div className="right-col">
          <SenseThinkAct />
          <ASIPanel />
          <AIThinking />
          <MoveExplanation />
          {hint && <HintPanel />}
          <GameControls flipped={flipped} onToggleFlip={() => setFlipped((f) => !f)} />
          <MoveHistory />
        </div>
      </div>
    </div>
  );
}
