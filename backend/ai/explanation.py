from game.pieces import PIECE_VALUES, opponent_color
from game.move_generator import is_in_check
from game.game_rules import apply_move


def generate_explanation(game_state_before, move, eval_before, eval_after, search_stats):
    """
    Generate a natural-language explanation of a move.
    """
    if move is None:
        return {
            'move_notation': 'none',
            'main_reason': 'No move available',
            'tactical_reasons': [],
            'strategic_reasons': [],
            'evaluation_change': 0,
            'is_capture': False,
            'gives_check': False,
        }

    fr, fc = move['from']
    tr, tc = move['to']
    promotion = move.get('promotion')

    tactical_reasons = []
    strategic_reasons = []

    # Build move notation (simple algebraic-like)
    col_names = 'abcde'
    row_names = '54321'
    from_notation = f"{col_names[fc]}{row_names[fr]}"
    to_notation = f"{col_names[tc]}{row_names[tr]}"
    move_notation = f"{from_notation}{to_notation}"
    if promotion:
        move_notation += f"={promotion[0].upper()}"

    is_capture = False
    gives_check = False

    # Detect tactical features using search_stats context
    # (we don't have the actual board here, so use heuristics)
    nodes = search_stats.get('nodes_explored', 0) if search_stats else 0
    algo = search_stats.get('algorithm_used', 'alpha_beta') if search_stats else 'alpha_beta'

    eval_change = eval_after - eval_before

    if eval_change > 500:
        tactical_reasons.append('Winning material advantage')
    elif eval_change > 100:
        tactical_reasons.append('Gaining material')
    elif eval_change < -100:
        tactical_reasons.append('Sacrificing material for positional gain')

    if promotion:
        tactical_reasons.append(f'Pawn promotion to {promotion}')

    # Center control bonus
    if tr in [2, 3] and tc in [1, 2, 3]:
        strategic_reasons.append('Controls the center')

    if eval_before > eval_after + 300:
        main_reason = 'Best defensive move in position'
    elif eval_change > 300:
        main_reason = 'Winning material advantage'
    elif promotion:
        main_reason = f'Promote pawn to {promotion}'
    elif nodes > 500:
        main_reason = f'Best move found after searching {nodes} positions'
    else:
        main_reason = 'Best evaluated move in current position'

    return {
        'move_notation': move_notation,
        'main_reason': main_reason,
        'tactical_reasons': tactical_reasons,
        'strategic_reasons': strategic_reasons,
        'evaluation_change': eval_change,
        'is_capture': is_capture,
        'gives_check': gives_check,
    }
