import React, { useState, useEffect } from 'react';
import { useGame } from '../store/GameContext';
import { gameApi } from '../api/gameApi';
import AlgoComparison from '../components/Dashboard/AlgoComparison';
import DepthChart from '../components/Dashboard/DepthChart';

export default function ComparisonPage() {
  const { gameId, startNewGame, comparisonResults, compareAlgorithms } = useGame();
  const [depth, setDepth] = useState(3);
  const [loading, setLoading] = useState(false);
  const [depthResults, setDepthResults] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!gameId) {
      startNewGame();
    }
  }, [gameId, startNewGame]);

  const handleRunComparison = async () => {
    if (!gameId) return;
    setLoading(true);
    setError(null);
    try {
      await compareAlgorithms(depth);
      const res = await gameApi.compareDepths(gameId, [1, 2, 3, 4]);
      setDepthResults(res.data?.results || res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">Algorithm Comparison</h1>
      <p className="page-subtitle">
        Benchmark Minimax vs Alpha-Beta Pruning on the current board state.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Comparison Depth</span>
            <span style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>{depth}</span>
          </div>
          <input
            type="range"
            min={1}
            max={4}
            value={depth}
            onChange={e => setDepth(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
          />
        </div>

        <button className="btn btn-primary" onClick={handleRunComparison} disabled={loading || !gameId}>
          {loading ? 'Running...' : '▶ Run Comparison'}
        </button>
      </div>

      {comparisonResults && <AlgoComparison data={comparisonResults} />}
      {Array.isArray(depthResults) && (
        <div style={{ marginTop: '1.25rem' }}>
          <DepthChart depthResults={depthResults} />
        </div>
      )}
    </div>
  );
}
