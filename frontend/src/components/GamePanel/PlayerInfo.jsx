import React from 'react';
import { useGame } from '../../store/GameContext';

const PIECE_SYMBOLS = {
  white: { king: '♔', queen: '♕', rook: '♖', bishop: '♗', knight: '♘', pawn: '♙' },
  black: { king: '♚', queen: '♛', rook: '♜', bishop: '♝', knight: '♞', pawn: '♟' },
};

const PIECE_VALUES = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };

export default function PlayerInfo({ player }) {
  const { gameState, isAIThinking } = useGame();
  const isAI = player === 'black';
  const isTurn = gameState?.current_turn === player;

  const captured = gameState?.captured_pieces?.[player] || [];
  const oppCaptured = gameState?.captured_pieces?.[isAI ? 'white' : 'black'] || [];

  const myPoints = captured.reduce((acc, p) => acc + (PIECE_VALUES[p.type || p] || 0), 0);
  const oppPoints = oppCaptured.reduce((acc, p) => acc + (PIECE_VALUES[p.type || p] || 0), 0);
  const advantage = myPoints - oppPoints;

  const oppColor = isAI ? 'white' : 'black';

  return (
    <div
      className="card"
      style={{
        width: '100%',
        maxWidth: 400,
        padding: '0.75rem 1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderColor: isTurn ? 'var(--accent-primary)' : 'rgba(108,99,255,0.2)',
        boxShadow: isTurn ? '0 0 12px rgba(108,99,255,0.25)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <span style={{ fontSize: '1.5rem' }}>{isAI ? '🤖' : '👤'}</span>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            {isAI ? 'Mini-Chess AI (Black)' : 'Human Player (White)'}
            {isTurn && (
              <span className="badge badge-primary" style={{ fontSize: '0.68rem' }}>
                {isAI && isAIThinking ? 'Thinking...' : 'Turn'}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.85rem', minHeight: '1.2rem', color: 'var(--text-secondary)' }}>
            {captured.map((p, i) => {
              const t = typeof p === 'string' ? p : p.type;
              return (
                <span key={i} style={{ marginRight: 2 }}>
                  {PIECE_SYMBOLS[oppColor]?.[t] || '♟'}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {advantage > 0 && (
        <span className="badge badge-success">+{advantage}</span>
      )}
    </div>
  );
}
