import React, { useEffect } from 'react';
import { useGame } from '../store/GameContext';
import GamePanel from '../components/GamePanel/GamePanel';

export default function PlayGame() {
  const { gameId, gameState, error, startNewGame } = useGame();

  useEffect(() => {
    if (!gameId) {
      startNewGame();
    }
  }, [gameId, startNewGame]);

  const status = gameState?.game_status;
  const isOver = status === 'checkmate' || status === 'stalemate' || status === 'draw';

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {status === 'check' && (
        <div className="alert alert-error" style={{ textAlign: 'center', fontWeight: 600 }}>
          ⚠ Check! Protect your King.
        </div>
      )}

      {isOver && (
        <div
          className="card"
          style={{
            marginBottom: '1rem',
            textAlign: 'center',
            borderColor: 'var(--accent-gold)',
            background: 'rgba(255, 215, 0, 0.08)',
          }}
        >
          <h2 style={{ color: 'var(--accent-gold)', marginBottom: '0.35rem' }}>
            {status === 'checkmate'
              ? `Checkmate! ${gameState.winner === 'white' ? 'Human (White)' : 'AI (Black)'} Wins!`
              : status === 'stalemate'
              ? 'Stalemate — Draw!'
              : 'Game Over — Draw!'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem', fontSize: '0.9rem' }}>
            Total moves played: {gameState?.move_history?.length || 0}
          </p>
          <button className="btn btn-primary" onClick={() => startNewGame()}>
            Play Again
          </button>
        </div>
      )}

      <GamePanel />
    </div>
  );
}
