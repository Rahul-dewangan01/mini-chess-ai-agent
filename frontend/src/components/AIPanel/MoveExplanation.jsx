import React from 'react';
import { useGame } from '../../store/GameContext';

export default function MoveExplanation() {
  const { aiCycleInfo } = useGame();
  const act = aiCycleInfo?.act;

  return (
    <div className="card">
      <h3 className="card-title">Move Explanation</h3>
      {!act ? (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          AI move reasoning will appear here after its turn.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--accent-gold)' }}>
              {act.move_notation || 'AI Move'}
            </span>
            {act.eval_change !== undefined && (
              <span className={`badge ${act.eval_change >= 0 ? 'badge-success' : 'badge-danger'}`}>
                Δ Eval: {act.eval_change >= 0 ? `+${act.eval_change}` : act.eval_change}
              </span>
            )}
          </div>

          {act.main_reason && (
            <p style={{ color: 'var(--text-primary)' }}>{act.main_reason}</p>
          )}

          {act.tactical_reasons?.length > 0 && (
            <div>
              <div style={{ color: 'var(--accent-secondary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Tactical Reasons
              </div>
              <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)' }}>
                {act.tactical_reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {act.strategic_reasons?.length > 0 && (
            <div>
              <div style={{ color: 'var(--accent-primary)', fontSize: '0.78rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Strategic Reasons
              </div>
              <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)' }}>
                {act.strategic_reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
