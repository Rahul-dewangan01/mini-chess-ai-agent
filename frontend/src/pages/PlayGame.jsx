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

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto' }}>
      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {status === 'check' && (
        <div className="alert alert-error" style={{ textAlign: 'center', fontWeight: 600, maxWidth: 700, margin: '0 auto 0.75rem' }}>
          ⚠ Check! Protect your King.
        </div>
      )}

      <GamePanel />
    </div>
  );
}
