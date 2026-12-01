import React from 'react';
import { useGame } from '../../store/GameContext';

export default function AIThinking() {
  const { aiCycleInfo, isAIThinking, algorithm, depth } = useGame();
  const think = aiCycleInfo?.think;

  const evalScore = think?.evaluation ?? 0;
  const evalColor =
    evalScore > 0
      ? 'var(--accent-green)'
      : evalScore < 0
      ? 'var(--accent-red)'
      : 'var(--text-secondary)';

  const candidates = think?.candidate_moves || think?.top_moves || [];

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <h3 className="card-title" style={{ marginBottom: 0 }}>AI Thinking Stats</h3>
        {isAIThinking && (
          <span className="badge badge-info">
            <span className="spinner" style={{ width: 12, height: 12, borderWidth: 2, marginRight: 6 }} />
            Thinking...
          </span>
        )}
      </div>

      {!think ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Make a move as White to see AI search statistics.
        </p>
      ) : (
        <>
          <div className="stat-row">
            <span className="stat-label">Algorithm</span>
            <span className="stat-value badge badge-primary">
              {(think.algorithm || algorithm || 'alpha_beta').replace('_', '-').toUpperCase()}
            </span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Search Depth</span>
            <span className="stat-value">{think.search_depth ?? depth}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Nodes Explored</span>
            <span className="stat-value" style={{ color: 'var(--accent-secondary)' }}>
              {(think.nodes_explored ?? 0).toLocaleString()}
            </span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Branches Pruned</span>
            <span className="stat-value" style={{ color: 'var(--accent-gold)' }}>
              {(think.branches_pruned ?? 0).toLocaleString()}
            </span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Execution Time</span>
            <span className="stat-value">{(think.execution_time ?? 0).toFixed(4)}s</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Evaluation Score</span>
            <span className="stat-value" style={{ color: evalColor }}>
              {evalScore > 0 ? `+${evalScore}` : evalScore}
            </span>
          </div>

          {candidates.length > 0 && (
            <div style={{ marginTop: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: 600 }}>
                Top Candidate Moves
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {candidates.slice(0, 5).map((c, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '0.3rem 0.6rem',
                      background: 'var(--bg-secondary)',
                      borderRadius: 6,
                      fontSize: '0.8rem',
                    }}
                  >
                    <span>
                      {c.notation || c.move_notation || (() => {
                        const f = c.from_pos || c.move?.from;
                        const t = c.to_pos || c.move?.to;
                        const files = ['A', 'B', 'C', 'D', 'E'];
                        const ranks = ['5', '4', '3', '2', '1'];
                        return f && t ? `${files[f[1]]}${ranks[f[0]]} → ${files[t[1]]}${ranks[t[0]]}` : 'Move';
                      })()}
                    </span>
                    <span
                      style={{
                        fontWeight: 600,
                        color: (c.score ?? 0) >= 0 ? 'var(--accent-green)' : 'var(--accent-red)',
                      }}
                    >
                      {(c.score ?? 0) > 0 ? `+${c.score}` : c.score ?? 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
