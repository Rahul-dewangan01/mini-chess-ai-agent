import React from 'react';
import { useGame } from '../../store/GameContext';

const PIECE_SYMBOLS = {
  white: { king: '♔', queen: '♕', rook: '♖', bishop: '♗', knight: '♘', pawn: '♙' },
  black: { king: '♚', queen: '♛', rook: '♜', bishop: '♝', knight: '♞', pawn: '♟' },
};

const PIECE_VALUES = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9, king: 0 };

function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function PlayerInfo({ player, customState = null, customLabel = null }) {
  const { gameState, isAIThinking, difficulty, useASI, timerPreset, whiteTime, blackTime } = useGame();
  const activeState = customState || gameState;
  const isAI = player === 'black';
  const isTurn = activeState?.current_turn === player &&
    (activeState?.game_status === 'active' || activeState?.game_status === 'check');

  const captured = activeState?.captured_pieces?.[player] || [];
  const oppCaptured = activeState?.captured_pieces?.[isAI ? 'white' : 'black'] || [];

  const myPoints = captured.reduce((acc, p) => acc + (PIECE_VALUES[p.type || p] || 0), 0);
  const oppPoints = oppCaptured.reduce((acc, p) => acc + (PIECE_VALUES[p.type || p] || 0), 0);
  const advantage = myPoints - oppPoints;

  const oppColor = isAI ? 'white' : 'black';
  const clockSeconds = player === 'white' ? whiteTime : blackTime;
  const showClock = !customState && timerPreset !== 'untimed';
  const isLowTime = showClock && clockSeconds <= 20;

  return (
    <div
      className="card"
      style={{
        width: 'min(520px, 54vw, 64vh)',
        maxWidth: '100%',
        padding: '0.65rem 1rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderColor: isTurn ? 'var(--accent-primary)' : 'rgba(108,99,255,0.2)',
        boxShadow: isTurn ? '0 0 16px rgba(108,99,255,0.28)' : 'none',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
        <span style={{ fontSize: '1.4rem' }}>{isAI ? '🤖' : '👤'}</span>
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span>{customLabel || (isAI ? 'Mini-Chess AI (Black)' : 'Human Player (White)')}</span>
            {isAI && !customState && (
              <span className="badge badge-info" style={{ fontSize: '0.66rem', textTransform: 'capitalize' }}>
                {difficulty}{useASI ? ' + ASI' : ''}
              </span>
            )}
            {isTurn && (
              <span className="badge badge-primary" style={{ fontSize: '0.66rem' }}>
                {isAI && isAIThinking ? 'Thinking...' : 'Turn'}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.85rem', minHeight: '1.15rem', color: 'var(--text-secondary)' }}>
            {captured.map((p, i) => {
              const t = typeof p === 'string' ? p : p.type;
              return (
                <span key={i} style={{ marginRight: 2 }}>
                  {PIECE_SYMBOLS[oppColor]?.[t] || '♟'}
                </span>
              );
            })}
            {advantage > 0 && (
              <span style={{ marginLeft: 6, fontSize: '0.72rem', color: 'var(--accent-green)', fontWeight: 700 }}>
                +{advantage}
              </span>
            )}
          </div>
        </div>
      </div>

      {showClock && (
        <div
          style={{
            fontFamily: 'monospace',
            fontSize: '1.15rem',
            fontWeight: 700,
            padding: '0.3rem 0.65rem',
            borderRadius: 6,
            background: isTurn ? 'rgba(108, 99, 255, 0.2)' : 'var(--bg-secondary)',
            color: isLowTime ? 'var(--accent-red)' : isTurn ? '#ffffff' : 'var(--text-secondary)',
            border: `1px solid ${isLowTime ? 'var(--accent-red)' : isTurn ? 'var(--accent-primary)' : 'rgba(255,255,255,0.08)'}`,
          }}
        >
          ⏱ {formatClock(clockSeconds)}
        </div>
      )}
    </div>
  );
}
