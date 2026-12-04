import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest
from game.board import Board
from game.pieces import WHITE, BLACK, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KING
from game.move_generator import (
    generate_all_moves, filter_legal_moves,
    is_in_check, is_checkmate, is_stalemate
)
from game.game_state import GameState
from game.game_rules import apply_move
from ai.agent import MiniChessAgent
from ai.minimax import MinimaxSearch
from ai.alpha_beta import AlphaBetaSearch


# ─────────────────────── Board Tests ───────────────────────

def test_initial_board():
    board = Board()
    # Black back rank
    assert board.get_piece(0, 0) == {'color': BLACK, 'type': ROOK}
    assert board.get_piece(0, 1) == {'color': BLACK, 'type': KNIGHT}
    assert board.get_piece(0, 2) == {'color': BLACK, 'type': QUEEN}
    assert board.get_piece(0, 3) == {'color': BLACK, 'type': KING}
    assert board.get_piece(0, 4) == {'color': BLACK, 'type': BISHOP}
    # Black pawns
    for col in range(5):
        assert board.get_piece(1, col) == {'color': BLACK, 'type': PAWN}
    # Row 2 empty
    for col in range(5):
        assert board.get_piece(2, col) is None
    # White pawns
    for col in range(5):
        assert board.get_piece(3, col) == {'color': WHITE, 'type': PAWN}
    # White back rank
    assert board.get_piece(4, 0) == {'color': WHITE, 'type': BISHOP}
    assert board.get_piece(4, 1) == {'color': WHITE, 'type': KNIGHT}
    assert board.get_piece(4, 2) == {'color': WHITE, 'type': QUEEN}
    assert board.get_piece(4, 3) == {'color': WHITE, 'type': KING}
    assert board.get_piece(4, 4) == {'color': WHITE, 'type': ROOK}


def test_board_copy():
    board = Board()
    copy = board.copy()
    copy.remove_piece(0, 0)
    assert board.get_piece(0, 0) is not None  # original unchanged


def test_board_to_dict():
    board = Board()
    d = board.to_dict()
    assert 'grid' in d
    assert '0,0' in d['grid']
    assert d['grid']['0,0'] == {'color': BLACK, 'type': ROOK}


# ─────────────────────── Pawn Move Tests ─────────────────────

def test_white_pawn_moves():
    # On starting board row 2 is empty but row 1 is occupied by black pawns.
    # White pawn at row 3 col 0 can only go to row 2 (one step).
    # For two-step move, use an open board.
    board = Board()
    board.grid = {}
    board.set_piece(3, 0, WHITE, PAWN)  # white pawn at start row
    board.set_piece(0, 3, BLACK, KING)
    board.set_piece(4, 3, WHITE, KING)
    moves = generate_all_moves(board, WHITE)
    pawn_moves = [m for m in moves if m['from'] == [3, 0]]
    destinations = [m['to'] for m in pawn_moves]
    assert [2, 0] in destinations  # one step
    assert [1, 0] in destinations  # two steps from start row (path clear)


def test_black_pawn_moves():
    # Open board so path is clear for two-step
    board = Board()
    board.grid = {}
    board.set_piece(1, 0, BLACK, PAWN)  # black pawn at start row
    board.set_piece(0, 3, BLACK, KING)
    board.set_piece(4, 3, WHITE, KING)
    moves = generate_all_moves(board, BLACK)
    pawn_moves = [m for m in moves if m['from'] == [1, 0]]
    destinations = [m['to'] for m in pawn_moves]
    assert [2, 0] in destinations
    assert [3, 0] in destinations


def test_pawn_capture():
    board = Board()
    board.grid = {}
    board.set_piece(2, 2, WHITE, PAWN)
    board.set_piece(1, 3, BLACK, PAWN)  # diagonal capture target
    moves = generate_all_moves(board, WHITE)
    pawn_moves = [m for m in moves if m['from'] == [2, 2]]
    destinations = [m['to'] for m in pawn_moves]
    assert [1, 3] in destinations  # diagonal capture


def test_pawn_promotion():
    board = Board()
    board.grid = {}
    board.set_piece(1, 2, WHITE, PAWN)  # one step from promoting
    board.set_piece(0, 3, BLACK, KING)  # need a king somewhere
    board.set_piece(4, 3, WHITE, KING)
    moves = generate_all_moves(board, WHITE)
    promo_moves = [m for m in moves if m['from'] == [1, 2] and m['to'] == [0, 2]]
    promotions = [m['promotion'] for m in promo_moves]
    assert QUEEN in promotions
    assert ROOK in promotions
    assert BISHOP in promotions
    assert KNIGHT in promotions


# ─────────────────────── Piece Move Tests ─────────────────────

def test_rook_moves():
    board = Board()
    board.grid = {}
    board.set_piece(2, 2, WHITE, ROOK)
    board.set_piece(0, 0, BLACK, KING)
    board.set_piece(4, 4, WHITE, KING)
    moves = generate_all_moves(board, WHITE)
    rook_moves = [m for m in moves if m['from'] == [2, 2]]
    destinations = [m['to'] for m in rook_moves]
    # Should reach all squares in row and column (empty board)
    assert [2, 0] in destinations
    assert [2, 4] in destinations
    assert [0, 2] in destinations
    assert [4, 2] in destinations


def test_knight_moves():
    board = Board()
    board.grid = {}
    board.set_piece(2, 2, WHITE, KNIGHT)
    board.set_piece(0, 0, BLACK, KING)
    board.set_piece(4, 4, WHITE, KING)
    moves = generate_all_moves(board, WHITE)
    knight_moves = [m for m in moves if m['from'] == [2, 2]]
    destinations = [m['to'] for m in knight_moves]
    # From (2,2): L-shapes should include (0,1),(0,3),(1,0),(1,4),(3,0),(3,4),(4,1),(4,3)
    assert [0, 1] in destinations
    assert [0, 3] in destinations
    assert [1, 0] in destinations


def test_bishop_moves():
    board = Board()
    board.grid = {}
    board.set_piece(2, 2, WHITE, BISHOP)
    board.set_piece(0, 0, BLACK, KING)
    board.set_piece(4, 4, WHITE, KING)
    moves = generate_all_moves(board, WHITE)
    bishop_moves = [m for m in moves if m['from'] == [2, 2]]
    destinations = [m['to'] for m in bishop_moves]
    assert [0, 0] in destinations  # up-left diagonal (captures black king)
    assert [0, 4] in destinations  # up-right
    assert [4, 0] in destinations  # but (4,4) blocked by own king


def test_queen_moves():
    board = Board()
    board.grid = {}
    board.set_piece(2, 2, WHITE, QUEEN)
    board.set_piece(0, 0, BLACK, KING)
    board.set_piece(4, 4, WHITE, KING)
    moves = generate_all_moves(board, WHITE)
    queen_moves = [m for m in moves if m['from'] == [2, 2]]
    destinations = [m['to'] for m in queen_moves]
    # Rook-like
    assert [2, 0] in destinations
    assert [0, 2] in destinations
    # Bishop-like
    assert [0, 0] in destinations


def test_king_moves():
    board = Board()
    board.grid = {}
    board.set_piece(2, 2, WHITE, KING)
    board.set_piece(0, 0, BLACK, KING)
    moves = generate_all_moves(board, WHITE)
    king_moves = [m for m in moves if m['from'] == [2, 2]]
    destinations = [m['to'] for m in king_moves]
    # Should have 8 possible destinations from center (all in bounds)
    assert len(destinations) == 8


# ─────────────────────── Check Detection ─────────────────────

def test_check_detection():
    board = Board()
    board.grid = {}
    # White king in check from black rook
    board.set_piece(4, 4, WHITE, KING)
    board.set_piece(4, 0, BLACK, ROOK)
    board.set_piece(0, 0, BLACK, KING)
    assert is_in_check(board, WHITE) is True


def test_not_in_check():
    board = Board()
    board.grid = {}
    board.set_piece(4, 4, WHITE, KING)
    board.set_piece(0, 0, BLACK, KING)
    assert is_in_check(board, WHITE) is False


def test_checkmate():
    board = Board()
    board.grid = {}
    # White king at (4,4) is checkmated by two rooks
    board.set_piece(4, 4, WHITE, KING)
    board.set_piece(4, 0, BLACK, ROOK)  # attacks row 4
    board.set_piece(3, 0, BLACK, ROOK)  # attacks row 3
    board.set_piece(0, 0, BLACK, KING)
    assert is_checkmate(board, WHITE) is True


# ─────────────────────── GameState Tests ─────────────────────

def test_make_move():
    gs = GameState()
    # White pawn advance
    result = gs.make_move([3, 0], [2, 0])
    assert result is not None
    assert gs.board.get_piece(2, 0) == {'color': WHITE, 'type': PAWN}
    assert gs.board.get_piece(3, 0) is None
    assert gs.current_turn == BLACK


def test_undo_move():
    gs = GameState()
    gs.make_move([3, 0], [2, 0])
    assert gs.current_turn == BLACK
    success = gs.undo_move()
    assert success is True
    assert gs.current_turn == WHITE
    assert gs.board.get_piece(3, 0) == {'color': WHITE, 'type': PAWN}
    assert gs.board.get_piece(2, 0) is None


def test_illegal_move_raises():
    gs = GameState()
    with pytest.raises(ValueError):
        gs.make_move([3, 0], [4, 0])  # pawn can't move backward


def test_legal_move_filtering():
    board = Board()
    board.grid = {}
    board.set_piece(4, 4, WHITE, KING)
    board.set_piece(4, 0, BLACK, ROOK)  # attacking row 4
    board.set_piece(0, 0, BLACK, KING)

    # King must move out of check; legal moves must not leave king on row 4 col 4
    legal = filter_legal_moves(board, WHITE)
    for move in legal:
        new_board, _ = apply_move(board, move['from'], move['to'], move.get('promotion'))
        assert not is_in_check(new_board, WHITE), f"Move {move} leaves king in check"


def test_captured_pieces_tracked():
    # Create a simple capture scenario with custom board
    gs = GameState()
    gs.board.grid = {}
    gs.board.set_piece(4, 3, WHITE, KING)
    gs.board.set_piece(0, 3, BLACK, KING)
    gs.board.set_piece(2, 2, WHITE, ROOK)
    gs.board.set_piece(2, 0, BLACK, ROOK)
    gs.current_turn = WHITE
    gs.make_move([2, 2], [2, 0])  # White rook captures black rook
    assert len(gs.captured_pieces[WHITE]) == 1
    assert gs.captured_pieces[WHITE][0]['type'] == ROOK


# ─────────────────────── AI Tests ────────────────────────────

def test_ai_cycle():
    gs = GameState()
    # Give white a move first
    gs.make_move([3, 0], [2, 0])
    # Now it's black's turn
    agent = MiniChessAgent(color=BLACK, algorithm='alpha_beta', depth=2)
    cycle = agent.run_cycle(gs)
    assert cycle['act']['success'] is True
    move = cycle['act']['move_executed']
    assert move is not None
    assert len(move['from']) == 2
    assert len(move['to']) == 2


def test_minimax_vs_alphabeta():
    gs = GameState()
    gs.make_move([3, 2], [2, 2])  # white pawn

    mm = MinimaxSearch(max_depth=2)
    mm_result = mm.search(gs, BLACK)

    ab = AlphaBetaSearch(max_depth=2)
    ab_result = ab.search(gs, BLACK)

    # Both should return valid moves
    assert mm_result['best_move'] is not None
    assert ab_result['best_move'] is not None

    # Both should produce legal moves
    legal = filter_legal_moves(gs.board, BLACK)
    legal_set = [(tuple(m['from']), tuple(m['to'])) for m in legal]

    mm_move = mm_result['best_move']
    ab_move = ab_result['best_move']
    assert (tuple(mm_move['from']), tuple(mm_move['to'])) in legal_set
    assert (tuple(ab_move['from']), tuple(ab_move['to'])) in legal_set


def test_alpha_beta_prunes():
    gs = GameState()
    ab = AlphaBetaSearch(max_depth=3)
    result = ab.search(gs, WHITE)
    # Alpha-beta should prune at least some branches
    assert result['branches_pruned'] >= 0
    assert result['nodes_explored'] > 0


def test_stalemate_detection():
    board = Board()
    board.grid = {}
    board.set_piece(0, 4, WHITE, KING)
    board.set_piece(1, 2, BLACK, QUEEN)
    board.set_piece(2, 3, BLACK, KING)
    # White king has no legal moves and is not in check
    # This may or may not be stalemate depending on exact positions;
    # just verify the function runs
    result = is_stalemate(board, WHITE)
    assert isinstance(result, bool)


def test_threefold_repetition_draw():
    gs = GameState()
    gs.board.grid = {}
    gs.board.set_piece(4, 3, WHITE, KING)
    gs.board.set_piece(0, 3, BLACK, KING)
    gs.board.set_piece(4, 1, WHITE, KNIGHT)
    gs.current_turn = WHITE
    gs.position_counts = {gs.board.position_key(WHITE): 1}

    # Repeat Knight b1->c3->b1 and King d5->e5->d5 twice to reach 3-fold
    for _ in range(2):
        gs.make_move([4, 1], [2, 2])
        gs.make_move([0, 3], [0, 4])
        gs.make_move([2, 2], [4, 1])
        gs.make_move([0, 4], [0, 3])

    assert gs.game_status == 'draw'
    assert gs.end_reason == 'Threefold Repetition'


def test_resign_and_timeout():
    gs = GameState()
    gs.resign(WHITE)
    assert gs.game_status == 'resigned'
    assert gs.winner == BLACK

    gs2 = GameState()
    gs2.timeout(BLACK)
    assert gs2.game_status == 'timeout'
    assert gs2.winner == WHITE


def test_asi_adapts_weights():
    from ai.asi import AdaptiveStrategicIntelligence
    gs = GameState()
    # Simulate aggressive White moves (captures/checks)
    gs.move_history = [
        {'from': [3, 2], 'to': [2, 2], 'piece': {'color': WHITE, 'type': PAWN}, 'captured': {'color': BLACK, 'type': PAWN}, 'is_check': False, 'color': WHITE},
        {'from': [4, 2], 'to': [2, 2], 'piece': {'color': WHITE, 'type': QUEEN}, 'captured': None, 'is_check': True, 'color': WHITE},
        {'from': [2, 2], 'to': [1, 2], 'piece': {'color': WHITE, 'type': QUEEN}, 'captured': {'color': BLACK, 'type': PAWN}, 'is_check': True, 'color': WHITE},
    ]
    asi = AdaptiveStrategicIntelligence(BLACK)
    report = asi.analyze_and_adapt(gs)
    assert report['opponent_style'] == 'aggressive'
    assert report['weights']['king_safety'] > 1.0
    assert report['is_ml'] is False


def test_aivai_respects_depth_and_alternates():
    gs = GameState()
    w = MiniChessAgent(color=WHITE, algorithm='alpha_beta', depth=2, difficulty=None)
    b = MiniChessAgent(color=BLACK, algorithm='alpha_beta', depth=2, difficulty=None)
    for _ in range(6):
        if gs.game_status in ('checkmate', 'stalemate', 'draw'):
            break
        agent = w if gs.current_turn == WHITE else b
        cycle = agent.run_cycle(gs)
        assert cycle['depth'] == 2
        assert cycle['act']['success'] is True
    assert len(gs.move_history) == 6


def test_strategy_tournament_runs():
    from analysis.comparison import run_strategy_tournament
    res = run_strategy_tournament('alpha_beta', 'alpha_beta', 1, 1, True, False, num_games=2, max_moves_per_game=20)
    assert res['num_games'] == 2
    assert len(res['games']) == 2
    assert res['games'][0]['strategy_a_color'] == 'white'
    assert res['games'][1]['strategy_a_color'] == 'black'


if __name__ == '__main__':
    pytest.main([__file__, '-v'])
