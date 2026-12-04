import React, { useState, useEffect } from 'react';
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

  // Multi-game AI Strategy Comparison (Tournament)
  const [algoA, setAlgoA] = useState('alpha_beta');
  const [algoB, setAlgoB] = useState('minimax');
  const [depthA, setDepthA] = useState(2);
  const [depthB, setDepthB] = useState(2);
  const [asiA, setAsiA] = useState(true);
  const [asiB, setAsiB] = useState(false);
  const [numGames, setNumGames] = useState(4);
  const [tournamentLoading, setTournamentLoading] = useState(false);
  const [tournamentData, setTournamentData] = useState(null);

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

  const handleRunTournament = async () => {
    setTournamentLoading(true);
    setError(null);
    try {
      const res = await gameApi.compareTournament({
        algo_a: algoA,
        algo_b: algoB,
        depth_a: depthA,
        depth_b: depthB,
        asi_a: asiA,
        asi_b: asiB,
        num_games: numGames,
      });
      setTournamentData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setTournamentLoading(false);
    }
  };

  const tournamentChartData = tournamentData
    ? [
        {
          metric: 'Win Rate (%)',
          [tournamentData.strategy_a.label]: tournamentData.strategy_a.win_rate,
          [tournamentData.strategy_b.label]: tournamentData.strategy_b.win_rate,
        },
        {
          metric: 'Avg Nodes',
          [tournamentData.strategy_a.label]: tournamentData.strategy_a.avg_nodes,
          [tournamentData.strategy_b.label]: tournamentData.strategy_b.avg_nodes,
        },
      ]
    : [];

  return (
    <div style={{ maxWidth: 1180, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">Algorithm &amp; Strategy Comparison</h1>
      <p className="page-subtitle">
        Benchmark Minimax vs Alpha-Beta on a single position, or run multi-game alternating-color AI Strategy Tournaments.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Section 1: Single-Position Search Comparison */}
      <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Single-Position Comparison Depth</span>
            <span style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>{depth}</span>
          </div>
          <input
            type="range"
            min={1}
            max={4}
            value={depth}
            onChange={(e) => setDepth(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
          />
        </div>

        <button className="btn btn-primary" onClick={handleRunComparison} disabled={loading || !gameId}>
          {loading ? 'Running...' : '▶ Run Position Benchmark'}
        </button>
      </div>

      {comparisonResults && <AlgoComparison data={comparisonResults} />}
      {Array.isArray(depthResults) && (
        <div style={{ marginTop: '1.25rem' }}>
          <DepthChart depthResults={depthResults} />
        </div>
      )}

      {/* Section 2: Multi-Game AI Strategy Comparison */}
      <div className="card" style={{ marginTop: '1.75rem' }}>
        <h3 className="card-title">🏆 AI Strategy Comparison (Multi-Game Alternating Colors)</h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          Run multiple matches with alternating White/Black colors to measure win rate, draw rate, average search time, and average nodes evaluated.
        </p>

        <div className="grid-2" style={{ marginBottom: '1rem' }}>
          <div style={{ padding: '0.85rem', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <strong style={{ color: 'var(--accent-primary)' }}>Strategy A</strong>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <select value={algoA} onChange={(e) => setAlgoA(e.target.value)} style={{ padding: '0.4rem', background: 'var(--bg-card)', color: '#fff', borderRadius: 6, border: '1px solid rgba(255,255,255,0.15)' }}>
                <option value="alpha_beta">Alpha-Beta</option>
                <option value="minimax">Minimax</option>
              </select>
              <label style={{ fontSize: '0.8rem' }}>
                Depth: {depthA}
                <input type="range" min={1} max={3} value={depthA} onChange={(e) => setDepthA(Number(e.target.value))} style={{ marginLeft: 6 }} />
              </label>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                <input type="checkbox" checked={asiA} onChange={(e) => setAsiA(e.target.checked)} /> ASI
              </label>
            </div>
          </div>

          <div style={{ padding: '0.85rem', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <strong style={{ color: 'var(--accent-secondary)' }}>Strategy B</strong>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <select value={algoB} onChange={(e) => setAlgoB(e.target.value)} style={{ padding: '0.4rem', background: 'var(--bg-card)', color: '#fff', borderRadius: 6, border: '1px solid rgba(255,255,255,0.15)' }}>
                <option value="alpha_beta">Alpha-Beta</option>
                <option value="minimax">Minimax</option>
              </select>
              <label style={{ fontSize: '0.8rem' }}>
                Depth: {depthB}
                <input type="range" min={1} max={3} value={depthB} onChange={(e) => setDepthB(Number(e.target.value))} style={{ marginLeft: 6 }} />
              </label>
              <label style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                <input type="checkbox" checked={asiB} onChange={(e) => setAsiB(e.target.checked)} /> ASI
              </label>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Games (alternating colors): <strong>{numGames}</strong>
            <input type="range" min={2} max={8} step={2} value={numGames} onChange={(e) => setNumGames(Number(e.target.value))} style={{ marginLeft: 10 }} />
          </label>
          <button className="btn btn-primary" onClick={handleRunTournament} disabled={tournamentLoading}>
            {tournamentLoading ? 'Running Tournament...' : '▶ Run Strategy Tournament'}
          </button>
        </div>

        {tournamentData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1rem' }}>
            <div className="grid-3">
              <div className="card" style={{ background: 'var(--bg-secondary)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{tournamentData.strategy_a.label}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{tournamentData.strategy_a.win_rate}% Win</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {tournamentData.strategy_a.wins}W · Avg {tournamentData.strategy_a.avg_nodes} nodes · {tournamentData.strategy_a.avg_time}s
                </div>
              </div>
              <div className="card" style={{ background: 'var(--bg-secondary)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Draws</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-gold)' }}>{tournamentData.draw_rate}%</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {tournamentData.draws} Draws · Avg Length {tournamentData.avg_game_length} moves
                </div>
              </div>
              <div className="card" style={{ background: 'var(--bg-secondary)' }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{tournamentData.strategy_b.label}</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>{tournamentData.strategy_b.win_rate}% Win</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {tournamentData.strategy_b.wins}W · Avg {tournamentData.strategy_b.avg_nodes} nodes · {tournamentData.strategy_b.avg_time}s
                </div>
              </div>
            </div>

            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tournamentChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                  <XAxis dataKey="metric" stroke="#a0a0c0" />
                  <YAxis stroke="#a0a0c0" />
                  <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #6c63ff' }} />
                  <Legend />
                  <Bar dataKey={tournamentData.strategy_a.label} fill="#6c63ff" radius={[4, 4, 0, 0]} />
                  <Bar dataKey={tournamentData.strategy_b.label} fill="#00d4ff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.1)', textAlign: 'left' }}>
                  <th style={{ padding: '0.45rem' }}>Game</th>
                  <th style={{ padding: '0.45rem' }}>Strategy A Color</th>
                  <th style={{ padding: '0.45rem' }}>Result</th>
                  <th style={{ padding: '0.45rem' }}>Reason</th>
                  <th style={{ padding: '0.45rem' }}>Moves</th>
                </tr>
              </thead>
              <tbody>
                {tournamentData.games.map((g) => (
                  <tr key={g.game} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '0.45rem' }}>#{g.game}</td>
                    <td style={{ padding: '0.45rem', textTransform: 'capitalize' }}>{g.strategy_a_color}</td>
                    <td style={{ padding: '0.45rem', fontWeight: 700, color: 'var(--accent-gold)' }}>{g.winner_strategy}</td>
                    <td style={{ padding: '0.45rem', color: 'var(--text-secondary)' }}>{g.end_reason}</td>
                    <td style={{ padding: '0.45rem' }}>{g.moves}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
