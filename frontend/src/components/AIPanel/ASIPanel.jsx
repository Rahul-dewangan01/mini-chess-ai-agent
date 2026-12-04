import React from 'react';
import { useGame } from '../../store/GameContext';

const STYLE_BADGE = {
  aggressive: 'badge-danger',
  defensive: 'badge-info',
  positional: 'badge-primary',
  repetitive: 'badge-gold',
  balanced: 'badge-success',
};

export default function ASIPanel() {
  const { aiCycleInfo, useASI, difficulty } = useGame();
  const asi = aiCycleInfo?.asi || aiCycleInfo?.think?.asi;
  const enabled = useASI || difficulty === 'adaptive';

  if (!enabled) return null;

  return (
    <div className="card" style={{ padding: '0.85rem 1rem', borderColor: 'rgba(0, 212, 255, 0.28)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent-secondary)' }}>
          🧬 Adaptive Strategic Intelligence
        </span>
        {asi?.opponent_style ? (
          <span className={`badge ${STYLE_BADGE[asi.opponent_style] || 'badge-primary'}`} style={{ textTransform: 'capitalize' }}>
            Opponent: {asi.opponent_style}
          </span>
        ) : (
          <span className="badge badge-info">Monitoring</span>
        )}
      </div>

      {!asi ? (
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Analyzing your move patterns (aggression, defense, center control, repetition) to adapt AI evaluation weights.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.78rem' }}>
          <div style={{ color: 'var(--text-primary)' }}>
            <strong>Objective:</strong> {asi.strategic_objective}
          </div>
          <div style={{ color: 'var(--text-secondary)' }}>{asi.adaptation_reason}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.15rem' }}>
            <span className="badge badge-primary">King Safety ×{asi.weights?.king_safety}</span>
            <span className="badge badge-info">Aggression ×{asi.weights?.aggression}</span>
            <span className="badge badge-success">Mobility ×{asi.weights?.mobility}</span>
            <span className="badge badge-gold">Repetition Penalty {asi.repetition_penalty}</span>
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
            Heuristic strategy adaptation across match history (not ML training).
          </div>
        </div>
      )}
    </div>
  );
}
