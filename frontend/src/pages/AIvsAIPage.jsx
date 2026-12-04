import React, { useState, useEffect, useRef } from 'react';
import { gameApi } from '../api/gameApi';
import ChessBoard from '../components/Board/ChessBoard';
import MoveHistory from '../components/History/MoveHistory';

const PRESETS = [
  { id: 'minimax_vs_minimax', label: 'Minimax vs Minimax', wAlgo: 'minimax', bAlgo: 'minimax', wDepth: 2, bDepth: 2, wAsi: false, bAsi: false },
  { id: 'minimax_vs_ab', label: 'Minimax vs Alpha-Beta', wAlgo: 'minimax', bAlgo: 'alpha_beta', wDepth: 2, bDepth: 3, wAsi: false, bAsi: false },
  { id: 'diff_levels', label: 'Difficulty (d=2 vs d=3)', wAlgo: 'alpha_beta', bAlgo: 'alpha_beta', wDepth: 2, bDepth: 3, wAsi: false, bAsi: false },
  { id: 'asi_vs_std', label: 'ASI vs Standard AI', wAlgo: 'alpha_beta', bAlgo: 'alpha_beta', wDepth: 2, bDepth: 2, wAsi: true, bAsi: false },
];

export default function AIvsAIPage() {
  const [aivaiId, setAivaiId] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [whiteAlgo, setWhiteAlgo] = useState('alpha_beta');
  const [blackAlgo, setBlackAlgo] = useState('alpha_beta');
  const [whiteDepth, setWhiteDepth] = useState(2);
  const [blackDepth, setBlackDepth] = useState(2);
  const [whiteASI, setWhiteASI] = useState(true);
  const [blackASI, setBlackASI] = useState(false);
  const [speedMs, setSpeedMs] = useState(700);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isStepping, setIsStepping] = useState(false);
  const [lastCycles, setLastCycles] = useState({ white: null, black: null });
  const [error, setError] = useState(null);
  const timerRef = useRef(null);

  const applyPreset = (p) => {
    setWhiteAlgo(p.wAlgo);
    setBlackAlgo(p.bAlgo);
    setWhiteDepth(p.wDepth);
    setBlackDepth(p.bDepth);
    setWhiteASI(p.wAsi);
    setBlackASI(p.bAsi);
  };

  const startMatch = async (autoPlay = true) => {
    setIsPlaying(false);
    setError(null);
    setLastCycles({ white: null, black: null });
    try {
      const res = await gameApi.startAIvsAI({
        white_algo: whiteAlgo,
        black_algo: blackAlgo,
        white_depth: whiteDepth,
        black_depth: blackDepth,
        white_asi: whiteASI,
        black_asi: blackASI,
      });
      setAivaiId(res.data.game_id);
      setGameState(res.data.game_state);
      setIsPlaying(autoPlay);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const stepOnce = async () => {
    if (!aivaiId || isStepping) return;
    setIsStepping(true);
    try {
      const res = await gameApi.stepAIvsAI(aivaiId);
      setGameState(res.data.game_state);
      const cycle = res.data.cycle_info;
      if (cycle?.color) {
        setLastCycles((prev) => ({ ...prev, [cycle.color]: cycle }));
      }
      if (res.data.game_over) {
        setIsPlaying(false);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setIsPlaying(false);
    } finally {
      setIsStepping(false);
    }
  };

  useEffect(() => {
    if (!isPlaying || !aivaiId || isStepping) return;

    const status = gameState?.game_status;
    if (status === 'checkmate' || status === 'stalemate' || status === 'draw') {
      setIsPlaying(false);
      return;
    }

    timerRef.current = setTimeout(() => {
      stepOnce();
    }, speedMs);

    return () => clearTimeout(timerRef.current);
  }, [isPlaying, aivaiId, gameState, speedMs, isStepping]);

  const status = gameState?.game_status;
  const isOver = status === 'checkmate' || status === 'stalemate' || status === 'draw';

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">AI vs AI Arena</h1>
      <p className="page-subtitle">
        Autonomous engine battles with Quiescence Search, Repetition Avoidance, and Adaptive Strategic Intelligence.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {PRESETS.map((p) => (
          <button key={p.id} className="btn btn-secondary btn-sm" onClick={() => applyPreset(p)}>
            ⚡ {p.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(320px, 0.95fr)', gap: '1.5rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
          <div className="card" style={{ width: 'min(520px, 54vw, 64vh)', maxWidth: '100%', padding: '0.6rem 0.9rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
            <span>
              <strong>⚫ Black:</strong> {blackAlgo.replace('_', '-')} (d={blackDepth}{blackASI ? ', ASI' : ''})
            </span>
            <span style={{ color: 'var(--accent-secondary)' }}>
              {lastCycles.black?.think ? `${lastCycles.black.think.nodes_explored} nodes · ${lastCycles.black.think.evaluation_display}` : 'Ready'}
            </span>
          </div>

          <ChessBoard readOnly customState={gameState} />

          <div className="card" style={{ width: 'min(520px, 54vw, 64vh)', maxWidth: '100%', padding: '0.6rem 0.9rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
            <span>
              <strong>⚪ White:</strong> {whiteAlgo.replace('_', '-')} (d={whiteDepth}{whiteASI ? ', ASI' : ''})
            </span>
            <span style={{ color: 'var(--accent-secondary)' }}>
              {lastCycles.white?.think ? `${lastCycles.white.think.nodes_explored} nodes · ${lastCycles.white.think.evaluation_display}` : 'Ready'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <h3 className="card-title" style={{ marginBottom: 0 }}>Match Configuration</h3>

            <div className="grid-2">
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>White Algorithm</label>
                <select
                  value={whiteAlgo}
                  onChange={(e) => setWhiteAlgo(e.target.value)}
                  style={{ width: '100%', padding: '0.42rem', marginTop: 4, background: 'var(--bg-secondary)', color: '#fff', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 6 }}
                >
                  <option value="alpha_beta">Alpha-Beta</option>
                  <option value="minimax">Minimax</option>
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', marginTop: 6 }}>
                  <input type="checkbox" checked={whiteASI} onChange={(e) => setWhiteASI(e.target.checked)} />
                  White ASI
                </label>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>White Depth ({whiteDepth})</label>
                <input
                  type="range"
                  min={1}
                  max={4}
                  value={whiteDepth}
                  onChange={(e) => setWhiteDepth(Number(e.target.value))}
                  style={{ width: '100%', marginTop: 10, accentColor: 'var(--accent-primary)' }}
                />
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Black Algorithm</label>
                <select
                  value={blackAlgo}
                  onChange={(e) => setBlackAlgo(e.target.value)}
                  style={{ width: '100%', padding: '0.42rem', marginTop: 4, background: 'var(--bg-secondary)', color: '#fff', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 6 }}
                >
                  <option value="alpha_beta">Alpha-Beta</option>
                  <option value="minimax">Minimax</option>
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', marginTop: 6 }}>
                  <input type="checkbox" checked={blackASI} onChange={(e) => setBlackASI(e.target.checked)} />
                  Black ASI
                </label>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Black Depth ({blackDepth})</label>
                <input
                  type="range"
                  min={1}
                  max={4}
                  value={blackDepth}
                  onChange={(e) => setBlackDepth(Number(e.target.value))}
                  style={{ width: '100%', marginTop: 10, accentColor: 'var(--accent-primary)' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Playback Speed</label>
              <select
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                style={{ width: '100%', padding: '0.42rem', marginTop: 4, background: 'var(--bg-secondary)', color: '#fff', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 6 }}
              >
                <option value={1200}>Slow (1.2s)</option>
                <option value={700}>Medium (0.7s)</option>
                <option value={300}>Fast (0.3s)</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-sm" onClick={() => startMatch(true)}>
                ▶ Start / Restart
              </button>
              {aivaiId && !isOver && (
                <>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setIsPlaying((p) => !p)}
                  >
                    {isPlaying ? '⏸ Pause' : '▶ Resume'}
                  </button>
                  <button
                    className="btn btn-gold btn-sm"
                    onClick={stepOnce}
                    disabled={isPlaying || isStepping}
                  >
                    ⏭ Next Move
                  </button>
                </>
              )}
            </div>

            {isOver && (
              <div
                style={{
                  padding: '0.75rem',
                  borderRadius: 8,
                  background: 'rgba(255, 215, 0, 0.1)',
                  border: '1px solid var(--accent-gold)',
                  textAlign: 'center',
                }}
              >
                <strong style={{ color: 'var(--accent-gold)' }}>
                  {status === 'checkmate'
                    ? `Checkmate! ${gameState.winner?.toUpperCase()} Wins!`
                    : `Draw — ${gameState?.end_reason || status}`}
                </strong>
              </div>
            )}
          </div>

          <MoveHistory moves={gameState?.move_history || []} />
        </div>
      </div>
    </div>
  );
}
