from ai.alpha_beta import AlphaBetaSearch
from ai.evaluation import evaluate_board
from game.game_rules import apply_move
from game.pieces import opponent_color


def analyze_move_quality(game_state_before, move_made, color, depth=3):
    """
    Analyze the quality of a move by comparing it to the engine's best move.
    Returns quality classification and explanation.
    """
    # Find best move from this position
    searcher = AlphaBetaSearch(max_depth=depth)
    result = searcher.search(game_state_before, color)
    best_move = result.get('best_move')
    best_score = result.get('score', 0)

    # Evaluate the actual move made
    try:
        new_board, _ = apply_move(
            game_state_before.board,
            move_made['from'],
            move_made['to'],
            move_made.get('promotion')
        )
        actual_score = evaluate_board(new_board, color)
    except Exception:
        actual_score = 0

    eval_diff = best_score - actual_score

    # Classify quality
    if eval_diff <= 0:
        quality = 'excellent'
        explanation = 'This is the best move in the position!'
    elif eval_diff <= 50:
        quality = 'good'
        explanation = 'A very good move, nearly optimal.'
    elif eval_diff <= 150:
        quality = 'inaccuracy'
        explanation = 'A slight inaccuracy; there was a better option.'
    elif eval_diff <= 300:
        quality = 'mistake'
        explanation = 'A mistake that lets the opponent gain advantage.'
    else:
        quality = 'blunder'
        explanation = 'A serious blunder! The position is now much worse.'

    return {
        'quality': quality,
        'best_move': best_move,
        'actual_move': move_made,
        'eval_difference': eval_diff,
        'best_score': best_score,
        'actual_score': actual_score,
        'explanation': explanation,
    }
