# Piece type constants
PAWN = 'pawn'
KNIGHT = 'knight'
BISHOP = 'bishop'
ROOK = 'rook'
QUEEN = 'queen'
KING = 'king'

# Color constants
WHITE = 'white'
BLACK = 'black'

# Piece values for evaluation
PIECE_VALUES = {
    PAWN: 100,
    KNIGHT: 320,
    BISHOP: 330,
    ROOK: 500,
    QUEEN: 900,
    KING: 20000,
}

def opponent_color(color):
    return BLACK if color == WHITE else WHITE
