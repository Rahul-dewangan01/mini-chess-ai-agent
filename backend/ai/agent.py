from ai.sense import PerceptionModule
from ai.think import DecisionModule
from ai.act import ActionModule
from ai.asi import AdaptiveStrategicIntelligence
from game.pieces import BLACK


class MiniChessAgent:
    """
    Hybrid Model-Based + Utility-Based Sense-Think-Act agent for Mini-Chess.
    Supports optional Adaptive Strategic Intelligence (ASI).
    """

    def __init__(self, color=BLACK, algorithm='alpha_beta', depth=3, difficulty=None, use_asi=False):
        self.color = color
        self.algorithm = algorithm
        self.depth = depth
        self.difficulty = difficulty  # None means respect explicit self.depth
        self.use_asi = use_asi or (difficulty == 'adaptive')

        self.perception = PerceptionModule()
        self.decision = DecisionModule()
        self.action = ActionModule()
        self.asi = AdaptiveStrategicIntelligence(color)

        self.last_sense = {}
        self.last_think = {}
        self.last_act = {}
        self.last_asi = None
        self.cycle_count = 0
        self.performance_history = []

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

        # Determine search depth: explicit depth if difficulty is None/'custom'/'adaptive'
        if self.difficulty in self._difficulty_depths:
            effective_depth = self._difficulty_depths[self.difficulty]
        else:
            effective_depth = self.depth

        last_opp_move = game_state.move_history[-1] if game_state.move_history else None

        # 1. SENSE
        sense_data = self.perception.sense(game_state, last_opp_move)
        self.last_sense = sense_data

        # Optional ASI adaptation
        weights = None
        rep_penalty = 60
        asi_report = None
        if self.use_asi or self.difficulty == 'adaptive':
            asi_report = self.asi.analyze_and_adapt(game_state)
            weights = asi_report['weights']
            rep_penalty = asi_report['repetition_penalty']
            self.last_asi = asi_report

        # 2. THINK
        think_data = self.decision.think(
            sense_data,
            game_state,
            self.algorithm,
            effective_depth,
            weights=weights,
            repetition_penalty=rep_penalty,
            asi_report=asi_report,
        )
        self.last_think = think_data

        self.performance_history.append({
            'cycle': self.cycle_count,
            'nodes': think_data.get('nodes_explored', 0),
            'time': think_data.get('execution_time', 0),
            'pruned': think_data.get('branches_pruned', 0),
            'evaluation': think_data.get('evaluation', 0),
        })

        # 3. ACT
        act_data = self.action.act(game_state, think_data.get('best_move'), think_data)
        self.last_act = act_data

        return {
            'cycle_count': self.cycle_count,
            'sense': sense_data,
            'think': think_data,
            'act': act_data,
            'asi': asi_report,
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
            'asi': self.last_asi,
            'current_stage': 'completed',
        }

    def adjust_difficulty(self, human_win_rate):
        """Adaptive difficulty: adjust depth based on human performance."""
        if human_win_rate > 0.6:
            if self.difficulty == 'easy':
                self.difficulty = 'medium'
            elif self.difficulty == 'medium':
                self.difficulty = 'hard'
            elif self.difficulty == 'hard':
                self.difficulty = 'expert'
        elif human_win_rate < 0.3:
            if self.difficulty == 'expert':
                self.difficulty = 'hard'
            elif self.difficulty == 'hard':
                self.difficulty = 'medium'
            elif self.difficulty == 'medium':
                self.difficulty = 'easy'
