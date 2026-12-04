import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import { gameApi } from '../api/gameApi';

const GameContext = createContext(null);

export const TIME_CONTROLS = {
  untimed: { label: 'Untimed', initial: 0, increment: 0 },
  '1+0': { label: '1+0 Bullet', initial: 60, increment: 0 },
  '3+2': { label: '3+2 Blitz', initial: 180, increment: 2 },
  '5+0': { label: '5+0 Blitz', initial: 300, increment: 0 },
  '10+0': { label: '10+0 Rapid', initial: 600, increment: 0 },
};

const initialState = {
  gameId: null,
  gameState: null,
  selectedPiece: null,
  legalMovesForPiece: [],
  aiCycleInfo: null,
  aiStage: 'idle', // 'idle' | 'sense' | 'think' | 'act' | 'completed'
  isAIThinking: false,
  animatingMove: null, // { from, to, piece }
  difficulty: 'medium',
  algorithm: 'alpha_beta',
  depth: 3,
  useASI: true,
  aiDelayMs: 900,
  timerPreset: 'untimed',
  whiteTime: 0,
  blackTime: 0,
  hint: null,
  moveQuality: null,
  error: null,
  comparisonResults: null,
  performanceHistory: [],
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_GAME': {
      const preset = TIME_CONTROLS[state.timerPreset] || TIME_CONTROLS.untimed;
      return {
        ...state,
        gameId: action.gameId,
        gameState: action.gameState,
        whiteTime: preset.initial,
        blackTime: preset.initial,
        aiStage: 'idle',
        animatingMove: null,
        error: null,
      };
    }
    case 'SET_SELECTED':
      return { ...state, selectedPiece: action.pos, legalMovesForPiece: action.moves || [] };
    case 'CLEAR_SELECTED':
      return { ...state, selectedPiece: null, legalMovesForPiece: [] };
    case 'SET_AI_THINKING':
      return { ...state, isAIThinking: action.value };
    case 'SET_AI_STAGE':
      return { ...state, aiStage: action.stage };
    case 'SET_ANIMATING_MOVE':
      return { ...state, animatingMove: action.move };
    case 'SET_CYCLE_INFO':
      return { ...state, aiCycleInfo: action.info };
    case 'UPDATE_STATE':
      return action.gameState ? { ...state, gameState: action.gameState } : state;
    case 'SET_HINT':
      return { ...state, hint: action.hint };
    case 'SET_COMPARISON':
      return { ...state, comparisonResults: action.results };
    case 'SET_ERROR':
      return { ...state, error: action.error };
    case 'SET_DIFFICULTY':
      return { ...state, difficulty: action.difficulty };
    case 'SET_ALGORITHM':
      return { ...state, algorithm: action.algorithm };
    case 'SET_DEPTH':
      return { ...state, depth: action.depth };
    case 'SET_USE_ASI':
      return { ...state, useASI: action.value };
    case 'SET_AI_DELAY':
      return { ...state, aiDelayMs: action.delay };
    case 'SET_TIMER_PRESET': {
      const preset = TIME_CONTROLS[action.preset] || TIME_CONTROLS.untimed;
      return {
        ...state,
        timerPreset: action.preset,
        whiteTime: preset.initial,
        blackTime: preset.initial,
      };
    }
    case 'TICK_CLOCK':
      if (action.color === 'white') {
        return { ...state, whiteTime: Math.max(0, state.whiteTime - 1) };
      }
      return { ...state, blackTime: Math.max(0, state.blackTime - 1) };
    case 'ADD_INCREMENT':
      if (action.color === 'white') {
        return { ...state, whiteTime: state.whiteTime + action.inc };
      }
      return { ...state, blackTime: state.blackTime + action.inc };
    case 'CLEAR_HINT':
      return { ...state, hint: null };
    case 'SET_PERFORMANCE':
      return { ...state, performanceHistory: action.data };
    default:
      return state;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const timeoutCalledRef = useRef(false);

  const isGameActive =
    state.gameState &&
    (state.gameState.game_status === 'active' || state.gameState.game_status === 'check');

  // Countdown clock for Timed Mode
  useEffect(() => {
    if (state.timerPreset === 'untimed' || !isGameActive) {
      timeoutCalledRef.current = false;
      return;
    }
    if ((state.gameState?.move_history?.length || 0) === 0) return;

    const turn = state.gameState.current_turn;
    const interval = setInterval(() => {
      dispatch({ type: 'TICK_CLOCK', color: turn });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.timerPreset, isGameActive, state.gameState?.current_turn, state.gameState?.move_history?.length]);

  // Detect timeout when clock hits 0
  useEffect(() => {
    if (state.timerPreset === 'untimed' || !isGameActive || !state.gameId || timeoutCalledRef.current) return;
    if ((state.gameState?.move_history?.length || 0) === 0) return;

    const turn = state.gameState.current_turn;
    const remaining = turn === 'white' ? state.whiteTime : state.blackTime;
    if (remaining <= 0) {
      timeoutCalledRef.current = true;
      gameApi
        .timeout(state.gameId, turn)
        .then((res) => dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state }))
        .catch(() => {});
    }
  }, [state.timerPreset, state.whiteTime, state.blackTime, isGameActive, state.gameId, state.gameState?.current_turn, state.gameState?.move_history?.length]);

  const startNewGame = useCallback(async (config = {}) => {
    try {
      timeoutCalledRef.current = false;
      dispatch({ type: 'SET_ERROR', error: null });
      const res = await gameApi.newGame(config);
      dispatch({ type: 'SET_GAME', gameId: res.data.game_id, gameState: res.data.game_state });
      dispatch({ type: 'CLEAR_SELECTED' });
      dispatch({ type: 'CLEAR_HINT' });
      dispatch({ type: 'SET_CYCLE_INFO', info: null });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, []);

  const selectPiece = useCallback(async (pos) => {
    if (!state.gameId) return;
    if (pos === null) {
      dispatch({ type: 'CLEAR_SELECTED' });
      return;
    }
    try {
      const res = await gameApi.getLegalMovesForPiece(state.gameId, pos);
      const moves = res.data.legal_destinations || res.data.legal_moves || [];
      dispatch({ type: 'SET_SELECTED', pos, moves });
    } catch (err) {
      dispatch({ type: 'CLEAR_SELECTED' });
    }
  }, [state.gameId]);

  const triggerAIMove = useCallback(async (gameId, algorithm, depth, difficulty, useASI, aiDelayMs) => {
    const gId = gameId || state.gameId;
    const algo = algorithm || state.algorithm;
    const d = depth || state.depth;
    const diff = difficulty || state.difficulty;
    const asi = useASI !== undefined ? useASI : state.useASI;
    const delay = aiDelayMs !== undefined ? aiDelayMs : state.aiDelayMs;
    if (!gId) return;

    dispatch({ type: 'SET_AI_THINKING', value: true });
    dispatch({ type: 'SET_AI_STAGE', stage: 'sense' });

    try {
      // Brief Sense stage visibility, then Think
      await sleep(Math.min(250, Math.floor(delay * 0.25)));
      dispatch({ type: 'SET_AI_STAGE', stage: 'think' });

      const t0 = Date.now();
      const res = await gameApi.aiMove(gId, algo, d, diff, asi);
      const elapsed = Date.now() - t0;

      // Ensure requested ~1s natural delay before executing
      const remainingDelay = Math.max(0, delay - elapsed - 250);
      if (remainingDelay > 0) {
        await sleep(remainingDelay);
      }

      // Act + smooth piece animation (380ms)
      dispatch({ type: 'SET_AI_STAGE', stage: 'act' });
      const moveMade = res.data.move_made;
      if (moveMade) {
        dispatch({ type: 'SET_ANIMATING_MOVE', move: moveMade });
        await sleep(380);
        dispatch({ type: 'SET_ANIMATING_MOVE', move: null });
      }

      dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state });
      dispatch({ type: 'SET_CYCLE_INFO', info: res.data.cycle_info });
      dispatch({ type: 'SET_AI_STAGE', stage: 'completed' });

      // Add increment to Black if timed
      const preset = TIME_CONTROLS[state.timerPreset];
      if (preset && preset.increment > 0) {
        dispatch({ type: 'ADD_INCREMENT', color: 'black', inc: preset.increment });
      }
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
      dispatch({ type: 'SET_AI_STAGE', stage: 'idle' });
    } finally {
      dispatch({ type: 'SET_AI_THINKING', value: false });
      dispatch({ type: 'SET_ANIMATING_MOVE', move: null });
    }
  }, [state.gameId, state.algorithm, state.depth, state.difficulty, state.useASI, state.aiDelayMs, state.timerPreset]);

  const makeMove = useCallback(async (fromPos, toPos, promotion = null) => {
    if (!state.gameId || state.isAIThinking) return;
    try {
      dispatch({ type: 'CLEAR_SELECTED' });
      dispatch({ type: 'CLEAR_HINT' });
      const res = await gameApi.makeMove(state.gameId, fromPos, toPos, promotion);
      dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state });

      const preset = TIME_CONTROLS[state.timerPreset];
      if (preset && preset.increment > 0) {
        dispatch({ type: 'ADD_INCREMENT', color: 'white', inc: preset.increment });
      }

      const gs = res.data.game_state;
      if ((gs.game_status === 'active' || gs.game_status === 'check') &&
          gs.current_turn === 'black') {
        await triggerAIMove(state.gameId, state.algorithm, state.depth, state.difficulty, state.useASI, state.aiDelayMs);
      }
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    }
  }, [state.gameId, state.isAIThinking, state.algorithm, state.depth, state.difficulty, state.useASI, state.aiDelayMs, state.timerPreset, triggerAIMove]);

  const undoMove = useCallback(async () => {
    if (!state.gameId || state.isAIThinking) return;
    try {
      const res = await gameApi.undo(state.gameId);
      dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state });
      dispatch({ type: 'CLEAR_SELECTED' });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    }
  }, [state.gameId, state.isAIThinking]);

  const restartGame = useCallback(async () => {
    if (!state.gameId || state.isAIThinking) return;
    try {
      timeoutCalledRef.current = false;
      const res = await gameApi.restart(state.gameId);
      dispatch({ type: 'SET_GAME', gameId: state.gameId, gameState: res.data.game_state });
      dispatch({ type: 'CLEAR_SELECTED' });
      dispatch({ type: 'CLEAR_HINT' });
      dispatch({ type: 'SET_CYCLE_INFO', info: null });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    }
  }, [state.gameId, state.isAIThinking]);

  const resignGame = useCallback(async () => {
    if (!state.gameId || state.isAIThinking) return;
    try {
      const res = await gameApi.resign(state.gameId, 'white');
      dispatch({ type: 'UPDATE_STATE', gameState: res.data.game_state });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.response?.data?.error || err.message });
    }
  }, [state.gameId, state.isAIThinking]);

  const getHint = useCallback(async () => {
    if (!state.gameId || state.isAIThinking) return;
    try {
      const res = await gameApi.getHint(state.gameId);
      dispatch({ type: 'SET_HINT', hint: res.data });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, [state.gameId, state.isAIThinking]);

  const compareAlgorithms = useCallback(async (depth) => {
    if (!state.gameId) return;
    try {
      const res = await gameApi.compareAlgorithms(state.gameId, depth || state.depth);
      dispatch({ type: 'SET_COMPARISON', results: res.data });
      return res.data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, [state.gameId, state.depth]);

  const fetchPerformanceHistory = useCallback(async () => {
    try {
      const res = await gameApi.getPerformanceHistory();
      dispatch({ type: 'SET_PERFORMANCE', data: res.data });
      return res.data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: err.message });
    }
  }, []);

  const value = {
    ...state,
    startNewGame,
    selectPiece,
    makeMove,
    triggerAIMove,
    undoMove,
    restartGame,
    resignGame,
    getHint,
    compareAlgorithms,
    fetchPerformanceHistory,
    dispatch,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be inside GameProvider');
  return ctx;
};
