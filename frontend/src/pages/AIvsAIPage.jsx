import React, { useState, useEffect, useRef } from 'react';
import { gameApi } from '../api/gameApi';
import ChessBoard from '../components/Board/ChessBoard';
import MoveHistory from '../components/History/MoveHistory';

export default function AIvsAIPage() {
  const [aivaiId, setAivaiId] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [whiteAlgo, setWhiteAlgo] = useState('alpha_beta');
  const [blackAlgo, setBlackAlgo] = useState('minimax');
  const [whiteDepth, setWhiteDepth] = useState(3);
  const [blackDepth, setBlackDepth] = useState(3);
  const [speedMs, setSpeedMs] = useState(700);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState(null);
  const timerRef = useRef(null);

  const startMatch = async () => {
    setIsPlaying(false);
    setError(null);
    try {
      const res = await gameApi.startAIvsAI({
        white_algo: whiteAlgo,
        black_algo: blackAlgo,
        white_depth: whiteDepth,
        black_depth: blackDepth,
      });
      setAivaiId(res.data.game_id);
      setGameState(res.data.game_state);
      setIsPlaying(true);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => {
    if (!isPlaying || !aivaiId) return;

    const status = gameState?.game_status;
    if (status === 'checkmate' || status === 'stalemate' || status === 'draw') {
      setIsPlaying(false);
      return;
    }

    timerRef.current = setTimeout(async () => {
      try {
        const res = await gameApi.stepAIvsAI(aivaiId);
        setGameState(res.data.game_state);
        if (res.data.game_over) {
          setIsPlaying(false);
        }
      } catch (err) {
        setError(err.response?.data?.error || err.message);
        setIsPlaying(false);
      }
    }, speedMs);

    return () => clearTimeout(timerRef.current);
  }, [isPlaying, aivaiId, gameState, speedMs]);

  const status = gameState?.game_status;
  const isOver = status === 'checkmate' || status === 'stalemate' || status === 'draw';

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      <h1 className="page-title gradient-text">AI vs AI Arena</h1>
      <p className="page-subtitle">
        Pit two AI configurations against each other and watch them battle autonomously.
      </p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 className="card-title">Match Configuration</h3>

          <div className="grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>White Algorithm</label>
              <select
                value={whiteAlgo}
                onChange={e => setWhiteAlgo(e.target.value)}
                style={{ width: '100%', padding: '0.45rem', marginTop: 4, background: 'var(--bg-secondary)', color: '#fff', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 6 }}
              >
                <option value="alpha_beta">Alpha-Beta</option>
                <option value="minimax">Minimax</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>White Depth ({whiteDepth})</label>
              <input
                type="range"
                min={1}
                max={4}
                value={whiteDepth}
                onChange={e => setWhiteDepth(Number(e.target.value))}
                style={{ width: '100%', marginTop: 10, accentColor: 'var(--accent-primary)' }}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Black Algorithm</label>
              <select
                value={blackAlgo}
                onChange={e => setBlackAlgo(e.target.value)}
                style={{ width: '100%', padding: '0.45rem', marginTop: 4, background: 'var(--bg-secondary)', color: '#fff', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 6 }}
              >
                <option value="alpha_beta">Alpha-Beta</option>
                <option value="minimax">Minimax</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Black Depth ({blackDepth})</label>
              <input
                type="range"
                min={1}
                max={4}
                value={blackDepth}
                onChange={e => setBlackDepth(Number(e.target.value))}
                style={{ width: '100%', marginTop: 10, accentColor: 'var(--accent-primary)' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Move Interval: {speedMs}ms
            </label>
            <input
              type="range"
              min={200}
              max={2000}
              step={100}
              value={speedMs}
              onChange={e => setSpeedMs(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-secondary)' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary" onClick={startMatch}>
              ▶ Start New Match
            </button>
            {aivaiId && !isOver && (
              <button className="btn btn-secondary" onClick={() => setIsPlaying(p => !p)}>
                {isPlaying ? '⏸ Pause' : '▶ Resume'}
              </button>
            )}
          </div>

          {isOver && (
            <div className="alert alert-success" style={{ marginBottom: 0 }}>
              <strong>Game Over:</strong>{' '}
              {status === 'checkmate' ? `Checkmate! ${gameState.winner?.toUpperCase()} wins!` : status}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div style={{ paddingLeft: 24 }}>
            <ChessBoard readOnly boardData={gameState?.board} />
          </div>
          <div style={{ width: '100%' }}>
            <MoveHistory moves={gameState?.move_history || []} />
          </div>
        </div>
      </div>
    </div>
  );
}
