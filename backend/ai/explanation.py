def generate_explanation(game_state_before, move, eval_before, eval_after, search_stats, move_record=None):
    """
    Generate a grounded natural-language explanation of a move from actual engine metrics.
    """
    if move is None:
        return {
            'move_notation': 'none',
            'main_reason': 'No move available',
            'tactical_reasons': [],
            'strategic_reasons': [],
            'evaluation_change': 0,
            'is_capture': False,
            'gives_check': False,
            'strategic_objective': 'None',
        }

    fr, fc = move['from']
    tr, tc = move['to']
    promotion = move.get('promotion')

    tactical_reasons = []
    strategic_reasons = []

    col_names = 'abcde'
    row_names = '54321'
    from_notation = f"{col_names[fc]}{row_names[fr]}"
    to_notation = f"{col_names[tc]}{row_names[tr]}"
    move_notation = (move_record or {}).get('notation') or f"{from_notation}-{to_notation}"
    if promotion and '=' not in move_notation:
        move_notation += f"={promotion[0].upper()}"

    captured = (move_record or {}).get('captured')
    is_capture = bool(captured)
    gives_check = bool((move_record or {}).get('is_check'))
    is_checkmate = bool((move_record or {}).get('is_checkmate'))
    piece_type = ((move_record or {}).get('piece') or {}).get('type', 'piece')

    nodes = search_stats.get('nodes_explored', 0) if search_stats else 0
    depth = search_stats.get('search_depth', 0) if search_stats else 0
    search_eval = search_stats.get('evaluation', eval_after) if search_stats else eval_after
    eval_pawns = f"{search_eval / 100.0:+.2f}"
    eval_change = eval_after - eval_before

    if is_checkmate:
        tactical_reasons.append('Delivers checkmate!')
    elif gives_check:
        tactical_reasons.append('Puts the opponent King in check')

    if is_capture:
        cap_type = captured.get('type', 'piece') if isinstance(captured, dict) else str(captured)
        tactical_reasons.append(f'Captures opponent {cap_type}')

    if promotion:
        tactical_reasons.append(f'Promotes pawn to {promotion}')

    if (tr, tc) in {(1, 1), (1, 2), (1, 3), (2, 1), (2, 2), (2, 3), (3, 1), (3, 2), (3, 3)}:
        strategic_reasons.append('Increases control over central squares')

    if piece_type in ('knight', 'bishop') and fr in (0, 4):
        strategic_reasons.append(f'Develops {piece_type} from the back rank')

    asi = search_stats.get('asi') if search_stats else None
    strategic_objective = (asi or {}).get('strategic_objective') or 'Maximize expected utility and king safety'
    if asi and asi.get('adaptation_reason'):
        strategic_reasons.append(asi['adaptation_reason'])

    if is_checkmate:
        main_reason = f"AI selected {move_notation} because it delivers checkmate! (Evaluation: {eval_pawns})"
    elif is_capture and eval_change >= 0:
        main_reason = f"AI selected {move_notation} because it wins/trades material while maintaining king safety. Evaluation: {eval_pawns}."
    elif gives_check:
        main_reason = f"AI selected {move_notation} to apply direct pressure with check. Evaluation: {eval_pawns}."
    else:
        main_reason = f"AI selected {move_notation} as the highest-utility move at depth {depth} ({nodes} nodes). Evaluation: {eval_pawns}."

    return {
        'move_notation': move_notation,
        'main_reason': main_reason,
        'tactical_reasons': tactical_reasons,
        'strategic_reasons': strategic_reasons,
        'evaluation_change': eval_change,
        'is_capture': is_capture,
        'gives_check': gives_check,
        'strategic_objective': strategic_objective,
    }
