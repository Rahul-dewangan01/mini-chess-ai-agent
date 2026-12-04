import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../../store/GameContext';
import Square from './Square';
import Piece from './Piece';
import './ChessBoard.css';

const FILES = ['A', 'B', 'C', 'D', 'E'];
const RANKS = ['5', '4', '3', '2', '1'];

export default function ChessBoard({
  readOnly = false,
  boardData = null,
  customState = null,
  hintFrom = null,
  hintTo = null,
  flipped = false,
  onPlayAgain = null,
}) {
  const {
    gameState,
    selectedPiece,
    legalMovesForPiece,
    selectPiece,
    makeMove,
    hint,
    isAIThinking,
    animatingMove,
    startNewGame,
  } = useGame();

  const navigate = useNavigate();
  const [overlayDismissed, setOverlayDismissed] = useState(false);

  const activeState = customState || gameState;
  const board = boardData || activeState?.board;
  const lastMove = activeState?.move_history?.[activeState.move_history.length - 1];
  const status = activeState?.game_status;
  const isGameOver = ['checkmate', 'stalemate', 'draw', 'resigned', 'timeout'].includes(status);

  useEffect(() => {
    if (!isGameOver) {
      setOverlayDismissed(false);
    }
  }, [isGameOver, activeState?.game_id]);

  // Trigger CSS transition on next animation frame for gliding piece
  const [glideToTarget, setGlideToTarget] = useState(false);
  useEffect(() => {
    if (!animatingMove) {
      setGlideToTarget(false);
      return;
    }
    const raf = requestAnimationFrame(() => setGlideToTarget(true));
    return () => cancelAnimationFrame(raf);
  }, [animatingMove]);

  if (!board) return <div className="board-placeholder">Loading board...</div>;

  const handleSquareClick = (row, col) => {
    if (readOnly || isAIThinking || animatingMove) return;
    if (!activeState || activeState.current_turn !== 'white') return;
    if (isGameOver) return;

    const pos = [row, col];

    if (selectedPiece) {
      const isLegal = legalMovesForPiece.some((m) => m[0] === row && m[1] === col);
      if (isLegal) {
        const piece = board.grid?.[`${selectedPiece[0]},${selectedPiece[1]}`];
        if (piece?.type === 'pawn' && piece?.color === 'white' && row === 0) {
          makeMove(selectedPiece, pos, 'queen');
        } else {
          makeMove(selectedPiece, pos);
        }
        return;
      }
      const clickedPiece = board.grid?.[`${row},${col}`];
      if (clickedPiece?.color === 'white') {
        selectPiece(pos);
        return;
      }
      selectPiece(null);
      return;
    }

    const clickedPiece = board.grid?.[`${row},${col}`];
    if (clickedPiece?.color === 'white') {
      selectPiece(pos);
    }
  };

  const isInCheck = status === 'check' || status === 'checkmate';
  const checkedKingPos = isInCheck ? findKing(board, activeState?.current_turn) : null;

  const hintFromPos = hint?.hint_move?.from_pos || hintFrom;
  const hintToPos = hint?.hint_move?.to_pos || hintTo;

  const rows = flipped ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
  const cols = flipped ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
  const displayRanks = flipped ? [...RANKS].reverse() : RANKS;
  const displayFiles = flipped ? [...FILES].reverse() : FILES;

  const toVisualCoords = (r, c) => ({
    vr: flipped ? 4 - r : r,
    vc: flipped ? 4 - c : c,
  });

  let glidePiece = null;
  let glideStyle = {};
  if (animatingMove && animatingMove.from && animatingMove.to) {
    const [fr, fc] = animatingMove.from;
    const [tr, tc] = animatingMove.to;
    glidePiece = board.grid?.[`${fr},${fc}`];
    const start = toVisualCoords(fr, fc);
    const end = toVisualCoords(tr, tc);
    const cur = glideToTarget ? end : start;
    glideStyle = {
      transform: `translate(${cur.vc * 100}%, ${cur.vr * 100}%)`,
    };
  }

  const getGameOverDetails = () => {
    const winner = activeState?.winner;
    const reason = activeState?.end_reason || status?.toUpperCase();
    if (status === 'timeout') {
      return {
        icon: winner === 'white' ? '♔' : '♚',
        title: winner === 'white' ? 'WHITE WINS!' : 'BLACK WINS!',
        reason: `Time Out — ${reason}`,
      };
    }
    if (status === 'checkmate') {
      return {
        icon: winner === 'white' ? '♔' : '♚',
        title: winner === 'white' ? 'WHITE WINS!' : 'BLACK WINS!',
        reason: 'Checkmate!',
      };
    }
    if (status === 'resigned') {
      return {
        icon: winner === 'white' ? '♔' : '♚',
        title: winner === 'white' ? 'WHITE WINS!' : 'BLACK WINS!',
        reason: reason || 'Resignation',
      };
    }
    return {
      icon: '⚖',
      title: 'DRAW!',
      reason: reason || 'Stalemate / Draw',
    };
  };

  const overInfo = isGameOver ? getGameOverDetails() : null;

  return (
    <div className="chess-board-wrapper">
      <div className="chess-board-row-wrap">
        <div className="rank-labels">
          {displayRanks.map((r) => (
            <div key={r} className="rank-label">
              {r}
            </div>
          ))}
        </div>

        <div className="chess-board">
          {rows.map((row) =>
            cols.map((col) => {
              const key = `${row},${col}`;
              const isHiddenByGlide =
                animatingMove &&
                animatingMove.from &&
                animatingMove.from[0] === row &&
                animatingMove.from[1] === col;

              const piece = isHiddenByGlide ? null : board.grid?.[key];
              const isSelected = selectedPiece && selectedPiece[0] === row && selectedPiece[1] === col;
              const isLegalMove = legalMovesForPiece.some((m) => m[0] === row && m[1] === col);
              const lmFrom = lastMove?.from_pos || lastMove?.from;
              const lmTo = lastMove?.to_pos || lastMove?.to;
              const isLastMoveFrom = lmFrom && lmFrom[0] === row && lmFrom[1] === col;
              const isLastMoveTo = lmTo && lmTo[0] === row && lmTo[1] === col;
              const isKingInCheck =
                isInCheck && checkedKingPos && checkedKingPos[0] === row && checkedKingPos[1] === col;
              const isHintFrom = hintFromPos && hintFromPos[0] === row && hintFromPos[1] === col;
              const isHintTo = hintToPos && hintToPos[0] === row && hintToPos[1] === col;

              return (
                <Square
                  key={key}
                  row={row}
                  col={col}
                  piece={piece}
                  isLight={(row + col) % 2 === 0}
                  isSelected={isSelected}
                  isLegalMove={isLegalMove}
                  isLastMoveFrom={isLastMoveFrom}
                  isLastMoveTo={isLastMoveTo}
                  isKingInCheck={isKingInCheck}
                  isHintFrom={isHintFrom}
                  isHintTo={isHintTo}
                  onClick={() => handleSquareClick(row, col)}
                />
              );
            })
          )}

          {glidePiece && (
            <div className="piece-glide" style={glideStyle}>
              <Piece piece={glidePiece} />
            </div>
          )}

          {isGameOver && !overlayDismissed && !readOnly && (
            <div className="game-over-overlay">
              <div className="game-over-icon">{overInfo.icon}</div>
              <div className="game-over-title">{overInfo.title}</div>
              <div className="game-over-reason">{overInfo.reason}</div>
              <div className="game-over-meta">
                Final Move Count: {activeState?.move_history?.length || 0}
              </div>
              <div className="game-over-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => (onPlayAgain ? onPlayAgain() : startNewGame())}
                >
                  ▶ Play Again
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={() => navigate('/history')}
                >
                  📜 Review Game
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setOverlayDismissed(true)}
                  title="Hide overlay to inspect final board"
                >
                  Inspect Board
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="file-labels">
        {displayFiles.map((f) => (
          <div key={f} className="file-label">
            {f}
          </div>
        ))}
      </div>
    </div>
  );
}

function findKing(board, color) {
  if (!board?.grid || !color) return null;
  for (const [key, piece] of Object.entries(board.grid)) {
    if (piece.type === 'king' && piece.color === color) {
      const [r, c] = key.split(',').map(Number);
      return [r, c];
    }
  }
  return null;
}
