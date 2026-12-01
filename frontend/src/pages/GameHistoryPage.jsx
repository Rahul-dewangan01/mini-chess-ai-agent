import React, { useState } from 'react';
import { useGame } from '../store/GameContext';
import MoveHistory from '../components/History/MoveHistory';
import ChessBoard from '../components/Board/ChessBoard';

export default function GameHistoryPage() {
  const { gameState } = useGame();
  const moves = gameState?.move_history || [];
  const [stepIndex, setStepIndex] = useState(moves.length);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">Game History &amp; Replay</h1>
      <p className="page-subtitle">
        Review the current game&apos;s move log and board state.
      </p>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ paddingLeft: 24 }}>
            <ChessBoard readOnly />
          </div>
          <div className="card" style={{ width: '100%', maxWidth: 400, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setStepIndex(Math.max(0, stepIndex - 1))}
              disabled={stepIndex <= 0}
            >
              ◀ Prev
            </button>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Move {Math.min(stepIndex, moves.length)} / {moves.length}
            </span>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setStepIndex(Math.min(moves.length, stepIndex + 1))}
              disabled={stepIndex >= moves.length}
            >
              Next ▶
            </button>
          </div>
        </div>

        <MoveHistory />
      </div>
    </div>
  );
}
