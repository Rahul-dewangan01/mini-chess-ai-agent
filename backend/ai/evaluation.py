from game.pieces import PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK, PIECE_VALUES, opponent_color
from game.move_generator import filter_legal_moves, is_in_check, is_checkmate, is_stalemate, generate_all_moves

CHECKMATE_SCORE = 100000
STALEMATE_SCORE = 0

DEFAULT_WEIGHTS = {
    'material': 1.0,
    'positional': 1.0,
    'center_control': 1.0,
    'mobility': 1.0,
    'king_safety': 1.0,
    'development': 1.0,
    'hanging_penalty': 1.0,
    'aggression': 1.0,
}

CENTER_SQUARES = {(1, 1), (1, 2), (1, 3), (2, 1), (2, 2), (2, 3), (3, 1), (3, 2), (3, 3)}

# Piece-square tables for 5×5 board (row 0=black back, row 4=white back)
# Defined from WHITE's perspective (higher = better for white)
# For black pieces, we mirror vertically (row -> 4 - row)

PST = {
    PAWN: [
        [0,   0,   0,   0,   0],
        [50,  50,  50,  50,  50],
        [30,  35,  40,  35,  30],
        [5,   10,  20,  10,   5],
        [0,   0,   0,   0,   0],
    ],
    KNIGHT: [
        [-30, -15, -10, -15, -30],
        [-15,   5,  10,   5, -15],
        [-10,  10,  20,  10, -10],
        [-15,   5,  10,   5, -15],
        [-30, -15, -10, -15, -30],
    ],
    BISHOP: [
        [-20, -10, -10, -10, -20],
        [-10,   5,   5,   5, -10],
        [-10,   5,  15,   5, -10],
        [-10,   5,   5,   5, -10],
        [-20, -10, -10, -10, -20],
    ],
    ROOK: [
        [5,   10,  10,  10,   5],
        [0,    0,   0,   0,   0],
        [0,    0,   0,   0,   0],
        [0,    0,   0,   0,   0],
        [5,   10,  10,  10,   5],
    ],
    QUEEN: [
        [-20, -10, -10,  -5, -20],
        [-10,   0,   0,   0, -10],
        [-10,   0,  10,   0, -10],
        [ -5,   0,   0,   0,  -5],
        [-20, -10, -10,  -5, -20],
    ],
    KING: [
        [-30, -40, -40, -40, -30],
        [-30, -40, -40, -40, -30],
        [-30, -40, -40, -40, -30],
        [-20, -30, -30, -30, -20],
        [20,  20,   0,   0,  20],
    ],
}


def _get_pst_value(piece_type, row, col, color):
    """Get piece-square table bonus for a piece."""
    table = PST.get(piece_type)
    if table is None:
        return 0
    if color == WHITE:
        return table[row][col]
    else:
        # Mirror for black
        return table[4 - row][col]


def _material_and_pst(board, color, w):
    mat_score = 0
    pst_score = 0
    dev_score = 0
    center_score = 0
    back_row_white = 4
    back_row_black = 0

    for (r, c), piece in board.grid.items():
        val = PIECE_VALUES.get(piece['type'], 0)
        pst = _get_pst_value(piece['type'], r, c, piece['color'])
        sign = 1 if piece['color'] == color else -1

        if piece['type'] != KING:
            mat_score += sign * val
        pst_score += sign * pst

        # Center control bonus
        if (r, c) in CENTER_SQUARES:
            bonus = 18 if (r, c) == (2, 2) else 10
            center_score += sign * bonus

        # Piece development bonus for Knights & Bishops off back rank
        if piece['type'] in (KNIGHT, BISHOP):
            home_row = back_row_white if piece['color'] == WHITE else back_row_black
            if r != home_row:
                dev_score += sign * 15

    return (
        mat_score * w['material']
        + pst_score * w['positional']
        + center_score * w['center_control']
        + dev_score * w['development']
    )


def _king_safety_score(board, color):
    """Evaluate king safety: check penalty + friendly shield around king."""
    opp = opponent_color(color)
    score = 0
    if is_in_check(board, color):
        score -= 55
    if is_in_check(board, opp):
        score += 55

    # Count friendly defenders adjacent to each king
    for target_color, sign in ((color, 1), (opp, -1)):
        king_pos = None
        for (r, c), p in board.grid.items():
            if p['color'] == target_color and p['type'] == KING:
                king_pos = (r, c)
                break
        if king_pos:
            kr, kc = king_pos
            shield = 0
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == 0 and dc == 0:
                        continue
                    nr, nc = kr + dr, kc + dc
                    adj = board.get_piece(nr, nc)
                    if adj and adj['color'] == target_color:
                        shield += 8 if adj['type'] == PAWN else 4
            score += sign * shield
    return score


def _hanging_and_attack_score(board, color, w):
    """Penalize undefended/hanging pieces and reward safe attacks on opponent pieces."""
    opp = opponent_color(color)
    my_attacks = set()
    opp_attacks = set()

    for m in generate_all_moves(board, color):
        my_attacks.add(tuple(m['to']))
    for m in generate_all_moves(board, opp):
        opp_attacks.add(tuple(m['to']))

    penalty = 0
    aggression = 0
    for (r, c), piece in board.grid.items():
        if piece['type'] == KING:
            continue
        val = PIECE_VALUES.get(piece['type'], 0)
        sq = (r, c)
        if piece['color'] == color:
            if sq in opp_attacks and sq not in my_attacks:
                penalty -= int(val * 0.35)
            elif sq in opp_attacks:
                penalty -= int(val * 0.08)
        else:
            if sq in my_attacks and sq not in opp_attacks:
                aggression += int(val * 0.25)
            elif sq in my_attacks:
                aggression += int(val * 0.06)

    return penalty * w['hanging_penalty'] + aggression * w['aggression']


def evaluate_board(board, color, weights=None, ply=0):
    """
    Evaluate board from color's perspective.
    Positive = good for color.
    Includes ply adjustment so faster checkmates are preferred.
    """
    opp = opponent_color(color)

    # Check terminal states
    if is_checkmate(board, opp):
        return CHECKMATE_SCORE - ply
    if is_checkmate(board, color):
        return -CHECKMATE_SCORE + ply
    if is_stalemate(board, color) or is_stalemate(board, opp):
        return STALEMATE_SCORE

    w = DEFAULT_WEIGHTS if not weights else {**DEFAULT_WEIGHTS, **weights}
    score = 0.0

    # 1. Material, PST, Center Control & Development
    score += _material_and_pst(board, color, w)

    # 2. Mobility (number of legal moves)
    color_moves = len(filter_legal_moves(board, color))
    opp_moves = len(filter_legal_moves(board, opp))
    score += (color_moves - opp_moves) * 4 * w['mobility']

    # 3. King safety
    score += _king_safety_score(board, color) * w['king_safety']

    # 4. Hanging pieces & tactical threats
    score += _hanging_and_attack_score(board, color, w)

    return int(round(score))
