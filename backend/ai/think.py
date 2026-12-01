from ai.minimax import MinimaxSearch
from ai.alpha_beta import AlphaBetaSearch


class DecisionModule:
    """THINK stage of the agent cycle."""

    def think(self, perception, game_state, algorithm='alpha_beta', depth=3):
        """
        Run search algorithm and return decision dict.
        Returns:
            {best_move, evaluation, nodes_explored, branches_pruned,
             search_depth, execution_time, candidate_moves, algorithm_used,
             alpha_value, beta_value}
        """
        if not perception['legal_moves']:
            return {
                'best_move': None,
                'evaluation': 0,
                'nodes_explored': 0,
                'branches_pruned': 0,
                'search_depth': depth,
                'execution_time': 0,
                'candidate_moves': [],
                'algorithm_used': algorithm,
                'alpha_value': None,
                'beta_value': None,
            }

        if algorithm == 'minimax':
            searcher = MinimaxSearch(max_depth=depth)
        else:
            searcher = AlphaBetaSearch(max_depth=depth)

        result = searcher.search(game_state, game_state.current_turn)
        import math
        raw_alpha = result.get('alpha_value')
        raw_beta = result.get('beta_value')

        return {
            'best_move': result.get('best_move'),
            'evaluation': result.get('score', 0),
            'nodes_explored': result.get('nodes_explored', 0),
            'branches_pruned': result.get('branches_pruned', 0),
            'search_depth': depth,
            'execution_time': result.get('execution_time', 0),
            'candidate_moves': result.get('candidate_moves', []),
            'algorithm_used': algorithm,
            'alpha_value': raw_alpha if isinstance(raw_alpha, (int, float)) and math.isfinite(raw_alpha) else None,
            'beta_value': raw_beta if isinstance(raw_beta, (int, float)) and math.isfinite(raw_beta) else None,
        }
