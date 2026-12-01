import React from 'react';
import { useGame } from '../../store/GameContext';
import './SenseThinkAct.css';

export default function SenseThinkAct() {
  const { aiCycleInfo, isAIThinking } = useGame();

  const stages = [
    {
      id: 'sense',
      label: 'SENSE',
      icon: '👁',
      data: aiCycleInfo?.sense
        ? [
            `${aiCycleInfo.sense.legal_moves_count ?? 0} legal moves found`,
            `Status: ${aiCycleInfo.sense.game_status || 'active'}`,
            `Turn: ${aiCycleInfo.sense.current_turn || ''}`,
          ]
        : ['Observing board...'],
    },
    {
      id: 'think',
      label: 'THINK',
      icon: '🧠',
      data: aiCycleInfo?.think
        ? [
            `Depth: ${aiCycleInfo.think.search_depth ?? 0}`,
            `Nodes: ${aiCycleInfo.think.nodes_explored ?? 0}`,
            `Pruned: ${aiCycleInfo.think.branches_pruned ?? 0}`,
            `Time: ${(aiCycleInfo.think.execution_time ?? 0).toFixed(3)}s`,
          ]
        : ['Analyzing moves...'],
    },
    {
      id: 'act',
      label: 'ACT',
      icon: '⚡',
      data: aiCycleInfo?.act
        ? [
            `Move: ${aiCycleInfo.act.move_notation || ''}`,
            `Eval: ${aiCycleInfo.think?.evaluation ?? 0}`,
            aiCycleInfo.act.gives_check ? '✓ Gives check!' : '',
          ].filter(Boolean)
        : ['Executing move...'],
    },
  ];

  return (
    <div className="sta-container card">
      <h3 className="sta-title">Sense → Think → Act</h3>
      <div className="sta-cycle">
        {stages.map((stage, i) => (
          <React.Fragment key={stage.id}>
            <div
              className={`sta-stage ${isAIThinking ? 'active' : ''} ${
                aiCycleInfo && !isAIThinking ? 'completed' : ''
              }`}
            >
              <div className="sta-icon">{stage.icon}</div>
              <div className="sta-label">{stage.label}</div>
              <div className="sta-data">
                {stage.data.map((d, j) => (
                  <div key={j} className="sta-data-item">
                    {d}
                  </div>
                ))}
              </div>
            </div>
            {i < stages.length - 1 && <div className="sta-arrow">→</div>}
          </React.Fragment>
        ))}
      </div>
      <div className="sta-feedback-arrow">↩ Feedback Loop</div>
    </div>
  );
}
