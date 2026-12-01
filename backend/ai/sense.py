from game.move_generator import filter_legal_moves, is_in_check
from game.pieces import PIECE_VALUES, opponent_color


class PerceptionModule:
    """SENSE stage of the agent cycle."""

    def sense(self, game_state, last_opponent_move=None):
        board = game_state.board
        color = game_state.current_turn
        opp = opponent_color(color)

        legal_moves = game_state.get_legal_moves()

        # Material balance from AI's perspective
        material_balance = 0
        for piece in board.grid.values():
            val = PIECE_VALUES.get(piece['type'], 0)
            if piece['color'] == color:
                material_balance += val
            else:
                material_balance -= val

        return {
            'board_state': board.to_dict(),
            'current_turn': color,
            'legal_moves': legal_moves,
            'legal_moves_count': len(legal_moves),
            'is_in_check': is_in_check(board, color),
            'captured_pieces': game_state.captured_pieces,
            'game_status': game_state.game_status,
            'material_balance': material_balance,
            'last_opponent_move': last_opponent_move,
            'move_history_length': len(game_state.move_history),
        }
