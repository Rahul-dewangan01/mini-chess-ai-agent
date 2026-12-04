import React from 'react';
import { useGame } from '../../store/GameContext';
import './SenseThinkAct.css';

export default function SenseThinkAct() {
  const { aiCycleInfo, aiStage, isAIThinking } = useGame();

  const stages = [
    {
      id: 'sense',
      label: 'SENSE',
      icon: '👁',
      desc:
        aiStage === 'sense'
          ? 'Observing board position...'
          : aiCycleInfo?.sense
          ? `${aiCycleInfo.sense.legal_moves_count ?? 0} legal moves observed`
          : 'Board ready',
    },
    {
      id: 'think',
      label: 'THINK',
      icon: '🧠',
      desc:
        aiStage === 'think'
          ? 'Evaluating candidate moves...'
          : aiCycleInfo?.think
          ? `${aiCycleInfo.think.nodes_explored ?? 0} nodes · ${(aiCycleInfo.think.execution_time ?? 0).toFixed(2)}s`
          : 'Awaiting turn',
    },
    {
      id: 'act',
      label: 'ACT',
      icon: '⚡',
      desc:
        aiStage === 'act'
          ? 'Executing selected move...'
          : aiCycleInfo?.act
          ? `Played ${aiCycleInfo.act.move_notation || ''}`
          : 'Ready to act',
    },
  ];

  const statusText =
    aiStage === 'sense'
      ? 'Sense: Board position successfully observed.'
      : aiStage === 'think'
      ? 'Think: Evaluating legal candidate moves.'
      : aiStage === 'act'
      ? 'Act: Executing selected move.'
      : aiCycleInfo?.act
      ? `Feedback Loop: Outcome of ${aiCycleInfo.act.move_notation} informs next Sense stage.`
      : 'Feedback Loop: Sense → Think → Act → Repeat each turn.';

  return (
    <div className="sta-compact card">
      <div className="sta-header">
        <span className="sta-title">Agent Cycle</span>
        {isAIThinking && <span className="sta-live-dot">LIVE</span>}
      </div>

      <div className="sta-bar">
        {stages.map((s, idx) => {
          const isActive = aiStage === s.id;
          const isDone =
            aiStage === 'completed' ||
            (aiStage === 'think' && s.id === 'sense') ||
            (aiStage === 'act' && (s.id === 'sense' || s.id === 'think'));

          return (
            <React.Fragment key={s.id}>
              <div className={`sta-pill ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}>
                <div className="sta-pill-top">
                  <span>{s.icon}</span>
                  <span>{s.label}</span>
                </div>
                <div className="sta-pill-desc">{s.desc}</div>
              </div>
              {idx < stages.length - 1 && (
                <div className={`sta-connector ${isActive || isDone ? 'lit' : ''}`}>→</div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div className="sta-feedback-line">
        <span>↩</span>
        <span>{statusText}</span>
      </div>
    </div>
  );
}
