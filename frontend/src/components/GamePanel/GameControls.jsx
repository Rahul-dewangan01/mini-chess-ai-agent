import React from 'react';
import { useGame } from '../../store/GameContext';

export default function GameControls({ flipped = false, onToggleFlip = null }) {
  const {
    startNewGame,
    undoMove,
    restartGame,
    getHint,
    difficulty,
    algorithm,
    depth,
    isAIThinking,
    gameState,
    dispatch,
  } = useGame();

  const difficulties = ['easy', 'medium', 'hard', 'adaptive'];
  const algorithms = [
    { id: 'minimax', label: 'Minimax' },
    { id: 'alpha_beta', label: 'Alpha-Beta' },
  ];

  const isGameOver =
    gameState?.game_status === 'checkmate' ||
    gameState?.game_status === 'stalemate' ||
    gameState?.game_status === 'draw';

  return (
    <div className="card" style={{ width: '100%', maxWidth: 400, padding: '1rem 1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <button className="btn btn-primary btn-sm" onClick={() => startNewGame()} disabled={isAIThinking}>
          + New Game
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={undoMove}
          disabled={isAIThinking || !gameState?.move_history?.length}
        >
          ↩ Undo
        </button>
        <button className="btn btn-secondary btn-sm" onClick={restartGame} disabled={isAIThinking}>
          ⟳ Restart
        </button>
        <button
          className="btn btn-gold btn-sm"
          onClick={getHint}
          disabled={isAIThinking || isGameOver || gameState?.current_turn !== 'white'}
        >
          💡 Hint
        </button>
        {onToggleFlip && (
          <button className="btn btn-secondary btn-sm" onClick={onToggleFlip} title="Flip Board">
            ⇅ {flipped ? 'White Top' : 'Flip'}
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
            Difficulty
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {difficulties.map(d => (
              <button
                key={d}
                className={`btn btn-sm ${difficulty === d ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => dispatch({ type: 'SET_DIFFICULTY', difficulty: d })}
                style={{ textTransform: 'capitalize' }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
            Search Algorithm
          </div>
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            {algorithms.map(a => (
              <button
                key={a.id}
                className={`btn btn-sm ${algorithm === a.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => dispatch({ type: 'SET_ALGORITHM', algorithm: a.id })}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
            <span>Search Depth</span>
            <span style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>{depth}</span>
          </div>
          <input
            type="range"
            min={1}
            max={5}
            value={depth}
            onChange={e => dispatch({ type: 'SET_DEPTH', depth: Number(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            <span>1 (Fast)</span>
            <span>3 (Balanced)</span>
            <span>5 (Deep)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
