import time
from ai.minimax import MinimaxSearch
from ai.alpha_beta import AlphaBetaSearch


class PerformanceAnalyzer:
    def __init__(self):
        self.history = []

    def compare_algorithms(self, game_state, depth=3):
        """
        Run both Minimax and Alpha-Beta on the same position.
        Return comparison dict with all stats.
        """
        color = game_state.current_turn

        # Run Minimax
        mm = MinimaxSearch(max_depth=depth)
        mm_result = mm.search(game_state, color)

        # Run Alpha-Beta
        ab = AlphaBetaSearch(max_depth=depth)
        ab_result = ab.search(game_state, color)

        comparison = {
            'depth': depth,
            'position_color': color,
            'minimax': {
                'best_move': mm_result.get('best_move'),
                'score': mm_result.get('score'),
                'nodes_explored': mm_result.get('nodes_explored'),
                'execution_time': mm_result.get('execution_time'),
                'branches_pruned': 0,
            },
            'alpha_beta': {
                'best_move': ab_result.get('best_move'),
                'score': ab_result.get('score'),
                'nodes_explored': ab_result.get('nodes_explored'),
                'execution_time': ab_result.get('execution_time'),
                'branches_pruned': ab_result.get('branches_pruned', 0),
                'candidate_moves': ab_result.get('candidate_moves', []),
            },
            'speedup': (
                round(mm_result.get('nodes_explored', 1) /
                      max(ab_result.get('nodes_explored', 1), 1), 2)
            ),
            'pruning_efficiency': (
                round(ab_result.get('branches_pruned', 0) /
                      max(ab_result.get('nodes_explored', 1), 1), 2)
            ),
        }

        self.history.append(comparison)
        return comparison

    def run_depth_comparison(self, game_state, depths=None):
        """Compare Alpha-Beta at multiple depths."""
        if depths is None:
            depths = [1, 2, 3, 4]

        results = []
        color = game_state.current_turn

        for depth in depths:
            ab = AlphaBetaSearch(max_depth=depth)
            result = ab.search(game_state, color)
            results.append({
                'depth': depth,
                'best_move': result.get('best_move'),
                'score': result.get('score'),
                'nodes_explored': result.get('nodes_explored'),
                'branches_pruned': result.get('branches_pruned', 0),
                'execution_time': result.get('execution_time'),
            })

        return results
