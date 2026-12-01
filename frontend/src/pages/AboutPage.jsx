import React from 'react';

export default function AboutPage() {
  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">About 5×5 Mini-Chess AI</h1>
      <p className="page-subtitle">
        An educational and interactive Artificial Intelligence project demonstrating adversarial search,
        heuristic evaluation, and the Sense → Think → Act intelligent agent loop.
      </p>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <h3 className="card-title">5×5 Mini-Chess Rules</h3>
        <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
          <li><strong>Board:</strong> 5×5 grid (files A–E, ranks 1–5).</li>
          <li><strong>Starting Position:</strong> Black back rank (row 0): Rook, Knight, Queen, King, Bishop; White back rank (row 4): Bishop, Knight, Queen, King, Rook; Pawns on rows 1 and 3.</li>
          <li><strong>Movement:</strong> Standard chess piece movement; pawns move 1 square forward (auto-promote to Queen on reaching the opposite back rank).</li>
          <li><strong>Special Rules:</strong> No castling and no en passant. Standard check, checkmate, and stalemate rules apply.</li>
        </ul>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Key AI Features</h3>
          <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
            <li>Minimax &amp; Alpha-Beta Pruning search (depths 1–5)</li>
            <li>MVV-LVA + Check move ordering</li>
            <li>Multi-factor heuristic evaluation with 5×5 Piece-Square Tables</li>
            <li>Real-time Sense → Think → Act visualization &amp; move explanations</li>
            <li>AI vs AI autonomous arena &amp; algorithm benchmarking</li>
          </ul>
        </div>
        <div className="card">
          <h3 className="card-title">Tech Stack</h3>
          <ul style={{ paddingLeft: '1.25rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
            <li><strong>Frontend:</strong> React 18, React Router, Axios, Recharts</li>
            <li><strong>Backend:</strong> Python 3, Flask, Flask-CORS</li>
            <li><strong>Testing:</strong> Pytest (24/24 unit &amp; integration tests)</li>
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.25rem' }}>
        <h3 className="card-title">Project Team</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {['Rahul', 'Om', 'Govind', 'Aryaman'].map((member) => (
            <span key={member} className="badge badge-primary" style={{ fontSize: '0.9rem', padding: '0.45rem 0.9rem' }}>
              {member}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
