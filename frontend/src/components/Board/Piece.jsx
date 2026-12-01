import './Piece.css';

const PIECE_SYMBOLS = {
  white: { king: '♔', queen: '♕', rook: '♖', bishop: '♗', knight: '♘', pawn: '♙' },
  black: { king: '♚', queen: '♛', rook: '♜', bishop: '♝', knight: '♞', pawn: '♟' },
};

export default function Piece({ piece }) {
  if (!piece) return null;
  const symbol = PIECE_SYMBOLS[piece.color]?.[piece.type] || '?';
  return (
    <div className={`piece piece-${piece.color}`} title={`${piece.color} ${piece.type}`}>
      {symbol}
    </div>
  );
}
