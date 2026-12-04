import React from 'react';
import { useGame } from '../../store/GameContext';

const FILES = ['a', 'b', 'c', 'd', 'e'];
const RANKS = ['5', '4', '3', '2', '1'];

function formatPos(pos) {
  if (!pos || pos.length < 2) return '';
  return `${FILES[pos[1]] || ''}${RANKS[pos[0]] || ''}`;
}

function getMoveLabel(m) {
  if (!m) return '—';
  if (m.notation) return m.notation;
  const f = m.from_pos || m.from;
  const t = m.to_pos || m.to;
  return `${formatPos(f)}${m.captured ? 'x' : '-'}${formatPos(t)}`;
}

export default function MoveHistory({ moves: propMoves = null, activeMoveIndex = null, onSelectMove = null }) {
  const { gameState } = useGame();
  const moves = propMoves || gameState?.move_history || [];

  // Group into pairs: [{ num, white, whiteIdx, black, blackIdx }]
  const pairs = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      num: Math.floor(i / 2) + 1,
      white: moves[i],
      whiteIdx: i + 1,
      black: moves[i + 1] || null,
      blackIdx: moves[i + 1] ? i + 2 : null,
    });
  }

  const handleExport = () => {
    const text = pairs
      .map((p) => `${p.num}. ${getMoveLabel(p.white)}${p.black ? ' ' + getMoveLabel(p.black) : ''}`)
      .join('  ');
    const blob = new Blob([text || 'No moves played'], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mini-chess-game.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card" style={{ padding: '0.9rem 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
        <h3 className="card-title" style={{ marginBottom: 0 }}>Move History ({moves.length})</h3>
        {moves.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={handleExport} title="Export move notation">
            ⬇ Export
          </button>
        )}
      </div>

      {moves.length === 0 ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>No moves played yet.</p>
      ) : (
        <div style={{ maxHeight: 220, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                <th style={{ padding: '0.35rem 0.45rem', width: 36 }}>#</th>
                <th style={{ padding: '0.35rem 0.45rem' }}>White</th>
                <th style={{ padding: '0.35rem 0.45rem' }}>Black</th>
              </tr>
            </thead>
            <tbody>
              {pairs.map((p) => (
                <tr key={p.num} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '0.35rem 0.45rem', color: 'var(--text-muted)' }}>{p.num}.</td>
                  <td
                    onClick={() => onSelectMove && onSelectMove(p.whiteIdx)}
                    style={{
                      padding: '0.35rem 0.45rem',
                      fontWeight: 600,
                      cursor: onSelectMove ? 'pointer' : 'default',
                      borderRadius: 4,
                      background:
                        activeMoveIndex === p.whiteIdx
                          ? 'rgba(108, 99, 255, 0.28)'
                          : 'transparent',
                      color: p.white?.captured ? 'var(--accent-gold)' : 'var(--text-primary)',
                    }}
                  >
                    {getMoveLabel(p.white)}
                  </td>
                  <td
                    onClick={() => p.black && onSelectMove && onSelectMove(p.blackIdx)}
                    style={{
                      padding: '0.35rem 0.45rem',
                      fontWeight: 600,
                      cursor: p.black && onSelectMove ? 'pointer' : 'default',
                      borderRadius: 4,
                      background:
                        activeMoveIndex === p.blackIdx
                          ? 'rgba(108, 99, 255, 0.28)'
                          : 'transparent',
                      color: p.black?.captured ? 'var(--accent-gold)' : 'var(--text-secondary)',
                    }}
                  >
                    {getMoveLabel(p.black)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
