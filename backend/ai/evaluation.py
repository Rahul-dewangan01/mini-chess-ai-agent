from game.pieces import PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK, PIECE_VALUES, opponent_color
from game.move_generator import filter_legal_moves, is_in_check, is_checkmate, is_stalemate

CHECKMATE_SCORE = 100000
STALEMATE_SCORE = 0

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


def _material_score(board, color):
    score = 0
    opp = opponent_color(color)
    for (r, c), piece in board.grid.items():
        val = PIECE_VALUES.get(piece['type'], 0)
        pst = _get_pst_value(piece['type'], r, c, piece['color'])
        if piece['color'] == color:
            score += val + pst
        else:
            score -= val + pst
    return score


def evaluate_board(board, color):
    """
    Evaluate board from color's perspective.
    Positive = good for color.
    """
    opp = opponent_color(color)

    # Check terminal states
    if is_checkmate(board, opp):
        return CHECKMATE_SCORE
    if is_checkmate(board, color):
        return -CHECKMATE_SCORE
    if is_stalemate(board, color) or is_stalemate(board, opp):
        return STALEMATE_SCORE

    score = 0

    # 1. Material + positional
    score += _material_score(board, color)

    # 2. Mobility (number of legal moves)
    color_moves = len(filter_legal_moves(board, color))
    opp_moves = len(filter_legal_moves(board, opp))
    score += (color_moves - opp_moves) * 3

    # 3. King safety (penalty for being in check)
    if is_in_check(board, color):
        score -= 50
    if is_in_check(board, opp):
        score += 50

    return score
