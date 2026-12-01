from game.pieces import PIECE_VALUES, opponent_color
from game.move_generator import is_in_check
from game.game_rules import apply_move


def order_moves(board, moves, color):
    """
    Order moves for better alpha-beta pruning:
    1. Captures (MVV-LVA: Most Valuable Victim - Least Valuable Attacker)
    2. Moves that give check
    3. All other moves
    """
    def move_score(move):
        fr, fc = move['from']
        tr, tc = move['to']

        attacker = board.get_piece(fr, fc)
        victim = board.get_piece(tr, tc)

        if victim:
            # MVV-LVA: big bonus for capturing valuable piece with cheap piece
            attacker_val = PIECE_VALUES.get(attacker['type'], 0)
            victim_val = PIECE_VALUES.get(victim['type'], 0)
            capture_score = victim_val * 10 - attacker_val
            return 20000 + capture_score

        # Check if the move gives check
        try:
            new_board, _ = apply_move(board, move['from'], move['to'], move.get('promotion'))
            opp = opponent_color(color)
            if is_in_check(new_board, opp):
                return 10000
        except Exception:
            pass

        return 0

    return sorted(moves, key=move_score, reverse=True)
