import React from 'react';
import { useGame } from '../../store/GameContext';

export default function HintPanel() {
  const { hint, dispatch } = useGame();
  if (!hint) return null;

  const move = hint.hint_move || hint;

  return (
    <div className="card" style={{ borderColor: 'rgba(0, 255, 136, 0.45)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h3 className="card-title" style={{ color: 'var(--accent-green)', marginBottom: 0 }}>
          💡 Suggested Hint
        </h3>
        <button
          className="btn btn-sm btn-secondary"
          onClick={() => dispatch({ type: 'CLEAR_HINT' })}
        >
          Dismiss
        </button>
      </div>
      <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 600 }}>
        {move.notation || `${move.from_pos} → ${move.to_pos}`}
      </div>
      {hint.explanation && (
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
          {hint.explanation}
        </p>
      )}
      {hint.score !== undefined && (
        <div style={{ fontSize: '0.78rem', color: 'var(--accent-green)', marginTop: '0.25rem' }}>
          Expected Eval: {hint.score > 0 ? `+${hint.score}` : hint.score}
        </div>
      )}
    </div>
  );
}
