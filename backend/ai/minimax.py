import time
import copy
from game.game_state import GameState
from game.move_generator import filter_legal_moves, is_checkmate, is_stalemate
from game.game_rules import apply_move
from game.pieces import opponent_color
from ai.evaluation import evaluate_board, CHECKMATE_SCORE
from ai.move_ordering import order_moves


class MinimaxSearch:
    def __init__(self, max_depth=3):
        self.max_depth = max_depth
        self.nodes_explored = 0
        self.start_time = None

    def search(self, game_state, maximizing_color):
        """
        Returns: {best_move, score, nodes_explored, execution_time}
        """
        self.nodes_explored = 0
        self.start_time = time.time()

        legal = filter_legal_moves(game_state.board, game_state.current_turn)
        if not legal:
            return {
                'best_move': None,
                'score': 0,
                'nodes_explored': 0,
                'execution_time': 0,
            }

        best_move = None
        best_score = float('-inf') if game_state.current_turn == maximizing_color else float('inf')
        is_max = (game_state.current_turn == maximizing_color)

        ordered = order_moves(game_state.board, legal, game_state.current_turn)

        for move in ordered:
            new_gs = self._apply_move_to_state(game_state, move)
            score = self._minimax(new_gs, self.max_depth - 1,
                                  not is_max, maximizing_color)
            if is_max:
                if score > best_score:
                    best_score = score
                    best_move = move
            else:
                if score < best_score:
                    best_score = score
                    best_move = move

        exec_time = time.time() - self.start_time
        return {
            'best_move': best_move,
            'score': best_score,
            'nodes_explored': self.nodes_explored,
            'execution_time': round(exec_time, 4),
        }

    def _minimax(self, game_state, depth, is_maximizing, ai_color):
        self.nodes_explored += 1

        board = game_state.board
        color = game_state.current_turn

        legal = filter_legal_moves(board, color)

        if depth == 0 or not legal:
            return evaluate_board(board, ai_color)

        ordered = order_moves(board, legal, color)

        if is_maximizing:
            best = float('-inf')
            for move in ordered:
                new_gs = self._apply_move_to_state(game_state, move)
                val = self._minimax(new_gs, depth - 1, False, ai_color)
                best = max(best, val)
            return best
        else:
            best = float('inf')
            for move in ordered:
                new_gs = self._apply_move_to_state(game_state, move)
                val = self._minimax(new_gs, depth - 1, True, ai_color)
                best = min(best, val)
            return best

    @staticmethod
    def _apply_move_to_state(game_state, move):
        """Create a new lightweight game state after applying move."""
        new_board, captured = apply_move(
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
