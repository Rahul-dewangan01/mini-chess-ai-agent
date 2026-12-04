import React from 'react';
import { useGame, TIME_CONTROLS } from '../../store/GameContext';

export default function GameControls({ flipped = false, onToggleFlip = null }) {
  const {
    startNewGame,
    undoMove,
    restartGame,
    resignGame,
    getHint,
    difficulty,
    algorithm,
    depth,
    useASI,
    aiDelayMs,
    timerPreset,
    isAIThinking,
    gameState,
    dispatch,
  } = useGame();

  const difficulties = ['easy', 'medium', 'hard', 'adaptive'];
  const algorithms = [
    { id: 'minimax', label: 'Minimax' },
    { id: 'alpha_beta', label: 'Alpha-Beta' },
  ];

  const isGameOver = ['checkmate', 'stalemate', 'draw', 'resigned', 'timeout'].includes(
    gameState?.game_status
  );

  return (
    <div className="card" style={{ padding: '0.95rem 1.1rem' }}>
      <h3 className="card-title" style={{ marginBottom: '0.65rem' }}>Game Settings &amp; Controls</h3>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.9rem' }}>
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
        <button
          className="btn btn-danger btn-sm"
          onClick={resignGame}
          disabled={isAIThinking || isGameOver}
        >
          🏳 Resign
        </button>
        {onToggleFlip && (
          <button className="btn btn-secondary btn-sm" onClick={onToggleFlip} title="Flip Board">
            ⇅ {flipped ? 'White Top' : 'Flip'}
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        <div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
            Timer Mode
          </div>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {Object.entries(TIME_CONTROLS).map(([key, cfg]) => (
              <button
                key={key}
                className={`btn btn-sm ${timerPreset === key ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => dispatch({ type: 'SET_TIMER_PRESET', preset: key })}
                disabled={(gameState?.move_history?.length || 0) > 0 && !isGameOver}
                title={(gameState?.move_history?.length || 0) > 0 && !isGameOver ? 'Start a New Game to change timer' : cfg.label}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
              Difficulty
            </div>
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
              {difficulties.map((d) => (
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
            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
              Search Algorithm
            </div>
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
              {algorithms.map((a) => (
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
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              <span>Search Depth</span>
              <span style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>{depth}</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={depth}
              onChange={(e) => dispatch({ type: 'SET_DEPTH', depth: Number(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              <span>AI Move Delay</span>
              <span style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>{(aiDelayMs / 1000).toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min={300}
              max={2000}
              step={100}
              value={aiDelayMs}
              onChange={(e) => dispatch({ type: 'SET_AI_DELAY', delay: Number(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
            />
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer', color: 'var(--text-primary)' }}>
          <input
            type="checkbox"
            checked={useASI}
            onChange={(e) => dispatch({ type: 'SET_USE_ASI', value: e.target.checked })}
            style={{ accentColor: 'var(--accent-secondary)', width: 15, height: 15 }}
          />
          <span>
            <strong>Adaptive Strategic Intelligence (ASI)</strong> — adapt weights to opponent style
          </span>
        </label>
      </div>
    </div>
  );
}
