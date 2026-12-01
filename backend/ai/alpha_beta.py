import time
from game.game_state import GameState
from game.move_generator import filter_legal_moves
from game.game_rules import apply_move
from game.pieces import opponent_color
from ai.evaluation import evaluate_board
from ai.move_ordering import order_moves


class AlphaBetaSearch:
    def __init__(self, max_depth=3):
        self.max_depth = max_depth
        self.nodes_explored = 0
        self.branches_pruned = 0
        self.candidate_moves = []

    def search(self, game_state, maximizing_color):
        """
        Returns: {best_move, score, nodes_explored, branches_pruned,
                  execution_time, candidate_moves}
        """
        self.nodes_explored = 0
        self.branches_pruned = 0
        self.candidate_moves = []
        start_time = time.time()

        legal = filter_legal_moves(game_state.board, game_state.current_turn)
        if not legal:
            return {
                'best_move': None,
                'score': 0,
                'nodes_explored': 0,
                'branches_pruned': 0,
                'execution_time': 0,
                'candidate_moves': [],
            }

        is_max = (game_state.current_turn == maximizing_color)
        ordered = order_moves(game_state.board, legal, game_state.current_turn)

        best_move = None
        best_score = float('-inf') if is_max else float('inf')
        alpha = float('-inf')
        beta = float('inf')

        move_scores = []
        for move in ordered:
            new_gs = self._apply_move_to_state(game_state, move)
            score = self._alpha_beta(new_gs, self.max_depth - 1,
                                     alpha, beta, not is_max, maximizing_color)
            move_scores.append({'move': move, 'score': score})

            if is_max:
                if score > best_score:
                    best_score = score
                    best_move = move
                alpha = max(alpha, best_score)
            else:
                if score < best_score:
                    best_score = score
                    best_move = move
                beta = min(beta, best_score)

        # Top 3 candidate moves
        move_scores.sort(key=lambda x: x['score'], reverse=is_max)
        self.candidate_moves = [
            {'move': ms['move'], 'score': ms['score']}
            for ms in move_scores[:3]
        ]

        import math
        exec_time = time.time() - start_time
        return {
            'best_move': best_move,
            'score': best_score if math.isfinite(best_score) else 0,
            'nodes_explored': self.nodes_explored,
            'branches_pruned': self.branches_pruned,
            'execution_time': round(exec_time, 4),
            'candidate_moves': self.candidate_moves,
            'alpha_value': alpha if math.isfinite(alpha) else None,
            'beta_value': beta if math.isfinite(beta) else None,
        }

    def _alpha_beta(self, game_state, depth, alpha, beta, is_maximizing, ai_color):
        self.nodes_explored += 1

        board = game_state.board
        color = game_state.current_turn
        legal = filter_legal_moves(board, color)

        if depth == 0 or not legal:
            return evaluate_board(board, ai_color)

        ordered = order_moves(board, legal, color)

        if is_maximizing:
            value = float('-inf')
            for move in ordered:
                new_gs = self._apply_move_to_state(game_state, move)
                value = max(value, self._alpha_beta(new_gs, depth - 1,
                                                     alpha, beta, False, ai_color))
                alpha = max(alpha, value)
                if alpha >= beta:
                    self.branches_pruned += 1
                    break
            return value
        else:
            value = float('inf')
            for move in ordered:
                new_gs = self._apply_move_to_state(game_state, move)
                value = min(value, self._alpha_beta(new_gs, depth - 1,
                                                     alpha, beta, True, ai_color))
                beta = min(beta, value)
                if beta <= alpha:
                    self.branches_pruned += 1
                    break
            return value

    @staticmethod
    def _apply_move_to_state(game_state, move):
        new_board, _ = apply_move(
            game_state.board, move['from'], move['to'], move.get('promotion')
        )
        new_gs = object.__new__(GameState)
        new_gs.game_id = game_state.game_id
        new_gs.board = new_board
        new_gs.current_turn = opponent_color(game_state.current_turn)
        new_gs.move_history = []
        new_gs.captured_pieces = {'white': [], 'black': []}
        new_gs.game_status = 'active'
        new_gs.winner = None
        new_gs.half_move_clock = 0
        new_gs._history_stack = []
        return new_gs
