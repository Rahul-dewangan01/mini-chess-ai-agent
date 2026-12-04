import uuid
import copy
from game.board import Board
from game.pieces import WHITE, BLACK, opponent_color
from game.game_rules import apply_move
from game.move_generator import filter_legal_moves, is_in_check, is_checkmate, is_stalemate


class GameState:
    def __init__(self, game_id=None):
        self.game_id = game_id or str(uuid.uuid4())
        self.board = Board()
        self.current_turn = WHITE
        self.move_history = []          # list of move records (dicts)
        self.captured_pieces = {WHITE: [], BLACK: []}  # pieces captured BY this color
        self.game_status = 'active'     # 'active', 'check', 'checkmate', 'stalemate', 'draw', 'resigned', 'timeout'
        self.winner = None
        self.end_reason = None
        self.half_move_clock = 0
        self.position_counts = {}
        init_key = self.board.position_key(self.current_turn)
        self.position_counts[init_key] = 1
        self._history_stack = []        # snapshots for undo

    # ------------------------------------------------------------------
    # Core operations
    # ------------------------------------------------------------------

    def make_move(self, from_pos, to_pos, promotion=None):
        """
        Execute a move on behalf of current_turn.
        Returns a result dict or raises ValueError.
        """
        # Validate turn
        piece = self.board.get_piece(from_pos[0], from_pos[1])
        if piece is None:
            raise ValueError("No piece at source position")
        if piece['color'] != self.current_turn:
            raise ValueError(f"It is {self.current_turn}'s turn")

        # Validate legality
        legal = filter_legal_moves(self.board, self.current_turn)
        move_match = None
        for lm in legal:
            if lm['from'] == list(from_pos) and lm['to'] == list(to_pos):
                # For promotions, match promotion type if specified
                if promotion:
                    if lm.get('promotion') == promotion:
                        move_match = lm
                        break
                else:
                    move_match = lm
                    if lm.get('promotion') is None:
                        break  # prefer non-promotion

        if move_match is None:
            raise ValueError("Illegal move")

        # Save snapshot for undo
        self._history_stack.append(self._snapshot())

        # Apply move
        actual_promotion = move_match.get('promotion') or promotion
        new_board, captured = apply_move(self.board, from_pos, to_pos, actual_promotion)
        self.board = new_board

        # Track captured piece
        if captured:
            self.captured_pieces[self.current_turn].append(captured)

        # Record move
        files = 'abcde'
        ranks = '54321'
        p_letter = {'pawn': '', 'knight': 'N', 'bishop': 'B', 'rook': 'R', 'queen': 'Q', 'king': 'K'}.get(piece['type'], '')
        f_sq = f"{files[from_pos[1]]}{ranks[from_pos[0]]}"
        t_sq = f"{files[to_pos[1]]}{ranks[to_pos[0]]}"
        cap_sym = 'x' if captured else '-'
        promo_str = f"={actual_promotion[0].upper()}" if actual_promotion else ''

        # Half-move clock
        if captured or piece['type'] == 'pawn':
            self.half_move_clock = 0
        else:
            self.half_move_clock += 1

        # Switch turn
        self.current_turn = opponent_color(self.current_turn)

        # Track position count for 3-fold repetition
        pos_key = self.board.position_key(self.current_turn)
        self.position_counts[pos_key] = self.position_counts.get(pos_key, 0) + 1

        # Update status
        self.update_game_status()

        suffix = '#' if self.game_status == 'checkmate' else ('+' if self.game_status == 'check' else '')
        notation = f"{p_letter}{f_sq}{cap_sym}{t_sq}{promo_str}{suffix}"

        move_record = {
            'from': list(from_pos),
            'to': list(to_pos),
            'piece': piece,
            'captured': captured,
            'promotion': actual_promotion,
            'color': opponent_color(self.current_turn),
            'notation': notation,
            'is_check': self.game_status in ('check', 'checkmate'),
            'is_checkmate': self.game_status == 'checkmate',
            'board_after': self.board.to_dict(),
        }
        self.move_history.append(move_record)

        return {
            'move': move_record,
            'game_status': self.game_status,
            'winner': self.winner,
            'end_reason': self.end_reason,
        }

    def undo_move(self):
        """Restore to previous snapshot. Returns True on success."""
        if not self._history_stack:
            return False
        self._restore(self._history_stack.pop())
        return True

    def get_legal_moves(self):
        return filter_legal_moves(self.board, self.current_turn)

    def update_game_status(self):
        color = self.current_turn
        pos_key = self.board.position_key(color)
        if is_checkmate(self.board, color):
            self.game_status = 'checkmate'
            self.winner = opponent_color(color)
            self.end_reason = 'Checkmate'
        elif is_stalemate(self.board, color):
            self.game_status = 'stalemate'
            self.winner = None
            self.end_reason = 'Stalemate'
        elif self.position_counts.get(pos_key, 0) >= 3:
            self.game_status = 'draw'
            self.winner = None
            self.end_reason = 'Threefold Repetition'
        elif self.half_move_clock >= 50:
            self.game_status = 'draw'
            self.winner = None
            self.end_reason = '50-Move Rule'
        elif is_in_check(self.board, color):
            self.game_status = 'check'
            self.end_reason = None
        else:
            self.game_status = 'active'
            self.end_reason = None

    def resign(self, color):
        self.game_status = 'resigned'
        self.winner = opponent_color(color)
        self.end_reason = f"{color.capitalize()} Resigned"

    def timeout(self, color):
        self.game_status = 'timeout'
        self.winner = opponent_color(color)
        self.end_reason = f"{color.capitalize()} Ran Out of Time"

    def to_dict(self):
        return {
            'game_id': self.game_id,
            'board': self.board.to_dict(),
            'current_turn': self.current_turn,
            'move_history': self.move_history,
            'captured_pieces': self.captured_pieces,
            'game_status': self.game_status,
            'winner': self.winner,
            'end_reason': self.end_reason,
            'half_move_clock': self.half_move_clock,
            'move_count': len(self.move_history),
        }

    # ------------------------------------------------------------------
    # Snapshot helpers
    # ------------------------------------------------------------------

    def _snapshot(self):
        return {
            'board': self.board.copy(),
            'current_turn': self.current_turn,
            'move_history': copy.deepcopy(self.move_history),
            'captured_pieces': copy.deepcopy(self.captured_pieces),
            'game_status': self.game_status,
            'winner': self.winner,
            'end_reason': self.end_reason,
            'half_move_clock': self.half_move_clock,
            'position_counts': copy.deepcopy(self.position_counts),
        }

    def _restore(self, snap):
        self.board = snap['board']
        self.current_turn = snap['current_turn']
        self.move_history = snap['move_history']
        self.captured_pieces = snap['captured_pieces']
        self.game_status = snap['game_status']
        self.winner = snap['winner']
        self.end_reason = snap.get('end_reason')
        self.half_move_clock = snap['half_move_clock']
        self.position_counts = snap.get('position_counts', {})
