import React from 'react';
import { useGame } from '../../store/GameContext';

const FILES = ['A', 'B', 'C', 'D', 'E'];
const RANKS = ['5', '4', '3', '2', '1'];

function formatPos(pos) {
  if (!pos || pos.length < 2) return '';
  return `${FILES[pos[1]] || ''}${RANKS[pos[0]] || ''}`;
}

export default function MoveHistory({ moves: propMoves = null }) {
  const { gameState } = useGame();
  const moves = propMoves || gameState?.move_history || [];

  return (
    <div className="card">
      <h3 className="card-title">Move History ({moves.length})</h3>
      {moves.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No moves played yet.</p>
      ) : (
        <div style={{ maxHeight: 240, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                <th style={{ padding: '0.4rem 0.5rem' }}>#</th>
                <th style={{ padding: '0.4rem 0.5rem' }}>Turn</th>
                <th style={{ padding: '0.4rem 0.5rem' }}>Piece</th>
                <th style={{ padding: '0.4rem 0.5rem' }}>Move</th>
                <th style={{ padding: '0.4rem 0.5rem' }}>Captured</th>
                <th style={{ padding: '0.4rem 0.5rem' }}>Eval</th>
              </tr>
            </thead>
            <tbody>
              {moves.map((m, idx) => {
                const isLast = idx === moves.length - 1;
                return (
                  <tr
                    key={idx}
                    style={{
                      background: isLast ? 'rgba(108, 99, 255, 0.15)' : 'transparent',
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                    }}
                  >
                    <td style={{ padding: '0.4rem 0.5rem', color: 'var(--text-muted)' }}>{idx + 1}</td>
                    <td style={{ padding: '0.4rem 0.5rem', textTransform: 'capitalize' }}>
                      <span className={`badge ${(m.color || m.piece?.color) === 'white' ? 'badge-info' : 'badge-primary'}`}>
                        {m.color || m.piece?.color || (idx % 2 === 0 ? 'white' : 'black')}
                      </span>
                    </td>
                    <td style={{ padding: '0.4rem 0.5rem', textTransform: 'capitalize' }}>
                      {m.piece ? (typeof m.piece === 'string' ? m.piece : m.piece.type) : '-'}
                    </td>
                    <td style={{ padding: '0.4rem 0.5rem', fontWeight: 600 }}>
                      {m.notation || `${formatPos(m.from_pos)} → ${formatPos(m.to_pos)}`}
                    </td>
                    <td style={{ padding: '0.4rem 0.5rem', color: 'var(--accent-red)', textTransform: 'capitalize' }}>
                      {m.captured ? (typeof m.captured === 'string' ? m.captured : m.captured.type) : '—'}
                    </td>
                    <td style={{ padding: '0.4rem 0.5rem', color: 'var(--accent-secondary)' }}>
                      {m.evaluation !== undefined ? m.evaluation : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
