from ai.explanation import generate_explanation
from ai.evaluation import evaluate_board


class ActionModule:
    """ACT stage of the agent cycle."""

    def act(self, game_state, best_move, think_result):
        """
        Execute the best move on the game state.
        Returns updated game state info + grounded explanation.
        """
        if best_move is None:
            return {
                'move_executed': None,
                'game_state': game_state.to_dict(),
                'explanation': {'main_reason': 'No legal moves available'},
                'move_notation': 'none',
                'main_reason': 'No legal moves available',
                'tactical_reasons': [],
                'strategic_reasons': [],
                'success': False,
            }

        ai_color = game_state.current_turn
        weights = (think_result.get('asi') or {}).get('weights') if think_result else None
        eval_before = evaluate_board(game_state.board, ai_color, weights=weights)

        # Apply move to actual game state
        result = game_state.make_move(
            best_move['from'],
            best_move['to'],
            best_move.get('promotion')
        )

        move_record = result['move']
        eval_after = evaluate_board(game_state.board, ai_color, weights=weights)

        # Attach search evaluation to move history record
        if game_state.move_history and think_result:
            game_state.move_history[-1]['evaluation'] = think_result.get('evaluation', eval_after)

        explanation = generate_explanation(
            game_state_before=None,
            move=best_move,
            eval_before=eval_before,
            eval_after=eval_after,
            search_stats=think_result,
            move_record=move_record,
        )

        return {
            'move_executed': best_move,
            'move_notation': explanation['move_notation'],
            'main_reason': explanation['main_reason'],
            'tactical_reasons': explanation['tactical_reasons'],
            'strategic_reasons': explanation['strategic_reasons'],
            'eval_change': explanation['evaluation_change'],
            'is_capture': explanation['is_capture'],
            'gives_check': explanation['gives_check'],
            'strategic_objective': explanation.get('strategic_objective'),
            'game_state': game_state.to_dict(),
            'explanation': explanation,
            'success': True,
            'move_result': result,
        }
