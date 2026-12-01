from ai.sense import PerceptionModule
from ai.think import DecisionModule
from ai.act import ActionModule
from game.pieces import BLACK, WHITE


class MiniChessAgent:
    """
    Sense-Think-Act agent for Mini-Chess.
    """

    def __init__(self, color=BLACK, algorithm='alpha_beta', depth=3, difficulty='medium'):
        self.color = color
        self.algorithm = algorithm
        self.depth = depth
        self.difficulty = difficulty

        self.perception = PerceptionModule()
        self.decision = DecisionModule()
        self.action = ActionModule()

        self.last_sense = {}
        self.last_think = {}
        self.last_act = {}
        self.cycle_count = 0
        self.performance_history = []

        # Difficulty -> depth mapping
        self._difficulty_depths = {
            'easy': 1,
            'medium': 2,
            'hard': 3,
            'expert': 4,
        }

    def run_cycle(self, game_state):
        """
        Execute a full Sense-Think-Act cycle.
        Returns full cycle info dict.
        """
        self.cycle_count += 1

        # Adjust depth from difficulty
        effective_depth = self._difficulty_depths.get(self.difficulty, self.depth)

        # Determine last opponent move
        last_opp_move = None
        if game_state.move_history:
            last_opp_move = game_state.move_history[-1]

        # 1. SENSE
        sense_data = self.perception.sense(game_state, last_opp_move)
        self.last_sense = sense_data

        # 2. THINK
        think_data = self.decision.think(
            sense_data, game_state, self.algorithm, effective_depth
        )
        self.last_think = think_data

        # Record performance
        self.performance_history.append({
            'cycle': self.cycle_count,
            'nodes': think_data.get('nodes_explored', 0),
            'time': think_data.get('execution_time', 0),
            'pruned': think_data.get('branches_pruned', 0),
        })

        # 3. ACT
        act_data = self.action.act(game_state, think_data.get('best_move'), think_data)
        self.last_act = act_data

        return {
            'cycle_count': self.cycle_count,
            'sense': sense_data,
            'think': think_data,
            'act': act_data,
            'color': self.color,
            'algorithm': self.algorithm,
            'depth': effective_depth,
        }

    def get_cycle_info(self):
        return {
            'cycle_count': self.cycle_count,
            'sense': self.last_sense,
            'think': self.last_think,
            'act': self.last_act,
            'current_stage': 'completed',
        }

    def adjust_difficulty(self, human_win_rate):
        """Adaptive difficulty: adjust depth based on human performance."""
        if human_win_rate > 0.6:
            # Human winning too much, make AI harder
            if self.difficulty == 'easy':
                self.difficulty = 'medium'
            elif self.difficulty == 'medium':
                self.difficulty = 'hard'
            elif self.difficulty == 'hard':
                self.difficulty = 'expert'
        elif human_win_rate < 0.3:
            # Human struggling, make AI easier
            if self.difficulty == 'expert':
                self.difficulty = 'hard'
            elif self.difficulty == 'hard':
                self.difficulty = 'medium'
            elif self.difficulty == 'medium':
                self.difficulty = 'easy'
