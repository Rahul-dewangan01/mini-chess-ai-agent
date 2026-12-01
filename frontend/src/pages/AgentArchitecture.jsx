import React from 'react';

export default function AgentArchitecture() {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">
        Utility-Based Agent with Model-Based Internal State
      </h1>
      <p className="page-subtitle">
        Architectural design of the 5×5 Mini-Chess Intelligent Agent following Russell &amp; Norvig&apos;s agent framework.
      </p>

      {/* Sense -> Think -> Act Diagram */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 className="card-title">Sense → Think → Act Execution Cycle</h3>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
            marginTop: '1rem',
          }}
        >
          <div style={{ flex: 1, minWidth: 200, background: 'var(--bg-secondary)', padding: '1.25rem', borderRadius: 10, border: '1px solid var(--accent-secondary)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem' }}>👁</div>
            <h4 style={{ color: 'var(--accent-secondary)', margin: '0.4rem 0' }}>1. SENSE (Percepts)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Reads the 5×5 board state, piece positions, turn, check status, and generates all legal moves.
            </p>
          </div>
          <div style={{ fontSize: '1.8rem', color: 'var(--accent-primary)', fontWeight: 700 }}>→</div>
          <div style={{ flex: 1, minWidth: 200, background: 'var(--bg-secondary)', padding: '1.25rem', borderRadius: 10, border: '1px solid var(--accent-primary)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem' }}>🧠</div>
            <h4 style={{ color: 'var(--accent-primary)', margin: '0.4rem 0' }}>2. THINK (Search &amp; Utility)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Runs Minimax or Alpha-Beta Pruning with MVV-LVA move ordering and evaluates leaf states via heuristic utility.
            </p>
          </div>
          <div style={{ fontSize: '1.8rem', color: 'var(--accent-primary)', fontWeight: 700 }}>→</div>
          <div style={{ flex: 1, minWidth: 200, background: 'var(--bg-secondary)', padding: '1.25rem', borderRadius: 10, border: '1px solid var(--accent-green)', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem' }}>⚡</div>
            <h4 style={{ color: 'var(--accent-green)', margin: '0.4rem 0' }}>3. ACT (Actuator)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Executes the highest-utility move on the board, updates internal state, and generates human-readable reasoning.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Architecture Cards */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title">Model-Based State</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Maintains an internal representation of the 5×5 board, move history stack, captured pieces,
            half-move clock, and opponent behavior patterns to simulate future board transitions accurately.
          </p>
        </div>
        <div className="card">
          <h3 className="card-title">Goal-Based Planning</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Identifies terminal goals (Checkmate = +100,000, avoiding Checkmate = -100,000) and plans
            multi-ply action sequences using adversarial game tree search.
          </p>
        </div>
        <div className="card">
          <h3 className="card-title">Utility-Based Evaluation</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Quantifies non-terminal positions using a weighted utility function combining Material Balance,
            Piece-Square Tables (center control), King Safety, Mobility, and Pawn Advancement.
          </p>
        </div>
      </div>

      {/* Bottom 2 Cards */}
      <div className="grid-2">
        <div className="card">
          <h3 className="card-title" style={{ color: 'var(--accent-red)' }}>
            Why Simple Reflex Agent is Unsuitable
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            A simple reflex agent only maps current percepts to actions via condition-action rules without
            lookahead. In chess, tactical traps, sacrifices, forks, and forced checkmates require
            multi-step adversarial search and state-transition modeling—making pure reflex rules ineffective.
          </p>
        </div>
        <div className="card">
          <h3 className="card-title" style={{ color: 'var(--accent-gold)' }}>
            Adaptive Learning Extension
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            In <strong>Adaptive</strong> difficulty mode, the agent tracks player skill and game momentum
            (e.g., material balance and move quality), dynamically adjusting search depth and candidate
            move selection to keep games engaging and balanced.
          </p>
        </div>
      </div>
    </div>
  );
}
