import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export default function AlgoComparison({ data }) {
  if (!data) return null;

  const minimax = data.minimax || {};
  const alphaBeta = data.alpha_beta || {};

  const chartData = [
    {
      metric: 'Nodes Explored',
      Minimax: minimax.nodes_explored ?? 0,
      'Alpha-Beta': alphaBeta.nodes_explored ?? 0,
    },
  ];

  const timeData = [
    {
      metric: 'Execution Time (ms)',
      Minimax: Number(((minimax.execution_time ?? 0) * 1000).toFixed(2)),
      'Alpha-Beta': Number(((alphaBeta.execution_time ?? 0) * 1000).toFixed(2)),
    },
  ];

  const reduction =
    minimax.nodes_explored > 0
      ? (((minimax.nodes_explored - (alphaBeta.nodes_explored ?? 0)) / minimax.nodes_explored) * 100).toFixed(1)
      : '0.0';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="card">
        <h3 className="card-title">Algorithm Comparison Summary</h3>
        <div className="grid-3">
          <div className="stat-row" style={{ flexDirection: 'column', alignItems: 'flex-start', borderBottom: 'none' }}>
            <span className="stat-label">Minimax Nodes</span>
            <span className="stat-value" style={{ fontSize: '1.3rem', color: 'var(--accent-red)' }}>
              {(minimax.nodes_explored ?? 0).toLocaleString()}
            </span>
          </div>
          <div className="stat-row" style={{ flexDirection: 'column', alignItems: 'flex-start', borderBottom: 'none' }}>
            <span className="stat-label">Alpha-Beta Nodes</span>
            <span className="stat-value" style={{ fontSize: '1.3rem', color: 'var(--accent-green)' }}>
              {(alphaBeta.nodes_explored ?? 0).toLocaleString()}
            </span>
          </div>
          <div className="stat-row" style={{ flexDirection: 'column', alignItems: 'flex-start', borderBottom: 'none' }}>
            <span className="stat-label">Node Reduction</span>
            <span className="stat-value" style={{ fontSize: '1.3rem', color: 'var(--accent-gold)' }}>
              {data.node_reduction_percent !== undefined ? `${data.node_reduction_percent.toFixed(1)}%` : `${reduction}%`}
            </span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Nodes Explored</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="metric" stroke="#a0a0c0" />
              <YAxis stroke="#a0a0c0" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #6c63ff' }} />
              <Legend />
              <Bar dataKey="Minimax" fill="#ff4466" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Alpha-Beta" fill="#00ff88" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="card-title">Execution Time (ms)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={timeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
              <XAxis dataKey="metric" stroke="#a0a0c0" />
              <YAxis stroke="#a0a0c0" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #6c63ff' }} />
              <Legend />
              <Bar dataKey="Minimax" fill="#ff4466" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Alpha-Beta" fill="#00d4ff" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
