import React from 'react';
import { useGame } from '../store/GameContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function AIThinkingPage() {
  const { aiCycleInfo } = useGame();

  const sense = aiCycleInfo?.sense;
  const think = aiCycleInfo?.think;
  const act = aiCycleInfo?.act;
  const candidates = think?.candidate_moves || think?.top_moves || [];

  const chartData = candidates.slice(0, 8).map((c, i) => ({
    name: c.notation || c.move_notation || `Move ${i + 1}`,
    score: c.score ?? 0,
  }));

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">AI Thinking Visualizer</h1>
      <p className="page-subtitle">
        Inspect the latest Sense → Think → Act cycle, candidate move scores, and search tree statistics.
      </p>

      {!aiCycleInfo ? (
        <div className="card">
          <p style={{ color: 'var(--text-secondary)' }}>
            No AI cycle recorded yet. Play a move on the <strong>Play</strong> page first to inspect AI thinking.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="grid-3">
            <div className="card">
              <h3 className="card-title" style={{ color: 'var(--accent-secondary)' }}>👁 Sense</h3>
              <div className="stat-row">
                <span className="stat-label">Legal Moves</span>
                <span className="stat-value">{sense?.legal_moves_count ?? 0}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Game Status</span>
                <span className="stat-value">{sense?.game_status || 'active'}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Turn</span>
                <span className="stat-value">{sense?.current_turn || 'black'}</span>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title">🧠 Think</h3>
              <div className="stat-row">
                <span className="stat-label">Algorithm</span>
                <span className="stat-value">{think?.algorithm || 'alpha_beta'}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Search Depth</span>
                <span className="stat-value">{think?.search_depth ?? 0}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Nodes Explored</span>
                <span className="stat-value">{(think?.nodes_explored ?? 0).toLocaleString()}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Branches Pruned</span>
                <span className="stat-value">{(think?.branches_pruned ?? 0).toLocaleString()}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Time</span>
                <span className="stat-value">{(think?.execution_time ?? 0).toFixed(4)}s</span>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title" style={{ color: 'var(--accent-green)' }}>⚡ Act</h3>
              <div className="stat-row">
                <span className="stat-label">Chosen Move</span>
                <span className="stat-value" style={{ color: 'var(--accent-gold)' }}>
                  {act?.move_notation || '—'}
                </span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Evaluation</span>
                <span className="stat-value">{think?.evaluation ?? 0}</span>
              </div>
              <div className="stat-row">
                <span className="stat-label">Gives Check</span>
                <span className="stat-value">{act?.gives_check ? 'Yes ✓' : 'No'}</span>
              </div>
              {act?.main_reason && (
                <p style={{ marginTop: '0.6rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  {act.main_reason}
                </p>
              )}
            </div>
          </div>

          {chartData.length > 0 && (
            <div className="card">
              <h3 className="card-title">Candidate Move Evaluations</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="name" stroke="#a0a0c0" />
                  <YAxis stroke="#a0a0c0" />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #6c63ff' }} />
                  <Bar dataKey="score" fill="#6c63ff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
