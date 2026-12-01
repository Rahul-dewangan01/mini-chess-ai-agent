import React, { useEffect, useState } from 'react';
import { useGame } from '../store/GameContext';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function PerformanceDashboard() {
  const { performanceHistory, fetchPerformanceHistory } = useGame();
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    await fetchPerformanceHistory();
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const history = Array.isArray(performanceHistory) ? performanceHistory : [];

  const totalMoves = history.length;
  const avgNodes =
    totalMoves > 0
      ? Math.round(history.reduce((s, h) => s + (h.nodes_explored || 0), 0) / totalMoves)
      : 0;
  const avgTime =
    totalMoves > 0
      ? (history.reduce((s, h) => s + (h.execution_time || 0), 0) / totalMoves).toFixed(4)
      : '0.0000';
  const totalPruned = history.reduce((s, h) => s + (h.branches_pruned || 0), 0);

  const chartData = history.map((h, i) => ({
    move: `#${i + 1}`,
    nodes: h.nodes_explored || 0,
    pruned: h.branches_pruned || 0,
    timeMs: Number(((h.execution_time || 0) * 1000).toFixed(2)),
  }));

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h1 className="page-title gradient-text">Performance Lab</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Real-time search efficiency and pruning telemetry across AI moves.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={refresh} disabled={loading}>
          {loading ? 'Refreshing...' : '⟳ Refresh Data'}
        </button>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
        <div className="card">
          <div className="stat-label">Recorded AI Moves</div>
          <div className="stat-value" style={{ fontSize: '1.5rem', color: 'var(--accent-primary)' }}>{totalMoves}</div>
        </div>
        <div className="card">
          <div className="stat-label">Avg Nodes / Move</div>
          <div className="stat-value" style={{ fontSize: '1.5rem', color: 'var(--accent-secondary)' }}>
            {avgNodes.toLocaleString()}
          </div>
        </div>
        <div className="card">
          <div className="stat-label">Total Pruned</div>
          <div className="stat-value" style={{ fontSize: '1.5rem', color: 'var(--accent-gold)' }}>
            {totalPruned.toLocaleString()}
          </div>
        </div>
        <div className="card">
          <div className="stat-label">Avg Time / Move</div>
          <div className="stat-value" style={{ fontSize: '1.5rem', color: 'var(--accent-green)' }}>{avgTime}s</div>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="card">
          <p style={{ color: 'var(--text-secondary)' }}>
            No performance telemetry yet. Play some moves against the AI to populate charts.
          </p>
        </div>
      ) : (
        <div className="card">
          <h3 className="card-title">Nodes Explored vs Branches Pruned Over Moves</h3>
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="move" stroke="#a0a0c0" />
              <YAxis stroke="#a0a0c0" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #6c63ff' }} />
              <Legend />
              <Line type="monotone" dataKey="nodes" name="Nodes Explored" stroke="#00d4ff" strokeWidth={2} />
              <Line type="monotone" dataKey="pruned" name="Branches Pruned" stroke="#ffd700" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
