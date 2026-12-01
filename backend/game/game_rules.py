from game.pieces import PAWN, QUEEN, WHITE, BLACK, opponent_color


def apply_move(board, from_pos, to_pos, promotion=None):
    """
    Apply a move to a COPY of the board.
    Returns (new_board, captured_piece_or_None).
    Handles pawn promotion (auto-promotes to Queen if promotion is None).
    """
    new_board = board.copy()
    fr, fc = from_pos
    tr, tc = to_pos

    piece = new_board.get_piece(fr, fc)
    if piece is None:
        raise ValueError(f"No piece at {from_pos}")

    color = piece['color']
    ptype = piece['type']

    # Capture
    captured = new_board.get_piece(tr, tc)

    # Move piece
    new_board.remove_piece(fr, fc)
    new_board.set_piece(tr, tc, color, ptype)

    # Pawn promotion
    if ptype == PAWN:
        promote_row = 0 if color == WHITE else 4
        if tr == promote_row:
            promo_type = promotion if promotion else QUEEN
            new_board.set_piece(tr, tc, color, promo_type)

    return new_board, captured
