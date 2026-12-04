import time
from game.game_state import GameState
from ai.agent import MiniChessAgent


def run_strategy_tournament(
    algo_a='alpha_beta',
    algo_b='minimax',
    depth_a=2,
    depth_b=2,
    asi_a=False,
    asi_b=False,
    num_games=4,
    max_moves_per_game=60,
):
    """
    Run multiple AI vs AI matches with alternating colors between Strategy A and Strategy B.
    Collects aggregate win rate, draw rate, average search time, average nodes evaluated,
    average game length, and average evaluation score.
    """
    num_games = max(2, min(int(num_games), 10))
    max_moves_per_game = max(20, min(int(max_moves_per_game), 100))

    wins_a = 0
    wins_b = 0
    draws = 0

    nodes_a_list = []
    nodes_b_list = []
    time_a_list = []
    time_b_list = []
    eval_a_list = []
    eval_b_list = []
    game_lengths = []
    games_summary = []

    t_start = time.time()

    for g_idx in range(num_games):
        # Alternate colors every game for fairness
        a_is_white = (g_idx % 2 == 0)
        gs = GameState()

        agent_a = MiniChessAgent(
            color='white' if a_is_white else 'black',
            algorithm=algo_a,
            depth=depth_a,
            difficulty=None,
            use_asi=asi_a,
        )
        agent_b = MiniChessAgent(
            color='black' if a_is_white else 'white',
            algorithm=algo_b,
            depth=depth_b,
            difficulty=None,
            use_asi=asi_b,
        )

        white_agent = agent_a if a_is_white else agent_b
        black_agent = agent_b if a_is_white else agent_a

        moves_played = 0
        while moves_played < max_moves_per_game:
            if gs.game_status in ('checkmate', 'stalemate', 'draw'):
                break
            current_agent = white_agent if gs.current_turn == 'white' else black_agent
            cycle = current_agent.run_cycle(gs)
            think = cycle.get('think', {})
            moves_played += 1

            if current_agent is agent_a:
                nodes_a_list.append(think.get('nodes_explored', 0))
                time_a_list.append(think.get('execution_time', 0))
                eval_a_list.append(think.get('evaluation', 0))
            else:
                nodes_b_list.append(think.get('nodes_explored', 0))
                time_b_list.append(think.get('execution_time', 0))
                eval_b_list.append(think.get('evaluation', 0))

        game_lengths.append(moves_played)

        winner_strategy = 'Draw'
        if gs.game_status == 'checkmate' and gs.winner:
            if (gs.winner == 'white' and a_is_white) or (gs.winner == 'black' and not a_is_white):
                wins_a += 1
                winner_strategy = 'Strategy A'
            else:
                wins_b += 1
                winner_strategy = 'Strategy B'
        else:
            draws += 1

        games_summary.append({
            'game': g_idx + 1,
            'strategy_a_color': 'white' if a_is_white else 'black',
            'strategy_b_color': 'black' if a_is_white else 'white',
            'status': gs.game_status if gs.game_status in ('checkmate', 'stalemate', 'draw') else 'max_moves_draw',
            'end_reason': gs.end_reason or 'Move Limit Reached',
            'winner_color': gs.winner,
            'winner_strategy': winner_strategy,
            'moves': moves_played,
        })

    def _avg(lst):
        return round(sum(lst) / len(lst), 4) if lst else 0

    return {
        'num_games': num_games,
        'total_duration': round(time.time() - t_start, 3),
        'strategy_a': {
            'label': f"{algo_a.replace('_', '-').title()} (d={depth_a}{', ASI' if asi_a else ''})",
            'algorithm': algo_a,
            'depth': depth_a,
            'asi': asi_a,
            'wins': wins_a,
            'win_rate': round((wins_a / num_games) * 100, 1),
            'avg_nodes': round(_avg(nodes_a_list), 1),
            'avg_time': _avg(time_a_list),
            'avg_eval': round(_avg(eval_a_list), 1),
        },
        'strategy_b': {
            'label': f"{algo_b.replace('_', '-').title()} (d={depth_b}{', ASI' if asi_b else ''})",
            'algorithm': algo_b,
            'depth': depth_b,
            'asi': asi_b,
            'wins': wins_b,
            'win_rate': round((wins_b / num_games) * 100, 1),
            'avg_nodes': round(_avg(nodes_b_list), 1),
            'avg_time': _avg(time_b_list),
            'avg_eval': round(_avg(eval_b_list), 1),
        },
        'draws': draws,
        'draw_rate': round((draws / num_games) * 100, 1),
        'avg_game_length': round(_avg(game_lengths), 1),
        'games': games_summary,
    }
