from game.pieces import PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK, opponent_color


def _in_bounds(row, col):
    return 0 <= row <= 4 and 0 <= col <= 4


def _get_raw_moves(board, row, col):
    """Generate pseudo-legal moves (ignoring check) for the piece at (row, col)."""
    piece = board.get_piece(row, col)
    if piece is None:
        return []

    color = piece['color']
    ptype = piece['type']
    opp = opponent_color(color)
    moves = []

    def add_slide(directions):
        for dr, dc in directions:
            r, c = row + dr, col + dc
            while _in_bounds(r, c):
                target = board.get_piece(r, c)
                if target is None:
                    moves.append({'from': [row, col], 'to': [r, c], 'promotion': None})
                elif target['color'] == opp:
                    moves.append({'from': [row, col], 'to': [r, c], 'promotion': None})
                    break
                else:
                    break  # blocked by own piece
                r += dr
                c += dc

    def add_step(deltas):
        for dr, dc in deltas:
            r, c = row + dr, col + dc
            if _in_bounds(r, c):
                target = board.get_piece(r, c)
                if target is None or target['color'] == opp:
                    moves.append({'from': [row, col], 'to': [r, c], 'promotion': None})

    if ptype == ROOK:
        add_slide([(1, 0), (-1, 0), (0, 1), (0, -1)])

    elif ptype == BISHOP:
        add_slide([(1, 1), (1, -1), (-1, 1), (-1, -1)])

    elif ptype == QUEEN:
        add_slide([(1, 0), (-1, 0), (0, 1), (0, -1),
                   (1, 1), (1, -1), (-1, 1), (-1, -1)])

    elif ptype == KNIGHT:
        add_step([(2, 1), (2, -1), (-2, 1), (-2, -1),
                  (1, 2), (1, -2), (-1, 2), (-1, -2)])

    elif ptype == KING:
        add_step([(1, 0), (-1, 0), (0, 1), (0, -1),
                  (1, 1), (1, -1), (-1, 1), (-1, -1)])

    elif ptype == PAWN:
        if color == WHITE:
            # White moves up (decreasing row)
            direction = -1
            start_row = 3
            promote_row = 0
        else:
            # Black moves down (increasing row)
            direction = 1
            start_row = 1
            promote_row = 4

        # One step forward
        r1 = row + direction
        if _in_bounds(r1, col) and board.get_piece(r1, col) is None:
            if r1 == promote_row:
                for promo in [QUEEN, ROOK, BISHOP, KNIGHT]:
                    moves.append({'from': [row, col], 'to': [r1, col], 'promotion': promo})
            else:
                moves.append({'from': [row, col], 'to': [r1, col], 'promotion': None})

            # Two-step from starting row
            if row == start_row:
                r2 = row + 2 * direction
                if _in_bounds(r2, col) and board.get_piece(r2, col) is None:
                    moves.append({'from': [row, col], 'to': [r2, col], 'promotion': None})

        # Diagonal captures
        for dc in [-1, 1]:
            rc, cc = row + direction, col + dc
            if _in_bounds(rc, cc):
                target = board.get_piece(rc, cc)
                if target and target['color'] == opp:
                    if rc == promote_row:
                        for promo in [QUEEN, ROOK, BISHOP, KNIGHT]:
                            moves.append({'from': [row, col], 'to': [rc, cc], 'promotion': promo})
                    else:
                        moves.append({'from': [row, col], 'to': [rc, cc], 'promotion': None})

    return moves


def generate_all_moves(board, color):
    """Generate all pseudo-legal moves for color."""
    moves = []
    for (row, col), piece in board.grid.items():
        if piece['color'] == color:
            moves.extend(_get_raw_moves(board, row, col))
    return moves


def _apply_move_simple(board, move):
    """Apply a move to a copy of the board without game-rule overhead."""
    from game.game_rules import apply_move
    new_board, _ = apply_move(board, move['from'], move['to'], move.get('promotion'))
    return new_board


def _find_king(board, color):
    for (row, col), piece in board.grid.items():
        if piece['color'] == color and piece['type'] == KING:
            return row, col
    return None


def is_square_attacked(board, row, col, by_color):
    """Check if (row, col) is attacked by any piece of by_color."""
    # Generate all raw moves for by_color and see if any lands on (row, col)
    for (r, c), piece in board.grid.items():
        if piece['color'] == by_color:
            for mv in _get_raw_moves(board, r, c):
                if mv['to'] == [row, col]:
                    return True
    return False


def is_in_check(board, color):
    """Return True if color's king is in check."""
    king_pos = _find_king(board, color)
    if king_pos is None:
        return False
    return is_square_attacked(board, king_pos[0], king_pos[1], opponent_color(color))


def filter_legal_moves(board, color):
    """Return only moves that don't leave own king in check."""
    legal = []
    pseudo = generate_all_moves(board, color)
    for move in pseudo:
        new_board = _apply_move_simple(board, move)
        if not is_in_check(new_board, color):
            legal.append(move)
    return legal


def is_checkmate(board, color):
    """Return True if color is in checkmate."""
    if not is_in_check(board, color):
        return False
    return len(filter_legal_moves(board, color)) == 0


def is_stalemate(board, color):
    """Return True if color is in stalemate."""
    if is_in_check(board, color):
        return False
    return len(filter_legal_moves(board, color)) == 0
