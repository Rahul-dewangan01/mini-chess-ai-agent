import React from 'react';
import { useGame } from '../../store/GameContext';
import Square from './Square';
import './ChessBoard.css';

const FILES = ['A', 'B', 'C', 'D', 'E'];
const RANKS = ['5', '4', '3', '2', '1'];

export default function ChessBoard({
  readOnly = false,
  boardData = null,
  hintFrom = null,
  hintTo = null,
  flipped = false,
}) {
  const { gameState, selectedPiece, legalMovesForPiece, selectPiece, makeMove, hint } = useGame();

  const board = boardData || gameState?.board;
  const lastMove = gameState?.move_history?.[gameState.move_history.length - 1];

  if (!board) return <div className="board-placeholder">Loading board...</div>;

  const handleSquareClick = (row, col) => {
    if (readOnly) return;
    if (!gameState || gameState.current_turn !== 'white') return;
    if (gameState.game_status === 'checkmate' || gameState.game_status === 'stalemate') return;

    const pos = [row, col];

    if (selectedPiece) {
      const isLegal = legalMovesForPiece.some(m => m[0] === row && m[1] === col);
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

  const isInCheck = gameState?.game_status === 'check';
  const whiteKingPos = findKing(board, 'white');

  const hintFromPos = hint?.hint_move?.from_pos || hintFrom;
  const hintToPos = hint?.hint_move?.to_pos || hintTo;

  const rows = flipped ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
  const cols = flipped ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
  const displayRanks = flipped ? [...RANKS].reverse() : RANKS;
  const displayFiles = flipped ? [...FILES].reverse() : FILES;

  return (
    <div className="chess-board-container">
      <div className="rank-labels">
        {displayRanks.map(r => <div key={r} className="rank-label">{r}</div>)}
      </div>
      <div className="chess-board">
        {rows.map(row =>
          cols.map(col => {
            const key = `${row},${col}`;
            const piece = board.grid?.[key];
            const isSelected = selectedPiece && selectedPiece[0] === row && selectedPiece[1] === col;
            const isLegalMove = legalMovesForPiece.some(m => m[0] === row && m[1] === col);
            const isLastMoveFrom = lastMove && lastMove.from_pos &&
              lastMove.from_pos[0] === row && lastMove.from_pos[1] === col;
            const isLastMoveTo = lastMove && lastMove.to_pos &&
              lastMove.to_pos[0] === row && lastMove.to_pos[1] === col;
            const isKingInCheck = isInCheck && whiteKingPos &&
              whiteKingPos[0] === row && whiteKingPos[1] === col;
            const isHintFrom = hintFromPos && hintFromPos[0] === row && hintFromPos[1] === col;
            const isHintTo = hintToPos && hintToPos[0] === row && hintToPos[1] === col;

            return (
              <Square
                key={key}
                row={row} col={col}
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
      </div>
      <div className="file-labels">
        {displayFiles.map(f => <div key={f} className="file-label">{f}</div>)}
      </div>
    </div>
  );
}

function findKing(board, color) {
  if (!board?.grid) return null;
  for (const [key, piece] of Object.entries(board.grid)) {
    if (piece.type === 'king' && piece.color === color) {
      const [r, c] = key.split(',').map(Number);
      return [r, c];
    }
  }
  return null;
}
