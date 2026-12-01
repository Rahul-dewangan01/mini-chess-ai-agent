from game.game_rules import apply_move
from game.move_generator import is_in_check
from game.pieces import opponent_color
from ai.explanation import generate_explanation
from ai.evaluation import evaluate_board


class ActionModule:
    """ACT stage of the agent cycle."""

    def act(self, game_state, best_move, think_result):
        """
        Execute the best move on the game state.
        Returns updated game state info + explanation.
        """
        if best_move is None:
            return {
                'move_executed': None,
                'game_state': game_state.to_dict(),
                'explanation': {'main_reason': 'No legal moves available'},
                'success': False,
            }

        # Evaluate before move
        ai_color = game_state.current_turn
        eval_before = evaluate_board(game_state.board, ai_color)

        # Apply move to actual game state
        result = game_state.make_move(
            best_move['from'],
            best_move['to'],
            best_move.get('promotion')
        )

        # Evaluate after move
        eval_after = evaluate_board(game_state.board, ai_color)

        # Generate explanation
        explanation = generate_explanation(
            game_state_before=None,
            move=best_move,
            eval_before=eval_before,
            eval_after=eval_after,
            search_stats=think_result,
        )

        return {
            'move_executed': best_move,
            'game_state': game_state.to_dict(),
            'explanation': explanation,
            'success': True,
            'move_result': result,
        }
