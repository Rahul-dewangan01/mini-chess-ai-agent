from ai.evaluation import DEFAULT_WEIGHTS, CENTER_SQUARES
from game.pieces import opponent_color


class AdaptiveStrategicIntelligence:
    """
    Adaptive Strategic Intelligence (ASI)
    Analyzes opponent move history to classify playing behavior and
    dynamically adjust heuristic evaluation weights and repetition avoidance.
    Note: Uses deterministic rule-based heuristic adaptation, not ML model training.
    """

    def __init__(self, ai_color):
        self.ai_color = ai_color
        self.opp_color = opponent_color(ai_color)
        self.behavior_history = []

    def analyze_and_adapt(self, game_state):
        opp_moves = [
            m for m in game_state.move_history
            if m.get('color') == self.opp_color
        ]

        if len(opp_moves) < 2:
            report = {
                'active': True,
                'opponent_style': 'balanced',
                'confidence': 'low',
                'sample_size': len(opp_moves),
                'metrics': {
                    'aggression_rate': 0.0,
                    'positional_rate': 0.0,
                    'defensive_rate': 0.0,
                    'repetition_rate': 0.0,
                },
                'weights': dict(DEFAULT_WEIGHTS),
                'repetition_penalty': 60,
                'strategic_objective': 'Balanced opening development and center control',
                'adaptation_reason': 'Insufficient opponent history; using balanced baseline weights.',
                'is_ml': False,
            }
            return report

        recent = opp_moves[-8:]
        n = len(recent)

        captures_or_checks = sum(
            1 for m in recent if m.get('captured') or m.get('is_check')
        )
        center_or_dev = sum(
            1 for m in recent
            if tuple(m.get('to', [])) in CENTER_SQUARES
            or (m.get('piece', {}).get('type') in ('knight', 'bishop') and m.get('from', [0])[0] in (0, 4))
        )

        # Defensive: retreating toward own back rank or moving king without capture
        defensive = 0
        for m in recent:
            fr = m.get('from', [2])[0]
            tr = m.get('to', [2])[0]
            ptype = m.get('piece', {}).get('type')
            retreating = (tr < fr) if self.opp_color == 'black' else (tr > fr)
            if not m.get('captured') and (retreating or ptype == 'king'):
                defensive += 1

        # Repetitive: same piece moving back to a square it recently occupied
        seen_pairs = set()
        repeats = 0
        for m in recent:
            pair = (tuple(m.get('from', [])), tuple(m.get('to', [])))
            rev = (tuple(m.get('to', [])), tuple(m.get('from', [])))
            if pair in seen_pairs or rev in seen_pairs:
                repeats += 1
            seen_pairs.add(pair)

        agg_rate = round(captures_or_checks / n, 2)
        pos_rate = round(center_or_dev / n, 2)
        def_rate = round(defensive / n, 2)
        rep_rate = round(repeats / n, 2)

        # Classify dominant opponent style
        style = 'balanced'
        weights = dict(DEFAULT_WEIGHTS)
        rep_penalty = 60
        objective = 'Balanced tactical and positional play'
        reason = 'Opponent plays balanced moves; maintaining standard weights.'

        if rep_rate >= 0.25:
            style = 'repetitive'
            weights['mobility'] = 1.4
            weights['center_control'] = 1.3
            rep_penalty = 140
            objective = 'Break repetition cycles and open new lines'
            reason = f'Detected repetitive opponent pattern ({int(rep_rate*100)}%); boosted repetition avoidance and mobility.'
        elif agg_rate >= 0.45:
            style = 'aggressive'
            weights['king_safety'] = 1.6
            weights['hanging_penalty'] = 1.5
            weights['material'] = 1.15
            objective = 'Solidify king safety and punish overextensions'
            reason = f'Detected aggressive opponent ({int(agg_rate*100)}% captures/checks); prioritized king safety and piece defense.'
        elif def_rate >= 0.5:
            style = 'defensive'
            weights['aggression'] = 1.5
            weights['center_control'] = 1.35
            weights['positional'] = 1.3
            objective = 'Build space advantage and launch coordinated attacks'
            reason = f'Detected defensive opponent ({int(def_rate*100)}% retreats/king moves); boosted attacking threats and space.'
        elif pos_rate >= 0.5:
            style = 'positional'
            weights['aggression'] = 1.4
            weights['material'] = 1.15
            weights['mobility'] = 1.3
            objective = 'Create tactical complications and contest key squares'
            reason = f'Detected positional opponent ({int(pos_rate*100)}% center/development); prioritized tactics and active piece play.'

        report = {
            'active': True,
            'opponent_style': style,
            'confidence': 'high' if n >= 5 else 'medium',
            'sample_size': n,
            'metrics': {
                'aggression_rate': agg_rate,
                'positional_rate': pos_rate,
                'defensive_rate': def_rate,
                'repetition_rate': rep_rate,
            },
            'weights': weights,
            'repetition_penalty': rep_penalty,
            'strategic_objective': objective,
            'adaptation_reason': reason,
            'is_ml': False,
        }

        self.behavior_history.append({
            'move_number': len(game_state.move_history),
            'style': style,
            'metrics': report['metrics'],
        })
        return report
