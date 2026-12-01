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

export default function DepthChart({ depthResults }) {
  if (!depthResults || depthResults.length === 0) return null;

  const chartData = depthResults.map(d => ({
    depth: `Depth ${d.depth}`,
    Minimax: d.minimax_nodes ?? d.minimax?.nodes_explored ?? 0,
    'Alpha-Beta': d.alpha_beta_nodes ?? d.alpha_beta?.nodes_explored ?? 0,
  }));

  return (
    <div className="card">
      <h3 className="card-title">Nodes Explored by Search Depth</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="depth" stroke="#a0a0c0" />
          <YAxis stroke="#a0a0c0" />
          <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #6c63ff' }} />
          <Legend />
          <Bar dataKey="Minimax" fill="#ff4466" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Alpha-Beta" fill="#00d4ff" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
