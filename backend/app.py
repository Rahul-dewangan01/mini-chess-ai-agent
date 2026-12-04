import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, request, jsonify
from flask_cors import CORS
import uuid

from game.game_state import GameState
from game.move_generator import filter_legal_moves
from ai.agent import MiniChessAgent
from ai.alpha_beta import AlphaBetaSearch
from ai.explanation import generate_explanation
from ai.evaluation import evaluate_board
from analysis.performance import PerformanceAnalyzer
from analysis.move_quality import analyze_move_quality
from analysis.comparison import run_strategy_tournament

app = Flask(__name__)
CORS(app)

# In-memory storage
games = {}       # game_id -> GameState
agents = {}      # game_id -> MiniChessAgent
aivai_games = {} # game_id -> {white_agent, black_agent, game_state}
performance_analyzer = PerformanceAnalyzer()


def _game_not_found(game_id):
    return jsonify({'error': f'Game {game_id} not found'}), 404


# ─────────────────────────── Health ───────────────────────────

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'games_active': len(games)})


# ─────────────────────────── Game lifecycle ───────────────────

@app.route('/api/game/new', methods=['POST'])
def new_game():
    data = request.get_json(silent=True) or {}
    game_id = str(uuid.uuid4())
    gs = GameState(game_id=game_id)
    games[game_id] = gs

    algo = data.get('algorithm', 'alpha_beta')
    depth = int(data.get('depth', 3))
    difficulty = data.get('difficulty', 'medium')
    agent = MiniChessAgent(color='black', algorithm=algo, depth=depth, difficulty=difficulty)
    agents[game_id] = agent

    return jsonify({
        'game_id': game_id,
        'game_state': gs.to_dict(),
        'message': 'New game created. You play White.',
    })


@app.route('/api/game/state', methods=['GET'])
def get_state():
    game_id = request.args.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)
    return jsonify(games[game_id].to_dict())


@app.route('/api/game/move', methods=['POST'])
def make_move():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]

    if gs.game_status in ('checkmate', 'stalemate', 'draw'):
        return jsonify({'error': f'Game is over: {gs.game_status}'}), 400

    if gs.current_turn != 'white':
        return jsonify({'error': 'It is not your turn (white)'}), 400

    from_pos = data.get('from_pos')
    to_pos = data.get('to_pos')
    promotion = data.get('promotion')

    if from_pos is None or to_pos is None:
        return jsonify({'error': 'from_pos and to_pos required'}), 400

    try:
        result = gs.make_move(from_pos, to_pos, promotion)
    except ValueError as e:
        return jsonify({'error': str(e)}), 400

    return jsonify({
        'game_state': gs.to_dict(),
        'move_result': result,
    })


@app.route('/api/game/ai-move', methods=['POST'])
def ai_move():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]

    if gs.game_status in ('checkmate', 'stalemate', 'draw'):
        return jsonify({'error': f'Game is over: {gs.game_status}'}), 400

    if gs.current_turn != 'black':
        return jsonify({'error': 'It is not AI\'s turn (black)'}), 400

    agent = agents.get(game_id)
    if agent is None:
        agent = MiniChessAgent(color='black')
        agents[game_id] = agent

    # Allow overriding algorithm/depth/difficulty/asi per request
    if 'algorithm' in data:
        agent.algorithm = data['algorithm']
    if 'depth' in data and data['depth'] is not None:
        agent.depth = int(data['depth'])
    if 'difficulty' in data:
        agent.difficulty = data['difficulty']
        agent.use_asi = (data['difficulty'] == 'adaptive') or bool(data.get('use_asi', agent.use_asi))
    if 'use_asi' in data:
        agent.use_asi = bool(data['use_asi'])

    cycle_info = agent.run_cycle(gs)

    return jsonify({
        'game_state': gs.to_dict(),
        'cycle_info': cycle_info,
        'move_made': cycle_info['act'].get('move_executed'),
        'explanation': cycle_info['act'].get('explanation'),
    })


@app.route('/api/game/resign', methods=['POST'])
def resign_game():
    data = request.get_json() or {}
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)
    gs = games[game_id]
    color = data.get('color', 'white')
    gs.resign(color)
    return jsonify({'game_state': gs.to_dict()})


@app.route('/api/game/timeout', methods=['POST'])
def timeout_game():
    data = request.get_json() or {}
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)
    gs = games[game_id]
    color = data.get('color', gs.current_turn)
    gs.timeout(color)
    return jsonify({'game_state': gs.to_dict()})


@app.route('/api/game/undo', methods=['POST'])
def undo_move():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]
    # Undo up to 2 moves (human + AI)
    undone = 0
    for _ in range(2):
        if gs.undo_move():
            undone += 1
        else:
            break

    if undone == 0:
        return jsonify({'error': 'Nothing to undo'}), 400

    return jsonify({
        'game_state': gs.to_dict(),
        'moves_undone': undone,
    })


@app.route('/api/game/restart', methods=['POST'])
def restart_game():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = GameState(game_id=game_id)
    games[game_id] = gs

    # Keep same agent config
    agent = agents.get(game_id)
    if agent:
        agent.cycle_count = 0
        agent.performance_history = []
        agent.last_sense = {}
        agent.last_think = {}
        agent.last_act = {}

    return jsonify({
        'game_state': gs.to_dict(),
        'message': 'Game restarted',
    })


@app.route('/api/game/legal-moves-for-piece', methods=['POST'])
def legal_moves_for_piece():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]
    pos = data.get('pos')
    if pos is None:
        return jsonify({'error': 'pos required'}), 400

    legal = filter_legal_moves(gs.board, gs.current_turn)
    piece_moves = [m for m in legal if m['from'] == list(pos)]
    destinations = [m['to'] for m in piece_moves]

    return jsonify({
        'piece_pos': pos,
        'legal_destinations': destinations,
        'legal_moves': destinations,
        'moves': piece_moves,
    })


# ─────────────────────────── AI endpoints ────────────────────

@app.route('/api/ai/hint', methods=['POST'])
def get_hint():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]
    searcher = AlphaBetaSearch(max_depth=3)
    result = searcher.search(gs, gs.current_turn)
    best = result.get('best_move')

    if best is None:
        return jsonify({'error': 'No hint available'}), 400

    eval_before = evaluate_board(gs.board, gs.current_turn)
    explanation = generate_explanation(None, best, eval_before, eval_before, result)

    return jsonify({
        'hint_move': best,
        'explanation': explanation,
        'highlighted_from': best['from'],
        'highlighted_to': best['to'],
    })


@app.route('/api/ai/analyze-move', methods=['POST'])
def analyze_move():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]
    from_pos = data.get('from_pos')
    to_pos = data.get('to_pos')
    promotion = data.get('promotion')

    if from_pos is None or to_pos is None:
        return jsonify({'error': 'from_pos and to_pos required'}), 400

    move = {'from': from_pos, 'to': to_pos, 'promotion': promotion}
    analysis = analyze_move_quality(gs, move, gs.current_turn)
    return jsonify(analysis)


@app.route('/api/ai/cycle-info', methods=['GET'])
def cycle_info():
    game_id = request.args.get('game_id')
    if game_id not in agents:
        return jsonify({'error': 'No agent for this game'}), 404
    return jsonify(agents[game_id].get_cycle_info())


# ─────────────────────────── Algorithm comparison ────────────

@app.route('/api/compare/algorithms', methods=['POST'])
def compare_algorithms():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]
    depth = int(data.get('depth', 3))
    result = performance_analyzer.compare_algorithms(gs, depth)
    return jsonify(result)


@app.route('/api/compare/depths', methods=['POST'])
def compare_depths():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in games:
        return _game_not_found(game_id)

    gs = games[game_id]
    depths = data.get('depths', [1, 2, 3, 4])
    result = performance_analyzer.run_depth_comparison(gs, depths)
    return jsonify(result)


# ─────────────────────────── AI vs AI ────────────────────────

@app.route('/api/aivai/start', methods=['POST'])
def start_aivai():
    data = request.get_json() or {}
    game_id = str(uuid.uuid4())

    white_algo = data.get('white_algo', 'alpha_beta')
    black_algo = data.get('black_algo', 'alpha_beta')
    white_depth = int(data.get('white_depth', 3))
    black_depth = int(data.get('black_depth', 3))
    white_difficulty = data.get('white_difficulty')
    black_difficulty = data.get('black_difficulty')
    white_asi = bool(data.get('white_asi', False))
    black_asi = bool(data.get('black_asi', False))

    gs = GameState(game_id=game_id)
    white_agent = MiniChessAgent(
        color='white',
        algorithm=white_algo,
        depth=white_depth,
        difficulty=white_difficulty,
        use_asi=white_asi,
    )
    black_agent = MiniChessAgent(
        color='black',
        algorithm=black_algo,
        depth=black_depth,
        difficulty=black_difficulty,
        use_asi=black_asi,
    )

    aivai_games[game_id] = {
        'white_agent': white_agent,
        'black_agent': black_agent,
        'game_state': gs,
    }

    return jsonify({
        'game_id': game_id,
        'game_state': gs.to_dict(),
        'white_config': {'algorithm': white_algo, 'depth': white_depth, 'difficulty': white_difficulty, 'asi': white_asi},
        'black_config': {'algorithm': black_algo, 'depth': black_depth, 'difficulty': black_difficulty, 'asi': black_asi},
    })


@app.route('/api/compare/tournament', methods=['POST'])
def compare_tournament():
    data = request.get_json() or {}
    result = run_strategy_tournament(
        algo_a=data.get('algo_a', 'alpha_beta'),
        algo_b=data.get('algo_b', 'minimax'),
        depth_a=int(data.get('depth_a', 2)),
        depth_b=int(data.get('depth_b', 2)),
        asi_a=bool(data.get('asi_a', False)),
        asi_b=bool(data.get('asi_b', False)),
        num_games=int(data.get('num_games', 4)),
        max_moves_per_game=int(data.get('max_moves_per_game', 50)),
    )
    return jsonify(result)


@app.route('/api/aivai/step', methods=['POST'])
def step_aivai():
    data = request.get_json()
    game_id = data.get('game_id')
    if game_id not in aivai_games:
        return jsonify({'error': f'AI vs AI game {game_id} not found'}), 404

    entry = aivai_games[game_id]
    gs = entry['game_state']

    if gs.game_status in ('checkmate', 'stalemate', 'draw'):
        return jsonify({
            'game_state': gs.to_dict(),
            'game_over': True,
            'status': gs.game_status,
            'winner': gs.winner,
        })

    # Pick the agent whose turn it is
    agent = entry['white_agent'] if gs.current_turn == 'white' else entry['black_agent']
    cycle_info = agent.run_cycle(gs)

    return jsonify({
        'game_state': gs.to_dict(),
        'cycle_info': cycle_info,
        'move_made': cycle_info['act'].get('move_executed'),
        'game_over': gs.game_status in ('checkmate', 'stalemate', 'draw'),
    })


@app.route('/api/aivai/state', methods=['GET'])
def get_aivai_state():
    game_id = request.args.get('game_id')
    if game_id not in aivai_games:
        return jsonify({'error': f'AI vs AI game {game_id} not found'}), 404
    gs = aivai_games[game_id]['game_state']
    return jsonify(gs.to_dict())


# ─────────────────────────── Performance ─────────────────────

@app.route('/api/performance/history', methods=['GET'])
def performance_history():
    return jsonify(performance_analyzer.history)


@app.route('/api/performance/experiment', methods=['POST'])
def run_experiment():
    data = request.get_json() or {}
    game_id = data.get('game_id')
    depths = data.get('depths', [1, 2, 3])

    if game_id and game_id in games:
        gs = games[game_id]
    else:
        gs = GameState()  # fresh board

    results = performance_analyzer.run_depth_comparison(gs, depths)
    comparison = performance_analyzer.compare_algorithms(gs, depth=max(depths))
    return jsonify({
        'depth_comparison': results,
        'algorithm_comparison': comparison,
    })


# ─────────────────────────── Entry point ─────────────────────

if __name__ == '__main__':
    app.run(debug=True, port=5000)
