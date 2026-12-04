import math
from ai.minimax import MinimaxSearch
from ai.alpha_beta import AlphaBetaSearch


class DecisionModule:
    """THINK stage: evaluates candidate moves using Minimax or Alpha-Beta."""

    def think(
        self,
        perception,
        game_state,
        algorithm='alpha_beta',
        depth=3,
        weights=None,
        repetition_penalty=60,
        asi_report=None,
    ):
        legal_moves = perception.get('legal_moves', [])
        if not legal_moves:
            return {
                'best_move': None,
                'evaluation': 0,
                'evaluation_display': '0.00',
                'nodes_explored': 0,
                'branches_pruned': 0,
                'search_depth': depth,
                'execution_time': 0,
                'candidate_moves': [],
                'algorithm_used': algorithm,
                'alpha_value': None,
                'beta_value': None,
                'asi': asi_report,
            }

        if algorithm == 'minimax':
            searcher = MinimaxSearch(
                max_depth=depth,
                weights=weights,
                repetition_penalty=repetition_penalty,
            )
        else:
            searcher = AlphaBetaSearch(
                max_depth=depth,
                weights=weights,
                repetition_penalty=repetition_penalty,
            )

        result = searcher.search(game_state, game_state.current_turn)
        raw_alpha = result.get('alpha_value')
        raw_beta = result.get('beta_value')
        score = result.get('score', 0)

        return {
            'best_move': result.get('best_move'),
            'evaluation': score,
            'evaluation_display': f"{score / 100.0:+.2f}",
            'nodes_explored': result.get('nodes_explored', 0),
            'branches_pruned': result.get('branches_pruned', 0),
            'search_depth': depth,
            'execution_time': result.get('execution_time', 0),
            'candidate_moves': result.get('candidate_moves', []),
            'algorithm_used': algorithm,
            'alpha_value': raw_alpha if isinstance(raw_alpha, (int, float)) and math.isfinite(raw_alpha) else None,
            'beta_value': raw_beta if isinstance(raw_beta, (int, float)) and math.isfinite(raw_beta) else None,
            'asi': asi_report,
        }
