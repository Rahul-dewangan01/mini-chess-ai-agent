import React, { useState, useEffect } from 'react';
import { useGame } from '../store/GameContext';
import MoveHistory from '../components/History/MoveHistory';
import ChessBoard from '../components/Board/ChessBoard';

// Initial 5x5 board grid for step 0 replay
const INITIAL_BOARD = {
  grid: {
    '0,0': { color: 'black', type: 'rook' },
    '0,1': { color: 'black', type: 'knight' },
    '0,2': { color: 'black', type: 'queen' },
    '0,3': { color: 'black', type: 'king' },
    '0,4': { color: 'black', type: 'bishop' },
    '1,0': { color: 'black', type: 'pawn' },
    '1,1': { color: 'black', type: 'pawn' },
    '1,2': { color: 'black', type: 'pawn' },
    '1,3': { color: 'black', type: 'pawn' },
    '1,4': { color: 'black', type: 'pawn' },
    '3,0': { color: 'white', type: 'pawn' },
    '3,1': { color: 'white', type: 'pawn' },
    '3,2': { color: 'white', type: 'pawn' },
    '3,3': { color: 'white', type: 'pawn' },
    '3,4': { color: 'white', type: 'pawn' },
    '4,0': { color: 'white', type: 'bishop' },
    '4,1': { color: 'white', type: 'knight' },
    '4,2': { color: 'white', type: 'queen' },
    '4,3': { color: 'white', type: 'king' },
    '4,4': { color: 'white', type: 'rook' },
  },
};

export default function GameHistoryPage() {
  const { gameState, aiCycleInfo } = useGame();
  const moves = gameState?.move_history || [];
  const [stepIndex, setStepIndex] = useState(moves.length);

  useEffect(() => {
    setStepIndex(moves.length);
  }, [moves.length]);

  const clampedStep = Math.min(Math.max(0, stepIndex), moves.length);
  const replayBoard =
    clampedStep === 0
      ? INITIAL_BOARD
      : moves[clampedStep - 1]?.board_after || gameState?.board;

  const aiMoves = moves.filter((m) => m.color === 'black');
  const captures = moves.filter((m) => m.captured);

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">Game History &amp; Replay</h1>
      <p className="page-subtitle">
        Navigate previous positions, export move notation, and review AI performance.
      </p>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}>
          <ChessBoard readOnly boardData={replayBoard} />

          <div className="card" style={{ width: '100%', maxWidth: 480, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setStepIndex(0)} disabled={clampedStep <= 0}>
              ⏮ Start
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setStepIndex(Math.max(0, clampedStep - 1))} disabled={clampedStep <= 0}>
              ◀ Prev
            </button>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Move {clampedStep} / {moves.length}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => setStepIndex(Math.min(moves.length, clampedStep + 1))} disabled={clampedStep >= moves.length}>
              Next ▶
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setStepIndex(moves.length)} disabled={clampedStep >= moves.length}>
              Current ⏭
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <MoveHistory activeMoveIndex={clampedStep} onSelectMove={(idx) => setStepIndex(idx)} />

          <div className="card">
            <h3 className="card-title">AI Performance Summary</h3>
            <div className="stat-row">
              <span className="stat-label">Total Moves Played</span>
              <span className="stat-value">{moves.length}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">AI Moves</span>
              <span className="stat-value">{aiMoves.length}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Total Captures</span>
              <span className="stat-value">{captures.length}</span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Last AI Nodes / Time</span>
              <span className="stat-value">
                {aiCycleInfo?.think
                  ? `${aiCycleInfo.think.nodes_explored} nodes · ${(aiCycleInfo.think.execution_time ?? 0).toFixed(3)}s`
                  : '—'}
              </span>
            </div>
            <div className="stat-row">
              <span className="stat-label">Game Outcome</span>
              <span className="stat-value" style={{ textTransform: 'capitalize' }}>
                {gameState?.end_reason || gameState?.game_status || 'Active'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
