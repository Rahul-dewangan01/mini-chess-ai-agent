import Piece from './Piece';
import './Square.css';

export default function Square({
  row, col, piece,
  isLight, isSelected, isLegalMove, isLastMoveFrom, isLastMoveTo,
  isKingInCheck, isHintFrom, isHintTo, onClick
}) {
  const classes = [
    'square',
    isLight ? 'light' : 'dark',
    isSelected ? 'selected' : '',
    isLegalMove ? 'legal-move' : '',
    (isLastMoveFrom || isLastMoveTo) ? 'last-move' : '',
    isKingInCheck ? 'in-check' : '',
    isHintFrom ? 'hint-from' : '',
    isHintTo ? 'hint-to' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} onClick={onClick}>
      {piece && <Piece piece={piece} />}
      {isLegalMove && !piece && <div className="legal-dot" />}
      {isLegalMove && piece && <div className="legal-capture-ring" />}
    </div>
  );
}
