import math
import time
from game.game_state import GameState
from game.move_generator import filter_legal_moves
from game.game_rules import apply_move
from game.pieces import opponent_color
from ai.evaluation import evaluate_board
from ai.move_ordering import order_moves


class AlphaBetaSearch:
    def __init__(self, max_depth=3, weights=None, repetition_penalty=60):
        self.max_depth = max_depth
        self.weights = weights
        self.repetition_penalty = repetition_penalty
        self.nodes_explored = 0
        self.branches_pruned = 0
        self.candidate_moves = []

    def search(self, game_state, maximizing_color):
        """
        Returns: {best_move, score, nodes_explored, branches_pruned,
                  execution_time, candidate_moves, alpha_value, beta_value}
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
                'alpha_value': None,
                'beta_value': None,
            }

        is_max = (game_state.current_turn == maximizing_color)
        ordered = order_moves(game_state.board, legal, game_state.current_turn)

        best_move = ordered[0]
        best_score = float('-inf') if is_max else float('inf')
        alpha = float('-inf')
        beta = float('inf')
        pos_counts = getattr(game_state, 'position_counts', {})

        move_scores = []
        for move in ordered:
            new_gs = self._apply_move_to_state(game_state, move)
            score = self._alpha_beta(
                new_gs,
                self.max_depth - 1,
                alpha,
                beta,
                not is_max,
                maximizing_color,
                ply=1,
            )

            # Repetition avoidance at root
            next_key = new_gs.board.position_key(new_gs.current_turn)
            seen_count = pos_counts.get(next_key, 0)
            if seen_count > 0:
                penalty = self.repetition_penalty * seen_count
                score = score - penalty if is_max else score + penalty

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

    def _alpha_beta(self, game_state, depth, alpha, beta, is_maximizing, ai_color, ply=0):
        self.nodes_explored += 1

        board = game_state.board
        color = game_state.current_turn
        legal = filter_legal_moves(board, color)

        if not legal:
            return evaluate_board(board, ai_color, weights=self.weights, ply=ply)

        if depth <= 0:
            return self._quiescence(game_state, 2, alpha, beta, is_maximizing, ai_color, ply)

        ordered = order_moves(board, legal, color)

        if is_maximizing:
            value = float('-inf')
            for move in ordered:
                new_gs = self._apply_move_to_state(game_state, move)
                value = max(value, self._alpha_beta(
                    new_gs, depth - 1, alpha, beta, False, ai_color, ply + 1
                ))
                alpha = max(alpha, value)
                if alpha >= beta:
                    self.branches_pruned += 1
                    break
            return value
        else:
            value = float('inf')
            for move in ordered:
                new_gs = self._apply_move_to_state(game_state, move)
                value = min(value, self._alpha_beta(
                    new_gs, depth - 1, alpha, beta, True, ai_color, ply + 1
                ))
                beta = min(beta, value)
                if beta <= alpha:
                    self.branches_pruned += 1
                    break
            return value

    def _quiescence(self, game_state, q_depth, alpha, beta, is_maximizing, ai_color, ply):
        """Capture-only quiescence search with alpha-beta cutoffs."""
        stand_pat = evaluate_board(game_state.board, ai_color, weights=self.weights, ply=ply)
        if q_depth <= 0:
            return stand_pat

        board = game_state.board
        color = game_state.current_turn
        legal = filter_legal_moves(board, color)
        captures = [m for m in legal if board.get_piece(m['to'][0], m['to'][1]) is not None]
        if not captures:
            return stand_pat

        captures = order_moves(board, captures, color)
        if is_maximizing:
            if stand_pat >= beta:
                return beta
            alpha = max(alpha, stand_pat)
            for move in captures:
                self.nodes_explored += 1
                new_gs = self._apply_move_to_state(game_state, move)
                score = self._quiescence(new_gs, q_depth - 1, alpha, beta, False, ai_color, ply + 1)
                if score >= beta:
                    self.branches_pruned += 1
                    return beta
                alpha = max(alpha, score)
            return alpha
        else:
            if stand_pat <= alpha:
                return alpha
            beta = min(beta, stand_pat)
            for move in captures:
                self.nodes_explored += 1
                new_gs = self._apply_move_to_state(game_state, move)
                score = self._quiescence(new_gs, q_depth - 1, alpha, beta, True, ai_color, ply + 1)
                if score <= alpha:
                    self.branches_pruned += 1
                    return alpha
                beta = min(beta, score)
            return beta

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
        new_gs.end_reason = None
        new_gs.half_move_clock = 0
        new_gs.position_counts = {}
        new_gs._history_stack = []
        return new_gs
