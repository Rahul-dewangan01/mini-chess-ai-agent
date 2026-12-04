import copy
from game.pieces import PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING, WHITE, BLACK


class Board:
    """
    5x5 Mini-Chess board.
    grid: dict mapping (row, col) -> {'color': str, 'type': str}
    Row 0 = top (black back rank), Row 4 = bottom (white back rank)
    Col 0 = left, Col 4 = right
    """

    def __init__(self):
        self.grid = {}
        self.setup_initial_position()

    def setup_initial_position(self):
        """
        Row 0 (top) = Black back rank:  Rook, Knight, Queen, King, Bishop
        Row 1       = Black pawns
        Row 2       = empty
        Row 3       = White pawns
        Row 4 (bot) = White back rank: Bishop, Knight, Queen, King, Rook
        """
        self.grid = {}

        # Black back rank
        black_back = [ROOK, KNIGHT, QUEEN, KING, BISHOP]
        for col, piece_type in enumerate(black_back):
            self.set_piece(0, col, BLACK, piece_type)

        # Black pawns
        for col in range(5):
            self.set_piece(1, col, BLACK, PAWN)

        # White pawns
        for col in range(5):
            self.set_piece(3, col, WHITE, PAWN)

        # White back rank
        white_back = [BISHOP, KNIGHT, QUEEN, KING, ROOK]
        for col, piece_type in enumerate(white_back):
            self.set_piece(4, col, WHITE, piece_type)

    def get_piece(self, row, col):
        """Return piece dict or None."""
        return self.grid.get((row, col))

    def set_piece(self, row, col, color, piece_type):
        self.grid[(row, col)] = {'color': color, 'type': piece_type}

    def remove_piece(self, row, col):
        self.grid.pop((row, col), None)

    def copy(self):
        new_board = Board.__new__(Board)
        new_board.grid = copy.deepcopy(self.grid)
        return new_board

    def to_dict(self):
        """Serialize the board to JSON-safe dict."""
        return {
            'grid': {
                f'{r},{c}': {'color': piece['color'], 'type': piece['type']}
                for (r, c), piece in self.grid.items()
            }
        }

    def is_valid(self, row, col):
        return 0 <= row <= 4 and 0 <= col <= 4

    def position_key(self, turn=None):
        """Canonical hashable key for repetition detection."""
        items = sorted(
            (r, c, piece['color'][0], piece['type'][0])
            for (r, c), piece in self.grid.items()
        )
        t = turn[0] if turn else ''
        return f"{t}:" + "|".join(f"{r}{c}{col}{pt}" for r, c, col, pt in items)

    def __repr__(self):
        lines = []
        symbols = {
            (WHITE, PAWN): 'P', (WHITE, KNIGHT): 'N', (WHITE, BISHOP): 'B',
            (WHITE, ROOK): 'R', (WHITE, QUEEN): 'Q', (WHITE, KING): 'K',
            (BLACK, PAWN): 'p', (BLACK, KNIGHT): 'n', (BLACK, BISHOP): 'b',
            (BLACK, ROOK): 'r', (BLACK, QUEEN): 'q', (BLACK, KING): 'k',
        }
        for row in range(5):
            line = ''
            for col in range(5):
                p = self.get_piece(row, col)
                if p:
                    line += symbols.get((p['color'], p['type']), '?')
                else:
                    line += '.'
            lines.append(line)
        return '\n'.join(lines)
